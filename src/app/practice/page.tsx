import { pageMetadata } from '@/lib/seo';
import { PracticeHub } from './PracticeHub';

export const metadata = pageMetadata({
  title: 'Arabic games & practice',
  description: 'Games for learning the Arabic letters: hear a letter and find it, see a letter and find its sound, and trace letters and words.',
  path: '/practice/',
  extraKeywords: ['Arabic games', 'Arabic alphabet games', 'আরবি গেম'],
});

export default function Page() {
  return <PracticeHub />;
}
