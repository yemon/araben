'use client';

import Link from 'next/link';
import { PageIntro } from '@/components/PageIntro';
import { DoneToggle } from '@/components/DoneToggle';
import { ArabicText } from '@/components/ArabicText';
import { useT } from '@/lib/i18n/t';
import { dict } from '@/lib/i18n/dict';
import type { Letter } from '@/types/content';
import { LETTERS, letterForms, letterSyllables, type SyllableSound } from '@/lib/alphabet';
import { PlayButton, SoundHint } from '@/components/Sound';
import { hoverSound, playClip } from '@/lib/alphabetAudio';

const L = {
  hearName: { en: 'Hear the name', bn: 'নাম শোনো' },
  tanweenHead: { en: 'Tanween (an · in · un)', bn: 'তানউইন (আন · ইন · উন)' },
  tanweenBody: {
    en: 'A doubled haraka adds an "n" sound at the end of a word: fatḥatain, kasratain, ḍammatain.',
    bn: 'দুটি হারাকাত শব্দের শেষে একটি "ন" যোগ করে: ফাতহাতাইন, কাসরাতাইন, দাম্মাতাইন।',
  },
  sukunHead: { en: 'Sukūn and shaddah', bn: 'সুকুন ও শাদ্দাহ' },
  sukunBody: {
    en: 'Sukūn leaves the letter without a vowel, closing the syllable before it. Shaddah doubles the letter.',
    bn: 'সুকুনে হরফের কোনো স্বর থাকে না, আগের অক্ষরের সাথে মিশে যায়। শাদ্দাহ হরফকে দ্বিগুণ করে।',
  },
  longHead: { en: 'Long vowels', bn: 'দীর্ঘ স্বর' },
  longBody: {
    en: 'Followed by ا, ي or و, the short vowel is held for two counts.',
    bn: 'পরে ا, ي বা و এলে ছোট স্বরটি দুই মাত্রা টেনে পড়া হয়।',
  },
  shapesHead: { en: 'Shapes in a word', bn: 'শব্দের ভেতরে আকার' },
  shapesBody: {
    en: 'How the letter looks alone, at the start, in the middle and at the end of a word.',
    bn: 'হরফটি একা, শব্দের শুরুতে, মাঝে আর শেষে দেখতে কেমন।',
  },
  shapesBodyNonJoiner: {
    en: 'This letter never joins to the letter after it, so it has only two shapes: alone, and joined from the right.',
    bn: 'এই হরফ পরের হরফের সাথে জোড়ে না, তাই আকার মাত্র দুটি: একা, আর ডান দিক থেকে জোড়া।',
  },
  alone: { en: 'Alone', bn: 'একা' },
  start: { en: 'Start', bn: 'শুরুতে' },
  middle: { en: 'Middle', bn: 'মাঝে' },
  end: { en: 'End', bn: 'শেষে' },
  sound: {
    an: { en: 'fatḥatain', bn: 'ফাতহাতাইন' },
    in: { en: 'kasratain', bn: 'কাসরাতাইন' },
    un: { en: 'ḍammatain', bn: 'দাম্মাতাইন' },
    sukun: { en: 'sukūn', bn: 'সুকুন' },
    shadda: { en: 'shaddah', bn: 'শাদ্দাহ' },
    aa: { en: 'long ā', bn: 'দীর্ঘ আ' },
    ii: { en: 'long ī', bn: 'দীর্ঘ ঈ' },
    uu: { en: 'long ū', bn: 'দীর্ঘ ঊ' },
  } as Record<SyllableSound, { en: string; bn: string }>,
};

interface Props {
  letter: Letter;
  prev: Letter | null;
  next: Letter | null;
}

