'use client';

import Link from 'next/link';
import type { Word } from '@/types/content';
import { AudioButton } from './AudioButton';
import { Icon } from './icons';
import { useLang } from '@/lib/i18n/LangProvider';

/**
 * A word as one row: play, the reading and meaning, and the Arabic on the
 * right where it starts. The whole card opens the word's page; only the play
 * button sits above that link.
 */
export function WordCard({
  word,
  audioSrc,
  compact = false,
}: {
  word: Word;
  audioSrc?: string | null;
  compact?: boolean;
}) {
  const { lang } = useLang();
  // The meaning in the reader's language first, the other one under it.
  const first = lang === 'en' || !word.bangla ? word.english : word.bangla;
  const second = lang === 'en' || !word.bangla ? word.bangla : word.english;
  const firstIsBn = first === word.bangla && !!word.bangla;

  return (
    <article
      className={`card card-hover group relative flex min-w-0 items-center gap-3 ${compact ? 'px-3 py-2.5' : 'px-3.5 py-3 sm:px-4'}`}
      itemScope
      itemType="https://schema.org/DefinedTerm"
    >
      {audioSrc !== undefined && <AudioButton src={audioSrc || null} label={word.transliteration} round className="relative z-10" />}

      <div className="min-w-0 flex-1 leading-snug">
        <Link
          href={`/word/${word.slug}/`}
          className="translit block truncate text-[15px] no-underline after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
          itemProp="alternateName"
        >
          {word.transliteration}
        </Link>
        <div className={`truncate text-[15px] font-medium text-fg ${firstIsBn ? 'bn' : ''}`} lang={firstIsBn ? 'bn' : 'en'} itemProp="description">
          {first}
        </div>
        {second && (
          <div className={`truncate text-[13px] text-muted ${firstIsBn ? '' : 'bn'}`} lang={firstIsBn ? 'en' : 'bn'}>
            {second}
          </div>
        )}
      </div>

      <span
        lang="ar"
        dir="rtl"
        className="ar shrink-0 text-fg"
        itemProp="name"
        style={{ fontSize: compact ? '1.6rem' : '1.95rem', lineHeight: 1.55, fontWeight: 700 }}
      >
        {word.arabic}
      </span>
      <Icon name="chevronRight" size={16} className="-ml-1 text-muted transition-transform group-hover:translate-x-0.5" />
    </article>
  );
}
