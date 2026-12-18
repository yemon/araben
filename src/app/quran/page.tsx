import { pageMetadata } from '@/lib/seo';
import { QuranClient } from './QuranClient';

export const metadata = pageMetadata({
  title: 'Quran, letter by letter',
  description:
    'Follow a Quran recitation letter by letter: each Arabic letter lights up as the reciter says it, with madd lengths, ghunna and word-by-word meanings in English and Bangla.',
  path: '/quran/',
});

export default function QuranPage() {
  return <QuranClient />;
}
