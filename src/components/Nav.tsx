'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { isFullscreenRoute } from '@/lib/nav';
import { ThemeToggle } from './ThemeToggle';
import { LangSwitcher } from './LangSwitcher';
import { useT } from '@/lib/i18n/t';
import { dict } from '@/lib/i18n/dict';
import { GROUPS, inGroup, inItem, type NavGroup } from '@/lib/navGroups';
import { Icon } from './icons';
import { rememberKidsFrom } from '@/lib/kids/lock';

const KIDS = { bn: 'কিডস', en: 'Kids' };

/** Into the kids' corner (Alifly). Bright on purpose: it is a different place. */
function KidsButton({ from }: { from: string }) {
  const t = useT();
  return (
    <Link
      href="/kids/"
      onClick={() => rememberKidsFrom(from)}
      aria-label={t({ bn: 'কিডস কর্নার: বাচ্চাদের জন্য আরবি হরফ', en: "Kids' corner: Arabic letters for children" })}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-white no-underline shadow-sm transition-transform hover:-translate-y-px active:scale-95 sm:px-3.5"
      style={{ background: 'linear-gradient(135deg, #7546ef 0%, #c04ef0 55%, #ff7a59 100%)' }}
    >
      <Icon name="star" size={17} strokeWidth={2.2} className="fill-[#ffd24a] text-[#ffd24a]" />
      <span className="hidden sm:inline lg:hidden xl:inline">{t(KIDS)}</span>
    </Link>
  );
}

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

/** The item of a group that the page belongs to: the longest matching href. */
function activeHref(g: NavGroup, path: string) {
  let best = '';
  for (const i of g.items ?? []) if (inItem(i, path) && i.href.length > best.length) best = i.href;
  return best;
}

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
          <span className="max-[379px]:hidden lg:hidden">
            araben<span className="text-accent">.tech</span>
          </span>
        </Link>

        <nav ref={navRef} className="hidden lg:flex items-center gap-0.5 ml-2" aria-label="Primary">
          {GROUPS.map((g) => {
            const active = inGroup(g, pathname);
            const base = `px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors no-underline flex items-center gap-1 ${
              active ? 'text-accent font-semibold' : 'text-fg hover:bg-surface'
            }`;
            if (g.href) {
              return (
                <Link key={g.id} href={g.href} className={base} aria-current={active ? 'page' : undefined}>
                  <Icon name={g.icon} size={16} className="hidden 2xl:block" />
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
                  <Icon name={g.icon} size={16} className="hidden 2xl:block" />
                  {t(g.label)}
                  <Chevron open={isOpen} />
                </button>
                {isOpen && (
                  <div className="absolute top-full left-0 pt-1.5 z-50">
                    <ul className="min-w-[17rem] rounded-xl border border-border bg-surface p-1.5 shadow-xl">
                      {g.items!.map((i) => {
                        const here = i.href === activeHref(g, pathname);
                        return (
                          <li key={i.href}>
                            <Link
                              href={i.href}
                              className={`flex items-center gap-3 rounded-lg px-2.5 py-2 no-underline transition-colors hover:bg-[color:var(--bg)] ${here ? 'bg-accent-soft' : ''}`}
                              aria-current={here ? 'page' : undefined}
                              onClick={() => setMenu(null)}
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                                <Icon name={i.icon} size={17} />
                              </span>
                              <span className="min-w-0">
                                <span className={`block text-sm font-medium ${here ? 'text-accent' : 'text-fg'}`}>{t(i.label)}</span>
                                <span className="block text-xs text-muted">{t(i.hint)}</span>
                              </span>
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
          <KidsButton from={pathname} />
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
        <nav className="lg:hidden max-h-[calc(100dvh-4rem-var(--bnav))] overflow-y-auto border-t border-border bg-surface" aria-label="Mobile primary">
          <ul className="px-4 py-2 divide-y divide-[color:var(--border-2)]">
            <li className="py-2.5">
              <Link
                href="/kids/"
                className="flex items-center gap-3 py-1 no-underline text-fg"
                onClick={() => {
                  rememberKidsFrom(pathname);
                  setOpen(false);
                }}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: 'linear-gradient(135deg, #7546ef, #c04ef0)' }}>
                  <Icon name="star" size={17} className="fill-[#ffd24a] text-[#ffd24a]" />
                </span>
                <span className="font-semibold">{t({ bn: 'কিডস কর্নার', en: "Kids' corner" })}</span>
                <span className="ml-auto text-right text-xs text-muted">{t({ bn: 'ছবি, লেখা আর খেলায় হরফ', en: 'Letters with pictures & games' })}</span>
              </Link>
            </li>
            {GROUPS.map((g) => (
              <li key={g.id} className="py-2.5">
                {g.href ? (
                  <Link href={g.href} className="flex items-center gap-3 py-1 no-underline text-fg" onClick={() => setOpen(false)}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Icon name={g.icon} size={17} />
                    </span>
                    <span className="font-semibold">{t(g.label)}</span>
                    {g.hint && <span className="ml-auto text-right text-xs text-muted">{t(g.hint)}</span>}
                  </Link>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                      <Icon name={g.icon} size={14} />
                      {t(g.label)}
                    </div>
                    <ul className="mt-1">
                      {g.items!.map((i) => {
                        const here = i.href === activeHref(g, pathname);
                        return (
                          <li key={i.href}>
                            <Link
                              href={i.href}
                              className={`flex items-center gap-3 py-1.5 no-underline ${here ? 'text-accent' : 'text-fg'}`}
                              aria-current={here ? 'page' : undefined}
                              onClick={() => setOpen(false)}
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                                <Icon name={i.icon} size={17} />
                              </span>
                              <span className="font-medium">{t(i.label)}</span>
                              <span className="ml-auto text-right text-xs text-muted">{t(i.hint)}</span>
                            </Link>
                          </li>
                        );
                      })}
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
