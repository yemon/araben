'use client';

import { useEffect, useMemo, useState } from 'react';
import type { DialogueTurn, WordFn, WordPos } from '@/types/content';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';

/**
 * A dialogue line word by word: each word with its meaning, part of speech
 * and role in the sentence. Below it, when the line has one, a drill: swap
 * one word for another and see the new sentence and its meaning.
 *
 * Follows the line being played (ScenarioVideos reports it); the numbers on
 * top pick any line, including on scenarios without a video.
 */

const L = {
  title: { en: 'Word by word', bn: 'শব্দে শব্দে' },
  line: { en: 'Line', bn: 'লাইন' },
  drill: { en: 'Make your own sentence', bn: 'নিজে বাক্য বানাও' },
  drillHint: { en: 'Swap the highlighted word:', bn: 'রঙিন শব্দটা বদলে দেখো:' },
};

const POS: Record<WordPos, { en: string; bn: string; hue: number }> = {
  n: { en: 'noun', bn: 'বিশেষ্য', hue: 215 },
  v: { en: 'verb', bn: 'ক্রিয়া', hue: 10 },
  adj: { en: 'adjective', bn: 'বিশেষণ', hue: 140 },
  adv: { en: 'adverb', bn: 'ক্রিয়া-বিশেষণ', hue: 175 },
  pron: { en: 'pronoun', bn: 'সর্বনাম', hue: 275 },
  prep: { en: 'preposition', bn: 'পদান্বয়ী অব্যয়', hue: 30 },
  conj: { en: 'conjunction', bn: 'সংযোজক অব্যয়', hue: 30 },
  part: { en: 'particle', bn: 'অব্যয়', hue: 30 },
  q: { en: 'question word', bn: 'প্রশ্নবোধক', hue: 45 },
  num: { en: 'number', bn: 'সংখ্যা', hue: 330 },
  expr: { en: 'expression', bn: 'বাক্যাংশ', hue: 30 },
  name: { en: 'name', bn: 'নাম', hue: 245 },
  dem: { en: 'demonstrative', bn: 'নির্দেশক সর্বনাম', hue: 275 },
  intj: { en: 'interjection', bn: 'আবেগসূচক', hue: 45 },
};

const FN: Record<WordFn, { en: string; bn: string }> = {
  subj: { en: 'subject', bn: 'কর্তা' },
  obj: { en: 'object', bn: 'কর্ম' },
  pred: { en: 'predicate', bn: 'বিধেয়' },
};

// A tint that reads on every theme: the hue mixed into the card's own colour.
const tint = (hue: number, pct: number) => `color-mix(in oklab, hsl(${hue} 70% 50%) ${pct}%, var(--surface))`;

const strip = (w: string) => w.replace(/[،.؟!?,:؛]/g, '');

