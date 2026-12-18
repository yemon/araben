'use client';

import Link from 'next/link';
import { PageIntro } from '@/components/PageIntro';
import { useT } from '@/lib/i18n/t';
import type { QuranPassageMeta, QuranReciter } from '@/lib/quran/types';
import { quranFont } from './font';

const L = {
  title: { en: 'Quran, letter by letter', bn: 'হরফে হরফে কুরআন' },
  lead: {
    en: 'Pick a passage and press play: each letter lights up as the reciter says it. Madd letters stretch with a live count, ghunna gets its own colour, and tapping a word breaks it into letters with tajweed notes.',
    bn: 'একটি অংশ বেছে প্লে চাপুন: কারী যে হরফ পড়ছেন সেটি আলো হয়ে ওঠে। মদের হরফ গুনে গুনে টানা হয়, গুন্নাহর আলাদা রঙ, আর কোনো শব্দে ট্যাপ করলে তার প্রতিটি হরফ তাজবীদের ব্যাখ্যাসহ দেখা যায়।',
  },
  ayat: { en: (n: number) => `${n} ${n === 1 ? 'ayah' : 'ayat'}`, bn: (n: number) => `${n} আয়াত` },
  reciters: { en: 'Reciters', bn: 'কারী' },
};

export function QuranIndexClient({
  passages,
  reciters,
}: {
  passages: QuranPassageMeta[];
  reciters: QuranReciter[];
}) {
  const t = useT();
  return (
    <div className={`mx-auto max-w-5xl px-4 py-10 ${quranFont.variable}`}>
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { labelKey: 'quran', label: 'Recitation' },
        ]}
        titleKey={L.title}
        leadKey={L.lead}
      />

      <ol className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {passages.map((p) => (
          <li key={p.id}>
            <Link
              href={`/quran/${p.id}/`}
              className="card card-hover p-5 no-underline text-fg flex items-start justify-between gap-3 h-full"
            >
              <span className="min-w-0">
                <span
                  className="block text-2xl leading-[1.9] text-accent"
                  dir="rtl"
                  lang="ar"
                  style={{ fontFamily: 'var(--font-quran), var(--font-arabic)' }}
                >
                  {p.ar}
                </span>
                <span className="display text-base block" lang="en">
                  {p.title}
                </span>
              </span>
              <span className="chip chip-warm shrink-0">{t(L.ayat)(p.n)}</span>
            </Link>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-sm text-muted">
        {t(L.reciters)}: <span lang="en">{reciters.map((r) => r.name).join(' · ')}</span>
      </p>
    </div>
  );
}
