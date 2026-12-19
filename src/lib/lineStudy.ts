/**
 * Word-by-word study for dialogue lines, from content/line-study.json:
 * a dictionary of word forms, plus per-line roles, meanings and swap drills.
 * A line is matched by its exact Arabic, so an edited line simply has no
 * breakdown until the file catches up (scripts/check-line-study.mjs lists
 * the gaps). Re-read when the file changes, like the audio manifest.
 */
import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { LineStudy, StudyWord, WordFn, WordPos } from '@/types/content';

type WordEntry = [string, string, string, WordPos, string?, string?];
type DrillEntry = { slot: number; en: string; bn: string; tr: string; options: [string, string, string, string][] };
type LineEntry = { fn?: (WordFn | '')[]; m?: Record<string, [string, string]>; drill?: DrillEntry };
type StudyFile = { words: Record<string, WordEntry>; lines: Record<string, LineEntry> };

// Also in scripts/check-line-study.mjs.
const norm = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ');
const tokens = (s: string) => norm(s).split(' ').map((w) => w.replace(/[،.؟!?,:؛]/g, '')).filter(Boolean);

const file = path.join(process.cwd(), 'content', 'line-study.json');
let cache: { mtimeMs: number; words: Map<string, WordEntry>; lines: Map<string, LineEntry> } | null = null;

function load() {
  let mtimeMs: number;
  try {
    mtimeMs = fs.statSync(file).mtimeMs;
  } catch {
    return null;
  }
  if (cache?.mtimeMs !== mtimeMs) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as StudyFile;
    cache = {
      mtimeMs,
      words: new Map(Object.entries(data.words).map(([k, v]) => [norm(k), v])),
      lines: new Map(Object.entries(data.lines).map(([k, v]) => [norm(k), v])),
    };
  }
  return cache;
}

/** The breakdown of one line, or undefined if any of its words is missing. */
export function lineStudy(arabic: string): LineStudy | undefined {
  const data = load();
  if (!data) return undefined;
  const toks = tokens(arabic);
  const line = data.lines.get(norm(arabic)) ?? {};
  const words: StudyWord[] = [];
  for (const [i, w] of toks.entries()) {
    const e = data.words.get(w);
    if (!e) return undefined;
    const [transliteration, english, bangla, pos, noteEn, noteBn] = e;
    const m = line.m?.[String(i)];
    const fn = line.fn?.[i];
    words.push({
      arabic: w,
      transliteration,
      english: m ? m[0] : english,
      bangla: m ? m[1] : bangla,
      pos,
      ...(fn ? { fn } : {}),
      ...(noteEn && noteBn ? { note: { en: noteEn, bn: noteBn } } : {}),
    });
  }
  const d = line.drill;
  return {
    words,
    ...(d && d.slot < toks.length
      ? {
          drill: {
            slot: d.slot,
            english: d.en,
            bangla: d.bn,
            transliteration: d.tr,
            options: d.options.map(([a, t, e, b]) => ({ arabic: a, transliteration: t, english: e, bangla: b })),
          },
        }
      : {}),
  };
}
