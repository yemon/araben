'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { PageIntro } from '@/components/PageIntro';
import { ArabicText } from '@/components/ArabicText';
import { PlayButton, SoundHint, SpeakerIcon } from '@/components/Sound';
import { useT } from '@/lib/i18n/t';
import { dict } from '@/lib/i18n/dict';
import { hoverSound, preloadClips } from '@/lib/alphabetAudio';
import {
  LETTERS,
  BASIC_HARAKAT,
  OTHER_MARKS,
  LONG_VOWELS,
  EXTRA_LETTERS,
  NON_CONNECTORS,
  letterForms,
} from '@/lib/alphabet';

const L = {
  hoverTip: {
    en: 'Rest the mouse on any card to hear it, or tap the speaker.',
    bn: 'যেকোনো কার্ডের ওপর মাউস রাখলেই শুনবে, অথবা স্পিকারে চাপো।',
  },
  extraHead: { en: 'More letters you will meet', bn: 'আরও যে হরফগুলো দেখবে' },
  extraBody: {
    en: 'Not among the 28, but on almost every page: the hamzah, the round tā’, the short alif, lām-alif and the alif with maddah.',
    bn: '২৮টির মধ্যে নেই, কিন্তু প্রায় প্রতিটি পাতায় আছে: হামযা, গোল তা, আলিফ মাকসুরা, লাম-আলিফ আর মাদ্দাসহ আলিফ।',
  },
  shapesHead: { en: 'Letters change shape', bn: 'হরফ আকার বদলায়' },
  shapesBody: {
    en: 'Arabic is joined-up writing, so most letters have four shapes: alone, at the start, in the middle and at the end of a word. Six letters never join to the next one, so they only have two.',
    bn: 'আরবি জোড়া লেখা, তাই বেশিরভাগ হরফের চারটি আকার: একা, শব্দের শুরুতে, মাঝে আর শেষে। ছয়টি হরফ পরের হরফের সাথে জোড়ে না, তাই ওদের আকার মাত্র দুটি।',
  },
  alone: { en: 'Alone', bn: 'একা' },
  start: { en: 'Start', bn: 'শুরুতে' },
  middle: { en: 'Middle', bn: 'মাঝে' },
  end: { en: 'End', bn: 'শেষে' },
  nonJoiners: { en: 'Never join forward:', bn: 'পরের হরফের সাথে জোড়ে না:' },
  example: { en: 'e.g.', bn: 'যেমন' },
};