export function LineStudy({
  turns,
  current,
  onSelect,
}: {
  turns: DialogueTurn[];
  current: number;
  onSelect: (i: number) => void;
}) {
  const t = useT();
  const { lang } = useLang();
  const turn = turns[current];
  const study = turn?.study;

  const [pick, setPick] = useState(0);
  useEffect(() => setPick(0), [current]);

  // The line with the drill's word swapped in; the slot keeps its punctuation.
  const drilled = useMemo(() => {
    const d = study?.drill;
    if (!turn || !d) return null;
    const opt = d.options[pick] ?? d.options[0];
    const parts = turn.arabic.normalize('NFC').trim().split(/\s+/);
    const before = parts.slice(0, d.slot).join(' ');
    const slot = parts[d.slot] ?? '';
    const core = strip(slot);
    const after = parts.slice(d.slot + 1).join(' ');
    return {
      before,
      word: slot.replace(core, opt.arabic),
      after,
      transliteration: d.transliteration.replace('{}', opt.transliteration),
      english: d.english.replace('{}', opt.english),
      bangla: d.bangla.replace('{}', opt.bangla),
    };
  }, [turn, study, pick]);

  if (!turns.some((x) => x.study)) return null;

  const meaning = (x: { english: string; bangla: string }) => (lang === 'en' ? x.english : x.bangla);
  const other = (x: { english: string; bangla: string }) => (lang === 'en' ? x.bangla : x.english);

  return (
    <section className="mt-8 card p-4 sm:p-6" aria-label={t(L.title)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="chip chip-warm">◆ {t(L.title)}</div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t(L.line)}>
          {turns.map((x, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              aria-pressed={i === current}
              aria-label={`${t(L.line)} ${i + 1}`}
              disabled={!x.study}
              className={`h-8 min-w-8 rounded-full px-2 text-sm font-semibold tabular-nums transition-colors disabled:opacity-35 ${
                i === current ? 'bg-accent text-accent-fg' :'bg-surface text-fg-2 hover:text-fg'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {turn && study ? (
        <>
          <div className="mt-5 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent">{turn.speaker}</span>
            <p className="ar text-fg" lang="ar" style={{ fontSize: '1.6rem', lineHeight: 1.6 }}>
              {turn.arabic}
            </p>
            <p className={`text-sm text-fg-2 ${lang === 'en' ? '' : 'bn'}`}>{meaning(turn)}</p>
          </div>

          {/* Reading order is right to left, so the grid is too. */}
          <ol dir="rtl" className="mt-5 flex flex-wrap justify-center gap-2.5">
            {study.words.map((w, i) => {
              const pos = POS[w.pos];
              return (
                <li
                  key={i}
                  className="flex w-[calc(50%-0.35rem)] flex-col items-center rounded-xl border px-2.5 pb-2.5 pt-2 text-center sm:w-44"
                  style={{ background: tint(pos.hue, 9), borderColor: tint(pos.hue, 30) }}
                >
                  <span className="ar text-fg" lang="ar" style={{ fontSize: '1.65rem', lineHeight: 1.5 }}>
                    {w.arabic}
                  </span>
                  <span className="translit text-xs" dir="ltr">{w.transliteration}</span>
                  <span className={`mt-1 text-sm font-semibold text-fg ${lang === 'en' ? '' : 'bn'}`} dir="ltr">
                    {meaning(w)}
                  </span>
                  <span className={`text-xs text-muted ${lang === 'en' ? 'bn' : ''}`} dir="ltr">
                    {other(w)}
                  </span>
                  <span className="mt-2 flex flex-wrap justify-center gap-1" dir="ltr">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold text-fg ${lang === 'en' ? '' : 'bn'}`}
                      style={{ background: tint(pos.hue, 26) }}
                    >
                      {t(pos)}
                    </span>
                    {w.fn && (
                      <span className={`rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold text-fg-2 ${lang === 'en' ? '' : 'bn'}`}>
                        {t(FN[w.fn])}
                      </span>
                    )}
                  </span>
                  {w.note && (
                    <span className={`mt-1.5 text-[11px] leading-snug text-muted ${lang === 'en' ? '' : 'bn'}`} dir="ltr">
                      {t(w.note)}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          {study.drill && drilled && (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-4 sm:p-5">
              <div className={`text-sm font-semibold text-fg ${lang === 'en' ? '' : 'bn'}`}>✎ {t(L.drill)}</div>
              <p className="ar mt-3 text-center text-fg" lang="ar" style={{ fontSize: '1.7rem', lineHeight: 1.7 }}>
                {drilled.before}{drilled.before && ' '}
                <span className="rounded-lg px-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  {drilled.word}
                </span>
                {drilled.after && ' '}{drilled.after}
              </p>
              <p className="translit text-center text-sm">{drilled.transliteration}</p>
              <p className="bn mt-1 text-center text-fg" lang="bn">{drilled.bangla}</p>
              <p className="text-center text-sm text-fg-2" lang="en">{drilled.english}</p>

              <p className={`mt-4 text-xs text-muted ${lang === 'en' ? '' : 'bn'}`}>{t(L.drillHint)}</p>
              <div className="mt-2 flex flex-wrap gap-2" dir="rtl">
                {study.drill.options.map((o, i) => (
                  <button
                    key={o.arabic}
                    type="button"
                    onClick={() => setPick(i)}
                    aria-pressed={i === pick}
                    className={`flex flex-col items-center rounded-xl border px-3 py-1.5 transition-colors ${
                      i === pick ? 'border-[color:var(--accent)] bg-accent-soft' : 'border-border bg-[color:var(--bg)] hover:border-[color:var(--accent)]'
                    }`}
                  >
                    <span className="ar text-fg" lang="ar" style={{ fontSize: '1.2rem', lineHeight: 1.5 }}>
                      {o.arabic}
                    </span>
                    <span className={`text-[11px] text-muted ${lang === 'en' ? '' : 'bn'}`} dir="ltr">
                      {meaning(o)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : null}
    </section>
  );
}
