'use client';

import { PageIntro } from '@/components/PageIntro';
import { WordCard } from '@/components/WordCard';
import type { Word } from '@/types/content';
import { useT } from '@/lib/i18n/t';
import { dict } from '@/lib/i18n/dict';
import { CATEGORY_LABELS } from '../BasicsClient';
import { DoneToggle } from '@/components/DoneToggle';

interface Props {
  categorySlug: string;
  categoryTitle: string;
  words: (Word & { audioSrc: string | null })[];
  next: { slug: string; title: string } | null;
}

export function CategoryClient({ categorySlug, categoryTitle, words, next }: Props) {
  const t = useT();
  const label = CATEGORY_LABELS[categorySlug];
  const displayTitle = label ? t(label) : categoryTitle;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { href: '/basics/', labelKey: 'basics', label: 'Basics' },
          { label: displayTitle },
        ]}
        title={displayTitle}
        meta={t(dict.section.wordsCount)(words.length)}
      />

      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {words.map((w) => (
          <WordCard key={w.slug} word={w} audioSrc={w.audioSrc} />
        ))}
      </div>

      <DoneToggle
        kind="basics"
        slug={categorySlug}
        className="mt-10"
        next={next ? { href: `/basics/${next.slug}/`, label: CATEGORY_LABELS[next.slug] ? t(CATEGORY_LABELS[next.slug]) : next.title } : { href: '/grammar/', label: t({ bn: 'বাক্য গঠন', en: 'Building sentences' }) }}
      />
    </div>
  );
}
