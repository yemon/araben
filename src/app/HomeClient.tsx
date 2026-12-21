'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/icons';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import { hoverSound, playClip } from '@/lib/alphabetAudio';
import { rememberKidsFrom } from '@/lib/kids/lock';
import type { Word } from '@/types/content';

/**
 * The home page shows the site by doing what it does, a little of each:
 * the Arabic a Bangla speaker already knows (the hero), the four steps from
 * the alphabet to a real conversation with a working sample of each, the
 * Quran word by word, a root family, the games and the kids' corner.
 *
 * One thing moves on its own: the hero's word pair, which steps through a
 * few words until the visitor picks one (never with reduced motion).
 */

interface Stats {
  words: number;
  surahs: number;
  scenarios: number;
  roots: number;
  basicsCategories: number;
  verses: number;
  hidden: number;
}
type Bridge = { bangla: string; arabic: string; transliteration: string; meaningBn: string; meaningEn: string };
type Featured = Pick<Word, 'slug' | 'arabic' | 'transliteration' | 'english' | 'bangla'>;

interface Props {
  stats: Stats;
  featuredWords: Featured[];
  bridge: Bridge[];
  coverage: { n: number; pct: number }[];
  family: { arabic: string; meaning: string; note: string }[];
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => BN_DIGITS[+d]);

