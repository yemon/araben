'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/icons';
import { Journey, type JourneyLists } from '@/components/home/Journey';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import { rememberKidsFrom } from '@/lib/kids/lock';

/**
 * The home page: the journey from the alphabet to conversation (the scene),
 * then the rest of the site in one quiet row, word search, and installing
 * the app.
 */

const BN = '০১২৩৪৫৬৭৮৯';
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => BN[+d]);

const L = {
  moreH: { bn: 'পথের পাশে আরও যা আছে', en: 'More along the way' },
  search: { bn: 'যেকোনো শব্দ খোঁজো: বাংলা, ইংরেজি বা আরবিতে', en: 'Look up any word in Bangla, English or Arabic' },
  searchBtn: { bn: 'খোঁজো', en: 'Search' },
  surahs: { bn: 'শব্দে শব্দে সূরা', en: 'Surahs word by word' },
  surahsD: { bn: (n: number) => `${bnNum(n)}টি সূরা, প্রতিটি শব্দের অর্থসহ`, en: (n: number) => `${n} surahs, every word explained` },
  q500: { bn: 'কুরআনের ৫০০ শব্দ', en: '500 Quran words' },
  q500D: { bn: 'যা দিয়ে কুরআনের ৭৭% গঠিত', en: 'Together, 77% of the Quran' },
  hidden: { bn: 'বাংলায় লুকানো আরবি', en: 'Arabic hidden in Bangla' },
  hiddenD: { bn: (n: number) => `কিতাব, দুনিয়া, হিসাবসহ ${bnNum(n)}টি শব্দ`, en: (n: number) => `Kitab, dunya, hisab and ${n - 3} more` },
  roots: { bn: 'মূল-শব্দের পরিবার', en: 'Root families' },
  rootsD: { bn: (n: number) => `${bnNum(n)}টি মূল, প্রতিটি থেকে অনেক শব্দ`, en: (n: number) => `${n} roots, each a family of words` },
  kids: { bn: 'কিডস কর্নার', en: 'Kids’ corner' },
  kidsD: { bn: 'ছবি আর খেলায় হরফ, বাচ্চাদের জন্য', en: 'Letters with pictures and games' },
  appH: { bn: 'ফোনে অ্যাপ হিসেবে রাখো', en: 'Keep it on your phone' },
  appD: { bn: 'হোম স্ক্রিন থেকে এক ট্যাপে খোলে, আর আগে দেখা পাতাগুলো ইন্টারনেট ছাড়াও চলে।', en: 'It opens from your home screen in one tap, and pages you have seen work offline.' },
  appBtn: { bn: 'ইনস্টল করো', en: 'Install' },
  appIos: { bn: 'Safari-তে শেয়ার বাটন চেপে “Add to Home Screen” বাছো।', en: 'In Safari, tap Share, then “Add to Home Screen”.' },
  appOther: { bn: 'ব্রাউজারের মেনু থেকে “Install app” বা “Add to Home Screen” বাছো।', en: 'Choose “Install app” or “Add to Home Screen” from your browser menu.' },
};

interface Props {
  lists: JourneyLists;
  counts: { surahs: number; hidden: number; roots: number };
}

export function HomeClient({ lists, counts }: Props) {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';

  const places: { href: string; icon: IconName; title: string; desc: string; kids?: boolean }[] = [
    { href: '/surahs/', icon: 'scroll', title: t(L.surahs), desc: t(L.surahsD)(counts.surahs) },
    { href: '/quran-words/', icon: 'listCheck', title: t(L.q500), desc: t(L.q500D) },
    { href: '/hidden/', icon: 'eye', title: t(L.hidden), desc: t(L.hiddenD)(counts.hidden) },
    { href: '/roots/', icon: 'sprout', title: t(L.roots), desc: t(L.rootsD)(counts.roots) },
    { href: '/kids/', icon: 'star', title: t(L.kids), desc: t(L.kidsD), kids: true },
  ];

  return (
    <>
      <Journey lists={lists} />

      <section aria-labelledby="more-h" className="mx-auto max-w-6xl px-4 pb-10 pt-12 md:pt-16">
        <h2 id="more-h" className={`display text-2xl md:text-3xl ${bn}`}>
          {t(L.moreH)}
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p) => (
            <li key={p.href} className="border-b border-border">
              <Link href={p.href} onClick={p.kids ? () => rememberKidsFrom('/') : undefined} className="group flex items-center gap-3 py-3.5 text-fg no-underline">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${p.kids ? 'text-white' : 'bg-accent-soft text-accent'}`}
                  style={p.kids ? { background: 'linear-gradient(135deg, #7546ef, #c04ef0)' } : undefined}
                >
                  <Icon name={p.icon} size={19} className={p.kids ? 'fill-[#ffd24a] text-[#ffd24a]' : ''} />
                </span>
                <span className="min-w-0">
                  <span className={`block font-semibold ${bn}`}>{p.title}</span>
                  <span className={`block truncate text-sm text-fg-2 ${bn}`}>{p.desc}</span>
                </span>
                <Icon name="chevronRight" size={16} className="ml-auto shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
          <li className="flex items-center border-b border-border py-2.5">
            <form action="/search/" method="get" role="search" className="flex w-full items-center gap-2 rounded-xl border border-border bg-surface p-1 pl-3 focus-within:border-[color:var(--accent)]">
              <Icon name="search" size={17} className="text-muted" />
              <input
                type="search"
                name="q"
                placeholder={t(L.search)}
                aria-label={t(L.search)}
                className={`h-9 min-w-0 flex-1 bg-transparent text-[14px] text-fg outline-none placeholder:text-muted ${bn}`}
              />
              <button type="submit" className={`h-9 shrink-0 rounded-lg bg-[color:var(--bg-2)] px-3 text-sm font-medium text-fg hover:text-accent ${bn}`}>
                {t(L.searchBtn)}
              </button>
            </form>
          </li>
        </ul>
      </section>

      <AppStrip />
    </>
  );
}

function AppStrip() {
  const t = useT();
  const { lang } = useLang();
  const bn = lang === 'bn' ? 'bn' : '';
  const [state, setState] = useState<'hidden' | 'native' | 'ios' | 'other'>('hidden');
  const busy = useRef(false);

  useEffect(() => {
    if (matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone) return;
    const pick = () => setState(window.__bip ? 'native' : /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'ios' : 'other');
    pick();
    const done = () => setState('hidden');
    window.addEventListener('araben:installable', pick);
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('araben:installable', pick);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  if (state === 'hidden') return null;
  return (
    <section className="mx-auto max-w-6xl px-4 pb-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:flex-row sm:items-center">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon name="download" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className={`font-semibold ${bn}`}>{t(L.appH)}</h2>
          <p className={`text-sm text-fg-2 ${bn}`}>{state === 'ios' ? t(L.appIos) : state === 'other' ? t(L.appOther) : t(L.appD)}</p>
        </div>
        {state === 'native' && (
          <button
            type="button"
            className="btn btn-primary shrink-0 text-sm"
            onClick={async () => {
              if (busy.current) return;
              busy.current = true;
              const e = window.__bip;
              window.__bip = null;
              await e?.prompt().catch(() => {});
              setState('hidden');
            }}
          >
            <span className={bn}>{t(L.appBtn)}</span>
          </button>
        )}
      </div>
    </section>
  );
}
