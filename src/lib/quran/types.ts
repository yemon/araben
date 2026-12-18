// Shapes of the files in public/quran-data/.

export interface QuranPassageMeta {
  id: string;
  title: string;
  ar: string;
  /** Number of ayat. */
  n: number;
}

export interface QuranReciter {
  id: string;
  name: string;
}

export interface QuranIndex {
  passages: QuranPassageMeta[];
  reciters: QuranReciter[];
}

export interface QuranWordData {
  pos: number;
  /** Arabic text of the word. */
  t: string;
  en: string;
  bn: string;
  /** Transliteration; empty when the player derives one. */
  tl: string;
  /** Pause mark after the word, if any. */
  p: string;
  /** Start and end time in the audio, in seconds. */
  s: number;
  e: number;
  /** The reciter stops after this word. */
  stop?: boolean;
}

export interface QuranVerseData {
  /** "2:255" */
  k: string;
  /** Ayah number. */
  n: number;
  /** Start and end time in the audio, in seconds. */
  f: number;
  to: number;
  w: QuranWordData[];
  tr: { en: string; bn: string };
}

export interface QuranPassageData {
  id: string;
  title: string;
  ar: string;
  reciter: string;
  reciterName: string;
  /** Path relative to public/quran-data/. */
  audio: string;
  dur: number;
  trNames: { en: string; bn: string };
  credit: string;
  verses: QuranVerseData[];
}