const L = {
  h1: { bn: 'বাংলায় আরবি শেখো, প্রথম হরফ থেকে কুরআন পর্যন্ত', en: 'Learn Arabic in Bangla, from the first letter to the Quran' },
  lead: {
    bn: 'উচ্চারণসহ বর্ণমালা, বাংলার সঙ্গে মিলিয়ে ব্যাকরণ, বাস্তব কথোপকথনের ভিডিও আর শব্দে শব্দে কুরআন। সব এক জায়গায়, বিনামূল্যে।',
    en: 'The alphabet with native audio, grammar explained against Bangla, real conversations on video, and the Quran word by word. All in one place, free.',
  },
  ctaStart: { bn: 'বর্ণমালা দিয়ে শুরু করো', en: 'Start with the alphabet' },
  ctaWatch: { bn: 'একটি কথোপকথন দেখো', en: 'Watch a conversation' },
  search: { bn: 'যেকোনো শব্দ খোঁজো: বাংলা, ইংরেজি বা আরবিতে', en: 'Look up any word in Bangla, English or Arabic' },
  searchBtn: { bn: 'খোঁজো', en: 'Search' },
  bridgeTitle: { bn: 'এই আরবি শব্দগুলো তুমি আগে থেকেই জানো', en: 'Arabic words you already know' },
  bridgeMeaning: { bn: (tr: string, m: string) => `আরবিতে ${tr}, অর্থ ${m}`, en: (tr: string, m: string) => `${tr} in Arabic, meaning ${m}` },
  bridgeMore: {
    bn: (n: number) => `বাংলায় এমন ${bnNum(n)}টি শব্দ এসেছে আরবি থেকে। সবগুলো দেখো`,
    en: (n: number) => `${n} everyday Bangla words came from Arabic. See them all`,
  },
  pickWord: { bn: 'শব্দ বাছো', en: 'Pick a word' },

  pathH: { bn: 'কোথা থেকে শুরু করবে', en: 'Where to start' },
  pathLead: {
    bn: 'চারটি ধাপ, প্রতিটি আগেরটির ওপর দাঁড়িয়ে। যেখান থেকে খুশি শুরু করতে পারো।',
    en: 'Four steps, each building on the one before. Start wherever suits you.',
  },
  s1: { bn: 'বর্ণমালা', en: 'The alphabet' },
  s1d: { bn: '২৮টি হরফ, প্রতিটির সব হরকত, নেটিভ উচ্চারণে। হরফে চাপ দিয়ে শোনো।', en: 'All 28 letters with every vowel mark, in a native voice. Tap a letter to hear it.' },
  s1l: { bn: 'বর্ণমালা খোলো', en: 'Open the alphabet' },
  s2: { bn: 'ব্যাকরণ', en: 'Grammar' },
  s2d: {
    bn: 'আরবি বাক্যে বর্তমান কালে “হওয়া” ক্রিয়া লাগে না, ঠিক বাংলার মতো। এমন মিলগুলো ধরে ব্যাকরণ শেখো।',
    en: 'Like Bangla, an Arabic sentence needs no “to be” in the present. Grammar is taught through likenesses like this one.',
  },
  s2l: { bn: 'ব্যাকরণের ম্যাপ', en: 'See the grammar map' },
  subj: { bn: 'কর্তা', en: 'subject' },
  pred: { bn: 'বিধেয়', en: 'predicate' },
  s3: { bn: 'দৈনন্দিন শব্দ', en: 'Everyday words' },
  s3d: { bn: (n: number) => `${bnNum(n)}টি বিষয়ে সাজানো দরকারি শব্দ ও বাক্য, প্রতিটির উচ্চারণসহ।`, en: (n: number) => `Useful words and phrases in ${n} topics, each with audio.` },
  s3l: { bn: 'শব্দগুলো দেখো', en: 'Browse the words' },
  s4: { bn: 'বাস্তব কথোপকথন', en: 'Real conversations' },
  s4d: {
    bn: (n: number) => `রেস্তোরাঁ, ট্যাক্সি, হোটেলের মতো ${bnNum(n)}টি পরিস্থিতির ছোট ভিডিও। প্রতিটি লাইন শব্দ ধরে ভেঙে দেখানো হয়।`,
    en: (n: number) => `${n} short videos set in a restaurant, a taxi, a hotel and more. Every line is broken down word by word.`,
  },
  s4l: { bn: 'কথোপকথনগুলো দেখো', en: 'See the conversations' },

  quranH: { bn: 'কুরআন, বুঝে বুঝে', en: 'The Quran, with understanding' },
  quranLead: {
    bn: 'প্রতিটি শব্দের নিচে তার অর্থ। পড়তে পড়তে শব্দগুলো চেনা হয়ে যায়।',
    en: 'The meaning sits under every word, so the words become familiar as you read.',
  },
  surahs: { bn: 'শব্দে শব্দে সূরা', en: 'Surahs word by word' },
  surahsD: { bn: (s: number) => `${bnNum(s)}টি সূরার প্রতিটি শব্দের বাংলা ও ইংরেজি অর্থ`, en: (s: number) => `Every word of ${s} surahs in Bangla and English` },
  recite: { bn: 'হরফে হরফে তিলাওয়াত', en: 'Recitation, letter by letter' },
  reciteD: { bn: 'তিলাওয়াতের সঙ্গে প্রতিটি হরফ আলোকিত হয়, তাজবিদের রঙসহ', en: 'Each letter lights up as it is recited, with tajweed colours' },
  q500: { bn: 'সবচেয়ে বেশি আসা ৫০০ শব্দ', en: 'The 500 most common words' },
  q500D: { bn: 'অডিও, ফ্ল্যাশকার্ড আর তোমার অগ্রগতিসহ', en: 'With audio, flashcards and your progress' },
  coverH: { bn: 'কত শব্দে কুরআনের কতটা', en: 'How few words cover how much' },
  coverRow: { bn: (n: number) => `${bnNum(n)} শব্দ`, en: (n: number) => `${n} words` },
  coverNote: {
    bn: 'কুরআনের মোট ৭৭,৪২৯টি শব্দের কত শতাংশ এই শব্দগুলো দিয়ে গঠিত।',
    en: 'Share of the Quran’s 77,429 words made up of these words.',
  },

  rootsH: { bn: 'একটি মূল, একটি শব্দ-পরিবার', en: 'One root, a family of words' },
  rootsD: {
    bn: 'বেশিরভাগ আরবি শব্দ তিন হরফের একটি মূল থেকে তৈরি। {root} মানে লেখা; এর থেকেই বই, লেখক, অফিস, লাইব্রেরি। মূল চিনলে নতুন শব্দের অর্থ আন্দাজ করা যায়।',
    en: 'Most Arabic words grow from a three-letter root. {root} means writing, and from it come book, writer, office and library. Know the root and you can guess new words.',
  },
  rootsL: { bn: (n: number) => `${bnNum(n)}টি মূল-শব্দের পরিবার দেখো`, en: (n: number) => `Explore ${n} root families` },
  rootLabel: { bn: 'লেখা', en: 'writing' },

  playH: { bn: 'খেলে খেলে অনুশীলন', en: 'Practise by playing' },
  playD: { bn: 'ছোট খেলায় হরফ শোনা, চেনা আর লেখা।', en: 'Short games for hearing, reading and writing the letters.' },
  g1: { bn: 'শুনে হরফ চেনো', en: 'Hear it, find the letter' },
  g2: { bn: 'হরফ দেখে আওয়াজ চেনো', en: 'See it, find the sound' },
  g3: { bn: 'হরফ লেখো', en: 'Trace a letter' },
  g4: { bn: 'শব্দ লেখো', en: 'Trace a word' },
  kidsH: { bn: 'আলিফ্লাই: বাচ্চাদের কর্নার', en: 'Alifly, the kids’ corner' },
  kidsD: {
    bn: 'ছবি, লেখা আর খেলায় ২৮টি হরফ। পুরো স্ক্রিনে খোলে, আর বের হতে “বের হও” চাপতে হয়, তাই নিশ্চিন্তে বাচ্চার হাতে দিতে পারো।',
    en: 'The 28 letters with pictures, tracing and games. It opens full screen and only the Exit button leaves, so it is safe to hand to a child.',
  },
  kidsL: { bn: 'কিডস কর্নার খোলো', en: 'Open the kids’ corner' },

  appH: { bn: 'ফোনে অ্যাপ হিসেবে রাখো', en: 'Keep it on your phone' },
  appD: { bn: 'হোম স্ক্রিন থেকে এক ট্যাপে খোলে, আর আগে দেখা পাতাগুলো ইন্টারনেট ছাড়াও চলে।', en: 'It opens from your home screen in one tap, and pages you have seen work offline.' },
  appBtn: { bn: 'ইনস্টল করো', en: 'Install' },
  appIos: { bn: 'Safari-তে শেয়ার বাটন চেপে “Add to Home Screen” বাছো।', en: 'In Safari, tap Share, then “Add to Home Screen”.' },
  appOther: { bn: 'ব্রাউজারের মেনু থেকে “Install app” বা “Add to Home Screen” বাছো।', en: 'Choose “Install app” or “Add to Home Screen” from your browser menu.' },
};

