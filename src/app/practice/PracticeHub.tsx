'use client';

import Link from 'next/link';
import { PageIntro } from '@/components/PageIntro';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import { Icon, type IconName } from '@/components/icons';

const GAMES: { href: string; icon: IconName; title: { en: string; bn: string }; body: { en: string; bn: string } }[] = [
  {
    href: '/practice/listen/',
    icon: 'ear',
    title: { en: 'Hear it, find the letter', bn: 'শুনে হরফ চেনো' },
    body: { en: 'Listen, then pick the letter out of look-alikes and sound-alikes.', bn: 'শোনো, তারপর কাছাকাছি হরফগুলোর মধ্য থেকে সঠিকটি বাছো।' },
  },
  {
    href: '/practice/sound-match/',
    icon: 'volume',
    title: { en: 'See it, find the sound', bn: 'হরফ দেখে আওয়াজ চেনো' },
    body: { en: 'Look at a letter and choose the recording that says it.', bn: 'হরফ দেখে তার সঠিক উচ্চারণটি বাছো।' },
  },
  {
    href: '/practice/letters/',
    icon: 'pen',
    title: { en: 'Trace a letter', bn: 'হরফ লেখো' },
    body: { en: 'Write each of the 28 letters, stroke by stroke.', bn: '২৮টি হরফের প্রতিটি ধাপে ধাপে লেখো।' },
  },
  {
    href: '/practice/trace/',
    icon: 'spline',
    title: { en: 'Trace a word', bn: 'শব্দ লেখো' },
    body: { en: 'Join letters into whole words, right to left.', bn: 'হরফ জুড়ে পুরো শব্দ লেখো, ডান থেকে বামে।' },
  },
];

export function PracticeHub() {
  const t = useT();
  const { lang } = useLang();
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { labelKey: 'practice', label: 'Practice' },
        ]}
        titleKey={{ en: 'Games & practice', bn: 'গেম ও অনুশীলন' }}
        leadKey={{ en: 'Short games for the letters: hearing them, reading them and writing them.', bn: 'হরফ নিয়ে ছোট ছোট খেলা: শোনা, পড়া আর লেখা।' }}
      />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {GAMES.map((g) => (
          <Link key={g.href} href={g.href} className="card card-hover flex items-start gap-4 p-4 no-underline text-fg sm:p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon name={g.icon} size={24} />
            </span>
            <span>
              <span className={`block text-lg font-semibold ${lang === 'en' ? '' : 'bn'}`}>{t(g.title)}</span>
              <span className={`mt-1 block text-sm text-fg-2 ${lang === 'en' ? '' : 'bn'}`}>{t(g.body)}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