export function AlphabetClient() {
  const t = useT();

  // The letter names first: they are what a hover asks for most.
  useEffect(() => {
    preloadClips(LETTERS.map((l) => `name-${l.slug}`));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SoundHint />
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { labelKey: 'alphabet', label: 'Alphabet' },
        ]}
        eyebrow={t(dict.alphabet.subtitle)}
        titleKey={dict.alphabet.title}
        leadKey={dict.alphabet.lead}
      />
      <p className="-mt-4 mb-10 flex items-center gap-2 text-sm text-muted">
        <SpeakerIcon className="h-4 w-4 text-accent" />
        <span>{t(L.hoverTip)}</span>
      </p>

      {/* Harakāt explainer */}
      <section aria-labelledby="harakat" className="mb-16">
        <h2 id="harakat" className="display text-2xl mb-2">
          {t(dict.alphabet.harakatHead)}
        </h2>
        <p className="text-fg-2 read-body mb-6">{t(dict.alphabet.harakatBody)}</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {BASIC_HARAKAT.map((h) => (
            <div key={h.id} {...hoverSound(`ba-${h.id}`)} className="card card-hover relative p-6 text-center flex flex-col items-center gap-2">
              <PlayButton clip={`ba-${h.id}`} label={h.example} className="absolute right-3 top-3" />
              <ArabicText size="lg" className="!text-5xl">
                {h.example}
              </ArabicText>
              <div className="translit text-lg" lang="en">
                {h.example} → "{h.sound}"
              </div>
              <div className="text-sm font-medium mt-2" lang="en">
                {h.name}
              </div>
              <div className="bn text-sm text-muted" lang="bn">
                {h.banglaName} — {h.bangla}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 28 letters grid */}
      <section aria-labelledby="letters" className="mb-16">
        <h2 id="letters" className="display text-2xl mb-6">
          {t(dict.alphabet.lettersHead)}
        </h2>
        <div dir="rtl" className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {LETTERS.map((l) => (
            <Link
              key={l.slug}
              href={`/alphabet/${l.slug}/`}
              dir="ltr"
              {...hoverSound(`name-${l.slug}`)}
              className="card card-hover relative p-5 no-underline text-fg flex flex-col items-center text-center gap-1.5"
            >
              <PlayButton clip={`name-${l.slug}`} label={l.name} className="absolute right-2.5 top-2.5 !h-7 !w-7" />
              <div className="chip !text-[10px] !py-0 mb-1" lang="en">
                {String(l.order).padStart(2, '0')}
              </div>
              <ArabicText size="lg" className="!text-5xl">
                {l.arabic}
              </ArabicText>
              <div className="translit text-sm mt-1" lang="en">
                {l.name}
              </div>
              <div className="text-xs text-fg-2" lang="en">
                {l.englishSound}
              </div>
              <div className="bn text-xs text-muted" lang="bn">
                {l.banglaSound}
              </div>
              {l.category === 'heavy' && (
                <span className="chip chip-warm !text-[10px] mt-1" lang="en">
                  {t(dict.alphabet.heavy)}
                </span>
              )}
              {l.category === 'guttural' && (
                <span className="chip chip-accent !text-[10px] mt-1" lang="en">
                  {t(dict.alphabet.guttural)}
                </span>
              )}
              {l.category === 'vowel' && (
                <span className="chip !text-[10px] mt-1" lang="en">
                  {t(dict.alphabet.vowel)}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Other marks, each on a real letter so it can be seen and heard. */}
      <section aria-labelledby="marks" className="mb-16">
        <h2 id="marks" className="display text-2xl mb-2">
          {t(dict.alphabet.otherMarksHead)}
        </h2>
        <p className="text-fg-2 read-body mb-6">{t(dict.alphabet.otherMarksBody)}</p>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {OTHER_MARKS.map((m) => (
            <div key={m.id} {...hoverSound(m.clip)} className="card card-hover relative p-5 flex flex-col items-center text-center gap-1">
              <PlayButton clip={m.clip} label={m.name} className="absolute right-2.5 top-2.5 !h-7 !w-7" />
              <ArabicText size="lg" className="!text-5xl !leading-[1.9]">
                {m.example}
              </ArabicText>
              <div className="text-sm font-medium mt-1" lang="en">
                {m.name}
              </div>
              <div className="bn text-xs text-muted" lang="bn">
                {m.banglaName}
              </div>
              <div className="text-xs text-fg-2 mt-1" lang="en">
                {m.english}
              </div>
              <div className="bn text-xs text-muted" lang="bn">
                {m.bangla}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Long vowels */}
      <section aria-labelledby="madd" className="mb-16">
        <h2 id="madd" className="display text-2xl mb-2">
          {t(dict.alphabet.longVowelsHead)}
        </h2>
        <p className="text-fg-2 read-body mb-6">{t(dict.alphabet.longVowelsBody)}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {LONG_VOWELS.map((v) => (
            <div key={v.clip} {...hoverSound(v.clip)} className="card card-hover relative p-6 text-center flex flex-col items-center gap-1.5">
              <PlayButton clip={v.clip} label={v.example} className="absolute right-3 top-3" />
              <ArabicText size="lg" className="!text-5xl">
                {v.arabic}
              </ArabicText>
              <div className="translit text-sm mt-1" lang="en">
                {v.english}
              </div>
              <div className="bn text-sm text-muted" lang="bn">
                {v.bangla}
              </div>
              <div className="mt-2 flex items-baseline gap-2 text-sm text-fg-2">
                <span>{t(L.example)}</span>
                <ArabicText className="!text-2xl">{v.example}</ArabicText>
                <span className="translit">{v.exampleSound}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Letters outside the 28 */}
      <section aria-labelledby="extra" className="mb-16">
        <h2 id="extra" className="display text-2xl mb-2">
          {t(L.extraHead)}
        </h2>
        <p className="text-fg-2 read-body mb-6">{t(L.extraBody)}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {EXTRA_LETTERS.map((x) => (
            <div key={x.id} {...hoverSound(x.clip)} className="card card-hover relative p-5 flex flex-col items-center text-center gap-1">
              <PlayButton clip={x.clip} label={x.name} className="absolute right-2.5 top-2.5 !h-7 !w-7" />
              <ArabicText size="lg" className="!text-5xl">
                {x.arabic}
              </ArabicText>
              <div className="text-sm font-medium mt-1" lang="en">
                {x.name}
              </div>
              <div className="bn text-xs text-muted" lang="bn">
                {x.banglaName}
              </div>
              <p className="mt-1 text-xs text-fg-2" lang="en">
                {x.english}
              </p>
              <p className="bn text-xs text-muted" lang="bn">
                {x.bangla}
              </p>
              <div className="mt-auto pt-2 text-xs text-muted">
                {t(L.example)} <ArabicText className="!text-xl text-fg">{x.example}</ArabicText>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Letter shapes */}
      <section aria-labelledby="shapes" className="mb-16">
        <h2 id="shapes" className="display text-2xl mb-2">
          {t(L.shapesHead)}
        </h2>
        <p className="text-fg-2 read-body mb-6">{t(L.shapesBody)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {['ب', 'ع', 'ه', 'د'].map((c) => {
            const f = letterForms(c);
            const cells: [string, string | null][] = [
              [t(L.alone), f.isolated],
              [t(L.start), f.initial],
              [t(L.middle), f.medial],
              [t(L.end), f.final],
            ];
            return (
              <div key={c} className="card p-4">
                <div dir="rtl" className="grid grid-cols-4 gap-2 text-center">
                  {cells.map(([label, form]) => (
                    <div key={label} className="rounded-xl bg-surface-2 py-2">
                      <ArabicText className={`!text-4xl !leading-[1.7] ${form ? '' : 'opacity-25'}`}>{form ?? '—'}</ArabicText>
                      <div className="text-[11px] text-muted">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-fg-2">
          {t(L.nonJoiners)}{' '}
          <ArabicText className="!text-2xl tracking-[0.4em]">{[...NON_CONNECTORS].join(' ')}</ArabicText>
        </p>
      </section>

      {/* Practice */}
      <section aria-labelledby="practice">
        <div className="card p-6">
          <div className="chip chip-warm mb-3" lang="en">
            ◆ {t(dict.alphabet.practiceHead)}
          </div>
          <h2 id="practice" className="display text-xl mb-2">
            {t(dict.alphabet.practiceHead)}
          </h2>
          <p className="text-fg-2 read-body">{t(dict.alphabet.practiceBody)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/practice/listen/" className="btn btn-primary text-sm">
              {t({ en: '🎧 Hear it, find the letter', bn: '🎧 শুনে হরফ চেনো' })}
            </Link>
            <Link href="/practice/sound-match/" className="btn btn-ghost text-sm">
              {t({ en: '👀 See it, find the sound', bn: '👀 হরফ দেখে আওয়াজ চেনো' })}
            </Link>
            <Link href="/practice/letters/" className="btn btn-ghost text-sm">
              {t({ en: '✍️ Trace a letter', bn: '✍️ হরফ লেখো' })}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
