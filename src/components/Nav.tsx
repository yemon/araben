'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { isFullscreenRoute } from '@/lib/nav';
import { ThemeToggle } from './ThemeToggle';
import { LangSwitcher } from './LangSwitcher';
import { useT } from '@/lib/i18n/t';
import { dict } from '@/lib/i18n/dict';

function LogoMark({ className = '' }: { className?: string }) {
  return (
    <span
      className={'inline-flex items-center justify-center w-8 h-8 rounded-xl shrink-0 ' + className}
      style={{ background: 'var(--gradient-accent)' }}
      aria-hidden
    >
      <span className="ar text-[color:var(--accent-fg)] font-bold" style={{ fontSize: '1.15em', lineHeight: 1 }}>
        ع
      </span>
    </span>
  );
}

type Bi = { bn: string; en: string };
type Item = { href: string; label: Bi; hint: Bi };
type Group = { id: string; label: Bi; href?: string; items?: Item[] };

// The site's sections, grouped. A group with items opens a menu; one with
// only an href is a plain link.
const GROUPS: Group[] = [
  {
    id: 'basics',
    label: { bn: 'আরবি বেসিক', en: 'Arabic Basics' },
    items: [
      { href: '/alphabet/', label: dict.nav.alphabet, hint: dict.navHint.alphabet },
      { href: '/basics/', label: { bn: 'বেসিক শব্দ ও বাক্য', en: 'Basic words & phrases' }, hint: dict.navHint.basics },
    ],
  },
  {
    id: 'grammar',
    label: dict.nav.grammar,
    items: [
      { href: '/grammar/', label: { bn: 'ব্যাকরণের ম্যাপ', en: 'Grammar map' }, hint: dict.navHint.grammar },
      { href: '/grammar/sentence-types/', label: { bn: 'বাক্যের ধরন', en: 'Sentence types' }, hint: { bn: 'নামবাচক ও ক্রিয়াবাচক বাক্য', en: 'Nominal and verbal sentences' } },
      { href: '/grammar/pronouns/', label: { bn: 'সর্বনাম', en: 'Pronouns' }, hint: { bn: 'আমি, তুমি, সে…', en: 'I, you, he…' } },
      { href: '/grammar/verbs/', label: { bn: 'ক্রিয়া', en: 'Verbs' }, hint: { bn: 'অতীত, বর্তমান, আদেশ', en: 'Past, present, command' } },
      { href: '/grammar/mistakes/', label: { bn: 'সাধারণ ভুল', en: 'Common mistakes' }, hint: { bn: 'যেগুলো সবাই করে', en: 'The ones everyone makes' } },
    ],
  },
  {
    id: 'scenarios',
    label: { bn: 'বাস্তব দৃশ্য', en: 'Real Scenarios' },
    href: '/scenarios/',
  },
  {
    id: 'quran',
    label: { bn: 'আল-কুরআন', en: 'Al-Quran' },
    items: [
      { href: '/surahs/', label: dict.nav.surahs, hint: dict.navHint.surahs },
      { href: '/quran/', label: dict.nav.quran, hint: dict.navHint.quran },
    ],
  },
  {
    id: 'words',
    label: { bn: 'শব্দ', en: 'Words' },
    items: [
      { href: '/roots/', label: dict.nav.roots, hint: dict.navHint.roots },
      { href: '/hidden/', label: dict.nav.hidden, hint: dict.navHint.hidden },
      { href: '/search/', label: dict.nav.search, hint: dict.navHint.search },
    ],
  },
  {
    id: 'games',
    label: { bn: 'গেম ও অনুশীলন', en: 'Games' },
    items: [
      { href: '/practice/listen/', label: { bn: 'শুনে হরফ চেনো', en: 'Hear it, find the letter' }, hint: { bn: 'আওয়াজ শুনে সঠিক হরফ বাছো', en: 'Pick the letter you hear' } },
      { href: '/practice/sound-match/', label: { bn: 'হরফ দেখে আওয়াজ চেনো', en: 'See it, find the sound' }, hint: { bn: 'হরফের সঠিক উচ্চারণ বাছো', en: 'Pick the sound of the letter' } },
      { href: '/practice/letters/', label: { bn: 'হরফ লেখো', en: 'Trace a letter' }, hint: { bn: '২৮টি হরফ ট্রেস করো', en: 'Trace the 28 letters' } },
      { href: '/practice/trace/', label: dict.nav.traceGame, hint: dict.navHint.traceGame },
    ],
  },
];

