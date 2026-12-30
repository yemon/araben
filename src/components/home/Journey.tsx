'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LETTERS } from '@/lib/alphabet';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import { readList, readNumber, setDone, useDone } from '@/lib/progress';
import { Icon } from '@/components/icons';
import { LanternMark, SCENE, SceneArt, TALL, TallArt, type Layout } from './SceneArt';

/**
 * The home page's hero: the way from the alphabet to conversation as a road
 * through a desert town, in five stops. Each stop fills a ring and earns up
 * to three stars from what the learner has finished on this device: items
 * they ticked as learned, game scores, letters traced (lib/progress.ts). A
 * lantern hangs over the stop they are at, and the main button names their
 * next lesson. The mosque on the skyline is the Quran, a road of its own.
 */

type Bi = { bn: string; en: string };
/** Something the learner can tick off: a letter, a topic, a chapter… */
type Item = { id: string; label: string; ar?: string; href: string };
/** One measure of a stop. `pass` is the score that counts as done (games). */
type Part = { label: Bi; done: number; total: number; pass?: number; items?: Item[]; grid?: boolean };
/** Where the main button goes, and what it says: the verb and the lesson. */
type Next = { href: string; verb: Bi; item: string };
type Stage = { id: string; glyph: string; title: Bi; desc: Bi; index: string; next: Next; parts: Part[]; p: number };

type Named = { slug: string; bn: string; en: string };
export type JourneyLists = { basics: Named[]; grammar: Named[]; scenarios: Named[]; surahs: Named[] };

const BN = '০১২৩৪৫৬৭৮৯';
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => BN[+d]);
const stars = (p: number) => (p >= 1 ? 3 : p >= 2 / 3 ? 2 : p >= 1 / 3 ? 1 : 0);
const PASS = 8; // out of 10 in a listening game

const L = {
  kicker: { bn: 'رِحْلَةُ الْعَرَبِيَّةِ', en: 'رِحْلَةُ الْعَرَبِيَّةِ' },
  h1: { bn: 'বাংলায় আরবি শেখো, প্রথম হরফ থেকে কথোপকথন পর্যন্ত', en: 'Learn Arabic in Bangla, from the first letter to conversation' },
  lead: {
    bn: 'পাঁচটি ধাপের পথ। প্রতিটি পাঠ শেষে “শিখেছি” টিক দাও; তারা জমবে, আর পরের পাঠ নিজেই সামনে আসবে।',
    en: 'A road in five stages. Tick “learned” at the end of each lesson: you earn stars, and the next lesson is always one tap away.',
  },
  level: { bn: (n: number) => `ধাপ ${bnNum(n)}/৫`, en: (n: number) => `Stage ${n} of 5` },
  starsOf: { bn: (n: number) => `${bnNum(n)}/১৫ তারা`, en: (n: number) => `${n}/15 stars` },
  saved: { bn: 'অগ্রগতি এই ডিভাইসেই জমা থাকে।', en: 'Progress is kept on this device.' },
  finished: { bn: 'পাঁচটি ধাপই শেষ। এবার কুরআনের পথে চলো।', en: 'All five stages done. Try the Quran next.' },
  all: { bn: 'সব দেখো', en: 'See all' },
  close: { bn: 'বন্ধ করো', en: 'Close' },
  here: { bn: 'তুমি এখানে', en: 'You are here' },
  swipe: { bn: 'পথ ধরে সরিয়ে দেখো', en: 'Swipe along the road' },
  stage: { bn: (n: number) => `ধাপ ${bnNum(n)}`, en: (n: number) => `Stage ${n}` },
  tickHint: { bn: 'যেটা শিখেছ তাতে টিক দাও', en: 'Tick what you have learned' },
  bestOf: { bn: (b: number) => `সেরা স্কোর ${bnNum(b)}/১০, পাস ${bnNum(PASS)}`, en: (b: number) => `Best ${b}/10, pass at ${PASS}` },
  markItem: { bn: (x: string, on: boolean) => `${x}: ${on ? 'শেখা হয়েছে' : 'শেখা বাকি'}`, en: (x: string, on: boolean) => `${x}: ${on ? 'learned' : 'not yet'}` },
};

