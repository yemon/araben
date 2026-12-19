// Check content/line-study.json against the scenario lines in the database:
// every word of every line has an entry, and each line's roles, meanings and
// drill line up with its words. Exits 1 on a problem.
//   node scripts/check-line-study.mjs
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/line-study.json');
const study = JSON.parse(fs.readFileSync(file, 'utf8'));

// Must match src/lib/lineStudy.ts.
const norm = (s) => s.normalize('NFC').trim().replace(/\s+/g, ' ');
const tokens = (s) => norm(s).split(' ').map((w) => w.replace(/[،.؟!?,:؛]/g, '')).filter(Boolean);
const POS = new Set(['n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj', 'part', 'q', 'num', 'expr', 'name', 'dem', 'intj']);
const FN = new Set(['', 'subj', 'obj', 'pred']);

const problems = [];
const words = new Map(Object.entries(study.words).map(([k, v]) => [norm(k), v]));
const lines = new Map(Object.entries(study.lines).map(([k, v]) => [norm(k), v]));

for (const [w, e] of words) {
  if (!Array.isArray(e) || e.length < 4 || e.length > 6 || !POS.has(e[3])) problems.push(`word ${w}: bad entry`);
  if (e.length === 5) problems.push(`word ${w}: a note needs both English and Bangla`);
}

const db = new PrismaClient();
const turns = await db.scenarioTurn.findMany({ select: { arabic: true, scenario: { select: { slug: true } } } });
await db.$disconnect();

const seen = new Set();
for (const t of turns) {
  const key = norm(t.arabic);
  seen.add(key);
  const toks = tokens(t.arabic);
  for (const w of toks) if (!words.has(w)) problems.push(`${t.scenario.slug}: no entry for "${w}" in "${key}"`);
  const line = lines.get(key);
  if (!line) continue;
  if (line.fn && (line.fn.length !== toks.length || line.fn.some((f) => !FN.has(f)))) problems.push(`${key}: fn needs ${toks.length} roles`);
  for (const i of Object.keys(line.m ?? {})) if (!(Number(i) < toks.length)) problems.push(`${key}: m index ${i} out of range`);
  const d = line.drill;
  if (d) {
    if (toks[d.slot] !== norm(d.options?.[0]?.[0] ?? '')) problems.push(`${key}: drill slot ${d.slot} is "${toks[d.slot]}", options[0] is "${d.options?.[0]?.[0]}"`);
    for (const f of ['en', 'bn', 'tr']) if (!String(d[f]).includes('{}')) problems.push(`${key}: drill ${f} has no {}`);
    if (d.options.length < 2 || d.options.some((o) => o.length !== 4)) problems.push(`${key}: drill options need [ar, tr, en, bn] and at least two`);
  }
}
const unused = [...lines.keys()].filter((k) => !seen.has(k));

const drills = [...lines.values()].filter((l) => l.drill).length;
console.log(`${turns.length} lines, ${words.size} words, ${drills} drills${unused.length ? `, ${unused.length} unused line entries: ${unused.join(' | ')}` : ''}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('OK');
