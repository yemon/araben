import { MatchGame } from '@/components/games/GamePage';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'See it, find the sound — Arabic letter game',
  description: 'An Arabic letter is shown: listen to the recordings and pick the one that says it, by name or with its harakāt. Ten questions a round.',
  path: '/practice/sound-match/',
  extraKeywords: ['Arabic letter sounds', 'Arabic pronunciation quiz', 'আরবি উচ্চারণ'],
});

export default function Page() {
  return <MatchGame />;
}
