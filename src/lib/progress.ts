'use client';

/**
 * What a visitor has opened, kept on their device: the home page's journey
 * map turns it into progress, stars and "continue where you left off".
 *
 * Each page is stored once, by its path with a trailing slash, with the time
 * it was first opened. ProgressTracker (in the layout) records every page.
 */
import { useSyncExternalStore } from 'react';

const KEY = 'araben-visits';
export type Visits = Record<string, number>;
const EMPTY: Visits = {};

let cache: Visits | null = null;
const listeners = new Set<() => void>();

function load(): Visits {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    cache = {};
  }
  return cache!;
}

export const normPath = (p: string) => {
  const path = p.split(/[?#]/)[0] || '/';
  return path.endsWith('/') ? path : path + '/';
};

export function recordVisit(path: string) {
  if (typeof window === 'undefined') return;
  const p = normPath(path);
  const v = load();
  if (v[p]) return;
  cache = { ...v, [p]: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Another tab opened a page.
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

/** The pages this visitor has opened (empty on the server). */
export function useVisits(): Visits {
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
