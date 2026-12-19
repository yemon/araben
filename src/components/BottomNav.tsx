'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { isFullscreenRoute } from '@/lib/nav';
import { groupById, inGroup, inItem, type Bi, type NavGroup } from '@/lib/navGroups';
import { useT } from '@/lib/i18n/t';
import { Icon, type IconName } from './icons';

/**
 * The phone's floating bottom bar: five places a thumb can reach. Home, the
 * scenarios and the games go straight to their page; Learn and Quran open a
 * small sheet of their pages above the bar.
 *
 * The bar's height is the CSS variable --bnav (globals.css), which other
 * things pinned to the bottom of the screen sit above. The recitation
 * player has its own dock there, so the bar stands aside on it.
 */

type Tab = { id: string; label: Bi; icon: IconName; href?: string; groups?: NavGroup[]; match: (p: string) => boolean };

const LEARN = ['basics', 'grammar', 'words'].map(groupById);
const QURAN = [groupById('quran')];

const TABS: Tab[] = [
  { id: 'home', label: { bn: 'হোম', en: 'Home' }, icon: 'home', href: '/', match: (p) => p === '/' },
  { id: 'learn', label: { bn: 'শেখা', en: 'Learn' }, icon: 'cap', groups: LEARN, match: (p) => LEARN.some((g) => inGroup(g, p)) },
  { id: 'scenarios', label: { bn: 'দৃশ্য', en: 'Scenarios' }, icon: 'messages', href: '/scenarios/', match: (p) => p.startsWith('/scenarios/') },
  { id: 'quran', label: { bn: 'কুরআন', en: 'Quran' }, icon: 'quran', groups: QURAN, match: (p) => QURAN.some((g) => inGroup(g, p)) },
  { id: 'games', label: { bn: 'গেম', en: 'Games' }, icon: 'gamepad', href: '/practice/', match: (p) => p.startsWith('/practice/') },
];

// The recitation player (/quran/<passage>/) keeps the bottom of the screen.
const standsAside = (p: string) => isFullscreenRoute(p) || /^\/quran\/[^/]+\/?$/.test(p);

export function BottomNav() {
  const t = useT();
  const pathname = usePathname() ?? '/';
  const [sheet, setSheet] = useState<string | null>(null);
  // A phone's keyboard pushes a pinned bar up over the page: hide it while typing.
  const [typing, setTyping] = useState(false);
  const hidden = standsAside(pathname);

  useEffect(() => setSheet(null), [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('no-bnav', hidden);
    return () => document.documentElement.classList.remove('no-bnav');
  }, [hidden]);

  useEffect(() => {
    const isField = (e: Event) => {
      const el = e.target as HTMLElement | null;
      return !!el && (el.tagName === 'TEXTAREA' || el.isContentEditable || (el.tagName === 'INPUT' && !/^(button|checkbox|radio|range|submit|reset|file|color)$/.test((el as HTMLInputElement).type)));
    };
    const onIn = (e: FocusEvent) => isField(e) && setTyping(true);
    const onOut = (e: FocusEvent) => isField(e) && setTyping(false);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  // While a sheet is up, the install offer (Pwa.tsx) steps out of its way.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-bnav-sheet', !!sheet);
  }, [sheet]);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheet]);

  if (hidden) return null;
  const open = TABS.find((x) => x.id === sheet);

  return (
    <>
      {/* Room at the end of the page, so the bar never covers the last lines. */}
      <div aria-hidden className="lg:hidden" style={{ height: 'var(--bnav)' }} />

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/25 lg:hidden" onClick={() => setSheet(null)} aria-hidden />
          <div
            role="dialog"
            aria-label={t(open.label)}
            className="sheet-in fixed inset-x-3 z-50 mx-auto max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface p-3 shadow-2xl lg:hidden"
            style={{ bottom: 'calc(var(--bnav) + 0.25rem)', maxHeight: 'calc(100dvh - var(--bnav) - 5.5rem)' }}
          >
            {open.groups!.map((g) => (
              <section key={g.id} className="mb-3 last:mb-0">
                <h2 className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-accent">
                  <Icon name={g.icon} size={14} />
                  {t(g.label)}
                </h2>
                <ul className="grid grid-cols-2 gap-1.5">
                  {g.items!.map((i) => {
                    const here = inItem(i, pathname) && !g.items!.some((o) => o !== i && o.href.length > i.href.length && inItem(o, pathname));
                    return (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          aria-current={here ? 'page' : undefined}
                          onClick={() => setSheet(null)}
                          className={`flex h-full items-center gap-2.5 rounded-xl border px-2.5 py-2 no-underline transition-colors active:scale-[0.98] ${
                            here ? 'border-[color:var(--accent)] bg-accent-soft text-accent' : 'border-border text-fg'
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                            <Icon name={i.icon} size={17} />
                          </span>
                          <span className="text-[13px] font-medium leading-tight">{t(i.label)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 transition-transform duration-200 lg:hidden ${typing ? 'translate-y-full' : ''}`}
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.5rem)' }}
      >
        <nav
          aria-label="Bottom"
          className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 rounded-2xl border border-border shadow-[0_8px_30px_-6px_rgba(0,0,0,0.25)] backdrop-blur-lg"
          style={{ background: 'color-mix(in oklab, var(--surface) 90%, transparent)' }}
        >
          {TABS.map((tab) => {
            const active = sheet ? sheet === tab.id : tab.match(pathname);
            const inner = (
              <>
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? 'bg-accent-soft text-accent' : ''}`}
                >
                  <Icon name={tab.icon} size={20} strokeWidth={active ? 2.2 : 1.8} />
                </span>
                <span className={`text-[10.5px] leading-none ${active ? 'font-semibold text-accent' : ''}`}>{t(tab.label)}</span>
              </>
            );
            const cls = 'flex flex-col items-center gap-1 pb-2 pt-1.5 text-fg-2 no-underline select-none [-webkit-tap-highlight-color:transparent]';
            return tab.href ? (
              <Link key={tab.id} href={tab.href} className={cls} aria-current={active ? 'page' : undefined} onClick={() => setSheet(null)}>
                {inner}
              </Link>
            ) : (
              <button
                key={tab.id}
                type="button"
                className={cls}
                aria-expanded={sheet === tab.id}
                aria-haspopup="dialog"
                onClick={() => setSheet((s) => (s === tab.id ? null : tab.id))}
              >
                {inner}
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
