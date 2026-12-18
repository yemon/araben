'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { useLang } from '@/lib/i18n/LangProvider';
import { useT } from '@/lib/i18n/t';
import type { PlayerController, PlayerSettings } from '@/lib/quran/engine';
import type { QuranPassageData, QuranPassageMeta, QuranReciter } from '@/lib/quran/types';
import { quranFont } from '../font';
import '../quran.css';

const L = {
  sub: { en: 'Audio and word timings from the Quran.Foundation API', bn: 'অডিও ও শব্দের সময়: Quran.Foundation API' },
  passage: { en: 'Passage', bn: 'অংশ' },
  reciter: { en: 'Reciter', bn: 'কারী' },
  reading: { en: 'Reading mode', bn: 'রিডিং মোড' },
  textLabel: { en: 'Quran text', bn: 'কুরআনের পাঠ' },
  loading: { en: 'Loading…', bn: 'লোড হচ্ছে…' },
  loadError: { en: 'Could not load the recitation. Check the connection and reload.', bn: 'তিলাওয়াত লোড করা যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।' },
  play: { en: 'Play', bn: 'চালান' },
  pause: { en: 'Pause', bn: 'থামান' },
  prevAyah: { en: 'Previous ayah', bn: 'আগের আয়াত' },
  nextAyah: { en: 'Next ayah', bn: 'পরের আয়াত' },
  seek: { en: 'Position in the recitation', bn: 'তিলাওয়াতের অবস্থান' },
  settings: { en: 'Settings', bn: 'সেটিংস' },
  speed: { en: 'Speed', bn: 'গতি' },
  countIn: { en: 'Count in', bn: 'গণনা' },
  harakat: { en: 'Harakat', bn: 'হরকত' },
  alif: { en: 'Alif', bn: 'আলিফ' },
  maddAs: { en: 'Madd as', bn: 'মদ দেখাও' },
  stretch: { en: 'Stretch', bn: 'টেনে' },
  colour: { en: 'Colour', bn: 'রঙে' },
  stopMadd: { en: 'Madd at a stop', bn: 'ওয়াকফে মদ' },
  mutt: { en: 'Muttasil / munfasil', bn: 'মুত্তাসিল / মুনফাসিল' },
  repeat: { en: 'Repeat ayah', bn: 'আয়াত পুনরাবৃত্তি' },
  hints: { en: 'Madd hints', bn: 'মদের চিহ্ন' },
  translation: { en: 'Translation', bn: 'অনুবাদ' },
  syllables: { en: 'Syllables', bn: 'অক্ষর ভাগ (সিলেবল)' },
  rtl: { en: 'read right to left ←', bn: 'ডান থেকে বামে পড়ুন ←' },
  letters: { en: 'Letters', bn: 'হরফ' },
  playWord: { en: 'Play word', bn: 'শব্দটি শুনুন' },
  playFrom: { en: 'Play from here', bn: 'এখান থেকে শুনুন' },
  close: { en: 'Close', bn: 'বন্ধ করুন' },
  wordCard: { en: 'Word breakdown', bn: 'শব্দের বিশ্লেষণ' },
  exit: { en: 'Exit', bn: 'বের হন' },
  exitReading: { en: 'Exit reading mode', bn: 'রিডিং মোড থেকে বের হন' },
  lgM2: { en: "Madd 2 (tabee'i, badal, silah, iwad)", bn: 'মদ ২ (তবয়ী, বদল, সিলাহ, ইওয়ায)' },
  lgMm: { en: 'Muttasil / munfasil · 4–5', bn: 'মুত্তাসিল / মুনফাসিল · ৪–৫' },
  lgArid: { en: "At a stop ('arid, leen) · 2/4/6", bn: 'ওয়াকফে (আরিয, লীন) · ২/৪/৬' },
  lgLazim: { en: 'Lazim · 6', bn: 'লাযিম · ৬' },
  lgGh: { en: 'Ghunna · 2', bn: 'গুন্নাহ · ২' },
  lgHeat: { en: 'Colour mode', bn: 'রঙ মোড' },
  timing: {
    en: 'Letter timing is split from word-level timestamps, so it can drift slightly inside a word.',
    bn: 'হরফের সময় শব্দের সময় থেকে ভাগ করা, তাই একটি শব্দের ভেতরে সামান্য এদিক-ওদিক হতে পারে।',
  },
};