function buildStages(lists: JourneyLists, done: Record<string, number>, nums: { listen: number; match: number; known: number }, lang: 'bn' | 'en') {
  const name = (n: Named) => (lang === 'en' ? n.en : n.bn);
  const items = (kind: string, list: Named[], href: (s: string) => string): Item[] => list.map((n) => ({ id: `${kind}:${n.slug}`, label: name(n), href: href(n.slug) }));
  const count = (xs: Item[]) => xs.filter((x) => done[x.id]).length;
  const firstOpen = (xs: Item[]) => xs.find((x) => !done[x.id]);
  const frac = (parts: Part[]) => parts.reduce((n, x) => n + Math.min(1, x.total ? x.done / (x.pass ?? x.total) : 0), 0) / parts.length;

  // A letter's name in the reader's language: আলিফ, or Alif.
  const letterName = (l: (typeof LETTERS)[number]) => (lang === 'en' ? l.name : l.banglaSound.split(' (')[0]);
  const letterItems: Item[] = LETTERS.map((l) => ({ id: `letter:${l.slug}`, label: letterName(l), ar: l.arabic, href: `/alphabet/${l.slug}/` }));
  const traceItems: Item[] = LETTERS.map((l) => ({ id: `trace:${l.slug}`, label: letterName(l), ar: l.arabic, href: `/practice/trace/letter-${l.slug}/` }));
  const basics = items('basics', lists.basics, (s) => `/basics/${s}/`);
  const grammar = items('grammar', lists.grammar, (s) => `/grammar/${s}/`);
  const talks = items('scenario', lists.scenarios, (s) => `/scenarios/${s}/`);
  const surahs = items('surah', lists.surahs, (s) => `/surahs/${s}/`);
  const listen = Math.min(10, nums.listen),
    match = Math.min(10, nums.match);

  // The next lesson in a list of items, or the stop's own page when all are done.
  const nextIn = (xs: Item[], verb: Bi, index: string, title: Bi): Next => {
    const x = firstOpen(xs);
    return x ? { href: x.href, verb, item: x.ar ? `${x.label} (${x.ar})` : x.label } : { href: index, verb: { bn: 'আবার দেখো', en: 'Revisit' }, item: title[lang] };
  };

  const letterTitle = { bn: 'হরফ চেনা', en: 'Meet the letters' };
  const soundTitle = { bn: 'শোনা ও লেখা', en: 'Hear and write' };
  const wordsTitle = { bn: 'প্রথম শব্দ', en: 'First words' };
  const grammarTitle = { bn: 'বাক্য গঠন', en: 'Building sentences' };
  const talkTitle = { bn: 'কথোপকথন', en: 'Conversation' };
  const quranTitle = { bn: 'কুরআন', en: 'The Quran' };

  const raw: Omit<Stage, 'p'>[] = [
    {
      id: 'letters',
      glyph: 'أ',
      title: letterTitle,
      desc: {
        bn: '২৮টি হরফের নাম, আকার আর আওয়াজ। একটি হরফ চেনা হলে তার পাতার শেষে, বা এখানে, টিক দাও।',
        en: 'The names, shapes and sounds of the 28 letters. When you know one, tick it at the end of its page, or here.',
      },
      index: '/alphabet/',
      next: nextIn(letterItems, { bn: 'হরফটি শেখো', en: 'Learn the letter' }, '/alphabet/', letterTitle),
      parts: [{ label: { bn: 'চেনা হরফ', en: 'Letters learned' }, done: count(letterItems), total: 28, items: letterItems, grid: true }],
    },
    {
      id: 'sounds',
      glyph: 'بَ',
      title: soundTitle,
      desc: {
        bn: `দুটি শোনার খেলায় ১০-এ অন্তত ${bnNum(PASS)} তোলো, আর প্রতিটি হরফ আঙুল দিয়ে লেখো। লেখা শেষ হলে টিক নিজেই পড়ে।`,
        en: `Score at least ${PASS} out of 10 in both listening games, and trace every letter. Finishing a trace ticks it for you.`,
      },
      index: '/practice/',
      next:
        listen < PASS
          ? { href: '/practice/listen/', verb: { bn: 'খেলাটি খেলো', en: 'Play' }, item: lang === 'en' ? 'Hear it, find the letter' : 'শুনে হরফ চেনো' }
          : match < PASS
            ? { href: '/practice/sound-match/', verb: { bn: 'খেলাটি খেলো', en: 'Play' }, item: lang === 'en' ? 'See it, find the sound' : 'হরফ দেখে আওয়াজ চেনো' }
            : nextIn(traceItems, { bn: 'হরফটি লেখো', en: 'Trace the letter' }, '/practice/', soundTitle),
      parts: [
        { label: { bn: 'শুনে হরফ চেনো', en: 'Hear it, find the letter' }, done: listen, total: 10, pass: PASS },
        { label: { bn: 'হরফ দেখে আওয়াজ চেনো', en: 'See it, find the sound' }, done: match, total: 10, pass: PASS },
        { label: { bn: 'লেখা হরফ', en: 'Letters traced' }, done: count(traceItems), total: 28, items: traceItems, grid: true },
      ],
    },
    {
      id: 'words',
      glyph: 'قَلَم',
      title: wordsTitle,
      desc: { bn: 'সালাম, সংখ্যা, খাবার, পরিবার: বিষয় ধরে সাজানো দৈনন্দিন শব্দ, উচ্চারণসহ।', en: 'Greetings, numbers, food, family: everyday words by topic, with audio.' },
      index: '/basics/',
      next: nextIn(basics, { bn: 'শব্দগুলো শেখো', en: 'Learn the words' }, '/basics/', wordsTitle),
      parts: [{ label: { bn: 'শেখা বিষয়', en: 'Topics learned' }, done: count(basics), total: basics.length, items: basics }],
    },
    {
      id: 'grammar',
      glyph: 'أَنَا',
      title: grammarTitle,
      desc: { bn: 'আরবি বাক্য কীভাবে গড়ে ওঠে, বাংলার সঙ্গে মিলিয়ে ধাপে ধাপে।', en: 'How Arabic sentences are built, step by step and compared with Bangla.' },
      index: '/grammar/',
      next: nextIn(grammar, { bn: 'অধ্যায়টি পড়ো', en: 'Read the chapter' }, '/grammar/', grammarTitle),
      parts: [{ label: { bn: 'পড়া অধ্যায়', en: 'Chapters read' }, done: count(grammar), total: grammar.length, items: grammar }],
    },
    {
      id: 'talk',
      glyph: 'مَرْحَبًا',
      title: talkTitle,
      desc: {
        bn: 'রেস্তোরাঁ, ট্যাক্সি, হোটেলের মতো বাস্তব পরিস্থিতির ভিডিও, প্রতিটি লাইন শব্দ ধরে ভাঙা।',
        en: 'Videos of real situations like a restaurant, a taxi or a hotel, each line broken into words.',
      },
      index: '/scenarios/',
      next: nextIn(talks, { bn: 'কথোপকথনটি দেখো', en: 'Watch the conversation' }, '/scenarios/', talkTitle),
      parts: [{ label: { bn: 'বোঝা কথোপকথন', en: 'Conversations understood' }, done: count(talks), total: talks.length, items: talks }],
    },
  ];
  const surahNext = firstOpen(surahs);
  const quran: Omit<Stage, 'p'> = {
    id: 'quran',
    glyph: 'اقْرَأْ',
    title: quranTitle,
    desc: { bn: 'শব্দে শব্দে সূরা পড়ো, আর সবচেয়ে বেশি আসা ৫০০ শব্দ শিখে ফেলো।', en: 'Read surahs word by word, and learn the 500 most common words.' },
    index: '/surahs/',
    next: surahNext
      ? { href: surahNext.href, verb: { bn: 'সূরাটি পড়ো', en: 'Read the surah' }, item: surahNext.label }
      : { href: '/quran-words/', verb: { bn: 'শব্দ শেখো', en: 'Learn the words' }, item: lang === 'en' ? '500 Quran words' : 'কুরআনের ৫০০ শব্দ' },
    parts: [
      { label: { bn: 'পড়া সূরা', en: 'Surahs read' }, done: count(surahs), total: surahs.length, items: surahs },
      { label: { bn: 'জানা শব্দ (৫০০-এর মধ্যে)', en: 'Words known (of 500)' }, done: nums.known, total: 500 },
    ],
  };
  const withP = (x: Omit<Stage, 'p'>): Stage => ({ ...x, p: frac(x.parts) });
  return { stages: raw.map(withP), quran: withP(quran) };
}