const inGroup = (g: Group, path: string) =>
  g.href ? path.startsWith(g.href) : !!g.items?.some((i) => path.startsWith(i.href) || (i.href === '/practice/letters/' && path.startsWith('/practice/trace/letter-')));

function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const t = useT();
  const pathname = usePathname() ?? '/';
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // How the open menu was opened: a click on a menu that hover just opened
  // keeps it open (the pointer got there first) instead of closing it.
  const openedBy = useRef<'hover' | 'click'>('click');

  // A menu closes on a click elsewhere, on Escape, and on navigation.
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);
  useEffect(() => {
    setMenu(null);
    setOpen(false);
  }, [pathname]);

  // Hover opens a menu with a mouse; a short grace period lets the pointer
  // cross the gap between the button and its menu.
  const hoverOpen = (id: string) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (menu !== id) openedBy.current = 'hover';
    setMenu(id);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    closeTimer.current = setTimeout(() => setMenu(null), 180);
  };

  if (isFullscreenRoute(pathname)) return null;

  return (
    <header
      className="sticky top-0 z-40 border-b border-border/60 backdrop-blur-lg"
      style={{ background: 'color-mix(in oklab, var(--bg) 78%, transparent)' }}
    >
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-lg no-underline text-fg">
          <LogoMark />
          <span className="xl:hidden">
            araben<span className="text-accent">.tech</span>
          </span>
        </Link>

        <nav ref={navRef} className="hidden lg:flex items-center gap-0.5 ml-2" aria-label="Primary">
          {GROUPS.map((g) => {
            const active = inGroup(g, pathname);
            const base = `px-3 py-1.5 rounded-lg text-sm transition-colors no-underline flex items-center gap-1 ${
              active ? 'text-accent font-semibold' : 'text-fg hover:bg-surface'
            }`;
            if (g.href) {
              return (
                <Link key={g.id} href={g.href} className={base} aria-current={active ? 'page' : undefined}>
                  {t(g.label)}
                </Link>
              );
            }
            const isOpen = menu === g.id;
            return (
              <div key={g.id} className="relative" onPointerEnter={hoverOpen(g.id)} onPointerLeave={hoverClose}>
                <button
                  type="button"
                  className={`${base} ${isOpen ? 'bg-surface' : ''}`}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => {
                    if (isOpen && openedBy.current === 'click') setMenu(null);
                    else {
                      openedBy.current = 'click';
                      setMenu(g.id);
                    }
                  }}
                >
                  {t(g.label)}
                  <Chevron open={isOpen} />
                </button>
                {isOpen && (
                  <div className="absolute top-full left-0 pt-1.5 z-50">
                    <ul className="min-w-[17rem] rounded-xl border border-border bg-surface p-1.5 shadow-xl">
                      {g.items!.map((i) => {
                        const here = pathname.startsWith(i.href);
                        return (
                          <li key={i.href}>
                            <Link
                              href={i.href}
                              className={`block rounded-lg px-3 py-2 no-underline transition-colors hover:bg-[color:var(--bg)] ${here ? 'bg-accent-soft' : ''}`}
                              onClick={() => setMenu(null)}
                            >
                              <span className={`block text-sm font-medium ${here ? 'text-accent' : 'text-fg'}`}>{t(i.label)}</span>
                              <span className="block text-xs text-muted">{t(i.hint)}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:block">
            <LangSwitcher />
          </div>
          <ThemeToggle />
          <button
            className="lg:hidden px-2.5 py-1.5 rounded-lg border border-border hover:bg-surface transition-colors"
            aria-label={t(dict.nav.menu)}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {open ? (
                <>
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface" aria-label="Mobile primary">
          <ul className="px-4 py-2 divide-y divide-[color:var(--border-2)]">
            {GROUPS.map((g) => (
              <li key={g.id} className="py-2.5">
                {g.href ? (
                  <Link href={g.href} className="flex items-center justify-between py-1 no-underline text-fg" onClick={() => setOpen(false)}>
                    <span className="font-semibold">{t(g.label)}</span>
                    <span className="text-xs text-muted">{t(dict.navHint.scenarios)}</span>
                  </Link>
                ) : (
                  <>
                    <div className="text-xs font-semibold uppercase tracking-wider text-accent">{t(g.label)}</div>
                    <ul className="mt-1">
                      {g.items!.map((i) => (
                        <li key={i.href}>
                          <Link href={i.href} className="flex items-center justify-between gap-3 py-2 no-underline text-fg" onClick={() => setOpen(false)}>
                            <span className="font-medium">{t(i.label)}</span>
                            <span className="text-right text-xs text-muted">{t(i.hint)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
            <li className="pt-3 pb-2 md:hidden">
              <LangSwitcher />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