export function HomeClient({ stats, featuredWords, bridge, coverage, family }: Props) {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';

  return (
    <div className="home">
      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 md:grid-cols-[1.05fr_1fr] md:gap-14 md:pb-24 md:pt-20">
        <div>
          <h1 className={`display text-[2.35rem] leading-[1.12] tracking-tight sm:text-5xl md:text-[3.6rem] ${bn}`}>{t(L.h1)}</h1>
          <p className={`mt-5 max-w-[34rem] text-[1.05rem] leading-relaxed text-fg-2 md:text-lg ${bn}`}>{t(L.lead)}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/alphabet/" className="btn btn-primary">
              <span className={bn}>{t(L.ctaStart)}</span>
            </Link>
            <Link href="/scenarios/restaurant/" className="btn btn-ghost">
              <Icon name="messages" size={17} />
              <span className={bn}>{t(L.ctaWatch)}</span>
            </Link>
          </div>
          <form action="/search/" method="get" role="search" className="mt-7 flex max-w-[34rem] items-center gap-2 rounded-2xl border border-border bg-surface p-1.5 pl-3.5 focus-within:border-[color:var(--accent)]">
            <Icon name="search" size={18} className="text-muted" />
            <input
              type="search"
              name="q"
              placeholder={t(L.search)}
              aria-label={t(L.search)}
              className={`h-10 min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted ${bn}`}
            />
            <button type="submit" className={`h-10 shrink-0 rounded-xl bg-[color:var(--bg-2)] px-4 text-sm font-medium text-fg hover:text-accent ${bn}`}>
              {t(L.searchBtn)}
            </button>
          </form>
        </div>
        <WordBridge pairs={bridge} hiddenCount={stats.hidden} />
      </section>

      {/* ---------- The four steps ---------- */}
      <section aria-labelledby="path-h" className="mx-auto max-w-6xl px-4 pb-16 md:pb-24">
        <div className="mb-8 max-w-2xl md:mb-12">
          <h2 id="path-h" className={`display text-3xl md:text-4xl ${bn}`}>
            {t(L.pathH)}
          </h2>
          <p className={`mt-2 text-fg-2 ${bn}`}>{t(L.pathLead)}</p>
        </div>
        <ol className="steps relative grid gap-10 md:grid-cols-4 md:gap-6">
          <Step n={1} title={t(L.s1)} desc={t(L.s1d)} href="/alphabet/" link={t(L.s1l)}>
            <AlphabetSample />
          </Step>
          <Step n={2} title={t(L.s2)} desc={t(L.s2d)} href="/grammar/" link={t(L.s2l)}>
            <GrammarSample subj={t(L.subj)} pred={t(L.pred)} />
          </Step>
          <Step n={3} title={t(L.s3)} desc={t(L.s3d)(stats.basicsCategories)} href="/basics/" link={t(L.s3l)}>
            <WordsSample words={featuredWords.slice(0, 4)} />
          </Step>
          <Step n={4} title={t(L.s4)} desc={t(L.s4d)(stats.scenarios)} href="/scenarios/" link={t(L.s4l)}>
            <LineSample />
          </Step>
        </ol>
      </section>

      {/* ---------- Quran ---------- */}
      <section aria-labelledby="quran-h" className="quran-band">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr] md:gap-16 md:py-20">
          <div>
            <h2 id="quran-h" className={`display text-3xl md:text-4xl ${bn}`}>
              {t(L.quranH)}
            </h2>
            <p className={`mt-2 max-w-xl band-muted ${bn}`}>{t(L.quranLead)}</p>
            <Bismillah lang={lang} />
            <ul className="mt-8 divide-y divide-[color:var(--band-line)] border-y border-[color:var(--band-line)]">
              <BandLink href="/surahs/" icon="scroll" title={t(L.surahs)} desc={t(L.surahsD)(stats.surahs)} bn={bn} />
              <BandLink href="/quran/" icon="wave" title={t(L.recite)} desc={t(L.reciteD)} bn={bn} />
              <BandLink href="/quran-words/" icon="listCheck" title={t(L.q500)} desc={t(L.q500D)} bn={bn} />
            </ul>
          </div>
          <div className="md:pt-2">
            <h3 className={`text-lg font-semibold ${bn}`}>{t(L.coverH)}</h3>
            <dl className="mt-4 space-y-3">
              {coverage.map((c) => (
                <div key={c.n} className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3">
                  <dt className={`text-sm band-muted ${bn}`}>{t(L.coverRow)(c.n)}</dt>
                  <div className="h-3 overflow-hidden rounded-full" style={{ background: 'var(--band-line)' }} aria-hidden>
                    <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: 'var(--band-accent)' }} />
                  </div>
                  <dd className="text-right text-sm font-semibold tabular-nums">{lang === 'bn' ? bnNum(Math.round(c.pct)) : Math.round(c.pct)}%</dd>
                </div>
              ))}
            </dl>
            <p className={`mt-4 text-sm band-muted ${bn}`}>{t(L.coverNote)}</p>
            <Link href="/quran-words/" className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold no-underline band-btn ${bn}`}>
              <Icon name="listCheck" size={16} />
              {t(L.q500)}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Roots ---------- */}
      <section aria-labelledby="roots-h" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h2 id="roots-h" className={`display text-3xl md:text-4xl ${bn}`}>
            {t(L.rootsH)}
          </h2>
          <p className={`mt-3 max-w-xl leading-relaxed text-fg-2 ${bn}`}>
            {t(L.rootsD)
              .split('{root}')
              .flatMap((part, k) => (k ? [<RootInline key={k} />, part] : [part]))}
          </p>
          <Link href="/roots/k-t-b/" className={`mt-5 inline-flex items-center gap-1.5 font-semibold no-underline ${bn}`}>
            <Icon name="sprout" size={17} />
            {t(L.rootsL)(stats.roots)}
          </Link>
        </div>
        <RootFamily family={family} label={t(L.rootLabel)} />
      </section>

      {/* ---------- Practice and kids ---------- */}
      <section aria-labelledby="play-h" className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 md:grid-cols-[1fr_1.1fr] md:gap-12 md:pb-24">
        <div>
          <h2 id="play-h" className={`display text-3xl md:text-4xl ${bn}`}>
            {t(L.playH)}
          </h2>
          <p className={`mt-2 text-fg-2 ${bn}`}>{t(L.playD)}</p>
          <ul className="mt-6 divide-y divide-[color:var(--border)] border-y border-border">
            {(
              [
                ['/practice/listen/', 'ear', L.g1],
                ['/practice/sound-match/', 'volume', L.g2],
                ['/practice/letters/', 'pen', L.g3],
                ['/practice/trace/', 'spline', L.g4],
              ] as const
            ).map(([href, icon, label]) => (
              <li key={href}>
                <Link href={href} className="group flex items-center gap-3 py-3 text-fg no-underline">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon name={icon} size={18} />
                  </span>
                  <span className={`font-medium ${bn}`}>{t(label)}</span>
                  <Icon name="chevronRight" size={16} className="ml-auto text-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link
          href="/kids/"
          onClick={() => rememberKidsFrom('/')}
          className="kids-panel group relative flex flex-col gap-5 overflow-hidden rounded-[28px] p-6 text-white no-underline sm:flex-row-reverse sm:items-end sm:p-8"
        >
          {/* The lion, as a sticker: Alifly's own picture keeps its white card. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/kids/lion.webp"
            alt=""
            width={176}
            height={176}
            className="w-28 shrink-0 rotate-3 self-end rounded-[22px] border-4 border-white bg-white shadow-xl transition-transform duration-300 group-hover:-rotate-2 sm:w-40 sm:self-start"
          />
          <span className="relative min-w-0 flex-1">
            <span className={`block text-2xl font-bold ${bn}`}>{t(L.kidsH)}</span>
            <span className={`mt-2 block text-[15px] leading-relaxed text-white/90 ${bn}`}>{t(L.kidsD)}</span>
            <span className={`mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#5a2fd6] ${bn}`}>
              <Icon name="star" size={16} className="fill-[#ffc21a] text-[#ffc21a]" />
              {t(L.kidsL)}
            </span>
          </span>
        </Link>
      </section>

      <AppStrip />
    </div>
  );
}

