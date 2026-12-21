'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { PageIntro } from '@/components/PageIntro';
import { Icon } from '@/components/icons';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';

/**
 * The Quran's 500 most frequent words (content/quran-500.json, from the
 * Quranic Arabic Corpus) as a study list: what each means, how often it
 * occurs, a recording (public/audio/quran500), and a tick for the words the
 * reader knows — kept on this device — which adds up to how much of the
 * Quran's text they can already recognise. Flashcards run over the words
 * on screen that aren't ticked yet.
 */

export type QWord = { rank: number; ar: string; en: string; bn: string; count: number; cum: number; grammar: string; cat: 'n' | 'v' | 'p' | 'name'; link: string };

const KNOWN = 'araben-q500-known';
const BLOCK = 100;

const L = {
  title: { en: '500 most common Quran words', bn: 'কুরআনের সবচেয়ে বেশি আসা ৫০০ শব্দ' },
  lead: {
    en: 'The Quran has 77,429 words, but a few hundred do most of the work: these 500 make up 77% of its text. Tick the ones you know and watch your share of the Quran grow.',
    bn: 'কুরআনে মোট ৭৭,৪২৯টি শব্দ, কিন্তু অল্প কিছু শব্দই বারবার আসে: এই ৫০০টি শব্দই পুরো লেখার ৭৭%। যেগুলো জানো টিক দাও, আর দেখো কুরআনের কতটা তুমি চিনতে পারো।',
  },
  coverage: { en: 'of the Quran’s words you can recognise', bn: 'কুরআনের শব্দ তুমি চিনতে পারো' },
  known: { en: (n: number) => `${n} of 500 words known`, bn: (n: number) => `৫০০-এর মধ্যে ${n}টি শব্দ জানা` },
  search: { en: 'Search Arabic, English or Bangla', bn: 'আরবি, ইংরেজি বা বাংলায় খোঁজো' },
  all: { en: 'All', bn: 'সব' },
  cats: {
    n: { en: 'Nouns', bn: 'বিশেষ্য' },
    v: { en: 'Verbs', bn: 'ক্রিয়া' },
    p: { en: 'Particles', bn: 'অব্যয়' },
    name: { en: 'Names', bn: 'নাম' },
  },
  hideKnown: { en: 'Hide known', bn: 'জানাগুলো লুকাও' },
  cards: { en: 'Flashcards', bn: 'ফ্ল্যাশকার্ড' },
  times: { en: (n: number) => `${n.toLocaleString('en')}×`, bn: (n: number) => `${n.toLocaleString('en')} বার` },
  markKnown: { en: 'I know this word', bn: 'শব্দটি জানি' },
  corpus: { en: 'See every place it occurs (Quranic Arabic Corpus)', bn: 'কুরআনে কোথায় কোথায় আছে দেখো (Quranic Arabic Corpus)' },
  play: { en: 'Play', bn: 'শোনো' },
  none: { en: 'No words match.', bn: 'কোনো শব্দ মেলেনি।' },
  blockCov: { en: (c: number) => `${Math.round(c)}% of the Quran`, bn: (c: number) => `কুরআনের ${Math.round(c)}%` },
  reveal: { en: 'Show meaning', bn: 'অর্থ দেখাও' },
  knewIt: { en: 'I knew it', bn: 'জানতাম' },
  again: { en: 'Not yet', bn: 'এখনো না' },
  close: { en: 'Close', bn: 'বন্ধ করো' },
  deckDone: { en: 'All caught up — every word here is ticked.', bn: 'সব শেষ — এখানের সব শব্দ জানা হয়ে গেছে।' },
  source: {
    en: 'Word list and counts: Quranic Arabic Corpus (corpus.quran.com), by lemma. Bangla meanings: araben.tech.',
    bn: 'শব্দতালিকা ও সংখ্যা: Quranic Arabic Corpus (corpus.quran.com), মূল রূপ (lemma) ধরে। বাংলা অর্থ: araben.tech।',
  },
};

