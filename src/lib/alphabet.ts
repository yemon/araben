import type { Letter } from '@/types/content';

// The 28 letters of the Arabic alphabet (hurūf al-hijā'iyyah) with each
// letter's fatḥah / kasrah / ḍammah form, English + Bangla pronunciation,
// and (for ا و ي) the long-vowel companion.

export const LETTERS: Letter[] = [
  {
    order: 1,
    slug: 'alif',
    arabic: 'ا',
    name: 'Alif',
    englishSound: 'Aa / A',
    banglaSound: 'আলিফ (আ)',
    category: 'vowel',
    fatha: { arabic: 'أَ', english: 'a', bangla: 'আ' },
    kasra: { arabic: 'إِ', english: 'i', bangla: 'ই' },
    damma: { arabic: 'أُ', english: 'u', bangla: 'উ' },
    longVowel: { arabic: 'ا', english: 'ā (aa)', bangla: 'আ (দীর্ঘ)' },
  },
  {
    order: 2,
    slug: 'ba',
    arabic: 'ب',
    name: 'Bā',
    englishSound: 'B',
    banglaSound: 'বা',
    fatha: { arabic: 'بَ', english: 'ba', bangla: 'বা' },
    kasra: { arabic: 'بِ', english: 'bi', bangla: 'বি' },
    damma: { arabic: 'بُ', english: 'bu', bangla: 'বু' },
  },
  {
    order: 3,
    slug: 'ta',
    arabic: 'ت',
    name: 'Tā',
    englishSound: 'T',
    banglaSound: 'তা',
    fatha: { arabic: 'تَ', english: 'ta', bangla: 'তা' },
    kasra: { arabic: 'تِ', english: 'ti', bangla: 'তি' },
    damma: { arabic: 'تُ', english: 'tu', bangla: 'তু' },
  },
  {
    order: 4,
    slug: 'tha',
    arabic: 'ث',
    name: 'Thā',
    englishSound: 'Th (as in “think”)',
    banglaSound: 'ছা / থা (ইংরেজি "think"-এর "th")',
    englishNote: 'Unvoiced "th" like in *thin*, not *this*.',
    banglaNote: 'দাঁতের ফাঁকে জিহ্বা রেখে বলো — ইংরেজি "th" এর মতো।',
    fatha: { arabic: 'ثَ', english: 'tha', bangla: 'ছা / থা' },
    kasra: { arabic: 'ثِ', english: 'thi', bangla: 'ছি / থি' },
    damma: { arabic: 'ثُ', english: 'thu', bangla: 'ছু / থু' },
  },
  {
    order: 5,
    slug: 'jim',
    arabic: 'ج',
    name: 'Jīm',
    englishSound: 'J (as in “jam”)',
    banglaSound: 'জীম (জা)',
    fatha: { arabic: 'جَ', english: 'ja', bangla: 'জা' },
    kasra: { arabic: 'جِ', english: 'ji', bangla: 'জি' },
    damma: { arabic: 'جُ', english: 'ju', bangla: 'জু' },
  },
  {
    order: 6,
    slug: 'hha',
    arabic: 'ح',
    name: 'Ḥā',
    englishSound: 'Deep H (from the throat)',
    banglaSound: 'হা (গলা থেকে)',
    category: 'guttural',
    englishNote: 'A strong "H" produced deep in the throat.',
    banglaNote: 'গলার ভেতর থেকে চাপ দিয়ে বলো — সাধারণ "হ" নয়।',
    fatha: { arabic: 'حَ', english: 'ḥa', bangla: 'হা (গলার)' },
    kasra: { arabic: 'حِ', english: 'ḥi', bangla: 'হি (গলার)' },
    damma: { arabic: 'حُ', english: 'ḥu', bangla: 'হু (গলার)' },
  },
  {
    order: 7,
    slug: 'kha',
    arabic: 'خ',
    name: 'Khā',
    englishSound: 'Kh (as in Bach)',
    banglaSound: 'খা (গলা থেকে)',
    category: 'guttural',
    englishNote: 'Like the "ch" in German *Bach* or Scottish *loch*.',
    banglaNote: 'গলার পিছন থেকে ঘষে বের হওয়া "খ"।',
    fatha: { arabic: 'خَ', english: 'kha', bangla: 'খা' },
    kasra: { arabic: 'خِ', english: 'khi', bangla: 'খি' },
    damma: { arabic: 'خُ', english: 'khu', bangla: 'খু' },
  },
  {
    order: 8,
    slug: 'dal',
    arabic: 'د',
    name: 'Dāl',
    englishSound: 'D',
    banglaSound: 'দাল',
    fatha: { arabic: 'دَ', english: 'da', bangla: 'দা' },
    kasra: { arabic: 'دِ', english: 'di', bangla: 'দি' },
    damma: { arabic: 'دُ', english: 'du', bangla: 'দু' },
  },
  {
    order: 9,
    slug: 'dhal',
    arabic: 'ذ',
    name: 'Dhāl',
    englishSound: 'Th (as in “this”)',
    banglaSound: 'যাল / ধ (ইংরেজি "th"-এর নরম রূপ)',
    englishNote: 'Voiced "th" like in *this*, *that*.',
    banglaNote: 'দাঁতে জিভ ছুঁইয়ে ঘষা "দ্‌হ"।',
    fatha: { arabic: 'ذَ', english: 'dha', bangla: 'ধা' },
    kasra: { arabic: 'ذِ', english: 'dhi', bangla: 'ধি' },
    damma: { arabic: 'ذُ', english: 'dhu', bangla: 'ধু' },
  },
  {
    order: 10,
    slug: 'ra',
    arabic: 'ر',
    name: 'Rā',
    englishSound: 'Rolled R',
    banglaSound: 'রা',
    englishNote: 'A short trilled/rolled R (like Spanish or Italian).',
    banglaNote: 'জিভ কাঁপিয়ে রোল করা "র"।',
    fatha: { arabic: 'رَ', english: 'ra', bangla: 'রা' },
    kasra: { arabic: 'رِ', english: 'ri', bangla: 'রি' },
    damma: { arabic: 'رُ', english: 'ru', bangla: 'রু' },
  },
  {
    order: 11,
    slug: 'zay',
    arabic: 'ز',
    name: 'Zāy',
    englishSound: 'Z',
    banglaSound: 'যায়',
    fatha: { arabic: 'زَ', english: 'za', bangla: 'যা' },
    kasra: { arabic: 'زِ', english: 'zi', bangla: 'যি' },
    damma: { arabic: 'زُ', english: 'zu', bangla: 'যু' },
  },
  {
    order: 12,
    slug: 'sin',
    arabic: 'س',
    name: 'Sīn',
    englishSound: 'S',
    banglaSound: 'সীন',
    fatha: { arabic: 'سَ', english: 'sa', bangla: 'সা' },
    kasra: { arabic: 'سِ', english: 'si', bangla: 'সি' },
    damma: { arabic: 'سُ', english: 'su', bangla: 'সু' },
  },
  {
    order: 13,
    slug: 'shin',
    arabic: 'ش',
    name: 'Shīn',
    englishSound: 'Sh',
    banglaSound: 'শীন',
    fatha: { arabic: 'شَ', english: 'sha', bangla: 'শা' },
    kasra: { arabic: 'شِ', english: 'shi', bangla: 'শি' },
    damma: { arabic: 'شُ', english: 'shu', bangla: 'শু' },
  },
  {
    order: 14,
    slug: 'saad',
    arabic: 'ص',
    name: 'Ṣād',
    englishSound: 'Heavy S',
    banglaSound: 'সাদ (মোটা "স")',
    category: 'heavy',
    englishNote: 'An emphatic "S" — thick, back-of-mouth quality.',
    banglaNote: 'মুখ ভরে মোটা করে "স"।',
    fatha: { arabic: 'صَ', english: 'ṣa', bangla: 'সা (মোটা)' },
    kasra: { arabic: 'صِ', english: 'ṣi', bangla: 'সি (মোটা)' },
    damma: { arabic: 'صُ', english: 'ṣu', bangla: 'সু (মোটা)' },
  },
  {
    order: 15,
    slug: 'daad',
    arabic: 'ض',
    name: 'Ḍād',
    englishSound: 'Heavy D',
    banglaSound: 'দাদ (মোটা "দ")',
    category: 'heavy',
    englishNote: 'Emphatic "D" — deep, thick, jaw-forward.',
    banglaNote: 'জিভের এক পাশ তালুতে চেপে মোটা "দ"।',
    fatha: { arabic: 'ضَ', english: 'ḍa', bangla: 'দা (মোটা)' },
    kasra: { arabic: 'ضِ', english: 'ḍi', bangla: 'দি (মোটা)' },
    damma: { arabic: 'ضُ', english: 'ḍu', bangla: 'দু (মোটা)' },
  },
  {
    order: 16,
    slug: 'taa',
    arabic: 'ط',
    name: 'Ṭā',
    englishSound: 'Heavy T',
    banglaSound: 'তোয়া (মোটা "ত")',
    category: 'heavy',
    englishNote: 'Emphatic "T" — thick, back-of-mouth, jaw-forward.',
    banglaNote: 'জিভ চেপে ধরে মোটা "ত"।',
    fatha: { arabic: 'طَ', english: 'ṭa', bangla: 'তা (মোটা)' },
    kasra: { arabic: 'طِ', english: 'ṭi', bangla: 'তি (মোটা)' },
    damma: { arabic: 'طُ', english: 'ṭu', bangla: 'তু (মোটা)' },
  },
  {
    order: 17,
    slug: 'zaa',
    arabic: 'ظ',
    name: 'Ẓā',
    englishSound: 'Heavy Dh / Z',
    banglaSound: 'যোয়া / যা (মোটা)',
    category: 'heavy',
    englishNote: 'Emphatic voiced "th" (as in *this*) — thick, from the back.',
    banglaNote: 'দাঁতে জিভ ছুঁইয়ে মোটা "য" — খুব সাবধানে।',
    fatha: { arabic: 'ظَ', english: 'ẓa', bangla: 'যা (মোটা)' },
    kasra: { arabic: 'ظِ', english: 'ẓi', bangla: 'যি (মোটা)' },
    damma: { arabic: 'ظُ', english: 'ẓu', bangla: 'যু (মোটা)' },
  },
  {
    order: 18,
    slug: 'ayn',
    arabic: 'ع',
    name: '‘Ayn',
    englishSound: 'Deep throat sound',
    banglaSound: 'আইন (গলার স্বর)',
    category: 'guttural',
    englishNote: 'A voiced pharyngeal — imagine "a" produced deep in the throat.',
    banglaNote: 'গলার ভেতর চাপ দিয়ে "আ" জাতীয় ধ্বনি।',
    fatha: { arabic: 'عَ', english: '‘a', bangla: 'আ (গলার)' },
    kasra: { arabic: 'عِ', english: '‘i', bangla: 'ই (গলার)' },
    damma: { arabic: 'عُ', english: '‘u', bangla: 'উ (গলার)' },
  },
  {
    order: 19,
    slug: 'ghayn',
    arabic: 'غ',
    name: 'Ghayn',
    englishSound: 'Gh (gargled)',
    banglaSound: 'গইন / ঘইন',
    category: 'guttural',
    englishNote: 'Like French "R" or a gargled "gh".',
    banglaNote: 'গলার ভেতর থেকে গড়গড় "ঘ"।',
    fatha: { arabic: 'غَ', english: 'gha', bangla: 'ঘা' },
    kasra: { arabic: 'غِ', english: 'ghi', bangla: 'ঘি' },
    damma: { arabic: 'غُ', english: 'ghu', bangla: 'ঘু' },
  },
  {
    order: 20,
    slug: 'fa',
    arabic: 'ف',
    name: 'Fā',
    englishSound: 'F',
    banglaSound: 'ফা',
    fatha: { arabic: 'فَ', english: 'fa', bangla: 'ফা' },
    kasra: { arabic: 'فِ', english: 'fi', bangla: 'ফি' },
    damma: { arabic: 'فُ', english: 'fu', bangla: 'ফু' },
  },
  {
    order: 21,
    slug: 'qaf',
    arabic: 'ق',
    name: 'Qāf',
    englishSound: 'Deep K / Q',
    banglaSound: 'ক্বাফ (গলা থেকে "ক")',
    category: 'heavy',
    englishNote: 'A "K" produced far back near the uvula.',
    banglaNote: 'গলার ভেতরে চাপ দিয়ে মোটা "ক"।',
    fatha: { arabic: 'قَ', english: 'qa', bangla: 'ক্বা' },
    kasra: { arabic: 'قِ', english: 'qi', bangla: 'ক্বি' },
    damma: { arabic: 'قُ', english: 'qu', bangla: 'ক্বু' },
  },
  {
    order: 22,
    slug: 'kaf',
    arabic: 'ك',
    name: 'Kāf',
    englishSound: 'K',
    banglaSound: 'কাফ',
    fatha: { arabic: 'كَ', english: 'ka', bangla: 'কা' },
    kasra: { arabic: 'كِ', english: 'ki', bangla: 'কি' },
    damma: { arabic: 'كُ', english: 'ku', bangla: 'কু' },
  },
  {
    order: 23,
    slug: 'lam',
    arabic: 'ل',
    name: 'Lām',
    englishSound: 'L',
    banglaSound: 'লাম',
    fatha: { arabic: 'لَ', english: 'la', bangla: 'লা' },
    kasra: { arabic: 'لِ', english: 'li', bangla: 'লি' },
    damma: { arabic: 'لُ', english: 'lu', bangla: 'লু' },
  },
  {
    order: 24,
    slug: 'mim',
    arabic: 'م',
    name: 'Mīm',
    englishSound: 'M',
    banglaSound: 'মীম',
    fatha: { arabic: 'مَ', english: 'ma', bangla: 'মা' },
    kasra: { arabic: 'مِ', english: 'mi', bangla: 'মি' },
    damma: { arabic: 'مُ', english: 'mu', bangla: 'মু' },
  },
  {
    order: 25,
    slug: 'nun',
    arabic: 'ن',
    name: 'Nūn',
    englishSound: 'N',
    banglaSound: 'নূন',
    fatha: { arabic: 'نَ', english: 'na', bangla: 'না' },
    kasra: { arabic: 'نِ', english: 'ni', bangla: 'নি' },
    damma: { arabic: 'نُ', english: 'nu', bangla: 'নু' },
  },
  {
    order: 26,
    slug: 'ha',
    arabic: 'ه',
    name: 'Hā',
    englishSound: 'H (soft)',
    banglaSound: 'হা',
    fatha: { arabic: 'هَ', english: 'ha', bangla: 'হা' },
    kasra: { arabic: 'هِ', english: 'hi', bangla: 'হি' },
    damma: { arabic: 'هُ', english: 'hu', bangla: 'হু' },
  },
  {
    order: 27,
    slug: 'waw',
    arabic: 'و',
    name: 'Wāw',
    englishSound: 'W / Oo',
    banglaSound: 'ওয়াও',
    category: 'vowel',
    fatha: { arabic: 'وَ', english: 'wa', bangla: 'ওয়া' },
    kasra: { arabic: 'وِ', english: 'wi', bangla: 'উই' },
    damma: { arabic: 'وُ', english: 'wu', bangla: 'উ' },
    longVowel: { arabic: 'و', english: 'ū (oo)', bangla: 'ঊ / উ (দীর্ঘ)' },
  },
  {
    order: 28,
    slug: 'ya',
    arabic: 'ي',
    name: 'Yā',
    englishSound: 'Y / Ee',
    banglaSound: 'ইয়া',
    category: 'vowel',
    fatha: { arabic: 'يَ', english: 'ya', bangla: 'ইয়া' },
    kasra: { arabic: 'يِ', english: 'yi', bangla: 'ইই' },
    damma: { arabic: 'يُ', english: 'yu', bangla: 'ইউ' },
    longVowel: { arabic: 'ي', english: 'ī (ee)', bangla: 'ঈ / ই (দীর্ঘ)' },
  },
];

