'use client';

import { useEffect, useState } from 'react';
import { useLang } from '@/lib/i18n/LangProvider';

/**
 * The letter-by-letter recitation player is a standalone page in
 * public/quran-letter-by-letter/ (its own markup, styles, data and audio).
 * It runs in a frame under the site Nav so its global dark styles and its
 * full-screen reading mode stay out of the site's CSS.
 */
const PLAYER = '/quran-letter-by-letter/index.html';

export function QuranClient() {
  const { lang } = useLang();
  const [src, setSrc] = useState<string | null>(null);

  // Read the language from <html lang>, which the head script sets before
  // first paint, so the frame loads once in the right language instead of
  // loading in Bangla and reloading when LangProvider catches up.
  useEffect(() => {
    const l = document.documentElement.lang === 'en' ? 'en' : 'bn';
    setSrc(`${PLAYER}?lang=${l}`);
  }, [lang]);

  return (
    <div className="h-[calc(100dvh-57px)] bg-[#0b0d12]">
      {src && (
        <iframe
          src={src}
          title="Quran, letter by letter"
          className="block w-full h-full border-0"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      )}
    </div>
  );
}
