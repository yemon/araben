import { dict } from '@/lib/i18n/dict';
import type { IconName } from '@/components/icons';

/**
 * The site's sections, grouped: the desktop menus, the phone menu and the
 * phone's bottom bar all read from here. A group with items opens a menu;
 * one with only an href is a plain link.
 */

export type Bi = { bn: string; en: string };
export type NavItem = { href: string; label: Bi; hint: Bi; icon: IconName };
export type NavGroup = { id: string; label: Bi; icon: IconName; href?: string; hint?: Bi; items?: NavItem[] };

export const GROUPS: NavGroup[] = [
  {
    id: 'basics',
    label: { bn: 'আরবি বেসিক', en: 'Arabic Basics' },
    icon: 'cap',
    items: [
      { href: '/alphabet/', label: dict.nav.alphabet, hint: dict.navHint.alphabet, icon: 'letters' },
      { href: '/basics/', label: { bn: 'বেসিক শব্দ ও বাক্য', en: 'Basic words & phrases' }, hint: dict.navHint.basics, icon: 'chat' },
    ],
  },
  {
    id: 'grammar',
    label: dict.nav.grammar,
    icon: 'layers',
    items: [
      { href: '/grammar/', label: { bn: 'ব্যাকরণের ম্যাপ', en: 'Grammar map' }, hint: dict.navHint.grammar, icon: 'map' },
      { href: '/grammar/sentence-types/', label: { bn: 'বাক্যের ধরন', en: 'Sentence types' }, hint: { bn: 'নামবাচক ও ক্রিয়াবাচক বাক্য', en: 'Nominal and verbal sentences' }, icon: 'lines' },
      { href: '/grammar/pronouns/', label: { bn: 'সর্বনাম', en: 'Pronouns' }, hint: { bn: 'আমি, তুমি, সে…', en: 'I, you, he…' }, icon: 'users' },
      { href: '/grammar/verbs/', label: { bn: 'ক্রিয়া', en: 'Verbs' }, hint: { bn: 'অতীত, বর্তমান, আদেশ', en: 'Past, present, command' }, icon: 'zap' },
      { href: '/grammar/mistakes/', label: { bn: 'সাধারণ ভুল', en: 'Common mistakes' }, hint: { bn: 'যেগুলো সবাই করে', en: 'The ones everyone makes' }, icon: 'alert' },
    ],
  },
  {
    id: 'scenarios',
    label: { bn: 'বাস্তব দৃশ্য', en: 'Real Scenarios' },
    icon: 'messages',
    href: '/scenarios/',
    hint: dict.navHint.scenarios,
  },
  {
    id: 'quran',
    label: { bn: 'আল-কুরআন', en: 'Al-Quran' },
    icon: 'quran',
    items: [
      { href: '/surahs/', label: dict.nav.surahs, hint: dict.navHint.surahs, icon: 'scroll' },
      { href: '/quran/', label: dict.nav.quran, hint: dict.navHint.quran, icon: 'wave' },
      { href: '/quran-words/', label: { bn: 'কুরআনের ৫০০ শব্দ', en: '500 common words' }, hint: { bn: 'কুরআনের ৭৭% এই শব্দগুলোই', en: '77% of the Quran’s text' }, icon: 'listCheck' },
    ],
  },
  {
    id: 'words',
    label: { bn: 'শব্দ', en: 'Words' },
    icon: 'library',
    items: [
      { href: '/roots/', label: dict.nav.roots, hint: dict.navHint.roots, icon: 'sprout' },
      { href: '/hidden/', label: dict.nav.hidden, hint: dict.navHint.hidden, icon: 'eye' },
      { href: '/search/', label: dict.nav.search, hint: dict.navHint.search, icon: 'search' },
    ],
  },
  {
    id: 'games',
    label: { bn: 'গেম ও অনুশীলন', en: 'Games' },
    icon: 'gamepad',
    items: [
      { href: '/practice/listen/', label: { bn: 'শুনে হরফ চেনো', en: 'Hear it, find the letter' }, hint: { bn: 'আওয়াজ শুনে সঠিক হরফ বাছো', en: 'Pick the letter you hear' }, icon: 'ear' },
      { href: '/practice/sound-match/', label: { bn: 'হরফ দেখে আওয়াজ চেনো', en: 'See it, find the sound' }, hint: { bn: 'হরফের সঠিক উচ্চারণ বাছো', en: 'Pick the sound of the letter' }, icon: 'volume' },
      { href: '/practice/letters/', label: { bn: 'হরফ লেখো', en: 'Trace a letter' }, hint: { bn: '২৮টি হরফ ট্রেস করো', en: 'Trace the 28 letters' }, icon: 'pen' },
      { href: '/practice/trace/', label: dict.nav.traceGame, hint: dict.navHint.traceGame, icon: 'spline' },
    ],
  },
];

export const groupById = (id: string) => GROUPS.find((g) => g.id === id)!;

export const inItem = (i: NavItem, path: string) =>
  path.startsWith(i.href) || (i.href === '/practice/letters/' && path.startsWith('/practice/trace/letter-'));

export const inGroup = (g: NavGroup, path: string) =>
  g.href ? path.startsWith(g.href) : !!g.items?.some((i) => inItem(i, path));
