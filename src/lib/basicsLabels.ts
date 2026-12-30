// Bangla and English names of the basic-word topics, by category slug.
// Shared by the client pages and the server (the home page's journey).
export const CATEGORY_LABELS: Record<string, { bn: string; en: string }> = {
  pronouns: { bn: 'সর্বনাম', en: 'Pronouns' },
  'question-words': { bn: 'প্রশ্নবোধক শব্দ', en: 'Question words' },
  greetings: { bn: 'সালাম ও ভদ্রতা', en: 'Greetings & politeness' },
  verbs: { bn: 'জরুরি ক্রিয়া', en: 'Essential verbs' },
  nouns: { bn: 'দরকারি বিশেষ্য', en: 'Common nouns' },
  adjectives: { bn: 'বিশেষণ', en: 'Adjectives' },
  particles: { bn: 'অব্যয় ও সময়', en: 'Particles & time' },
  numbers: { bn: 'সংখ্যা', en: 'Numbers' },
  possessives: { bn: 'মালিকানা প্রত্যয়', en: 'Possessive suffixes' },
  patterns: { bn: 'বাক্য প্যাটার্ন', en: 'Sentence patterns' },
  survival: { bn: 'বিপদে কাজে লাগবে', en: 'Survival phrases' },
};