/* ---------- Hero: the word bridge ---------- */

function WordBridge({ pairs, hiddenCount }: { pairs: Bridge[]; hiddenCount: number }) {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (!auto || hover || pairs.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % pairs.length), 3200);
    return () => clearInterval(id);
  }, [auto, hover, pairs.length]);

  const p = pairs[i];
  if (!p) return null;
  return (
    <div className="bridge relative" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <p className={`text-sm font-medium text-fg-2 ${bn}`}>{t(L.bridgeTitle)}</p>
      <div key={p.arabic} className="bridge-word mt-2" aria-live="polite">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-0">
          <span lang="ar" dir="rtl" className="ar text-fg" style={{ fontSize: 'clamp(4.5rem, 13vw, 8.5rem)', lineHeight: 1.3, fontWeight: 700 }}>
            {p.arabic}
          </span>
          <span className="bn pb-[0.35em] text-4xl font-semibold text-accent md:text-5xl" lang="bn">
            {p.bangla}
          </span>
        </div>
        <p className={`mt-1 text-[15px] text-fg-2 ${bn}`}>{t(L.bridgeMeaning)(p.transliteration, lang === 'en' ? p.meaningEn : p.meaningBn)}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-1.5" role="group" aria-label={t(L.pickWord)}>
        {pairs.map((x, j) => (
          <button
            key={x.arabic}
            type="button"
            lang="bn"
            onClick={() => {
              setI(j);
              setAuto(false);
            }}
            aria-pressed={j === i}
            className={`bn rounded-full border px-3 py-1 text-sm transition-colors ${
              j === i ? 'border-[color:var(--accent)] bg-accent-soft text-accent' : 'border-border text-fg-2 hover:text-fg'
            }`}
          >
            {x.bangla}
          </button>
        ))}
      </div>
      <Link href="/hidden/" className={`mt-4 inline-flex items-center gap-1 text-sm font-medium no-underline ${bn}`}>
        {t(L.bridgeMore)(hiddenCount)}
        <Icon name="chevronRight" size={15} />
      </Link>
    </div>
  );
}