export function Journey({ lists }: { lists: JourneyLists }) {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';
  const num = (n: number) => (lang === 'bn' ? bnNum(n) : String(n));
  const done = useDone();
  const [nums, setNums] = useState({ listen: 0, match: 0, known: 0 });
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    setNums({ listen: readNumber('araben-quiz-best-listen'), match: readNumber('araben-quiz-best-match'), known: readList('araben-q500-known').length });
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const { stages, quran } = useMemo(() => buildStages(lists, done, nums, lang), [lists, done, nums, lang]);
  const firstOpen = stages.findIndex((s) => s.p < 1);
  const allDone = firstOpen === -1;
  const currentIdx = allDone ? stages.length - 1 : firstOpen;
  const current = stages[currentIdx];
  // When the road is finished, the Quran is next.
  const heroNext = allDone ? quran.next : current.next;
  const overall = stages.reduce((n, s) => n + s.p, 0) / stages.length;
  const starCount = stages.reduce((n, s) => n + stars(s.p), 0);
  const selected = open === 'quran' ? quran : stages.find((s) => s.id === open);
  const pct = (p: number) => `${num(Math.round(p * 100))}%`;

  // On a narrow screen, open the panorama at the stop the visitor is at.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const x = (SCENE.stops[currentIdx][0] / SCENE.w) * el.scrollWidth;
    el.scrollLeft = Math.max(0, x - el.clientWidth * 0.4);
  }, [currentIdx]);

  const markers = (layout: Layout, size: 'wide' | 'tall') => (
    <div className="absolute inset-0">
      {stages.map((s, i) => (
        <Stop
          key={s.id}
          stage={s}
          n={i + 1}
          at={layout.stops[i]}
          layout={layout}
          size={size}
          current={i === currentIdx}
          onOpen={() => setOpen(s.id)}
          label={t(s.title)}
          sub={pct(s.p)}
          aria={`${t(L.stage)(i + 1)}: ${t(s.title)}, ${pct(s.p)}`}
          here={t(L.here)}
        />
      ))}
      <Stop
        stage={quran}
        at={layout.quran}
        layout={layout}
        size={size}
        small
        onOpen={() => setOpen('quran')}
        label={t(quran.title)}
        sub={pct(quran.p)}
        aria={`${t(quran.title)}, ${pct(quran.p)}`}
        here={t(L.here)}
      />
    </div>
  );

  return (
    <section className="journey relative" aria-labelledby="journey-h">
      {/* Sky: the title, the score and Continue. */}
      <div className="j-sky relative overflow-hidden">
        <svg className="j-pattern absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <pattern id="j-star8" width="56" height="56" patternUnits="userSpaceOnUse">
              <g transform="translate(28 28)" fill="none" stroke="var(--sc-pattern)" strokeWidth="1">
                <rect x="-11" y="-11" width="22" height="22" />
                <rect x="-11" y="-11" width="22" height="22" transform="rotate(45)" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#j-star8)" />
        </svg>
        <div className="j-sun absolute right-[8%] top-8 h-20 w-20 rounded-full md:right-[12%] md:top-12 md:h-28 md:w-28" aria-hidden />
        <div className="j-night-stars absolute inset-0" aria-hidden />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-4 pt-8 md:pb-6 md:pt-14">
          <p lang="ar" dir="rtl" className="ar text-left text-[1.6rem] leading-none text-[color:var(--sc-ink)] md:text-[2rem]" style={{ direction: 'rtl', textAlign: 'left' }}>
            {t(L.kicker)}
          </p>
          <h1 id="journey-h" className={`display mt-3 max-w-[40rem] text-[2rem] leading-[1.15] tracking-tight text-fg sm:text-[2.6rem] md:text-[3.1rem] ${bn}`}>
            {t(L.h1)}
          </h1>
          <p className={`mt-3 max-w-[36rem] text-[15px] leading-relaxed text-fg-2 md:text-[17px] ${bn}`}>{t(L.lead)}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="j-hud flex min-w-0 flex-1 items-center gap-4 rounded-2xl px-4 py-3 sm:max-w-[26rem]">
              <div className="min-w-0 flex-1">
                <div className={`flex items-baseline justify-between gap-2 text-[13px] text-fg-2 ${bn}`}>
                  <span className="truncate">
                    {t(L.level)(currentIdx + 1)}: <span className="font-semibold text-fg">{t(current.title)}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-fg">{pct(overall)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[color:var(--sc-track)]">
                  <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${overall * 100}%`, background: 'var(--sc-accent)' }} />
                </div>
              </div>
              <div className={`flex shrink-0 items-center gap-1 text-[13px] font-semibold text-fg ${bn}`} title={t(L.starsOf)(starCount)}>
                <StarIcon on />
                {num(starCount)}
                <span className="font-normal text-muted">/{num(15)}</span>
              </div>
            </div>
            <Link href={heroNext.href} className="btn btn-primary min-w-0 shrink-0 justify-center">
              <span className={`truncate ${bn}`}>
                {t(heroNext.verb)}: <span className="font-normal">{heroNext.item}</span>
              </span>
              <Icon name="chevronRight" size={16} />
            </Link>
          </div>
          <p className={`mt-2 text-xs text-muted ${bn}`}>{allDone ? t(L.finished) : t(L.saved)}</p>
        </div>
      </div>

      {/* The road: one panorama. On a desk the land rises behind the title (the
          skyline is on the right); narrower screens swipe along it sideways. */}
      <div className="j-land -mt-20 md:-mt-28 lg:-mt-36">
        {/* A phone: the road top to bottom, down terraced dunes. */}
        <div className="relative mx-auto max-w-[30rem] md:hidden">
          <TallArt />
          {markers(TALL, 'tall')}
        </div>
        <div ref={scroller} className="j-scroll hidden overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:block lg:overflow-visible [&::-webkit-scrollbar]:hidden">
          <div className="relative w-[1320px] lg:w-full">
            <SceneArt />
            {markers(SCENE, 'wide')}
          </div>
        </div>
        <p className="pointer-events-none relative -mt-10 hidden justify-center pb-3 md:flex lg:hidden" aria-hidden>
          <span className={`j-label rounded-full px-3 py-1 text-xs font-medium text-fg-2 ${bn}`}>← {t(L.swipe)} →</span>
        </p>
      </div>

      {selected && (
        <>
          <div className="fixed inset-0 z-40 bg-black/25" onClick={() => setOpen(null)} aria-hidden />
          <div
            role="dialog"
            aria-labelledby="j-panel-h"
            className="j-panel sheet-in fixed inset-x-3 z-50 mx-auto max-w-md rounded-2xl border border-border bg-surface p-4 shadow-2xl md:inset-x-0 md:w-[26rem]"
          >
            <div className="flex items-start gap-3">
              <span lang="ar" dir="rtl" className="ar flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent" style={{ fontSize: selected.glyph.length > 3 ? '0.95rem' : '1.5rem', lineHeight: 1 }}>
                {selected.glyph}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 id="j-panel-h" className={`text-lg font-semibold text-fg ${bn}`}>
                    {t(selected.title)}
                  </h2>
                  <span className="flex">
                    {[0, 1, 2].map((k) => (
                      <StarIcon key={k} on={k < stars(selected.p)} />
                    ))}
                  </span>
                </div>
                <p className={`mt-0.5 text-sm leading-snug text-fg-2 ${bn}`}>{t(selected.desc)}</p>
              </div>
              <button type="button" onClick={() => setOpen(null)} aria-label={t(L.close)} className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-[color:var(--bg)]">
                <Icon name="x" size={16} />
              </button>
            </div>
            <div className="mt-3 max-h-[46dvh] space-y-3 overflow-y-auto overscroll-contain pr-1 md:max-h-[22rem]">
              {selected.parts.map((x) => (
                <div key={x.label.en}>
                  <div className={`flex justify-between gap-2 text-[13px] text-fg-2 ${bn}`}>
                    <span>{t(x.label)}</span>
                    <span className="tabular-nums text-fg">{x.pass ? t(L.bestOf)(x.done) : `${num(x.done)}/${num(x.total)}`}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[color:var(--sc-track)]">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (x.done / Math.max(1, x.pass ?? x.total)) * 100)}%`, background: 'var(--sc-accent)' }} />
                  </div>
                  {x.items && (
                    <>
                      <p className={`mt-2 text-[11.5px] text-muted ${bn}`}>{t(L.tickHint)}</p>
                      {x.grid ? (
                        <ul className="mt-1.5 grid grid-cols-7 gap-1" dir="rtl">
                          {x.items.map((it) => {
                            const on = !!done[it.id];
                            return (
                              <li key={it.id}>
                                <button
                                  type="button"
                                  onClick={() => setDone(it.id, !on)}
                                  aria-pressed={on}
                                  aria-label={t(L.markItem)(it.label, on)}
                                  title={it.label}
                                  className={`ar flex h-10 w-full items-center justify-center rounded-lg border text-[1.15rem] leading-none transition-colors ${
                                    on ? 'border-transparent text-[color:var(--sc-node)]' : 'border-border text-fg hover:border-[color:var(--sc-accent)]'
                                  }`}
                                  style={on ? { background: 'var(--sc-accent)' } : undefined}
                                >
                                  {it.ar}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <ul className="mt-1 divide-y divide-[color:var(--border)]">
                          {x.items.map((it) => {
                            const on = !!done[it.id];
                            return (
                              <li key={it.id} className="flex items-center gap-2.5 py-1.5">
                                <button
                                  type="button"
                                  onClick={() => setDone(it.id, !on)}
                                  aria-pressed={on}
                                  aria-label={t(L.markItem)(it.label, on)}
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                    on ? 'border-transparent text-[color:var(--sc-node)]' : 'border-border text-transparent hover:border-[color:var(--sc-accent)]'
                                  }`}
                                  style={on ? { background: 'var(--sc-accent)' } : undefined}
                                >
                                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                                  </svg>
                                </button>
                                <Link href={it.href} className={`min-w-0 flex-1 truncate text-sm no-underline ${on ? 'text-muted line-through decoration-1' : 'text-fg'} ${bn}`}>
                                  {it.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={selected.next.href} className="btn btn-primary min-w-0 flex-1 justify-center text-sm">
                <span className={`truncate ${bn}`}>
                  {t(selected.next.verb)}: <span className="font-normal">{selected.next.item}</span>
                </span>
              </Link>
              <Link href={selected.index} className="btn btn-ghost shrink-0 text-sm">
                <span className={bn}>{t(L.all)}</span>
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function StarIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={15} height={15} aria-hidden>
      <path
        d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
        fill={on ? 'var(--sc-star)' : 'var(--sc-track)'}
        stroke={on ? 'var(--sc-star-edge)' : 'none'}
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Stop({
  stage,
  n,
  at,
  layout,
  size,
  current = false,
  small = false,
  onOpen,
  label,
  sub,
  aria,
  here,
}: {
  stage: Stage;
  n?: number;
  at: [number, number];
  layout: Layout;
  size: 'wide' | 'tall';
  current?: boolean;
  small?: boolean;
  onOpen: () => void;
  label: string;
  sub: string;
  aria: string;
  here: string;
}) {
  const { lang } = useLang();
  const d = small ? (size === 'wide' ? 52 : 46) : size === 'wide' ? 66 : 58;
  const r = d / 2 - 3;
  const c = 2 * Math.PI * r;
  const done = stage.p >= 1;
  const long = stage.glyph.length > 4;
  return (
    // The circle sits on the road point; the label hangs below it.
    <div
      className="j-stop absolute flex flex-col items-center"
      style={{ left: `${(at[0] / layout.w) * 100}%`, top: `${(at[1] / layout.h) * 100}%`, transform: `translate(-50%, -${d / 2}px)` }}
    >
      {current && (
        <span className="j-lantern pointer-events-none absolute bottom-full left-1/2 mb-0.5" title={here}>
          <LanternMark />
        </span>
      )}
      <button
        type="button"
        onClick={onOpen}
        aria-label={aria}
        className={`j-node relative flex items-center justify-center rounded-full ${current ? 'is-current' : ''} ${done ? 'is-done' : ''}`}
        style={{ width: d, height: d }}
      >
        <svg width={d} height={d} className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="var(--sc-track)" strokeWidth={4} />
          <circle
            cx={d / 2}
            cy={d / 2}
            r={r}
            fill="none"
            stroke="var(--sc-accent)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${c * Math.min(1, stage.p)} ${c}`}
            className="transition-[stroke-dasharray] duration-700"
          />
        </svg>
        <span lang="ar" dir="rtl" className="ar relative text-[color:var(--sc-ink-strong)]" style={{ fontSize: long ? (size === 'wide' ? '0.95rem' : '0.85rem') : small ? '1rem' : '1.45rem', lineHeight: 1, fontWeight: 700 }}>
          {stage.glyph}
        </span>
        {n && (
          <span className="j-num absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold">
            {lang === 'bn' ? bnNum(n) : n}
          </span>
        )}
      </button>
      <span className={`j-label mt-1.5 flex flex-col items-center rounded-xl px-2 py-1 text-center ${lang === 'bn' ? 'bn' : ''}`}>
        {!small && (
          <span className="flex">
            {[0, 1, 2].map((k) => (
              <StarIcon key={k} on={k < stars(stage.p)} />
            ))}
          </span>
        )}
        <span className="whitespace-nowrap text-[13px] font-semibold leading-tight text-fg">{label}</span>
        <span className="text-[11px] leading-tight tabular-nums text-fg-2">{sub}</span>
      </span>
    </div>
  );
}
