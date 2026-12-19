'use client';

import Link from 'next/link';
import { ArabicText } from '@/components/ArabicText';
import { GamePage } from '@/components/games/GamePage';
import { LETTERS } from '@/lib/alphabet';
import { hoverSound } from '@/lib/alphabetAudio';

export function LettersClient() {
  return (
    <GamePage
      crumb="Trace a letter"
      title={{ en: 'Trace a letter', bn: 'হরফ লেখো' }}
      lead={{
        en: 'Pick a letter and trace it stroke by stroke: start on the numbered dot and follow the arrow.',
        bn: 'একটি হরফ বাছো আর ধাপে ধাপে ট্রেস করো: নম্বরওয়ালা বিন্দু থেকে শুরু করে তীর ধরে এগোও।',
      }}
    >
      <div dir="rtl" className="grid grid-cols-4 gap-2.5 sm:grid-cols-7">
        {LETTERS.map((l) => (
          <Link
            key={l.slug}
            href={`/practice/trace/letter-${l.slug}/`}
            {...hoverSound(`name-${l.slug}`)}
            className="card card-hover flex flex-col items-center py-3 no-underline text-fg"
          >
            <ArabicText className="!text-4xl !leading-[1.6]">{l.arabic}</ArabicText>
            <span className="translit text-[11px]" dir="ltr">{l.name}</span>
          </Link>
        ))}
      </div>
    </GamePage>
  );
}