/* ---------- The four steps ---------- */

function Step({ n, title, desc, href, link, children }: { n: number; title: string; desc: string; href: string; link: string; children: React.ReactNode }) {
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';
  return (
    <li className="step relative flex flex-col pl-12 md:pl-0">
      <span className="step-n absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[color:var(--accent)] bg-[color:var(--bg)] text-sm font-bold text-accent md:static md:mb-4" aria-hidden>
        {lang === 'bn' ? bnNum(n) : n}
      </span>
      <h3 className={`text-xl font-semibold ${bn}`}>{title}</h3>
      <p className={`mt-1.5 text-[15px] leading-relaxed text-fg-2 ${bn}`}>{desc}</p>
      <div className="mt-4 rounded-2xl border border-border bg-surface p-3.5">{children}</div>
      <Link href={href} className={`mt-3 inline-flex items-center gap-1 text-sm font-semibold no-underline ${bn}`}>
        {link}
        <Icon name="chevronRight" size={15} />
      </Link>
    </li>
  );
}

const SAMPLE_SOUNDS: [string, string][] = [
  ['بَ', 'ba-fatha'],
  ['بِ', 'ba-kasra'],
  ['بُ', 'ba-damma'],
  ['بًا', 'ba-an'],
  ['بٍ', 'ba-in'],
  ['بٌ', 'ba-un'],
];
function AlphabetSample() {
  const [on, setOn] = useState<string | null>(null);
  return (
    <div className="grid grid-cols-3 gap-1.5" dir="rtl">
      {SAMPLE_SOUNDS.map(([ar, id]) => (
        <button
          key={id}
          type="button"
          {...hoverSound(id)}
          onClick={() => {
            setOn(id);
            playClip(id);
          }}
          className={`ar flex h-14 items-center justify-center rounded-xl text-fg transition-colors ${on === id ? 'bg-accent-soft text-accent' : 'bg-[color:var(--bg)] hover:bg-accent-soft'}`}
          style={{ fontSize: '1.9rem', lineHeight: 1 }}
          aria-label={id.replace('-', ' ')}
        >
          {ar}
        </button>
      ))}
    </div>
  );
}

