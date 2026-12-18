import type { Metadata } from 'next';

export const siteConfig = {
  name: 'araben.tech',
  title: 'araben.tech — Learn Arabic for Bangla & English speakers',
  // ~155 characters: what search results show under the title.
  tagline:
    'Learn Arabic in Bangla and English: everyday conversations, Quran surahs word by word, letter-by-letter recitation with tajweed, and Arabic root families. Free.',
  url: 'https://araben.tech',
  // Pages render in Bangla first; English is one click away on the same URL.
  locale: 'bn_BD',
  alternateLocale: 'en_US',
  ogImage: {
    url: '/og-image.png',
    width: 1200,
    height: 630,
    alt: 'araben.tech — Learn Arabic, word by word. বাংলায় আরবি শেখো।',
  },
  keywords: [
    'learn Arabic',
    'Arabic for Bangla speakers',
    'Arabic for Bengali speakers',
    'আরবি শেখা',
    'বাংলায় আরবি শিক্ষা',
    'Arabic vocabulary',
    'Arabic root system',
    'basic Arabic conversation',
    'Quran word by word',
    'কুরআন শব্দে শব্দে',
    'Quran letter by letter',
    'tajweed',
    'Arabic words in Bangla',
    'Modern Standard Arabic',
    'Fusha',
  ],
};

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  extraKeywords?: string[];
}): Metadata {
  const isHome = input.title === siteConfig.name;
  const fullTitle = isHome ? siteConfig.title : `${input.title} — ${siteConfig.name}`;
  const url = `${siteConfig.url}${input.path.startsWith('/') ? '' : '/'}${input.path}`;

  return {
    // absolute prevents the root layout template from re-appending the site name
    title: { absolute: fullTitle },
    description: input.description,
    keywords: [...siteConfig.keywords, ...(input.extraKeywords || [])].join(', '),
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description: input.description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      alternateLocale: [siteConfig.alternateLocale],
      type: isHome ? 'website' : 'article',
      images: [siteConfig.ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: input.description,
      images: [siteConfig.ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
    },
  };
}
