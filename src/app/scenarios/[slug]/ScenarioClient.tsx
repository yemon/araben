'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageIntro } from '@/components/PageIntro';
import { ChatDialogue } from '@/components/ChatDialogue';
import { ScenarioVideos } from '@/components/ScenarioVideos';
import { LineStudy } from '@/components/LineStudy';
import { NewWordsGrid } from '@/components/NewWordsGrid';
import { DoneToggle } from '@/components/DoneToggle';
import type { Scenario } from '@/types/content';
import { useT } from '@/lib/i18n/t';
import { dict } from '@/lib/i18n/dict';

export function ScenarioClient({
  scenario,
  prev,
  next,
}: {
  scenario: Scenario;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}) {
  const t = useT();
  // The line shown word by word: follows the video, or the learner's pick.
  const [studyLine, setStudyLine] = useState(0);
  useEffect(() => setStudyLine(0), [scenario.slug]);

  // Every scenario page is this one component; what it shows follows from
  // the scenario's data. With a video, the dialogue sits in the panel beside
  // it (ScenarioVideos), timed or not; without one, it is shown as a chat.
  return (
    // As wide as the site nav (max-w-6xl), so the video and its panel get
    // room; a tight heading, so they start high on the screen.
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <PageIntro
        compact
        crumbs={[
          { href: '/', labelKey: 'home', label: 'Home' },
          { href: '/scenarios/', labelKey: 'scenarios', label: 'Scenarios' },
          { label: scenario.englishTitle },
        ]}
        title={scenario.englishTitle}
        banglaSubtitle={scenario.banglaTitle}
      />

      {scenario.videos?.length ? (
        <ScenarioVideos videos={scenario.videos} turns={scenario.turns} />
      ) : (
        <ChatDialogue turns={scenario.turns} />
      )}

      {/* With a video the words sit in its card; a chat gets them here. */}
      {!scenario.videos?.length && scenario.turns.some((x) => x.study) && (
        <section className="mt-6 card p-4 sm:p-5">
          <LineStudy
            turn={scenario.turns[studyLine]}
            picker={{ turns: scenario.turns, current: studyLine, onSelect: setStudyLine }}
          />
        </section>
      )}

      {scenario.newWordsNote && (
        <section className="mt-8 card p-6">
          <div className="chip chip-warm mb-3">◆ {t(dict.section.newWords)}</div>
          <NewWordsGrid note={scenario.newWordsNote} />
        </section>
      )}

      <DoneToggle kind="scenario" slug={scenario.slug} className="mt-10" next={next ? { href: `/scenarios/${next.slug}/`, label: next.title } : undefined} />

      <nav
        className="mt-8 flex items-center justify-between text-sm gap-3"
        aria-label="Scenario"
      >
        {prev ? (
          <Link
            href={`/scenarios/${prev.slug}/`}
            className="btn btn-ghost text-sm"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/scenarios/${next.slug}/`}
            className="btn btn-ghost text-sm"
          >
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
