'use client';

/**
 * What a learner has finished, kept on their device. The home page's
 * journey turns it into progress, stars and the next lesson.
 *
 * Nothing counts just for being opened: an item is done when the learner
 * ticks "learned" (DoneToggle, at the end of a letter, topic, chapter,
 * conversation or surah, or in the journey's checklist), or when they
 * finish something that proves it (tracing a letter).
 *
 * Ids: letter:<slug>, trace:<slug>, basics:<slug>, grammar:<slug>,
 * scenario:<slug>, surah:<slug>. Each maps to the time it was done.
 */
import { useSyncExternalStore } from 'react';

const KEY = 'araben-done';
export type Done = Record<string, number>;
const EMPTY: Done = {};

let cache: Done | null = null;
const listeners = new Set<() => void>();

function load(): Done {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    cache = {};
  }
  return cache!;
}

export function setDone(id: string, on: boolean) {
  if (typeof window === 'undefined') return;
  const cur = load();
  if (!!cur[id] === on) return;
  const next = { ...cur };
  if (on) next[id] = Date.now();
  else delete next[id];
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Done in another tab.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}

/** Everything done so far (empty on the server). */
export function useDone(): Done {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

/** A number another feature keeps in localStorage (a game's best score…). */
export function readNumber(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
export function readList(key: string): unknown[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
