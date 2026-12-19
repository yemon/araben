'use client';

import { playClip, unlockSound, useSoundBlocked } from '@/lib/alphabetAudio';
import { useT } from '@/lib/i18n/t';

const L = {
  play: { en: 'Play sound', bn: 'শোনো' },
  blocked: { en: 'Your browser held back the sound. Click once to turn it on — then just hover.', bn: 'ব্রাউজার শব্দ আটকে রেখেছে। একবার ক্লিক করো — তারপর শুধু মাউস রাখলেই শুনবে।' },
  turnOn: { en: 'Turn sound on', bn: 'শব্দ চালু করো' },
};

export function SpeakerIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

/** A round play button; safe inside a link (it doesn't follow it). */
export function PlayButton({ clip, label, className = '' }: { clip: string; label?: string; className?: string }) {
  const t = useT();
  return (
    <button
      type="button"
      aria-label={label ? `${t(L.play)}: ${label}` : t(L.play)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        playClip(clip);
      }}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent transition-transform hover:scale-110 active:scale-95 ${className}`}
    >
      <SpeakerIcon />
    </button>
  );
}

/** Shown only after the browser refused a hover's sound. */
export function SoundHint() {
  const t = useT();
  const blocked = useSoundBlocked();
  if (!blocked) return null;
  return (
    <div className="fixed inset-x-0 z-50 flex justify-center px-4" style={{ bottom: 'calc(var(--bnav) + 1rem)' }}>
      <div className="flex max-w-xl items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-xl">
        <SpeakerIcon className="h-5 w-5 shrink-0 text-accent" />
        <p className="text-sm text-fg-2">{t(L.blocked)}</p>
        <button type="button" className="btn btn-primary shrink-0 text-sm" onClick={unlockSound}>
          {t(L.turnOn)}
        </button>
      </div>
    </div>
  );
}
