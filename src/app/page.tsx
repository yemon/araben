import { JsonLd } from '@/components/JsonLd';
import {
  getAllRoots,
  getAllScenarios,
  getAllSurahs,
  getAllWords,
  getBasics,
  getHidden,
  getRoot,
} from '@/lib/content';
import quran500 from '../../content/quran-500.json';
import { pageMetadata, siteConfig } from '@/lib/seo';
import { HomeClient } from './HomeClient';

export const metadata = pageMetadata({
  title: siteConfig.name,
  description: siteConfig.tagline,
  path: '/',
});

// Re-read the content from the database at most every 5 minutes.
export const revalidate = 300;

export default async function Home() {
  const [words, surahs, scenarios, roots, basics, hidden, ktb] = await Promise.all([
    getAllWords(),
    getAllSurahs(),
    getAllScenarios(),
    getAllRoots(),
    getBasics(),
    getHidden(),
    getRoot('k-t-b'),
  ]);
  const hiddenEntries = hidden.categories.flatMap((c) => c.entries);

  const stats = {
    words: words.length,
    surahs: surahs.length,
    scenarios: scenarios.length,
    roots: roots.length,
    basicsCategories: basics.categories.length,
    verses: surahs.reduce((n, s) => n + s.verses.length, 0),
    hidden: hiddenEntries.length,
  };

  // The hero: Bangla words a reader already uses that came from Arabic.
  const BRIDGE: [string, string][] = [
    ['কিতাব', 'book'],
    ['দুনিয়া', 'world'],
    ['হিসাব', 'reckoning, account'],
    ['খবর', 'news'],
    ['সবর', 'patience'],
    ['কলম', 'pen'],
    ['হক', 'truth, right'],
    ['হাজির', 'present'],
  ];
  const bridge = BRIDGE.flatMap(([bn, en]) => {
    const e = hiddenEntries.find((x) => x.bangla.split(/[ ,/(]/)[0] === bn);
    return e ? [{ bangla: bn, arabic: e.arabic, transliteration: e.transliteration, meaningBn: e.arabicMeaning, meaningEn: en }] : [];
  });

  // How much of the Quran's text the most common 100, 200 … 500 words cover.
  const coverage = [100, 200, 300, 400, 500].map((n) => ({ n, pct: quran500.words[n - 1].cum }));
  const family = (ktb?.family ?? []).slice(0, 6).map((f) => ({ arabic: f.arabic, meaning: f.meaning, note: f.note }));

  const featuredSlugs = ['salam', 'shukran', 'uridu', 'kitab', 'bayt', 'ana'];
  const featuredWords = featuredSlugs
    .map((slug) => words.find((w) => w.slug === slug))
    .filter(Boolean)
    .map((w) => ({
      slug: w!.slug,
      arabic: w!.arabic,
      transliteration: w!.transliteration,
      english: w!.english,
      bangla: w!.bangla,
    }));

  const courseLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: 'Learn Arabic — Bangla & English',
    description: siteConfig.tagline,
    provider: {
      '@type': 'Organization',
      name: siteConfig.name,
      sameAs: siteConfig.url,
    },
    inLanguage: ['bn', 'en', 'ar'],
    teaches: [
      'Basic Arabic conversation',
      'Modern Standard Arabic (Fusha)',
      'Quranic vocabulary',
      'Arabic root system',
    ],
  };

  return (
    <>
      <JsonLd data={courseLd} />
      <HomeClient stats={stats} featuredWords={featuredWords} bridge={bridge} coverage={coverage} family={family} />
    </>
  );
}