export function getLetter(slug: string): Letter | undefined {
  return LETTERS.find((l) => l.slug === slug);
}

export function getLetterNeighbours(slug: string) {
  const i = LETTERS.findIndex((l) => l.slug === slug);
  return {
    prev: i > 0 ? LETTERS[i - 1] : null,
    next: i >= 0 && i < LETTERS.length - 1 ? LETTERS[i + 1] : null,
  };
}

// Harakat reference for the explainer sections.

export const BASIC_HARAKAT = [
  {
    id: 'fatha',
    arabic: 'ـَ',
    name: 'Fatḥah',
    banglaName: 'ফাতহা',
    example: 'بَ',
    sound: 'a',
    bangla: 'আ / অ',
  },
  {
    id: 'kasra',
    arabic: 'ـِ',
    name: 'Kasrah',
    banglaName: 'কাসরা',
    example: 'بِ',
    sound: 'i',
    bangla: 'ই',
  },
  {
    id: 'damma',
    arabic: 'ـُ',
    name: 'Ḍammah',
    banglaName: 'দাম্মা',
    example: 'بُ',
    sound: 'u',
    bangla: 'উ',
  },
];

export const OTHER_MARKS = [
  {
    id: 'sukun',
    arabic: 'ـْ',
    example: 'أَبْ',
    clip: 'ba-sukun',
    name: 'Sukūn',
    banglaName: 'সুকুন',
    english: 'No vowel — the letter is bare',
    bangla: 'কোনো স্বর নেই',
  },
  {
    id: 'shadda',
    arabic: 'ـّ',
    example: 'أَبَّ',
    clip: 'ba-shadda',
    name: 'Shaddah',
    banglaName: 'শাদ্দাহ',
    english: 'Double the consonant',
    bangla: 'দুই বার উচ্চারণ (ব্যঞ্জন দ্বিগুণ)',
  },
  {
    id: 'fathatan',
    arabic: 'ـً',
    example: 'بًا',
    clip: 'ba-an',
    name: 'Fatḥatain',
    banglaName: 'ফাতহাতাইন',
    english: 'an',
    bangla: 'আন',
  },
  {
    id: 'kasratan',
    arabic: 'ـٍ',
    example: 'بٍ',
    clip: 'ba-in',
    name: 'Kasratain',
    banglaName: 'কাসরাতাইন',
    english: 'in',
    bangla: 'ইন',
  },
  {
    id: 'dammatan',
    arabic: 'ـٌ',
    example: 'بٌ',
    clip: 'ba-un',
    name: 'Ḍammatain',
    banglaName: 'দাম্মাতাইন',
    english: 'un',
    bangla: 'উন',
  },
];

