import { ListenGame } from '@/components/games/GamePage';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Hear it, find the letter — Arabic listening game',
  description: 'Hear an Arabic letter, by name or with fatḥah, kasrah or ḍammah, and pick it out from letters that sound or look alike. Ten questions a round.',
  path: '/practice/listen/',
  extraKeywords: ['Arabic letters listening', 'Arabic alphabet quiz', 'আরবি হরফ চেনা'],
});

export default function Page() {
  return <ListenGame />;
}
