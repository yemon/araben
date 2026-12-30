'use client';

import Link from 'next/link';
import { setDone, useDone } from '@/lib/progress';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import { Icon } from './icons';

/**
 * The end of a lesson: "learned it" ticks it off on the home page's
 * journey (lib/progress.ts). Once ticked, it offers the next lesson.
 */

type Kind = 'letter' | 'basics' | 'grammar' | 'scenario' | 'surah';
type Bi = { bn: string; en: string };

const PROMPT: Record<Kind, Bi> = {
  letter: { bn: 'হরফটির নাম, আকার আর আওয়াজ চিনে ফেলেছ?', en: 'Know this letter’s name, shapes and sound?' },
  basics: { bn: 'এই বিষয়ের শব্দগুলো শিখে ফেলেছ?', en: 'Learned the words in this topic?' },
  grammar: { bn: 'অধ্যায়টি পড়ে বুঝেছ?', en: 'Read and understood this chapter?' },
  scenario: { bn: 'কথোপকথনটি বুঝতে পেরেছ?', en: 'Can you follow this conversation?' },
  surah: { bn: 'সূরাটি শব্দে শব্দে পড়ে ফেলেছ?', en: 'Read this surah word by word?' },
};
const L = {
  mark: { bn: 'শিখেছি', en: 'Mark as learned' },
  marked: { bn: 'শেখা হয়েছে', en: 'Learned' },
  undo: { bn: 'টিক তুলে দাও', en: 'Untick' },
  saved: { bn: 'হোম পেজের যাত্রাপথে যোগ হয়েছে।', en: 'Added to your journey on the home page.' },
  hint: { bn: 'টিক দিলে হোম পেজের যাত্রাপথে অগ্রগতি জমবে।', en: 'Ticking it adds to your journey on the home page.' },
  next: { bn: 'পরের পাঠ', en: 'Next lesson' },
};

export function DoneToggle({ kind, slug, next, className = '' }: { kind: Kind; slug: string; next?: { href: string; label: string }; className?: string }) {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';
  const done = !!useDone()[`${kind}:${slug}`];

  return (
    <section
      aria-live="polite"
      className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${done ? 'border-[color:var(--accent)] bg-accent-soft' : 'border-border bg-surface'} ${className}`}
    >
      <div className="min-w-0 flex-1">
        <p className={`font-semibold text-fg ${bn}`}>{t(PROMPT[kind])}</p>
        <p className={`text-sm text-fg-2 ${bn}`}>{done ? t(L.saved) : t(L.hint)}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={done}
          onClick={() => setDone(`${kind}:${slug}`, !done)}
          title={done ? t(L.undo) : undefined}
          className={`btn text-sm ${done ? 'btn-ghost' : 'btn-primary'}`}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <span className={bn}>{done ? t(L.marked) : t(L.mark)}</span>
        </button>
        {done && next && (
          <Link href={next.href} className="btn btn-primary text-sm">
            <span className={bn}>
              {t(L.next)}: {next.label}
            </span>
            <Icon name="chevronRight" size={15} />
          </Link>
        )}
      </div>
    </section>
  );
}