const DEFAULTS: PlayerSettings = { unit: 'h', arid: 4, mutt: 4, ms: 'stretch', lang: 'bn', rep: false, speed: 1 };
const STORE = 'qlbl';

interface Stored extends Partial<PlayerSettings> {
  r?: string;
  tr?: boolean;
  hint?: boolean;
}
function readStore(): Stored {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}') || {};
  } catch {
    return {};
  }
}

type Label = { en: string; bn: string };

function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: [T, Label][];
  onChange: (v: T) => void;
}) {
  const t = useT();
  return (
    <span className="q-seg" role="group">
      {options.map(([val, label]) => (
        <button key={val} type="button" aria-pressed={value === val} onClick={() => onChange(val)}>
          {t(label)}
        </button>
      ))}
    </span>
  );
}

type View = Pick<PlayerSettings, 'unit' | 'arid' | 'mutt' | 'ms' | 'speed' | 'rep'> & {
  hint: boolean;
  tr: boolean;
};

export function QuranPlayer({
  passage,
  passages,
  reciters,
  children,
}: {
  passage: QuranPassageMeta;
  passages: QuranPassageMeta[];
  reciters: QuranReciter[];
  /** Server-rendered ayat, shown until the player has laid out its own. */
  children: React.ReactNode;
}) {
  const t = useT();
  const { lang } = useLang();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const ctl = useRef<PlayerController | null>(null);

  const [reciter, setReciter] = useState<string | null>(null);
  const [view, setView] = useState<View>({ ...DEFAULTS, hint: true, tr: true });
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const reciterName = reciters.find((r) => r.id === reciter)?.name ?? '';

  // Start the engine once, with the settings this reader saved last time.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const s = readStore();
    const v: View = {
      unit: s.unit === 'a' ? 'a' : 'h',
      arid: s.arid === 2 || s.arid === 6 ? s.arid : 4,
      mutt: s.mutt === 5 ? 5 : 4,
      ms: s.ms === 'grad' ? 'grad' : 'stretch',
      speed: 1,
      rep: false,
      hint: s.hint !== false,
      tr: s.tr !== false,
    };
    setView(v);
    setReciter(reciters.some((r) => r.id === s.r) ? s.r! : reciters[0].id);
    let alive = true;
    import('@/lib/quran/engine').then(({ mountPlayer }) => {
      if (!alive) return;
      ctl.current = mountPlayer(
        root,
        { ...v, lang: document.documentElement.lang === 'en' ? 'en' : 'bn' },
        { onPlaying: setPlaying, onReadingMode: () => {} }
      );
      setReady(true);
    });
    return () => {
      alive = false;
      ctl.current?.destroy();
      ctl.current = null;
    };
  }, [reciters]);

  // Load (or reload, on a reciter change) the passage data.
  useEffect(() => {
    if (!ready || !reciter) return;
    let alive = true;
    setFailed(false);
    Promise.all([
      fetch(`/quran-data/${passage.id}_${reciter}.json`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<QuranPassageData>;
      }),
      // The line layout is measured once: it needs the real glyph widths.
      document.fonts.load(`40px ${quranFont.style.fontFamily}`).catch(() => null),
    ])
      .then(([data]) => {
        if (!alive || !ctl.current) return;
        ctl.current.load(data);
        setLoaded(true);
        const fb = rootRef.current?.querySelector<HTMLElement>('[data-q="fallback"]');
        if (fb) fb.hidden = true;
      })
      .catch((err) => {
        console.error(err);
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [ready, reciter, passage.id]);

  useEffect(() => {
    ctl.current?.set({ lang });
  }, [lang, ready]);

  useEffect(() => {
    if (!ready) return;
    const { unit, arid, mutt, ms, speed, rep } = view;
    ctl.current?.set({ unit, arid, mutt, ms, speed, rep });
    try {
      localStorage.setItem(
        STORE,
        JSON.stringify({ unit, arid, mutt, ms, hint: view.hint, tr: view.tr, r: reciter ?? undefined })
      );
    } catch {}
  }, [view, ready, reciter]);

  const upd = (patch: Partial<View>) => setView((v) => ({ ...v, ...patch }));

  return (
    <div
      ref={rootRef}
      className={`qp ${quranFont.variable}${view.tr ? '' : ' q-hide-tr'}`}
    >
      <header className="q-top">
        <Breadcrumbs
          items={[
            { href: '/', labelKey: 'home', label: 'Home' },
            { href: '/quran/', labelKey: 'quran', label: 'Recitation' },
            { label: passage.title },
          ]}
          className="mb-3 w-full"
        />
        <div className="q-head">
          <div className="min-w-0">
            <h1 className="display">{passage.title}</h1>
            <p className="q-sub">
              {reciterName && <span lang="en">{reciterName} · </span>}
              {t(L.sub)}
            </p>
          </div>
          <div className="q-artitle" dir="rtl" lang="ar">
            {passage.ar}
          </div>
        </div>
        <div className="q-pick">
          <select
            aria-label={t(L.passage)}
            value={passage.id}
            onChange={(e) => router.push(`/quran/${e.target.value}/`)}
          >
            {passages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <select
            aria-label={t(L.reciter)}
            value={reciter ?? ''}
            onChange={(e) => setReciter(e.target.value)}
          >
            {reciters.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="q-tog"
            title={t(L.reading)}
            onClick={() => ctl.current?.openReading()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{t(L.reading)}</span>
          </button>
        </div>
      </header>

      <main className="q-page">
        <section className="q-mushaf">
          <div data-q="fallback" className="q-text q-fallback" dir="rtl" lang="ar">
            {children}
          </div>
          <div
            data-q="text"
            className={`q-text${view.hint ? ' hint' : ''}`}
            aria-label={t(L.textLabel)}
          />
          {/* The engine writes the strip; React only shows the status until it has loaded. */}
          {(!loaded || failed) && (
            <div className="q-strip" role="status">
              {failed ? t(L.loadError) : t(L.loading)}
            </div>
          )}
          <div data-q="strip" className="q-strip" aria-live="polite" />
        </section>
      </main>

      <div className="q-bar">
        <div data-q="dock" className="q-dock">
          <div className="q-row">
            <button
              type="button"
              className="q-step"
              aria-label={t(L.prevAyah)}
              title={t(L.prevAyah)}
              onClick={() => ctl.current?.verse(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="q-play"
              aria-label={t(playing ? L.pause : L.play)}
              onClick={() => ctl.current?.toggle()}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {playing ? (
                  <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor" />
                ) : (
                  <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
                )}
              </svg>
            </button>
            <button
              type="button"
              className="q-step"
              aria-label={t(L.nextAyah)}
              title={t(L.nextAyah)}
              onClick={() => ctl.current?.verse(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div
              data-q="prog"
              className="q-prog"
              role="slider"
              tabIndex={0}
              aria-label={t(L.seek)}
              aria-valuemin={0}
            >
              <div className="q-tr">
                <div data-q="fill" className="q-fl" />
              </div>
              <div data-q="ticks" className="q-ticks" />
            </div>
            <span data-q="time" className="q-time" />
            <button
              type="button"
              className="q-tog q-gear"
              aria-expanded={settingsOpen}
              aria-controls="q-settings"
              onClick={() => setSettingsOpen((o) => !o)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>{t(L.settings)}</span>
            </button>
          </div>
          <div id="q-settings" className={`q-row q-settings${settingsOpen ? ' open' : ''}`}>
            <label className="q-ctl">
              {t(L.speed)}
              <select value={view.speed} onChange={(e) => upd({ speed: +e.target.value })}>
                {[0.5, 0.75, 1, 1.25].map((s) => (
                  <option key={s} value={s}>
                    {s}×
                  </option>
                ))}
              </select>
            </label>
            <span className="q-ctl">
              {t(L.countIn)}
              <Seg value={view.unit} options={[['h', L.harakat], ['a', L.alif]]} onChange={(unit) => upd({ unit })} />
            </span>
            <span className="q-ctl">
              {t(L.maddAs)}
              <Seg value={view.ms} options={[['stretch', L.stretch], ['grad', L.colour]]} onChange={(ms) => upd({ ms })} />
            </span>
            <label className="q-ctl">
              {t(L.stopMadd)}
              <select value={view.arid} onChange={(e) => upd({ arid: +e.target.value as 2 | 4 | 6 })}>
                {[2, 4, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="q-ctl">
              {t(L.mutt)}
              <select value={view.mutt} onChange={(e) => upd({ mutt: +e.target.value as 4 | 5 })}>
                {[4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="q-tog" aria-pressed={view.rep} onClick={() => upd({ rep: !view.rep })}>
              {t(L.repeat)}
            </button>
            <button type="button" className="q-tog" aria-pressed={view.hint} onClick={() => upd({ hint: !view.hint })}>
              {t(L.hints)}
            </button>
            <button type="button" className="q-tog" aria-pressed={view.tr} onClick={() => upd({ tr: !view.tr })}>
              {t(L.translation)}
            </button>
          </div>
        </div>
      </div>

      <div className="q-legend">
        <span><i className="m2" />{t(L.lgM2)}</span>
        <span><i className="mm" />{t(L.lgMm)}</span>
        <span><i className="arid" />{t(L.lgArid)}</span>
        <span><i className="lazim" />{t(L.lgLazim)}</span>
        <span><i className="gh" />{t(L.lgGh)}</span>
        <span>
          {t(L.lgHeat)} <b className="q-heat" />
          <em>0</em><em>2</em><em>4</em><em>6</em>
        </span>
        <span className="q-tnote">{t(L.timing)}</span>
      </div>

      <div data-q="card" className="q-card" role="dialog" aria-label={t(L.wordCard)}>
        <span className="q-arrow" />
        <button type="button" className="q-x" aria-label={t(L.close)} onClick={() => ctl.current?.closeCard()}>
          ×
        </button>
        <div className="q-ch">
          <div data-q="cw" className="q-cw" dir="rtl" lang="ar" />
          <div className="min-w-0">
            <div data-q="ct" className="q-ct" lang="en" />
            <div data-q="cm" className="q-cm" />
            <div data-q="cx" className="q-cx" />
          </div>
        </div>
        <div className="q-scroll">
          <div data-q="rules" className="q-rules" />
          <div className="q-sec">
            <div className="q-lab">
              <span>{t(L.syllables)}</span>
              <span>{t(L.rtl)}</span>
            </div>
            <div data-q="syl" className="q-syl" dir="rtl" />
          </div>
          <div className="q-sec">
            <div className="q-lab">
              <span>{t(L.letters)}</span>
            </div>
            <div data-q="tiles" className="q-tiles" dir="rtl" />
          </div>
          <ol data-q="notes" className="q-notes" />
        </div>
        <div className="q-cb">
          <button type="button" onClick={() => ctl.current?.playWord()}>
            {t(L.playWord)}
          </button>
          <button type="button" onClick={() => ctl.current?.playFrom()}>
            {t(L.playFrom)}
          </button>
        </div>
      </div>

      <div data-q="rm" className="q-rm" role="dialog" aria-label={t(L.reading)}>
        <button
          type="button"
          data-q="rmexit"
          className="rmx"
          aria-label={t(L.exitReading)}
          onClick={() => ctl.current?.closeReading()}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M10 3 5 8l5 5" />
          </svg>
          <span>{t(L.exit)}</span>
        </button>
        <div data-q="rhead" className="rhead" />
        <div data-q="rhint" className="rhint" />
        <div className="rabove">
          <div data-q="rsyl" className="q-syl" dir="rtl" />
          <div data-q="rtiles" className="q-tiles" dir="rtl" />
        </div>
        <div data-q="rstage" className="rstage">
          <div data-q="rtrack" className="rtrack" dir="rtl" />
        </div>
        <div data-q="rbelow" className="rbelow">
          <div data-q="rtlit" className="rtl" lang="en" />
          <div data-q="ren" className="ren" lang="en" />
          <div data-q="rbn" className="rbn" lang="bn" />
        </div>
        <div data-q="rbar" className="rbar">
          <div data-q="rk" className="rk" />
          <div data-q="rte" className="rte" lang="en" />
          <div data-q="rtb" className="rtb" lang="bn" />
        </div>
      </div>

      <audio data-q="audio" preload="auto" />
    </div>
  );
}
