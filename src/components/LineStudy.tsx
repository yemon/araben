'use client';

import { useEffect, useMemo, useState } from 'react';
import type { DialogueTurn, WordFn, WordPos } from '@/types/content';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';

/**
 * One dialogue line word by word — meaning, part of speech, role — as a
 * compact strip, plus a swap-a-word drill when the line has one. Sits inside
 * the video card (ScenarioVideos), following the line being played; without
 * a video it gets a small row of line numbers to pick from.
 *
 * On a phone the word cards scroll sideways instead of wrapping, so the strip
 * stays one card tall.
 */

const L = {
  line: { en: 'Line', bn: 'লাইন' },
  drill: { en: 'Make your own:', bn: 'নিজে বানাও:' },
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
  turn,
  picker,
}: {
  turn: DialogueTurn | undefined;
  // Without a video: the lines to choose from.
  picker?: { turns: DialogueTurn[]; current: number; onSelect: (i: number) => void };
}) {
  const t = useT();
  const { lang } = useLang();
  const bnCls = lang === 'en' ? '' : 'bn';
  const study = turn?.study;

  const [pick, setPick] = useState(0);
  useEffect(() => setPick(0), [turn?.arabic]);

  // The line with the drill's word swapped in; the slot keeps its punctuation.
  const drilled = useMemo(() => {
    const d = study?.drill;
    if (!turn || !d) return null;
    const opt = d.options[pick] ?? d.options[0];
    const parts = turn.arabic.normalize('NFC').trim().split(/\s+/);
    const slot = parts[d.slot] ?? '';
    return {
      before: parts.slice(0, d.slot).join(' '),
      word: opt.arabic,
      // Punctuation after the word stays outside its highlight.
      punct: slot.replace(strip(slot), ''),
      after: parts.slice(d.slot + 1).join(' '),
      transliteration: d.transliteration.replace('{}', opt.transliteration),
      english: d.english.replace('{}', opt.english),
      bangla: d.bangla.replace('{}', opt.bangla),
    };
  }, [turn, study, pick]);

  if (!study && !picker) return null;
  const meaning = (x: { english: string; bangla: string }) => (lang === 'en' ? x.english : x.bangla);
  const other = (x: { english: string; bangla: string }) => (lang === 'en' ? x.bangla : x.english);

  return (
    <div>
      {picker && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label={t(L.line)}>
          {picker.turns.map((x, i) => (
            <button
              key={i}
              type="button"
              onClick={() => picker.onSelect(i)}
              aria-pressed={i === picker.current}
              aria-label={`${t(L.line)} ${i + 1}`}
              disabled={!x.study}
              className={`h-7 min-w-7 rounded-full px-2 text-xs font-semibold tabular-nums transition-colors disabled:opacity-35 ${
                i === picker.current ? 'bg-accent text-accent-fg' : 'bg-surface text-fg-2 hover:text-fg'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {study && (
        <>
          {/* Right to left, like the line. Phones scroll sideways. */}
          <ol
            dir="rtl"
            className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
          >
            {study.words.map((w, i) => {
              const pos = POS[w.pos];
              return (
                <li
                  key={i}
                  title={w.note ? t(w.note) : undefined}
                  className="flex w-[7.75rem] shrink-0 snap-start flex-col items-center rounded-xl border px-2 pb-2 pt-1 text-center"
                  style={{ background: tint(pos.hue, 9), borderColor: tint(pos.hue, 28) }}
                >
                  <span className="ar text-fg" lang="ar" style={{ fontSize: '1.45rem', lineHeight: 1.75 }}>
                    {w.arabic}
                  </span>
                  <span className="translit text-[11px] leading-tight" dir="ltr">
                    {w.transliteration}
                  </span>
                  <span className={`mt-0.5 text-[13px] font-semibold leading-snug text-fg ${bnCls}`} dir="ltr">
                    {meaning(w)}
                  </span>
                  <span className={`text-[11px] leading-snug text-muted ${lang === 'en' ? 'bn' : ''}`} dir="ltr">
                    {other(w)}
                  </span>
                  <span className="mt-1 flex flex-wrap justify-center gap-1" dir="ltr">
                    <span className={`rounded-full px-1.5 py-px text-[10px] font-semibold text-fg ${bnCls}`} style={{ background: tint(pos.hue, 26) }}>
                      {t(pos)}
                    </span>
                    {w.fn && (
                      <span className={`rounded-full border border-border px-1.5 py-px text-[10px] font-semibold text-fg-2 ${bnCls}`}>{t(FN[w.fn])}</span>
                    )}
                  </span>
                  {w.note && (
                    <span className={`mt-1 line-clamp-2 text-[10.5px] leading-snug text-muted ${bnCls}`} dir="ltr">
                      {t(w.note)}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          {study.drill && drilled && (
            <div className="mt-3 flex flex-col gap-2 rounded-xl border border-dashed border-border px-3 py-2.5 md:flex-row md:items-center md:gap-4">
              <div className="min-w-0 md:flex-1">
                <div className={`text-xs font-semibold text-accent ${bnCls}`}>✎ {t(L.drill)}</div>
                <p className="ar text-fg" lang="ar" style={{ fontSize: '1.35rem', lineHeight: 1.8 }}>
                  {drilled.before}
                  {drilled.before && ' '}
                  <span className="rounded-md px-1" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    {drilled.word}
                  </span>
                  {drilled.punct}
                  {drilled.after && ' '}
                  {drilled.after}
                </p>
                <p className="text-xs text-fg-2">
                  <span className="translit">{drilled.transliteration}</span> · <span className={bnCls}>{meaning(drilled)}</span>
                </p>
              </div>
              <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:max-w-[55%] md:flex-wrap md:justify-end md:overflow-visible md:px-0" dir="rtl">
                {study.drill.options.map((o, i) => (
                  <button
                    key={o.arabic}
                    type="button"
                    onClick={() => setPick(i)}
                    aria-pressed={i === pick}
                    className={`flex shrink-0 flex-col items-center rounded-lg border px-2.5 py-0.5 transition-colors ${
                      i === pick ? 'border-[color:var(--accent)] bg-accent-soft' : 'border-border hover:border-[color:var(--accent)]'
                    }`}
                  >
                    <span className="ar text-fg" lang="ar" style={{ fontSize: '1.05rem', lineHeight: 1.6 }}>
                      {o.arabic}
                    </span>
                    <span className={`text-[10px] leading-tight text-muted ${bnCls}`} dir="ltr">
                      {meaning(o)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
