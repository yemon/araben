import { JsonLd } from '@/components/JsonLd';
import { getAllRoots, getAllScenarios, getAllSurahs, getBasics, getHidden } from '@/lib/content';
import { GRAMMAR_PARTS } from '@/lib/grammar';
import { CATEGORY_LABELS } from '@/lib/basicsLabels';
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
  const [surahs, scenarios, roots, basics, hidden] = await Promise.all([
    getAllSurahs(),
    getAllScenarios(),
    getAllRoots(),
    getBasics(),
    getHidden(),
  ]);

  // The stops of the home page's journey, in the order a learner meets them.
  const lists = {
    basics: basics.categories.map((c) => ({ slug: c.slug, bn: CATEGORY_LABELS[c.slug]?.bn ?? c.title, en: CATEGORY_LABELS[c.slug]?.en ?? c.title })),
    grammar: GRAMMAR_PARTS.map((p) => ({ slug: p.slug, bn: p.title.bn, en: p.title.en })),
    scenarios: scenarios.map((s) => ({ slug: s.slug, bn: s.banglaTitle, en: s.englishTitle })),
    surahs: surahs.map((s) => ({ slug: s.slug, bn: s.banglaName, en: s.englishName })),
  };
  const counts = {
    surahs: surahs.length,
    roots: roots.length,
    hidden: hidden.categories.reduce((n, c) => n + c.entries.length, 0),
  };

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
      <HomeClient lists={lists} counts={counts} />
    </>
  );
}
