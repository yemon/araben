import { JsonLd } from '@/components/JsonLd';
import { pageMetadata, siteConfig } from '@/lib/seo';
import data from '../../../content/quran-500.json';
import { QuranWordsClient, type QWord } from './QuranWordsClient';

export const metadata = pageMetadata({
  title: '500 most common words of the Quran',
  description:
    'The 500 most frequent words of the Quran, which make up 77% of its text: Arabic, English and Bangla meaning, grammar, how often each occurs, audio, and flashcards to track the words you know.',
  path: '/quran-words/',
  extraKeywords: ['Quran vocabulary', 'most common Quran words', 'কুরআনের শব্দ', 'Quranic Arabic words'],
});

export default function QuranWordsPage() {
  const words = data.words as QWord[];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: '500 most common words of the Quran',
    url: `${siteConfig.url}/quran-words/`,
    hasDefinedTerm: words.slice(0, 100).map((w) => ({ '@type': 'DefinedTerm', name: w.ar, description: w.en })),
  };
  return (
    <>
      <JsonLd data={ld} />
      <QuranWordsClient words={words} total={data.total} />
    </>
  );
}