// The grammar column, short: its first part, in the reader's language.
const GRAMMAR_BN: Record<string, string> = {
  Noun: 'বিশেষ্য',
  Verb: 'ক্রিয়া',
  'Proper noun': 'নাম',
  Adjective: 'বিশেষণ',
  Preposition: 'পদান্বয়ী অব্যয়',
  'Interrogative particle': 'প্রশ্নবোধক',
  'Accusative particle': 'নসবকারী অব্যয়',
  'Time adverb': 'কালবাচক',
  'Location adverb': 'স্থানবাচক',
  'Relative pronoun': 'সম্বন্ধবাচক সর্বনাম',
  'Negative particle': 'না-বাচক',
  'Demonstrative pronoun': 'নির্দেশক সর্বনাম',
  'Coordinating conjunction': 'সংযোজক',
  'Conditional particle': 'শর্তবাচক',
  'Personal pronoun': 'সর্বনাম',
  'Future particle': 'ভবিষ্যৎবাচক',
  'Restriction particle': 'সীমাবদ্ধতাসূচক',
  'Subordinating conjunction': 'অধীন সংযোজক',
  'Explanation particle': 'ব্যাখ্যাসূচক',
  'Particle of certainty': 'নিশ্চয়তাসূচক',
  'Retraction particle': 'সংশোধনসূচক (বরং)',
  'Exhortation particle': 'উৎসাহসূচক',
  'Amendment particle': 'সংশোধনসূচক',
  'Inceptive particle': 'সূচনাসূচক',
  'Aversion particle': 'নিবৃত্তিসূচক',
  'Surprise particle': 'বিস্ময়সূচক',
  'Answer particle': 'উত্তরসূচক',
  'Prohibition particle': 'নিষেধসূচক',
  'Supplemental particle': 'অতিরিক্ত অব্যয়',
  'Vocative particle': 'সম্বোধনসূচক',
  'Emphatic particle': 'জোরসূচক',
};
function shortGrammar(g: string, lang: 'en' | 'bn') {
  const head = g.split(',')[0].replace(/\s*\(\d+\)$/, '').trim();
  const m = head.match(/^Verb \(([IVX]+)\)$/);
  if (lang === 'en') return head;
  if (m) return `ক্রিয়া (${m[1]})`;
  return GRAMMAR_BN[head] ?? head;
}

const norm = (s: string) =>
  s
    .normalize('NFC')
    .replace(/[ً-ٰٟۖ-ۭـ]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .toLowerCase();

let player: HTMLAudioElement | null = null;
function play(rank: number) {
  player?.pause();
  player = new Audio(`/audio/quran500/${rank}.mp3`);
  player.play().catch(() => {});
}

function loadKnown(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KNOWN) || '[]'));
  } catch {
    return new Set();
  }
}

