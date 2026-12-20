#!/usr/bin/env node
// Generate the alphabet's pronunciations with ElevenLabs: each letter's name,
// and its sounds with every haraka — fatha, kasra, damma, the three tanween,
// sukun, shadda and the long vowels — plus the extra letters (ء ة ى لا آ)
// and the picture words of the kids' corner.
//
// Writes public/audio/alphabet/<id>.mp3 and content/alphabet-audio.json
// (id → the Arabic that was spoken, plus _voice). Clips already there are
// skipped, so a re-run only fills gaps; --force <id,id…> redoes some, and a
// different ELEVENLABS_VOICE_ID than last time redoes them all. When ffmpeg is on the
// PATH, leading and trailing silence is cut so a clip plays the instant the
// pointer lands on its card.
//
//   node scripts/generate-alphabet-audio.mjs --dry-run
//   node scripts/generate-alphabet-audio.mjs
//   node scripts/generate-alphabet-audio.mjs --force ba-fatha,ayn-fatha
//
// Env: ELEVENLABS_API_KEY (or ELEVEN_LABS_API_KEY), ALPHABET_VOICE_ID.
import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'audio', 'alphabet');
const MANIFEST = path.join(ROOT, 'content', 'alphabet-audio.json');
const API_KEY = process.env.ELEVENLABS_API_KEY || process.env.ELEVEN_LABS_API_KEY;
// Razan (ElevenLabs voice library): a native Modern Standard Arabic voice with
// careful diction. An English voice blurs ح ع غ ض ذ into ه ا ر د د.
const VOICE_ID = process.env.ALPHABET_VOICE_ID || 'EUojVLG1QfxaqqH4ce6s';
const MODEL_ID = 'eleven_multilingual_v2';
const DRY = process.argv.includes('--dry-run');
const fi = process.argv.indexOf('--force');
const FORCE = new Set(fi > 0 ? (process.argv[fi + 1] || '').split(',') : []);

// slug, letter, its name with harakat. Slugs match src/lib/alphabet.ts.
const LETTERS = [
  ['alif', 'ا', 'أَلِف'], ['ba', 'ب', 'بَاء'], ['ta', 'ت', 'تَاء'], ['tha', 'ث', 'ثَاء'],
  ['jim', 'ج', 'جِيم'], ['hha', 'ح', 'حَاء'], ['kha', 'خ', 'خَاء'], ['dal', 'د', 'دَال'],
  ['dhal', 'ذ', 'ذَال'], ['ra', 'ر', 'رَاء'], ['zay', 'ز', 'زَاي'], ['sin', 'س', 'سِين'],
  ['shin', 'ش', 'شِين'], ['saad', 'ص', 'صَاد'], ['daad', 'ض', 'ضَاد'], ['taa', 'ط', 'طَاء'],
  ['zaa', 'ظ', 'ظَاء'], ['ayn', 'ع', 'عَيْن'], ['ghayn', 'غ', 'غَيْن'], ['fa', 'ف', 'فَاء'],
  ['qaf', 'ق', 'قَاف'], ['kaf', 'ك', 'كَاف'], ['lam', 'ل', 'لَام'], ['mim', 'م', 'مِيم'],
  ['nun', 'ن', 'نُون'], ['ha', 'ه', 'هَاء'], ['waw', 'و', 'وَاو'], ['ya', 'ي', 'يَاء'],
];
const [FA, KA, DA, AN, IN, UN, SU, SH] = ['َ', 'ِ', 'ُ', 'ً', 'ٍ', 'ٌ', 'ْ', 'ّ'];

// The sounds of one letter, by id suffix. Must match ALPHABET_SOUNDS in
// src/lib/alphabetAudio.ts. Alif carries its vowel on a hamza.
function sounds(slug, c) {
  if (slug === 'alif') {
    return { fatha: 'أَ', kasra: 'إِ', damma: 'أُ', an: 'أً', in: 'إٍ', un: 'أٌ', aa: 'آ', ii: 'إِي', uu: 'أُو' };
  }
  return {
    fatha: c + FA, kasra: c + KA, damma: c + DA,
    an: c + AN + 'ا', in: c + IN, un: c + UN,
    sukun: 'أَ' + c + SU, // a lone consonant can't be said: "ab", "at"…
    shadda: 'أَ' + c + SH + FA, // "abba"
    aa: c + FA + 'ا', ii: c + KA + 'ي', uu: c + DA + 'و',
  };
}

const items = [];
for (const [slug, c, name] of LETTERS) {
  items.push([`name-${slug}`, name]);
  for (const [k, text] of Object.entries(sounds(slug, c))) items.push([`${slug}-${k}`, text]);
}
items.push(
  ['x-hamza', 'هَمْزَة'],
  ['x-ta-marbuta', 'تَاء مَرْبُوطَة'],
  ['x-alif-maqsura', 'أَلِف مَقْصُورَة'],
  ['x-lam-alif', 'لَا'],
  ['x-madda', 'آ'],
);
// The picture word of each letter in the kids' corner (src/lib/kids/letters.ts).
const KID_WORDS = ['أَسَد', 'بَطَّة', 'تُفَّاحَة', 'ثَعْلَب', 'جَمَل', 'حُوت', 'خَرُوف', 'دُلْفِين', 'ذُرَة', 'رُمَّان', 'زَرَافَة', 'سَمَكَة', 'شَمْس', 'صَقْر', 'ضِفْدَع', 'طَائِرَة', 'ظَبْي', 'عِنَب', 'غَيْمَة', 'فِيل', 'قَمَر', 'كُرَة', 'لَيْمُون', 'مَوْز', 'نَحْلَة', 'هَدِيَّة', 'وَرْدَة', 'يَد'];
LETTERS.forEach(([slug], n) => items.push([`kid-${slug}`, KID_WORDS[n]]));

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const newVoice = manifest._voice !== VOICE_ID;
const todo = items.filter(([id, text]) => newVoice || FORCE.has(id) || manifest[id] !== text || !fs.existsSync(path.join(OUT, `${id}.mp3`)));
const chars = todo.reduce((n, [, t]) => n + t.length, 0);
console.log(`${items.length} clips, ${todo.length} to make (about ${chars} credits on ${MODEL_ID}, voice ${VOICE_ID}).`);
if (DRY || !todo.length) process.exit(0);
if (!API_KEY) {
  console.error('Set ELEVENLABS_API_KEY in .env');
  process.exit(1);
}

let ffmpeg = true;
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch {
  ffmpeg = false;
  console.log('ffmpeg not found: clips are kept untrimmed.');
}

fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'abc-'));
for (const [id, text] of todo) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      language_code: 'ar',
      voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0, use_speaker_boost: true },
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.error(`${id}: HTTP ${res.status} ${body.slice(0, 200)}`);
    if ([401, 402, 403].includes(res.status) || /quota/i.test(body)) break;
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) {
    console.error(`${id}: empty clip, skipped`);
    continue;
  }
  const dest = path.join(OUT, `${id}.mp3`);
  if (ffmpeg) {
    const raw = path.join(tmp, `${id}.mp3`);
    fs.writeFileSync(raw, buf);
    // Cut silence at both ends (reverse, cut the start, reverse back), keep a
    // hair of tail, mono 96k: a syllable is a few kilobytes.
    const trim = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02';
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `${trim},areverse,${trim},areverse,apad=pad_dur=0.04`, '-ac', '1', '-b:a', '96k', dest]);
  } else {
    fs.writeFileSync(dest, buf);
  }
  manifest[id] = text;
  manifest._voice = VOICE_ID;
  fs.writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 1) + '\n');
  process.stdout.write('.');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('\ndone');