function GrammarSample({ subj, pred }: { subj: string; pred: string }) {
  return (
    <div>
      <div className="flex justify-center gap-6" dir="rtl">
        {(
          [
            ['أَنَا', 'আমি', subj],
            ['طَالِبٌ', 'ছাত্র', pred],
          ] as const
        ).map(([ar, b, role]) => (
          <div key={ar} className="flex flex-col items-center">
            <span lang="ar" className="ar text-fg" style={{ fontSize: '2rem', lineHeight: 1.6 }}>
              {ar}
            </span>
            <span className="bn text-[15px] font-medium" lang="bn">
              {b}
            </span>
            <span className="bn mt-1 rounded-full bg-accent-soft px-2 py-px text-[11px] font-semibold text-accent">{role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function WordsSample({ words }: { words: Featured[] }) {
  const { lang } = useLang();
  return (
    <ul className="space-y-1">
      {words.map((w) => (
        <li key={w.slug}>
          <Link href={`/word/${w.slug}/`} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1 text-fg no-underline hover:bg-[color:var(--bg)]">
            <span className={`truncate text-sm ${lang === 'bn' && w.bangla ? 'bn' : ''}`}>{lang === 'bn' && w.bangla ? w.bangla : w.english}</span>
            <span lang="ar" dir="rtl" className="ar shrink-0" style={{ fontSize: '1.35rem', lineHeight: 1.6 }}>
              {w.arabic}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// A line from the restaurant video, as the scenario pages break it down.
const LINE: [string, string, string][] = [
  ['دَجَاجًا', 'মুরগি', 'chicken'],
  ['مَعَ', 'সাথে', 'with'],
  ['الْأَرُزِّ', 'ভাত', 'rice'],
  ['مِنْ فَضْلِكَ', 'দয়া করে', 'please'],
];
function LineSample() {
  const { lang } = useLang();
  return (
    <ol className="flex flex-wrap justify-center gap-x-3 gap-y-1" dir="rtl">
      {LINE.map(([ar, b, e]) => (
        <li key={ar} className="flex flex-col items-center">
          <span lang="ar" className="ar text-fg" style={{ fontSize: '1.45rem', lineHeight: 1.7 }}>
            {ar}
          </span>
          <span className={`text-[12px] text-fg-2 ${lang === 'bn' ? 'bn' : ''}`} dir="ltr">
            {lang === 'bn' ? b : e}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Quran ---------- */

const BISMILLAH: [string, string, string][] = [
  ['بِسْمِ', 'নামে', 'In the name'],
  ['ٱللَّهِ', 'আল্লাহর', 'of Allah'],
  ['ٱلرَّحْمَٰنِ', 'পরম করুণাময়', 'the Most Compassionate'],
  ['ٱلرَّحِيمِ', 'পরম দয়ালু', 'the Most Merciful'],
];
function Bismillah({ lang }: { lang: string }) {
  return (
    <ol className="mt-8 flex flex-wrap justify-start gap-x-6 gap-y-3" dir="rtl" aria-label="Bismillah, word by word">
      {BISMILLAH.map(([ar, b, e]) => (
        <li key={ar} className="flex flex-col items-center">
          <span lang="ar" className="quran-ar" style={{ fontSize: 'clamp(2.1rem, 6vw, 3rem)', lineHeight: 1.7 }}>
            {ar}
          </span>
          <span className={`text-[13px] band-muted ${lang === 'bn' ? 'bn' : ''}`} dir="ltr">
            {lang === 'bn' ? b : e}
          </span>
        </li>
      ))}
    </ol>
  );
}

function BandLink({ href, icon, title, desc, bn }: { href: string; icon: IconName; title: string; desc: string; bn: string }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 py-3.5 no-underline" style={{ color: 'inherit' }}>
        <Icon name={icon} size={20} className="shrink-0" />
        <span className="min-w-0">
          <span className={`block font-semibold ${bn}`}>{title}</span>
          <span className={`block text-sm band-muted ${bn}`}>{desc}</span>
        </span>
        <Icon name="chevronRight" size={16} className="ml-auto shrink-0 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}

/* ---------- Roots ---------- */

function RootFamily({ family, label }: { family: Props['family']; label: string }) {
  const { lang } = useLang();
  const n = family.length;
  return (
    <div className="root-family relative mx-auto aspect-square w-full max-w-[25rem]">
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        {family.map((_, k) => {
          const a = (k / n) * Math.PI * 2 - Math.PI / 2;
          return <line key={k} x1="0" y1="0" x2={Math.cos(a) * 36} y2={Math.sin(a) * 36} stroke="var(--border)" strokeWidth="0.5" />;
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center" style={{ background: 'var(--gradient-accent)', color: 'var(--accent-fg)' }}>
        <span lang="ar" dir="rtl" className="ar" style={{ fontSize: '1.9rem', lineHeight: 1.4, fontWeight: 700 }}>
          ك ت ب
        </span>
        <span className={`text-xs opacity-90 ${lang === 'bn' ? 'bn' : ''}`}>{label}</span>
      </div>
      {family.map((f, k) => {
        const a = (k / n) * Math.PI * 2 - Math.PI / 2;
        return (
          <div
            key={f.arabic}
            className="absolute flex w-[6.5rem] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-xl border border-border bg-surface px-2 py-1 text-center"
            style={{ left: `${50 + Math.cos(a) * 38}%`, top: `${50 + Math.sin(a) * 38}%` }}
          >
            <span lang="ar" dir="rtl" className="ar text-fg" style={{ fontSize: '1.3rem', lineHeight: 1.6 }}>
              {f.arabic}
            </span>
            <span className="bn text-[12px] leading-tight text-fg-2" lang="bn">
              {f.meaning}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const RootInline = () => (
  <span lang="ar" dir="rtl" className="ar mx-0.5 font-bold text-fg" style={{ fontSize: '1.2em', lineHeight: 1 }}>
    ك ت ب
  </span>
);

/* ---------- Install ---------- */

function AppStrip() {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';
  const [state, setState] = useState<'hidden' | 'native' | 'ios' | 'other'>('hidden');
  const ref = useRef(false);

  useEffect(() => {
    if (matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone) return;
    const pick = () => setState(window.__bip ? 'native' : /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'ios' : 'other');
    pick();
    window.addEventListener('araben:installable', pick);
    const done = () => setState('hidden');
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('araben:installable', pick);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  if (state === 'hidden') return null;
  return (
    <section className="mx-auto max-w-6xl px-4 pb-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:flex-row sm:items-center">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon name="download" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className={`font-semibold ${bn}`}>{t(L.appH)}</h2>
          <p className={`text-sm text-fg-2 ${bn}`}>{state === 'ios' ? t(L.appIos) : state === 'other' ? t(L.appOther) : t(L.appD)}</p>
        </div>
        {state === 'native' && (
          <button
            type="button"
            className="btn btn-primary shrink-0 text-sm"
            onClick={async () => {
              if (ref.current) return;
              ref.current = true;
              const e = window.__bip;
              window.__bip = null;
              await e?.prompt().catch(() => {});
              setState('hidden');
            }}
          >
            <span className={bn}>{t(L.appBtn)}</span>
          </button>
        )}
      </div>
    </section>
  );
}