export const LONG_VOWELS = [
  { arabic: 'ا', english: 'ā (aa)', bangla: 'আ', example: 'بَا', exampleSound: 'bā', clip: 'ba-aa' },
  { arabic: 'و', english: 'ū (oo)', bangla: 'ঊ / উ', example: 'بُو', exampleSound: 'bū', clip: 'ba-uu' },
  { arabic: 'ي', english: 'ī (ee)', bangla: 'ঈ / ই', example: 'بِي', exampleSound: 'bī', clip: 'ba-ii' },
];

// Letters and signs beyond the 28 that every reader meets on the first page.
export const EXTRA_LETTERS = [
  {
    id: 'hamza',
    arabic: 'ء',
    name: 'Hamzah',
    banglaName: 'হামযা',
    english: 'A catch in the throat, like the break in "uh-oh". Sits alone or on a carrier: أ إ ؤ ئ.',
    bangla: 'গলায় হঠাৎ একটু থামা, "আ-আ" বলার মাঝের বিরতির মতো। একা বা অন্য হরফের ওপর বসে: أ إ ؤ ئ।',
    example: 'سَأَلَ',
    clip: 'x-hamza',
  },
  {
    id: 'ta-marbuta',
    arabic: 'ة',
    name: 'Tā’ marbūṭah',
    banglaName: 'গোল তা',
    english: 'The "tied tā" at the end of a word: "a" when you stop on it, "t" when the word runs on.',
    bangla: 'শব্দের শেষে গোল তা: থামলে "আ", পরের শব্দের সাথে মিললে "ত"।',
    example: 'مَدْرَسَة',
    clip: 'x-ta-marbuta',
  },
  {
    id: 'alif-maqsura',
    arabic: 'ى',
    name: 'Alif maqṣūrah',
    banglaName: 'আলিফ মাকসুরা',
    english: 'Looks like yā without dots, only at the end of a word, and says a long "ā".',
    bangla: 'নুক্তা ছাড়া ইয়া-র মতো দেখতে, শুধু শব্দের শেষে আসে, পড়া হয় লম্বা "আ"।',
    example: 'عَلَى',
    clip: 'x-alif-maqsura',
  },
  {
    id: 'lam-alif',
    arabic: 'لا',
    name: 'Lām-alif',
    banglaName: 'লাম-আলিফ',
    english: 'Lām followed by alif always joins into this one shape: "lā".',
    bangla: 'লামের পরে আলিফ এলে সবসময় এই একটি আকারে জুড়ে যায়: "লা"।',
    example: 'لَا',
    clip: 'x-lam-alif',
  },
  {
    id: 'madda',
    arabic: 'آ',
    name: 'Alif maddah',
    banglaName: 'আলিফ মাদ্দা',
    english: 'An alif with a wave on top: a long "ā" right at the start.',
    bangla: 'ওপরে ঢেউ চিহ্নসহ আলিফ: শুরুতেই লম্বা "আ"।',
    example: 'آمَنَ',
    clip: 'x-madda',
  },
];

