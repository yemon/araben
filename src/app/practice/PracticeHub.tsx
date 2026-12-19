'use client';

import Link from 'next/link';
import { PageIntro } from '@/components/PageIntro';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';

const GAMES = [
  {
    href: '/practice/listen/',
    icon: '🎧',
    title: { en: 'Hear it, find the letter', bn: 'শুনে হরফ চেনো' },
    body: { en: 'Listen, then pick the letter out of look-alikes and sound-alikes.', bn: 'শোনো, তারপর কাছাকাছি হরফগুলোর মধ্য থেকে সঠিকটি বাছো।' },
  },
  {
    href: '/practice/sound-match/',
    icon: '👀',
    title: { en: 'See it, find the sound', bn: 'হরফ দেখে আওয়াজ চেনো' },
    body: { en: 'Look at a letter and choose the recording that says it.', bn: 'হরফ দেখে তার সঠিক উচ্চারণটি বাছো।' },
  },
  {
    href: '/practice/letters/',
    icon: '✍️',
    title: { en: 'Trace a letter', bn: 'হরফ লেখো' },
    body: { en: 'Write each of the 28 letters, stroke by stroke.', bn: '২৮টি হরফের প্রতিটি ধাপে ধাপে লেখো।' },
  },
  {
    href: '/practice/trace/',
    icon: '🖊️',
    title: { en: 'Trace a word', bn: 'শব্দ লেখো' },
    body: { en: 'Join letters into whole words, right to left.', bn: 'হরফ জুড়ে পুরো শব্দ লেখো, ডান থেকে বামে।' },
  },
];

export function PracticeHub() {
  const t = useT();
  const { lang } = useLang();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { labelKey: 'practice', label: 'Practice' },
        ]}
        titleKey={{ en: 'Games & practice', bn: 'গেম ও অনুশীলন' }}
        leadKey={{ en: 'Short games for the letters: hearing them, reading them and writing them.', bn: 'হরফ নিয়ে ছোট ছোট খেলা: শোনা, পড়া আর লেখা।' }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {GAMES.map((g) => (
          <Link key={g.href} href={g.href} className="card card-hover flex gap-4 p-5 no-underline text-fg">
            <span className="text-4xl" aria-hidden>
              {g.icon}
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
