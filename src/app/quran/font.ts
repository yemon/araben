import localFont from 'next/font/local';

/**
 * Amiri Quran: the mushaf typeface the recitation player draws each letter
 * in. Loaded only on the /quran/ pages (not in the site-wide font set), and
 * with `block` so the letters never flash in a fallback face whose widths
 * would break the line layout the player locks in.
 */
export const quranFont = localFont({
  src: './amiri-quran.woff2',
  variable: '--font-quran',
  display: 'block',
  preload: true,
});
