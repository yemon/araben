'use client';

import { PageIntro } from '@/components/PageIntro';
import { SoundHint } from '@/components/Sound';
import { LetterQuiz } from './LetterQuiz';

type Bi = { en: string; bn: string };

/** The frame of a game page: heading, then the game. */
export function GamePage({ title, lead, crumb, children }: { title: Bi; lead: Bi; crumb: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <SoundHint />
      <PageIntro
        compact
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { href: '/practice/', labelKey: 'practice', label: 'Practice' },
          { label: crumb },
        ]}
        titleKey={title}
        leadKey={lead}
      />
      {children}
    </div>
  );
}

export function ListenGame() {
  return (
    <GamePage
      crumb="Hear it, find the letter"
      title={{ en: 'Hear it, find the letter', bn: 'শুনে হরফ চেনো' }}
      lead={{
        en: 'Listen to a letter and pick it out. Wrong choices are letters that sound or look alike, so your ear and eye both get trained.',
        bn: 'একটি হরফের আওয়াজ শোনো, তারপর সেটি বেছে নাও। ভুল বিকল্পগুলো শুনতে বা দেখতে কাছাকাছি হরফ, তাই কান আর চোখ দুটোরই অনুশীলন হয়।',
      }}
    >
      <LetterQuiz mode="listen" />
    </GamePage>
  );
}

export function MatchGame() {
  return (
    <GamePage
      crumb="See it, find the sound"
      title={{ en: 'See it, find the sound', bn: 'হরফ দেখে আওয়াজ চেনো' }}
      lead={{
        en: 'A letter is shown. Tap each recording to hear it, pick the one that belongs to the letter, then check.',
        bn: 'একটি হরফ দেখানো হবে। প্রতিটি আওয়াজে চেপে শোনো, হরফের সাথে মেলে এমনটি বাছো, তারপর মিলিয়ে দেখো।',
      }}
    >
      <LetterQuiz mode="match" />
    </GamePage>
  );
}
