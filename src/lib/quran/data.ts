// Server-only loader for the letter-by-letter recitation passages. The
// passage files live in public/quran-data/ because the player also fetches
// them in the browser (to switch reciter without a page load); the audio
// they point at sits next to them in public/quran-data/audio/.
import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { QuranIndex, QuranPassageData } from './types';

const dir = path.join(process.cwd(), 'public', 'quran-data');

export async function getQuranIndex(): Promise<QuranIndex> {
  return JSON.parse(await fs.readFile(path.join(dir, 'index.json'), 'utf8'));
}

export async function getQuranPassage(
  id: string,
  reciter: string
): Promise<QuranPassageData | null> {
  // Only ids from the index reach the file system.
  const idx = await getQuranIndex();
  if (!idx.passages.some((p) => p.id === id) || !idx.reciters.some((r) => r.id === reciter)) {
    return null;
  }
  return JSON.parse(await fs.readFile(path.join(dir, `${id}_${reciter}.json`), 'utf8'));
}
