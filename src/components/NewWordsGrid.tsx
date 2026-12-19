'use client';

import { useLang } from '@/lib/i18n/LangProvider';

/**
 * A scenario's "new words" note as a grid of cards. The note is written in
 * the admin as `arabic (transliteration, English, Bangla), …`; a note that
 * doesn't follow that shape is shown as the text it is.
 */

type NewWord = { arabic: string; transliteration: string; english: string; bangla: string };

export function parseNewWords(note: string): NewWord[] | null {
  const out: NewWord[] = [];
  const re = /([^,()]+?)\s*\(([^()]*)\)/g;
  let m: RegExpExecArray | null;
  let used = 0;
  while ((m = re.exec(note))) {
    const parts = m[2].split(',').map((s) => s.trim());
    if (parts.length < 3) return null;
    out.push({
      arabic: m[1].trim(),
      transliteration: parts[0],
      english: parts.slice(1, -1).join(', '),
      bangla: parts[parts.length - 1],
    });
    used += m[0].length;
  }
  // Anything substantial left over means the note isn't a word list.
  const rest = note.replace(re, '').replace(/[\s,،]/g, '');
  return out.length && rest.length === 0 && used > 0 ? out : null;
}

export function NewWordsGrid({ note }: { note: string }) {
  const { lang } = useLang();
  const words = parseNewWords(note);
  if (!words) {
    return (
      <p className="bn read-body mt-1" lang="bn">
        {note}
      </p>
    );
  }
  return (
    <ul dir="rtl" className="mt-2 flex flex-wrap justify-center gap-2 sm:gap-2.5">
      {words.map((w) => (
        <li
          key={w.arabic}
          className="flex w-[calc(33.333%-0.45rem)] flex-col items-center rounded-xl border border-border bg-surface px-1.5 py-2 text-center sm:w-44 sm:px-3 sm:py-3"
        >
          <span className="ar !text-[1.4rem] !leading-[1.7] text-fg sm:!text-[1.75rem]" lang="ar">
            {w.arabic}
          </span>
          <span className="translit text-xs" dir="ltr">{w.transliteration}</span>
          <span className={`mt-0.5 text-[13px] font-semibold leading-snug text-fg sm:text-sm ${lang === 'en' ? '' : 'bn'}`} dir="ltr">
            {lang === 'en' ? w.english : w.bangla}
          </span>
          <span className={`text-[11px] leading-snug text-muted sm:text-xs ${lang === 'en' ? 'bn' : ''}`} dir="ltr">
            {lang === 'en' ? w.bangla : w.english}
          </span>
        </li>
      ))}
    </ul>
  );
}
