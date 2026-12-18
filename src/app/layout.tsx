import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { themeInitScript } from '@/components/ThemeToggle';
import { siteConfig } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { LangProvider, langInitScript } from '@/lib/i18n/LangProvider';
import { fontVariables } from '@/lib/fonts';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.tagline,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: 'education',
  generator: 'Next.js',
  keywords: siteConfig.keywords,
  // No canonical here: children would inherit it and point at the home page.
  // Each page sets its own through pageMetadata().
  // favicon.ico, icon.svg and apple-icon.png in this folder, and
  // manifest.ts, are picked up by Next.js on their own.
  appleWebApp: { title: siteConfig.name, statusBarStyle: 'default' },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.tagline,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    alternateLocale: [siteConfig.alternateLocale],
    type: 'website',
    images: [siteConfig.ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.tagline,
    images: [siteConfig.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
  },
  // Google Search Console: put the token from the "HTML tag" method in .env.
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef1f4' },
    { media: '(prefers-color-scheme: dark)', color: '#1c2027' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgId = `${siteConfig.url}/#organization`;
  const siteLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': orgId,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.tagline,
        logo: {
          '@type': 'ImageObject',
          url: `${siteConfig.url}/icon-512.png`,
          width: 512,
          height: 512,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${siteConfig.url}/#website`,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.tagline,
        inLanguage: ['bn', 'en', 'ar'],
        publisher: { '@id': orgId },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteConfig.url}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    // data-scroll-behavior: Next.js turns the smooth scrolling off while it
    // changes page, so a new page jumps straight to its place.
    <html lang="bn" className={fontVariables} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: langInitScript }} />
      </head>
      <body>
        <LangProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-md focus:bg-accent focus:text-[color:var(--accent-fg)]"
          >
            Skip to content
          </a>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
        </LangProvider>
        <JsonLd data={siteLd} />
      </body>
    </html>
  );
}