// Letters that never join to the letter after them, so they have only two
// shapes (alone, and joined from the right).
export const NON_CONNECTORS = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و']);

const ZWJ = '‍'; // zero-width joiner: shows a letter's joined shape
/** A letter's shapes: alone, at the start, in the middle, at the end of a word. */
export function letterForms(arabic: string) {
  const joinsLeft = !NON_CONNECTORS.has(arabic);
  return {
    isolated: arabic,
    initial: joinsLeft ? arabic + ZWJ : null,
    medial: joinsLeft ? ZWJ + arabic + ZWJ : null,
    final: ZWJ + arabic,
  };
}

export type SyllableSound = 'an' | 'in' | 'un' | 'sukun' | 'shadda' | 'aa' | 'ii' | 'uu';
export interface Syllable {
  sound: SyllableSound;
  arabic: string;
  english: string;
  bangla: string;
}

/**
 * A letter with the marks beyond the three short vowels: the tanween, sukun,
 * shadda and the long vowels. The Arabic matches what
 * scripts/generate-alphabet-audio.mjs recorded for each clip
 * (<slug>-<sound>); the sounds are spelled from the letter's fatha form.
 */
export function letterSyllables(l: Letter): Syllable[] {
  const c = l.arabic;
  const cons = l.fatha.english.replace(/a$/, ''); // "b", "ḥ", "‘", "" for alif
  const [bnFatha, ...bnRest] = l.fatha.bangla.split(' ');
  const tail = bnRest.length ? ' ' + bnRest.join(' ') : '';
  const bnWith = (form: string, add: string) => form.split(' ')[0] + add + tail;
  const bnCons = bnFatha.replace(/া$/, '');
  const special: Record<string, { sukun: string; shadda: string }> = {
    waw: { sukun: 'আও', shadda: 'আওয়া' },
    ya: { sukun: 'আই', shadda: 'আইয়া' },
  };

  if (l.slug === 'alif') {
    return [
      { sound: 'an', arabic: 'أً', english: 'an', bangla: 'আন' },
      { sound: 'in', arabic: 'إٍ', english: 'in', bangla: 'ইন' },
      { sound: 'un', arabic: 'أٌ', english: 'un', bangla: 'উন' },
      { sound: 'aa', arabic: 'آ', english: 'ā', bangla: 'আ (দীর্ঘ)' },
      { sound: 'ii', arabic: 'إِي', english: 'ī', bangla: 'ঈ (দীর্ঘ)' },
      { sound: 'uu', arabic: 'أُو', english: 'ū', bangla: 'ঊ (দীর্ঘ)' },
    ];
  }
  return [
    { sound: 'an', arabic: c + 'ًا', english: cons + 'an', bangla: bnWith(l.fatha.bangla, 'ন') },
    { sound: 'in', arabic: c + 'ٍ', english: cons + 'in', bangla: bnWith(l.kasra.bangla, 'ন') },
    { sound: 'un', arabic: c + 'ٌ', english: cons + 'un', bangla: bnWith(l.damma.bangla, 'ন') },
    { sound: 'sukun', arabic: 'أَ' + c + 'ْ', english: 'a' + cons, bangla: (special[l.slug]?.sukun ?? 'আ' + bnCons + '্') + tail },
    { sound: 'shadda', arabic: 'أَ' + c + 'َّ', english: 'a' + cons + cons + 'a', bangla: (special[l.slug]?.shadda ?? 'আ' + bnCons + '্' + bnCons + 'া') + tail },
    { sound: 'aa', arabic: c + 'َا', english: cons + 'ā', bangla: bnFatha + ' (দীর্ঘ)' + tail },
    { sound: 'ii', arabic: c + 'ِي', english: cons + 'ī', bangla: l.kasra.bangla.split(' ')[0] + ' (দীর্ঘ)' + tail },
    { sound: 'uu', arabic: c + 'ُو', english: cons + 'ū', bangla: l.damma.bangla.split(' ')[0] + ' (দীর্ঘ)' + tail },
  ];
}
