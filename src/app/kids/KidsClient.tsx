'use client';

import './kids.css';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useLang } from '@/lib/i18n/LangProvider';
import { startKids } from '@/lib/kids/engine';
import { KIDS_FLAG, KIDS_FROM } from '@/lib/kids/lock';

/**
 * The kids' corner (Alifly), full screen: no site header, footer or bottom
 * bar (lib/nav.ts). Entering sets the lock (lib/kids/lock.ts); Back only
 * shows "tap Exit", and Exit returns to the page the child came from.
 */
export function KidsClient() {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof startKids> | null>(null);
  const { lang, setLang } = useLang();
  const setLangRef = useRef(setLang);
  setLangRef.current = setLang;
  const router = useRouter();
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    let from = '/';
    let inApp = false;
    try {
      localStorage.setItem(KIDS_FLAG, '1');
      from = sessionStorage.getItem(KIDS_FROM) || '/';
      // Came by a link on this visit: the page before is one step back.
      inApp = sessionStorage.getItem(KIDS_FROM + '-inapp') === '1';
      sessionStorage.removeItem(KIDS_FROM + '-inapp');
    } catch {}

    // Hold Back: an extra history entry, put back each time Back takes it.
    const lockState = () => ({ ...(history.state ?? {}), kidsLock: true });
    history.pushState(lockState(), '');
    const onPop = () => {
      history.pushState(lockState(), '');
      api.current?.toast('exitHint');
    };
    window.addEventListener('popstate', onPop);

    const exit = () => {
      window.removeEventListener('popstate', onPop);
      try {
        localStorage.removeItem(KIDS_FLAG);
        sessionStorage.removeItem(KIDS_FROM);
      } catch {}
      // Back past the lock entry and the corner itself, to where the child came from.
      if (inApp) history.go(-2);
      else router.replace(from);
    };

    api.current = startKids(ref.current!, { lang: langRef.current, onExit: exit, onLang: (l) => setLangRef.current(l) });
    return () => {
      window.removeEventListener('popstate', onPop);
      api.current?.destroy();
      api.current = null;
    };
  }, [router]);

  useEffect(() => {
    api.current?.setLang(lang);
  }, [lang]);

  return <div ref={ref} className="kids" />;
}
