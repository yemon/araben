import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/seo';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: siteConfig.title,
    short_name: siteConfig.name,
    description: siteConfig.tagline,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    prefer_related_applications: false,
    background_color: '#f0e3c6',
    theme_color: '#f0e3c6',
    lang: 'bn',
    dir: 'ltr',
    categories: ['education', 'books'],
    // Long-press the app icon for these.
    shortcuts: [
      { name: 'Alphabet', short_name: 'Alphabet', url: '/alphabet/', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Real scenarios', short_name: 'Scenarios', url: '/scenarios/', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Quran, letter by letter', short_name: 'Quran', url: '/quran/', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Games', short_name: 'Games', url: '/practice/', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  };
}
