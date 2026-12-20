import { pageMetadata } from '@/lib/seo';
import { KidsClient } from './KidsClient';

export const metadata = pageMetadata({
  title: 'Alifly — Arabic alphabet for kids',
  description:
    'Alifly: the Arabic alphabet for children. Learn each letter with a picture word, trace it with a finger, and play matching, memory and quiz games — with native Arabic audio.',
  path: '/kids/',
  extraKeywords: ['Arabic for kids', 'Arabic alphabet for children', 'বাচ্চাদের আরবি'],
});

export default function KidsPage() {
  return <KidsClient />;
}
