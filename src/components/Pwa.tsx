'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { isFullscreenRoute } from '@/lib/nav';
import { useT } from '@/lib/i18n/t';
import { Icon } from './icons';

/**
 * The installable app: registers the service worker (public/sw.js) and, on
 * a phone, offers to install the site at most once a week.
 *
 * Chrome, Edge and Samsung Internet announce that the site can be installed
 * with a `beforeinstallprompt` event, which can come before React is running,
 * so pwaInitScript (lib/pwa.ts, in the page head) catches it and keeps it on window.
 * Safari on iOS has no such event: there the offer is the two taps to do it
 * by hand (Share, then Add to Home Screen).
 */

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
declare global {
  interface Window {
    __bip?: InstallEvent | null;
  }
}

const ASKED = 'araben-install-asked';
const WEEK = 7 * 24 * 60 * 60 * 1000;
const DELAY = 6000;

const L = {
  title: { en: 'Install araben.tech', bn: 'araben.tech অ্যাপ ইনস্টল করো' },
  body: {
    en: 'One tap from your home screen, full screen, and pages you have opened work offline.',
    bn: 'হোম স্ক্রিন থেকে এক ট্যাপে খুলবে, পুরো স্ক্রিনে—আর আগে খোলা পাতা অফলাইনেও চলবে।',
  },
  install: { en: 'Install', bn: 'ইনস্টল' },
  later: { en: 'Not now', bn: 'এখন না' },
  close: { en: 'Close', bn: 'বন্ধ করো' },
  iosStep1: { en: 'Tap Share', bn: 'শেয়ার বাটনে ট্যাপ করো' },
  iosStep2: { en: 'Choose “Add to Home Screen”', bn: '“Add to Home Screen” বাছো' },
  gotIt: { en: 'Got it', bn: 'বুঝেছি' },
};

const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function readAsked() {
  try {
    return Number(localStorage.getItem(ASKED)) || 0;
  } catch {
    return 0;
  }
}
function markAsked() {
  try {
    localStorage.setItem(ASKED, String(Date.now()));
  } catch {}
}

export function Pwa() {
  const t = useT();
  const pathname = usePathname() ?? '/';
  const [show, setShow] = useState<null | 'native' | 'ios'>(null);

  // The service worker: production only, so development never serves stale files.
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const register = () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    if (document.readyState === 'complete') register();
    else {
      window.addEventListener('load', register, { once: true });
      return () => window.removeEventListener('load', register);
    }
  }, []);

  // The weekly offer, on a phone, in the browser (not in the app itself).
  useEffect(() => {
    if (!matchMedia('(max-width: 767.98px)').matches || isStandalone()) return;
    if (Date.now() - readAsked() < WEEK) return;
    const ios = isIOS();
    let ready = false;
    const offer = () => {
      if (!ready) return;
      if (window.__bip) setShow('native');
      else if (ios) setShow('ios');
      else return;
      markAsked();
    };
    const timer = setTimeout(() => {
      ready = true;
      offer();
    }, DELAY);
    const onInstallable = () => offer();
    const onInstalled = () => setShow(null);
    window.addEventListener('araben:installable', onInstallable);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('araben:installable', onInstallable);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Not over a game or the recitation player.
  if (!show || isFullscreenRoute(pathname) || /^\/quran\/[^/]+\/?$/.test(pathname)) return null;

  const install = async () => {
    const e = window.__bip;
    setShow(null);
    if (!e) return;
    window.__bip = null;
    await e.prompt().catch(() => {});
  };

  return (
    <div
      role="dialog"
      aria-labelledby="pwa-title"
      className="pwa-offer sheet-in fixed inset-x-3 z-30 mx-auto max-w-md rounded-2xl border border-border bg-surface p-4 shadow-2xl md:hidden"
      style={{ bottom: 'calc(var(--bnav) + 0.5rem)' }}
    >
      <button
        type="button"
        onClick={() => setShow(null)}
        aria-label={t(L.close)}
        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-[color:var(--bg)] hover:text-fg"
      >
        <Icon name="x" size={16} />
      </button>
      <div className="flex items-start gap-3 pr-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl shadow-sm" />
        <div className="min-w-0">
          <h2 id="pwa-title" className="text-[15px] font-semibold leading-snug text-fg">
            {t(L.title)}
          </h2>
          <p className="mt-0.5 text-[13px] leading-snug text-fg-2">{t(L.body)}</p>
        </div>
      </div>

      {show === 'native' ? (
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" className="btn btn-ghost text-sm" onClick={() => setShow(null)}>
            {t(L.later)}
          </button>
          <button type="button" className="btn btn-primary inline-flex items-center gap-2 text-sm" onClick={install}>
            <Icon name="download" size={16} />
            {t(L.install)}
          </button>
        </div>
      ) : (
        <>
          <ol className="mt-3 space-y-1.5 text-[13px] text-fg">
            <li className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon name="share" size={15} />
              </span>
              {t(L.iosStep1)}
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon name="plusSquare" size={15} />
              </span>
              {t(L.iosStep2)}
            </li>
          </ol>
          <div className="mt-3 flex justify-end">
            <button type="button" className="btn btn-primary text-sm" onClick={() => setShow(null)}>
              {t(L.gotIt)}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
