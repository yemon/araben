'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArabicText } from '@/components/ArabicText';
import { SpeakerIcon } from '@/components/Sound';
import { LETTERS } from '@/lib/alphabet';
import { playClip, preloadClips } from '@/lib/alphabetAudio';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import type { Letter } from '@/types/content';

/**
 * A ten-question letter quiz, two ways round:
 *  - 'listen': hear a sound, pick the letter;
 *  - 'match':  see a letter, pick its sound out of several recordings.
 * Either with the letters' names, or with a letter + haraka (ba, bi, bu…).
 *
 * Wrong options lean towards letters that are easy to confuse — by sound
 * (س ص ث, ت ط…) or by shape (ب ت ث ن ي…) — because that is where learners
 * slip.
 */

type Mode = 'listen' | 'match';
type Kind = 'name' | 'harakat';
type Haraka = 'fatha' | 'kasra' | 'damma';
type Q = { target: Letter; options: Letter[]; haraka: Haraka };

const ROUND = 10;

const SOUND_GROUPS = [
  ['ta', 'taa'], ['dal', 'daad'], ['dhal', 'zay', 'zaa'], ['sin', 'saad', 'tha'], ['ha', 'hha'],
  ['hha', 'kha'], ['kaf', 'qaf'], ['ayn', 'alif'], ['ghayn', 'kha'], ['dal', 'dhal'],
];
const SHAPE_GROUPS = [
  ['ba', 'ta', 'tha', 'nun', 'ya'], ['jim', 'hha', 'kha'], ['dal', 'dhal'], ['ra', 'zay'],
  ['sin', 'shin'], ['saad', 'daad'], ['taa', 'zaa'], ['ayn', 'ghayn'], ['fa', 'qaf'],
];

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function partners(slug: string): string[] {
  const out = new Set<string>();
  for (const g of [...SOUND_GROUPS, ...SHAPE_GROUPS]) if (g.includes(slug)) g.forEach((s) => s !== slug && out.add(s));
  return [...out];
}

function makeQuestion(recent: string[], count: number): Q {
  const pool = LETTERS.filter((l) => !recent.includes(l.slug));
  const target = pool[Math.floor(Math.random() * pool.length)];
  const near = shuffle(partners(target.slug)).slice(0, Math.ceil((count - 1) / 2));
  const rest = shuffle(LETTERS.filter((l) => l.slug !== target.slug && !near.includes(l.slug))).map((l) => l.slug);
  const picks = [...near, ...rest].slice(0, count - 1);
  const options = shuffle([target, ...picks.map((s) => LETTERS.find((l) => l.slug === s)!)]);
  const haraka = (['fatha', 'kasra', 'damma'] as const)[Math.floor(Math.random() * 3)];
  return { target, options, haraka };
}

const L = {
  names: { en: 'Letter names', bn: 'হরফের নাম' },
  harakat: { en: 'With harakāt', bn: 'হারাকাতসহ' },
  choices: { en: 'choices', bn: 'টি বিকল্প' },
  start: { en: 'Start', bn: 'শুরু করো' },
  listenPrompt: { en: 'Which letter did you hear?', bn: 'কোন হরফটি শুনলে?' },
  matchPrompt: { en: 'Which recording says this?', bn: 'কোন আওয়াজটি এই হরফের?' },
  replay: { en: 'Hear again', bn: 'আবার শোনো' },
  check: { en: 'Check', bn: 'মিলিয়ে দেখো' },
  next: { en: 'Next', bn: 'পরেরটি' },
  correct: { en: 'Correct!', bn: 'ঠিক!' },
  wrong: { en: 'Not quite — it was', bn: 'হয়নি — সঠিক উত্তর' },
  question: { en: 'Question', bn: 'প্রশ্ন' },
  streak: { en: 'Streak', bn: 'টানা' },
  best: { en: 'Best', bn: 'সেরা' },
  done: { en: 'Round complete', bn: 'রাউন্ড শেষ' },
  score: { en: (n: number) => `${n} of ${ROUND} right`, bn: (n: number) => `${ROUND}টির মধ্যে ${n}টি ঠিক` },
  review: { en: 'Worth another look:', bn: 'আরেকবার দেখে নাও:' },
  perfect: { en: 'A perfect round. Try more choices or the harakāt next.', bn: 'সব ঠিক! এবার বেশি বিকল্প বা হারাকাতসহ চেষ্টা করো।' },
  again: { en: 'Play again', bn: 'আবার খেলো' },
  tapToHear: { en: 'Tap each to hear, then pick', bn: 'প্রতিটিতে চেপে শোনো, তারপর বাছো' },
  sound: { en: 'Sound', bn: 'আওয়াজ' },
};

