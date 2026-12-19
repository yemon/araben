import { pageMetadata } from '@/lib/seo';
import { LettersClient } from './LettersClient';

export const metadata = pageMetadata({
  title: 'Trace the Arabic letters',
  description: 'Practise writing each of the 28 Arabic letters by tracing it stroke by stroke, with numbered start points and arrows.',
  path: '/practice/letters/',
  extraKeywords: ['trace Arabic letters', 'Arabic handwriting', 'আরবি হরফ লেখা'],
});

export default function Page() {
  return <LettersClient />;
}
