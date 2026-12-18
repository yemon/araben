import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { getQuranIndex, getQuranPassage } from '@/lib/quran/data';
import { pageMetadata, siteConfig } from '@/lib/seo';
import { QuranPlayer } from './QuranPlayer';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getQuranIndex()).passages.map((p) => ({ passage: p.id }));
}

export async function generateMetadata(props: { params: Promise<{ passage: string }> }) {
  const { passage } = await props.params;
  const p = (await getQuranIndex()).passages.find((x) => x.id === passage);
  if (!p) return {};
  return pageMetadata({
    title: `${p.title}, letter by letter`,
    description: `Listen to ${p.title} (${p.n} ${p.n === 1 ? 'ayah' : 'ayat'}) and watch each Arabic letter light up as the reciter says it: madd lengths counted live, ghunna marked, and every word broken into letters with tajweed notes in English and Bangla.`,
    path: `/quran/${p.id}/`,
    extraKeywords: [`${p.title} recitation`, `${p.title} tajweed`, 'Alafasy', 'Husary'],
  });
}

export default async function PassagePage(props: { params: Promise<{ passage: string }> }) {
  const { passage } = await props.params;
  const idx = await getQuranIndex();
  const meta = idx.passages.find((x) => x.id === passage);
  // The default reciter's file supplies the ayat rendered before the player loads.
  const data = meta && (await getQuranPassage(meta.id, idx.reciters[0].id));
  if (!meta || !data) notFound();

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `${meta.title}, letter by letter`,
    inLanguage: ['ar', 'en', 'bn'],
    learningResourceType: 'Interactive recitation',
    url: `${siteConfig.url}/quran/${meta.id}/`,
    isPartOf: { '@id': `${siteConfig.url}/#website` },
  };

  return (
    <>
      <JsonLd data={ld} />
      <QuranPlayer passage={meta} passages={idx.passages} reciters={idx.reciters}>
        {data.verses.map((v) => (
          <p key={v.k} className="v">
            {v.w.map((w) => w.t).join(' ')}{' '}
            <span className="end">۝{String(v.n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])}</span>
          </p>
        ))}
      </QuranPlayer>
    </>
  );
}