export function LetterQuiz({ mode }: { mode: Mode }) {
  const t = useT();
  const { lang } = useLang();
  const bnCls = lang === 'en' ? '' : 'bn';

  const [kind, setKind] = useState<Kind>('name');
  const [count, setCount] = useState(4);
  const [started, setStarted] = useState(false);
  const [n, setN] = useState(0); // questions asked
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<Letter[]>([]);
  const [q, setQ] = useState<Q | null>(null);
  const [picked, setPicked] = useState<string | null>(null); // a slug
  const [answered, setAnswered] = useState(false);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const recent = useRef<string[]>([]);
  const storeKey = `araben-quiz-best-${mode}`;

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(storeKey)) || 0);
    } catch {}
  }, [storeKey]);

  const clipOf = useCallback(
    (l: Letter, h: Haraka) => (kind === 'name' ? `name-${l.slug}` : `${l.slug}-${h}`),
    [kind],
  );
  const shown = (l: Letter, h: Haraka) => (kind === 'name' ? l.arabic : l[h].arabic);

  useEffect(() => {
    preloadClips(LETTERS.map((l) => `name-${l.slug}`));
  }, []);

  const ask = useCallback(() => {
    const next = makeQuestion(recent.current, count);
    recent.current = [next.target.slug, ...recent.current].slice(0, 6);
    setQ(next);
    setPicked(null);
    setAnswered(false);
    preloadClips(next.options.map((o) => (kind === 'name' ? `name-${o.slug}` : `${o.slug}-${next.haraka}`)));
    if (mode === 'listen') setTimeout(() => playClip(kind === 'name' ? `name-${next.target.slug}` : `${next.target.slug}-${next.haraka}`), 250);
  }, [count, kind, mode]);

  const start = () => {
    setStarted(true);
    setN(1);
    setRight(0);
    setMissed([]);
    setStreak(0);
    recent.current = [];
    ask();
  };

  const answer = useCallback(
    (slug: string) => {
      if (!q || answered) return;
      setPicked(slug);
      setAnswered(true);
      const ok = slug === q.target.slug;
      if (ok) {
        setRight((r) => r + 1);
        setStreak((s) => {
          const ns = s + 1;
          if (ns > best) {
            setBest(ns);
            try {
              localStorage.setItem(storeKey, String(ns));
            } catch {}
          }
          return ns;
        });
      } else {
        setStreak(0);
        setMissed((m) => (m.some((x) => x.slug === q.target.slug) ? m : [...m, q.target]));
      }
      // Always end on the right answer's sound.
      setTimeout(() => playClip(clipOf(q.target, q.haraka)), ok ? 0 : 350);
    },
    [q, answered, best, storeKey, clipOf],
  );

  const next = useCallback(() => {
    if (n >= ROUND) {
      setN(ROUND + 1);
      setQ(null);
      return;
    }
    setN((x) => x + 1);
    ask();
  }, [n, ask]);

  // Keys: 1–6 pick (or audition, then Enter confirms, in match mode), Enter
  // moves on, Space replays.
  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) {
        if (e.key === 'Enter' || e.key === ' ') return;
      }
      if (!q) return;
      const k = Number(e.key);
      if (k >= 1 && k <= q.options.length && !answered) {
        const o = q.options[k - 1];
        if (mode === 'listen') answer(o.slug);
        else {
          setPicked(o.slug);
          playClip(clipOf(o, q.haraka));
        }
      } else if (e.key === 'Enter') {
        if (answered) next();
        else if (mode === 'match' && picked) answer(picked);
      } else if (e.key === ' ' && mode === 'listen') {
        e.preventDefault();
        playClip(clipOf(q.target, q.haraka));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, q, answered, picked, mode, answer, next, clipOf]);

  const gridCols = count > 4 ? 'grid-cols-3' : 'grid-cols-2';

  // ----- setup -----
  if (!started) {
    return (
      <div className="card mx-auto max-w-xl p-6 text-center">
        <div className="flex flex-wrap justify-center gap-2" role="group">
          {(['name', 'harakat'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`chip ${kind === k ? 'chip-accent' : ''} ${bnCls}`}>
              {t(k === 'name' ? L.names : L.harakat)}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2" role="group">
          {[3, 4, 6].map((c) => (
            <button key={c} type="button" aria-pressed={count === c} onClick={() => setCount(c)} className={`chip ${count === c ? 'chip-accent' : ''} ${bnCls}`}>
              {c} {t(L.choices)}
            </button>
          ))}
        </div>
        <button type="button" onClick={start} className="btn btn-primary mt-6 px-8 text-base">
          {t(L.start)}
        </button>
        {best > 0 && (
          <p className={`mt-3 text-xs text-muted ${bnCls}`}>
            {t(L.best)}: {best}
          </p>
        )}
      </div>
    );
  }

  // ----- summary -----
  if (n > ROUND || !q) {
    return (
      <div className="card mx-auto max-w-xl p-6 text-center">
        <div className={`text-sm font-semibold uppercase tracking-wider text-accent ${bnCls}`}>{t(L.done)}</div>
        <div className={`display mt-2 text-3xl ${bnCls}`}>{t(L.score)(right)}</div>
        {missed.length ? (
          <>
            <p className={`mt-4 text-sm text-fg-2 ${bnCls}`}>{t(L.review)}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2" dir="rtl">
              {missed.map((l) => (
                <Link key={l.slug} href={`/alphabet/${l.slug}/`} className="card card-hover flex flex-col items-center px-4 py-2 no-underline text-fg">
                  <ArabicText className="!text-3xl">{l.arabic}</ArabicText>
                  <span className="translit text-xs" dir="ltr">{l.name}</span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p className={`mt-4 text-sm text-fg-2 ${bnCls}`}>{t(L.perfect)}</p>
        )}
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={start} className="btn btn-primary">
            {t(L.again)}
          </button>
          <button type="button" onClick={() => setStarted(false)} className="btn btn-ghost">
            ⚙
          </button>
        </div>
      </div>
    );
  }

  // ----- question -----
  const ok = answered && picked === q.target.slug;
  return (
    <div className="card mx-auto max-w-2xl p-4 sm:p-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-muted">
        <span className={bnCls}>
          {t(L.question)} {n}/{ROUND}
        </span>
        <span className={bnCls}>
          {t(L.streak)} {streak} · {t(L.best)} {best}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((n - 1 + (answered ? 1 : 0)) / ROUND) * 100}%` }} />
      </div>

      {/* Prompt */}
      <div className="mt-6 flex flex-col items-center text-center">
        <p className={`text-sm font-semibold text-fg-2 ${bnCls}`}>{t(mode === 'listen' ? L.listenPrompt : L.matchPrompt)}</p>
        {mode === 'listen' ? (
          <button
            type="button"
            onClick={() => playClip(clipOf(q.target, q.haraka))}
            className="mt-4 flex h-28 w-28 items-center justify-center rounded-full bg-accent text-accent-fg shadow-lg transition-transform hover:scale-105 active:scale-95"
            aria-label={t(L.replay)}
          >
            <SpeakerIcon className="h-12 w-12" />
          </button>
        ) : (
          <div className="mt-2 rounded-3xl bg-surface-2 px-10 py-2">
            <ArabicText className="!text-[6.5rem] !leading-[1.5]">{shown(q.target, q.haraka)}</ArabicText>
          </div>
        )}
        {mode === 'listen' && <span className={`mt-2 text-xs text-muted ${bnCls}`}>{t(L.replay)} · Space</span>}
        {mode === 'match' && !answered && <span className={`mt-3 text-xs text-muted ${bnCls}`}>{t(L.tapToHear)}</span>}
      </div>

      {/* Options */}
      <div className={`mt-5 grid gap-3 ${gridCols}`} dir={mode === 'listen' ? 'rtl' : 'ltr'}>
        {q.options.map((o, i) => {
          const isTarget = o.slug === q.target.slug;
          const isPicked = o.slug === picked;
          const state = answered ? (isTarget ? 'right' : isPicked ? 'wrong' : 'idle') : isPicked ? 'picked' : 'idle';
          const cls = {
            right: 'border-emerald-500 bg-emerald-500/15',
            wrong: 'border-rose-500 bg-rose-500/15',
            picked: 'border-[color:var(--accent)] bg-accent-soft',
            idle: 'border-border bg-surface hover:border-[color:var(--accent)]',
          }[state];
          return (
            <button
              key={o.slug}
              type="button"
              disabled={answered && mode === 'listen'}
              onClick={() => {
                if (mode === 'listen') answer(o.slug);
                else if (!answered) {
                  setPicked(o.slug);
                  playClip(clipOf(o, q.haraka));
                } else playClip(clipOf(o, q.haraka));
              }}
              className={`relative flex min-h-24 flex-col items-center justify-center rounded-2xl border-2 p-3 transition-colors ${cls}`}
            >
              <span className="absolute left-2 top-1.5 text-[11px] font-semibold text-muted" dir="ltr">
                {i + 1}
              </span>
              {mode === 'listen' ? (
                <ArabicText className="!text-5xl !leading-[1.6]">{shown(o, q.haraka)}</ArabicText>
              ) : (
                <>
                  <SpeakerIcon className="h-8 w-8 text-accent" />
                  <span className={`mt-1 text-xs text-muted ${bnCls}`}>
                    {t(L.sound)} {i + 1}
                  </span>
                  {answered && isTarget && <span className="translit mt-0.5 text-xs">{kind === 'name' ? o.name : o[q.haraka].english}</span>}
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback and next */}
      <div className="mt-5 flex min-h-12 items-center justify-between gap-3">
        <div className={`text-sm font-semibold ${ok ? 'text-emerald-600' : 'text-rose-600'} ${bnCls}`} aria-live="polite">
          {answered &&
            (ok ? (
              t(L.correct)
            ) : (
              <span>
                {t(L.wrong)} <ArabicText className="!text-2xl text-fg">{shown(q.target, q.haraka)}</ArabicText>{' '}
                <span className="translit font-normal text-fg-2">({kind === 'name' ? q.target.name : q.target[q.haraka].english})</span>
              </span>
            ))}
        </div>
        {answered ? (
          <button type="button" onClick={next} className="btn btn-primary shrink-0" autoFocus>
            {t(L.next)} →
          </button>
        ) : (
          mode === 'match' && (
            <button type="button" onClick={() => picked && answer(picked)} disabled={!picked} className="btn btn-primary shrink-0 disabled:opacity-40">
              {t(L.check)}
            </button>
          )
        )}
      </div>
    </div>
  );
}

