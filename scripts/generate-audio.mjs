#!/usr/bin/env node
// Generates MP3 pronunciations of the basics words with ElevenLabs.
//
//   npm run audio                 generate every basics word that has no audio yet
//   npm run audio -- --dry-run    list what would be generated and the credit cost
//
// Words come from the database (the same rows the site shows), in the order
// of the basics categories. Files go to public/audio/<slug>.mp3 and the
// slug → file map to content/audio-manifest.json, which lib/content.ts reads.
// Both are committed, so a deploy carries them to the server.
//
// Re-run any time: words that already have a file and a manifest entry are
// skipped, so only new words cost credits.
//
// Settings (.env or .env.local):
//   ELEVENLABS_API_KEY (or ELEVEN_LABS_API_KEY)  required
//   ELEVENLABS_VOICE_ID   default Rachel, 21m00Tcm4TlvDq8ikWAM
//   ELEVENLABS_MODEL_ID   default eleven_multilingual_v2 (1 credit per character)
//   AUDIO_BATCH_SIZE      optional cap on how many words to generate this run

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

loadDotEnv(path.join(ROOT, '.env.local'));
loadDotEnv(path.join(ROOT, '.env'));

const DRY_RUN = process.argv.includes('--dry-run');
const API_KEY = process.env.ELEVENLABS_API_KEY || process.env.ELEVEN_LABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
const BATCH = Number(process.env.AUDIO_BATCH_SIZE) || Infinity;

if (!API_KEY && !DRY_RUN) {
  console.error('Missing ELEVENLABS_API_KEY (or ELEVEN_LABS_API_KEY) in .env or .env.local.');
  process.exit(1);
}

const AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const manifestPath = path.join(ROOT, 'content', 'audio-manifest.json');
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};

// Every word in every basics category, in page order, each once.
const prisma = new PrismaClient();
const categories = await prisma.basicsCategory.findMany({
  orderBy: { position: 'asc' },
  include: {
    words: {
      orderBy: { position: 'asc' },
      include: { word: { select: { slug: true, arabic: true } } },
    },
  },
});
await prisma.$disconnect();

const seen = new Set();
const all = [];
for (const cat of categories) {
  for (const { word } of cat.words) {
    if (seen.has(word.slug)) continue;
    seen.add(word.slug);
    all.push(word);
  }
}

const hasFile = (slug) =>
  manifest[slug] && fs.existsSync(path.join(AUDIO_DIR, manifest[slug]));
const todo = all.filter((w) => !hasFile(w.slug)).slice(0, BATCH);
const chars = todo.reduce((n, w) => n + w.arabic.length, 0);

console.log(
  `${all.length} basics words in ${categories.length} categories; ` +
    `${all.length - all.filter((w) => !hasFile(w.slug)).length} already have audio.`
);
console.log(
  `To generate: ${todo.length} words, ${chars} characters ` +
    `(about ${chars} credits on ${MODEL_ID}). Voice ${VOICE_ID}.`
);

if (DRY_RUN) {
  for (const w of todo) console.log(`  ${w.slug}  ${w.arabic}`);
  process.exit(0);
}

fs.mkdirSync(AUDIO_DIR, { recursive: true });
let done = 0;
let failed = 0;

for (const w of todo) {
  const filename = `${w.slug}.mp3`;
  try {
    const mp3 = await ttsRequest(w.arabic);
    fs.writeFileSync(path.join(AUDIO_DIR, filename), Buffer.from(mp3));
    manifest[w.slug] = filename;
    done++;
    console.log(`  ✓ ${w.slug}  ${w.arabic}`);
    // Save as we go, so a stopped run keeps what it paid for.
    writeManifest();
    await sleep(300);
  } catch (err) {
    failed++;
    console.error(`  ✗ ${w.slug}  ${err.message}`);
    // A bad key or an empty balance fails every word the same way: stop.
    if (/HTTP (401|402|403)|quota/i.test(err.message)) break;
  }
}

writeManifest();
console.log(`\nDone. Generated ${done}, failed ${failed}. Manifest: content/audio-manifest.json`);
if (failed) process.exitCode = 1;

// ------------------------------------------------------------------

function writeManifest() {
  const sorted = Object.fromEntries(
    Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))
  );
  fs.writeFileSync(manifestPath, JSON.stringify(sorted, null, 2) + '\n');
}

async function ttsRequest(text) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      language_code: 'ar',
      voice_settings: { stability: 0.5, similarity_boost: 0.7, style: 0.0, use_speaker_boost: true },
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText} ${body.slice(0, 200)}`);
  }
  return res.arrayBuffer();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function loadDotEnv(file) {
  if (!fs.existsSync(file)) return;
  const raw = fs.readFileSync(file, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    const [, k, v] = m;
    const value = v.replace(/^['"]|['"]$/g, '');
    if (!process.env[k]) process.env[k] = value;
  }
}
