#!/usr/bin/env node
// Pronunciations for the Quran's 500 most common words (content/quran-500.json),
// with the alphabet's ElevenLabs voice: public/audio/quran500/<rank>.mp3.
// Clips already made (same text, same voice) are skipped; --force 1,2,3 redoes
// some. Trims silence when ffmpeg is on the PATH.
//
//   node scripts/generate-quran500-audio.mjs --dry-run
//   node scripts/generate-quran500-audio.mjs
//
// Env: ELEVENLABS_API_KEY (or ELEVEN_LABS_API_KEY), ALPHABET_VOICE_ID.
import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'audio', 'quran500');
const MANIFEST = path.join(ROOT, 'content', 'quran-500-audio.json');
const API_KEY = process.env.ELEVENLABS_API_KEY || process.env.ELEVEN_LABS_API_KEY;
const VOICE_ID = process.env.ALPHABET_VOICE_ID || 'EUojVLG1QfxaqqH4ce6s'; // Razan, as the alphabet
const MODEL_ID = 'eleven_multilingual_v2';
const DRY = process.argv.includes('--dry-run');
const fi = process.argv.indexOf('--force');
const FORCE = new Set(fi > 0 ? (process.argv[fi + 1] || '').split(',') : []);

// The corpus writes lemmas in Quranic spelling; read aloud, the wasla alif is
// a plain alif and the Uthmani small signs are silent.
const speakable = (ar) =>
  ar
    .replace(/ٱ/g, 'ا')
    .replace(/[ۖ-ۭـ]/g, '')
    .trim();

const { words } = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'quran-500.json'), 'utf8'));
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const newVoice = manifest._voice && manifest._voice !== VOICE_ID;
const items = words.map((w) => [String(w.rank), speakable(w.ar)]);
const todo = items.filter(([id, text]) => newVoice || FORCE.has(id) || manifest[id] !== text || !fs.existsSync(path.join(OUT, `${id}.mp3`)));
console.log(`${items.length} clips, ${todo.length} to make (about ${todo.reduce((n, [, t]) => n + t.length, 0)} credits).`);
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
}
fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'q500-'));
const save = () => fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');

async function make([id, text]) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL_ID, language_code: 'ar', voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0, use_speaker_boost: true } }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw Object.assign(new Error(`${id}: HTTP ${res.status} ${body.slice(0, 200)}`), { fatal: [401, 402, 403].includes(res.status) || /quota/i.test(body) });
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const dest = path.join(OUT, `${id}.mp3`);
  if (ffmpeg) {
    const raw = path.join(tmp, `${id}.mp3`);
    fs.writeFileSync(raw, buf);
    const trim = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02';
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `${trim},areverse,${trim},areverse,apad=pad_dur=0.05`, '-ac', '1', '-b:a', '96k', dest]);
  } else fs.writeFileSync(dest, buf);
  manifest[id] = text;
  manifest._voice = VOICE_ID;
}

// A few at a time: the API allows some concurrency.
const queue = [...todo];
let stop = false;
async function worker() {
  while (queue.length && !stop) {
    const item = queue.shift();
    try {
      await make(item);
      process.stdout.write('.');
    } catch (e) {
      console.error('\n' + e.message);
      if (e.fatal) stop = true;
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
save();
fs.rmSync(tmp, { recursive: true, force: true });
console.log('\ndone');