export function LetterClient({ letter, prev, next }: Props) {
  const t = useT();
  const syllables = letterSyllables(letter);
  const forms = letterForms(letter.arabic);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <SoundHint />
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { href: '/alphabet/', labelKey: 'alphabet', label: 'Alphabet' },
          { label: letter.name },
        ]}
        eyebrow={`${t(dict.alphabet.letterEyebrow)} · ${t(dict.alphabet.letterCount)(
          letter.order,
          LETTERS.length,
        )}`}
      />

      {/* Big letter card */}
      <div className="card p-8 md:p-12 hero-ornament flex flex-col items-center text-center gap-4 mb-10">
        <button
          type="button"
          onClick={() => playClip(`name-${letter.slug}`)}
          {...hoverSound(`name-${letter.slug}`)}
          className="rounded-3xl px-6 transition-transform hover:scale-105"
          aria-label={`${t(L.hearName)}: ${letter.name}`}
        >
          <ArabicText className="!text-[9rem] !leading-none">{letter.arabic}</ArabicText>
        </button>
        <div className="translit text-2xl mt-2 flex items-center gap-2" lang="en">
          {letter.name}
          <PlayButton clip={`name-${letter.slug}`} label={letter.name} />
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-2">
          {letter.category === 'heavy' && (
            <span className="chip chip-warm" lang="en">
              {t(dict.alphabet.heavy)}
            </span>
          )}
          {letter.category === 'guttural' && (
            <span className="chip chip-accent" lang="en">
              {t(dict.alphabet.guttural)}
            </span>
          )}
          {letter.category === 'vowel' && (
            <span className="chip" lang="en">
              {t(dict.alphabet.vowel)}
            </span>
          )}
        </div>
      </div>

      {/* English + Bangla pronunciation cards */}
      <section className="grid md:grid-cols-2 gap-4 mb-10">
        <div className="card p-6">
          <div className="chip chip-accent mb-3" lang="en">
            {t(dict.alphabet.englishHead)}
          </div>
          <p className="text-lg font-serif" lang="en">
            {letter.englishSound}
          </p>
          {letter.englishNote && (
            <p className="text-sm text-fg-2 mt-3 leading-relaxed" lang="en">
              {letter.englishNote}
            </p>
          )}
        </div>
        <div className="card p-6">
          <div className="chip chip-warm mb-3" lang="en">
            {t(dict.alphabet.banglaHead)}
          </div>
          <p className="text-lg bn font-medium" lang="bn">
            {letter.banglaSound}
          </p>
          {letter.banglaNote && (
            <p className="text-sm text-muted mt-3 leading-relaxed bn" lang="bn">
              {letter.banglaNote}
            </p>
          )}
        </div>
      </section>

      {/* Harakāt forms */}
      <section aria-labelledby="harakat" className="mb-10">
        <h2 id="harakat" className="display text-2xl mb-5">
          {t(dict.alphabet.withHarakatHead)}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <HarakatCard
            colour="accent"
            label={t(dict.alphabet.fathaLabel)}
            symbol="ـَ"
            form={letter.fatha}
            clip={`${letter.slug}-fatha`}
          />
          <HarakatCard
            colour="accent-2"
            label={t(dict.alphabet.kasraLabel)}
            symbol="ـِ"
            form={letter.kasra}
            clip={`${letter.slug}-kasra`}
          />
          <HarakatCard
            colour="accent"
            label={t(dict.alphabet.dammaLabel)}
            symbol="ـُ"
            form={letter.damma}
            clip={`${letter.slug}-damma`}
          />
        </div>
      </section>

      {/* Tanween, sukun, shadda and the long vowels */}
      {[
        { id: 'tanween', head: L.tanweenHead, body: L.tanweenBody, sounds: ['an', 'in', 'un'] },
        { id: 'sukun-shadda', head: L.sukunHead, body: L.sukunBody, sounds: ['sukun', 'shadda'] },
        { id: 'long', head: L.longHead, body: L.longBody, sounds: ['aa', 'ii', 'uu'] },
      ].map((g) => {
        const forms = syllables.filter((x) => g.sounds.includes(x.sound));
        if (!forms.length) return null;
        return (
          <section key={g.id} aria-labelledby={g.id} className="mb-10">
            <h2 id={g.id} className="display text-2xl mb-1">
              {t(g.head)}
            </h2>
            <p className="text-fg-2 text-sm mb-5">{t(g.body)}</p>
            <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
              {forms.map((f) => (
                <div
                  key={f.sound}
                  {...hoverSound(`${letter.slug}-${f.sound}`)}
                  className="card card-hover relative p-5 flex flex-col items-center text-center gap-1"
                >
                  <PlayButton clip={`${letter.slug}-${f.sound}`} label={f.english} className="absolute right-2.5 top-2.5 !h-7 !w-7" />
                  <span className="chip !text-[10px] !py-0">{t(L.sound[f.sound])}</span>
                  <ArabicText size="lg" className="!text-6xl !leading-[2] mt-1">
                    {f.arabic}
                  </ArabicText>
                  <div className="translit text-lg" lang="en">
                    "{f.english}"
                  </div>
                  <div className="bn text-sm text-muted" lang="bn">
                    {f.bangla}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {/* Shapes in a word */}
      <section aria-labelledby="shapes" className="mb-10">
        <h2 id="shapes" className="display text-2xl mb-1">
          {t(L.shapesHead)}
        </h2>
        <p className="text-fg-2 text-sm mb-5">{t(forms.initial ? L.shapesBody : L.shapesBodyNonJoiner)}</p>
        <div dir="rtl" className="grid grid-cols-4 gap-3 text-center">
          {(
            [
              [L.alone, forms.isolated],
              [L.start, forms.initial],
              [L.middle, forms.medial],
              [L.end, forms.final],
            ] as const
          ).map(([label, form]) => (
            <div key={label.en} className="card py-4">
              <ArabicText className={`!text-5xl !leading-[1.6] ${form ? '' : 'opacity-25'}`}>{form ?? '—'}</ArabicText>
              <div className="mt-1 text-xs text-muted">{t(label)}</div>
            </div>
          ))}
        </div>
      </section>

      <DoneToggle
        kind="letter"
        slug={letter.slug}
        className="mt-12"
        next={next ? { href: `/alphabet/${next.slug}/`, label: `${t({ bn: next.banglaSound.split(' (')[0], en: next.name })} (${next.arabic})` } : { href: '/practice/listen/', label: t({ bn: 'শুনে হরফ চেনো', en: 'Hear it, find the letter' }) }}
      />

      {/* Prev/next navigation */}
      <nav
        className="mt-12 flex items-center justify-between gap-3"
        aria-label="Letter navigation"
      >
        {prev ? (
          <Link
            href={`/alphabet/${prev.slug}/`}
            className="btn btn-ghost text-sm flex-1 md:flex-initial"
          >
            <span aria-hidden>←</span>
            <span className="flex flex-col items-start leading-tight">
              <span className="text-[10px] text-muted uppercase tracking-wider">
                {t(dict.alphabet.prev)}
              </span>
              <span>
                <span lang="ar" dir="rtl" className="ar font-normal !text-lg">
                  {prev.arabic}
                </span>{' '}
                <span lang="en">{prev.name}</span>
              </span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/alphabet/${next.slug}/`}
            className="btn btn-ghost text-sm flex-1 md:flex-initial"
          >
            <span className="flex flex-col items-end leading-tight">
              <span className="text-[10px] text-muted uppercase tracking-wider">
                {t(dict.alphabet.next)}
              </span>
              <span>
                <span lang="en">{next.name}</span>{' '}
                <span lang="ar" dir="rtl" className="ar font-normal !text-lg">
                  {next.arabic}
                </span>
              </span>
            </span>
            <span aria-hidden>→</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

function HarakatCard({
  colour,
  label,
  symbol,
  form,
  clip,
}: {
  colour: 'accent' | 'accent-2';
  label: string;
  symbol: string;
  form: { arabic: string; english: string; bangla: string };
  clip: string;
}) {
  return (
    <div {...hoverSound(clip)} className="card card-hover p-6 flex flex-col items-center text-center gap-2 relative overflow-hidden">
      <PlayButton clip={clip} label={form.english} className="absolute top-3 left-3" />
      <span
        className="absolute top-3 right-3 chip"
        style={{
          background:
            colour === 'accent' ? 'var(--accent-soft)' : 'var(--accent-2-soft)',
          color: colour === 'accent' ? 'var(--accent)' : 'var(--accent-2)',
          borderColor: 'transparent',
        }}
      >
        <ArabicText className="!text-base !leading-none">{symbol}</ArabicText>
        <span lang="en">{label}</span>
      </span>
      <ArabicText size="lg" className="!text-7xl !leading-[1.9] mt-6">
        {form.arabic}
      </ArabicText>
      <div className="translit text-lg" lang="en">
        "{form.english}"
      </div>
      <div className="bn text-lg text-muted" lang="bn">
        {form.bangla}
      </div>
    </div>
  );
}
