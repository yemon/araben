'use client';

/**
 * The alphabet's recorded sounds (public/audio/alphabet, made by
 * scripts/generate-alphabet-audio.mjs) and one shared player for them.
 *
 * Clip ids: name-<slug> (the letter's name), <slug>-<sound> (the letter with
 * a haraka, see SOUNDS) and x-<id> for the extra letters.
 *
 * Browsers only let a page start sound after the visitor has clicked or
 * tapped it once. Hovering doesn't count, so the first hover on a freshly
 * loaded page can be refused: useSoundBlocked() turns true then, for a page
 * to offer a one-click "turn sound on".
 */
import { useSyncExternalStore } from 'react';

export const SOUNDS = ['fatha', 'kasra', 'damma', 'an', 'in', 'un', 'sukun', 'shadda', 'aa', 'ii', 'uu'] as const;
export type Sound = (typeof SOUNDS)[number];

/** Alif carries no sukun or shadda of its own; every other letter has all. */
export const hasClip = (slug: string, sound: Sound) => !(slug === 'alif' && (sound === 'sukun' || sound === 'shadda'));
export const clipUrl = (id: string) => `/audio/alphabet/${id}.mp3`;

let current: HTMLAudioElement | null = null;
const cache = new Map<string, HTMLAudioElement>();
let blocked = false;
const listeners = new Set<() => void>();
const setBlocked = (b: boolean) => {
  if (blocked === b) return;
  blocked = b;
  listeners.forEach((l) => l());
};

function element(id: string) {
  let a = cache.get(id);
  if (!a) {
    a = new Audio(clipUrl(id));
    a.preload = 'auto';
    cache.set(id, a);
  }
  return a;
}

/** Load clips ahead of time, so the first hover plays without a wait. */
export function preloadClips(ids: string[]) {
  if (typeof window === 'undefined') return;
  ids.forEach(element);
}

/** Play a clip from its start, stopping whatever was playing. */
export function playClip(id: string): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  const a = element(id);
  if (current && current !== a) current.pause();
  current = a;
  try {
    a.currentTime = 0;
  } catch {}
  return a.play().then(
    () => {
      setBlocked(false);
      return true;
    },
    (e: unknown) => {
      if (e instanceof DOMException && e.name === 'NotAllowedError') setBlocked(true);
      return false;
    },
  );
}

export function stopClip() {
  current?.pause();
}

/** Called from a click: the click itself allows sound from then on. */
export function unlockSound() {
  setBlocked(false);
  const a = new Audio();
  a.play().catch(() => {});
}

export function useSoundBlocked() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => blocked,
    () => false,
  );
}

/**
 * Props that make an element speak when a mouse rests on it (a short delay,
 * so sweeping across a grid doesn't fire every card). Touch has no hover:
 * pair this with a visible play button.
 */
// One pointer hovers one thing at a time, so one timer serves every card.
let hoverTimer: ReturnType<typeof setTimeout> | null = null;
// Scrolling slides cards under a resting pointer; those aren't hovers.
let lastScroll = 0;
if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true, capture: true });
}
export function hoverSound(id: string) {
  return {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse' || performance.now() - lastScroll < 350) return;
      if (hoverTimer) clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => playClip(id), 110);
    },
    onPointerLeave: () => {
      if (hoverTimer) clearTimeout(hoverTimer);
      hoverTimer = null;
    },
  };
}
