import { getQuranIndex } from '@/lib/quran/data';
import { pageMetadata } from '@/lib/seo';
import { QuranIndexClient } from './QuranIndexClient';

export const metadata = pageMetadata({
  title: 'Quran, letter by letter',
  description:
    'Follow a Quran recitation letter by letter: each Arabic letter lights up as the reciter says it, with madd lengths, ghunna and word-by-word meanings in English and Bangla. Al-Fatiha, Ayat al-Kursi, Al-Baqarah and Al-Kahf with Alafasy or Husary.',
  path: '/quran/',
});

export default async function QuranPage() {
  const idx = await getQuranIndex();
  return <QuranIndexClient passages={idx.passages} reciters={idx.reciters} />;
}