export function QuranWordsClient({ words, total }: { words: QWord[]; total: number }) {
  const t = useT();
  const { lang } = useLang();
  const bnCls = lang === 'en' ? '' : 'bn';
  const [known, setKnown] = useState<Set<number>>(new Set());
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'all' | QWord['cat']>('all');
  const [block, setBlock] = useState(0); // 0 = all, n = ranks (n-1)*100+1 … n*100
  const [hideKnown, setHideKnown] = useState(false);
  const [deck, setDeck] = useState<QWord[] | null>(null);

  useEffect(() => setKnown(loadKnown()), []);
  const toggle = (rank: number, on?: boolean) =>
    setKnown((prev) => {
      const next = new Set(prev);
      if (on ?? !next.has(rank)) next.add(rank);
      else next.delete(rank);
      try {
        localStorage.setItem(KNOWN, JSON.stringify([...next]));
      } catch {}
      return next;
    });

  const coverage = useMemo(() => (words.reduce((n, w) => n + (known.has(w.rank) ? w.count : 0), 0) / total) * 100, [words, known, total]);

  const shown = useMemo(() => {
    const nq = norm(q.trim());
    return words.filter(
      (w) =>
        (cat === 'all' || w.cat === cat) &&
        (!block || Math.ceil(w.rank / BLOCK) === block) &&
        (!hideKnown || !known.has(w.rank)) &&
        (!nq || norm(w.ar).includes(nq) || w.en.toLowerCase().includes(nq) || w.bn.includes(q.trim()) || String(w.rank) === nq),
    );
  }, [words, q, cat, block, hideKnown, known]);

  const catCount = (c: QWord['cat']) => words.filter((w) => w.cat === c).length;
  const chip = (active: boolean) =>
    `inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[12.5px] font-medium transition-colors ${
      active ? 'border-[color:var(--accent)] bg-accent-soft text-accent' : 'border-border bg-surface text-fg-2 hover:text-fg'
    }`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <PageIntro
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { href: '/surahs/', labelKey: 'surahs', label: 'Surahs' },
          { label: t(L.title) },
        ]}
        title={t(L.title)}
        lead={t(L.lead)}
      />

      {/* Coverage, search and filters: one compact panel that stays on top
          while the list scrolls under it. */}
      <div
        className="sticky top-[4.1rem] z-20 -mx-4 mb-3 space-y-2 border-b border-border/60 px-4 pb-2 pt-2.5 backdrop-blur-lg"
        style={{ background: 'color-mix(in oklab, var(--bg) 90%, transparent)' }}
      >
        <div className="flex items-center gap-3" aria-live="polite">
          <div className="shrink-0 leading-none">
            <span className="display text-2xl tabular-nums text-accent">{coverage.toFixed(1)}%</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className={`mb-1 flex justify-between gap-2 text-[11.5px] leading-tight text-muted ${bnCls}`}>
              <span className="truncate">{t(L.coverage)}</span>
              <span className="shrink-0 tabular-nums">{known.size}/500</span>
            </div>
            <div className="relative h-2 overflow-hidden rounded-full bg-[color:var(--bg-2)]" title={t(L.known)(known.size)}>
              <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${coverage}%`, background: 'var(--gradient-accent)' }} />
              {/* Where each hundred words gets you, if you know them all. */}
              {[1, 2, 3, 4, 5].map((b) => (
                <span key={b} className="absolute top-0 h-full w-px bg-[color:var(--fg)] opacity-25" style={{ left: `${words[b * BLOCK - 1].cum}%` }} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1">
            <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t(L.search)}
              aria-label={t(L.search)}
              className={`h-9 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-[15px] text-fg outline-none focus:border-[color:var(--accent)] ${bnCls}`}
            />
          </label>
          <button
            type="button"
            onClick={() => setDeck(shown.filter((w) => !known.has(w.rank)))}
            aria-label={t(L.cards)}
            className="btn btn-primary inline-flex h-9 shrink-0 items-center gap-1.5 px-3 text-sm"
          >
            <Icon name="layers" size={16} />
            <span className={`hidden sm:inline ${bnCls}`}>{t(L.cards)}</span>
          </button>
        </div>
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button type="button" className={chip(cat === 'all')} onClick={() => setCat('all')}>
            {t(L.all)}
          </button>
          {(['n', 'v', 'p', 'name'] as const).map((c) => (
            <button key={c} type="button" className={chip(cat === c)} onClick={() => setCat(c)}>
              <span className={bnCls}>{t(L.cats[c])}</span>
              <span className="text-[11px] opacity-60">{catCount(c)}</span>
            </button>
          ))}
          <button type="button" className={chip(hideKnown)} aria-pressed={hideKnown} onClick={() => setHideKnown((v) => !v)}>
            <Icon name="eye" size={14} />
            <span className={bnCls}>{t(L.hideKnown)}</span>
          </button>
          <span className="mx-0.5 w-px shrink-0 bg-border" aria-hidden />
          <button type="button" className={chip(block === 0)} onClick={() => setBlock(0)}>
            1–500
          </button>
          {[1, 2, 3, 4, 5].map((b) => (
            <button key={b} type="button" className={chip(block === b)} onClick={() => setBlock(b)} title={t(L.blockCov)(words[b * BLOCK - 1].cum)}>
              {(b - 1) * BLOCK + 1}–{b * BLOCK}
              <span className="text-[11px] opacity-60">{Math.round(words[b * BLOCK - 1].cum)}%</span>
            </button>
          ))}
        </div>
      </div>

      {/* The list */}
      {shown.length === 0 ? (
        <p className={`py-10 text-center text-muted ${bnCls}`}>{t(L.none)}</p>
      ) : (
        <ol className="grid gap-2 md:grid-cols-2">
          {shown.map((w) => {
            const isKnown = known.has(w.rank);
            const first = lang === 'en' ? w.en : w.bn;
            const second = lang === 'en' ? w.bn : w.en;
            return (
              <li
                key={w.rank}
                className={`card flex min-w-0 items-center gap-2.5 px-3 py-2.5 transition-opacity ${isKnown ? 'opacity-60' : ''}`}
                style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 76px' }}
              >
                <span className="w-7 shrink-0 text-center text-xs font-semibold tabular-nums text-muted">{w.rank}</span>
                <button
                  type="button"
                  onClick={() => play(w.rank)}
                  aria-label={`${t(L.play)} ${w.en}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent transition-transform active:scale-95"
                >
                  <Icon name="volume" size={16} />
                </button>
                <div className="min-w-0 flex-1 leading-snug">
                  <div className={`truncate text-[15px] font-medium text-fg ${bnCls}`}>{first}</div>
                  <div className={`truncate text-[12.5px] text-muted ${lang === 'en' ? 'bn' : ''}`}>{second}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
                    <span className={`truncate rounded-full bg-[color:var(--bg-2)] px-1.5 py-px ${bnCls}`} title={w.grammar}>
                      {shortGrammar(w.grammar, lang)}
                    </span>
                    <span className={`shrink-0 tabular-nums ${bnCls}`}>{t(L.times)(w.count)}</span>
                    <a href={w.link} target="_blank" rel="noopener noreferrer" className="shrink-0 text-muted hover:text-accent" title={t(L.corpus)} aria-label={t(L.corpus)}>
                      <Icon name="chevronRight" size={13} />
                    </a>
                  </div>
                </div>
                <span lang="ar" dir="rtl" className="ar shrink-0 text-fg" style={{ fontSize: '1.7rem', lineHeight: 1.6, fontWeight: 700 }}>
                  {w.ar}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(w.rank)}
                  aria-pressed={isKnown}
                  aria-label={t(L.markKnown)}
                  title={t(L.markKnown)}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isKnown ? 'border-transparent text-white' : 'border-border text-transparent hover:text-muted'
                  }`}
                  style={isKnown ? { background: 'var(--gradient-accent)' } : undefined}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <p className={`mt-6 text-xs text-muted ${bnCls}`}>{t(L.source)}</p>

      {deck && <Flashcards deck={deck} onKnow={(r) => toggle(r, true)} onClose={() => setDeck(null)} />}
    </div>
  );
}

function Flashcards({ deck, onKnow, onClose }: { deck: QWord[]; onKnow: (rank: number) => void; onClose: () => void }) {
  const t = useT();
  const { lang } = useLang();
  const bnCls = lang === 'en' ? '' : 'bn';
  // "Not yet" puts a card back a few places later.
  const [queue, setQueue] = useState(deck);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const w = queue[0];

  useEffect(() => {
    ref.current?.showModal();
  }, []);
  useEffect(() => {
    setOpen(false);
    if (w) play(w.rank);
  }, [w]);

  const next = (knew: boolean) => {
    if (!w) return;
    if (knew) onKnow(w.rank);
    setQueue((qq) => {
      const rest = qq.slice(1);
      if (!knew) rest.splice(Math.min(4, rest.length), 0, w);
      return rest;
    });
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl border border-border bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted">
        <span className="tabular-nums">{queue.length}</span>
        <button type="button" onClick={() => ref.current?.close()} aria-label={t(L.close)} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[color:var(--bg)]">
          <Icon name="x" size={16} />
        </button>
      </div>
      {!w ? (
        <p className={`px-6 pb-8 pt-4 text-center text-fg-2 ${bnCls}`}>{t(L.deckDone)}</p>
      ) : (
        <div className="flex flex-col items-center px-5 pb-5 text-center">
          <button type="button" onClick={() => play(w.rank)} className="ar text-fg" lang="ar" dir="rtl" style={{ fontSize: '3.4rem', lineHeight: 1.7, fontWeight: 700 }}>
            {w.ar}
          </button>
          <div className="text-xs text-muted">
            #{w.rank} · {shortGrammar(w.grammar, lang)}
          </div>
          <div className="mt-3 flex min-h-[3.75rem] flex-col justify-center">
            {open ? (
              <>
                <div className={`text-lg font-semibold ${bnCls}`}>{lang === 'en' ? w.en : w.bn}</div>
                <div className={`text-sm text-muted ${lang === 'en' ? 'bn' : ''}`}>{lang === 'en' ? w.bn : w.en}</div>
              </>
            ) : (
              <button type="button" className="btn btn-ghost text-sm" onClick={() => setOpen(true)}>
                <span className={bnCls}>{t(L.reveal)}</span>
              </button>
            )}
          </div>
          <div className="mt-4 grid w-full grid-cols-2 gap-2">
            <button type="button" className="btn btn-ghost text-sm" onClick={() => next(false)}>
              <span className={bnCls}>{t(L.again)}</span>
            </button>
            <button type="button" className="btn btn-primary text-sm" onClick={() => next(true)}>
              <span className={bnCls}>{t(L.knewIt)}</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
