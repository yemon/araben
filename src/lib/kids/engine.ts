/**
 * Alifly, the kids' corner: the original standalone app (app.js and
 * games.js) ported to run inside one element of the site.
 *
 * It keeps the app's own way of working (it builds its screens as HTML
 * strings), with three changes:
 * - everything is looked up inside the root element, and the buttons' inline
 *   onclick="…" globals became data-* attributes behind one click listener;
 * - the letters and picture words are the site's recordings
 *   (public/audio/alphabet: name-<slug> and kid-<slug>) instead of the
 *   browser's speech synthesis, which often has no Arabic voice;
 * - every label is in English and Bangla, following the site's language.
 *
 * Stars and the last letter are kept under the original app's localStorage
 * keys (alifStars, alifIndex), so a child's progress carries over.
 */

export type KidsLang = 'en' | 'bn';

// letter, name, name with harakat, word, transliteration, English, Bangla, slug
const LETTERS = `ا Alif أَلِف أَسَد Asad Lion সিংহ alif
ب Baa بَاء بَطَّة Baṭṭa Duck হাঁস ba
ت Taa تَاء تُفَّاحَة Tuffāḥa Apple আপেল ta
ث Thaa ثَاء ثَعْلَب Thaʿlab Fox শিয়াল tha
ج Jeem جِيم جَمَل Jamal Camel উট jim
ح Ḥaa حَاء حُوت Ḥūt Whale তিমি hha
خ Khaa خَاء خَرُوف Kharūf Sheep ভেড়া kha
د Daal دَال دُلْفِين Dulfīn Dolphin ডলফিন dal
ذ Dhaal ذَال ذُرَة Dhura Corn ভুট্টা dhal
ر Raa رَاء رُمَّان Rummān Pomegranate ডালিম ra
ز Zaay زَاي زَرَافَة Zarāfa Giraffe জিরাফ zay
س Seen سِين سَمَكَة Samaka Fish মাছ sin
ش Sheen شِين شَمْس Shams Sun সূর্য shin
ص Ṣaad صَاد صَقْر Ṣaqr Falcon বাজপাখি saad
ض Ḍaad ضَاد ضِفْدَع Ḍifdaʿ Frog ব্যাঙ daad
ط Ṭaa طَاء طَائِرَة Ṭāʾira Airplane উড়োজাহাজ taa
ظ Ẓaa ظَاء ظَبْي Ẓaby Gazelle হরিণ zaa
ع ʿAyn عَيْن عِنَب ʿInab Grapes আঙুর ayn
غ Ghayn غَيْن غَيْمَة Ghayma Cloud মেঘ ghayn
ف Faa فَاء فِيل Fīl Elephant হাতি fa
ق Qaaf قَاف قَمَر Qamar Moon চাঁদ qaf
ك Kaaf كَاف كُرَة Kura Ball বল kaf
ل Laam لَام لَيْمُون Laymūn Lemon লেবু lam
م Meem مِيم مَوْز Mawz Banana কলা mim
ن Noon نُون نَحْلَة Naḥla Bee মৌমাছি nun
ه Haa هَاء هَدِيَّة Hadiyya Gift উপহার ha
و Waaw وَاو وَرْدَة Warda Rose গোলাপ waw
ي Yaa يَاء يَد Yad Hand হাত ya`
  .split('\n')
  .map((s) => s.split(' '));

const STR = {
  modes: { en: ['Learn', 'Trace', 'Play'], bn: ['শিখি', 'লিখি', 'খেলি'] },
  titles: { en: ['Arabic Alphabet', 'Trace the Letter', 'Letter Match'], bn: ['আরবি বর্ণমালা', 'হরফটি লেখো', 'হরফ মেলাও'] },
  games: { en: ['Drag Match', 'Memory', 'Letter Quiz'], bn: ['টেনে মেলাও', 'মেমোরি', 'হরফ কুইজ'] },
  listen: { en: 'Listen', bn: 'শোনো' },
  follow: { en: 'Follow the shape with your finger', bn: 'আঙুল দিয়ে হরফের ওপর আঁকো' },
  clear: { en: 'Clear', bn: 'মুছে ফেলো' },
  greatTrace: { en: 'Great tracing! ★', bn: 'দারুণ লিখেছ! ★' },
  keepGoing: { en: 'Keep going!', bn: 'চালিয়ে যাও!' },
  wellDone: { en: 'Well done!', bn: 'শাবাশ!' },
  firstTry: { en: (n: number) => `First try · ${n} of 5`, bn: (n: number) => `প্রথম চেষ্টায় · ৫-এর মধ্যে ${n}` },
  playAgain: { en: 'Play again', bn: 'আবার খেলো' },
  backToLetters: { en: 'Back to letters', bn: 'হরফে ফিরে যাও' },
  whichLetter: { en: 'Which letter starts it?', bn: 'কোন হরফ দিয়ে শুরু?' },
  tapLetter: { en: 'Tap a letter', bn: 'একটি হরফ বাছো' },
  tryAnother: { en: 'Try another letter', bn: 'অন্য হরফ চেষ্টা করো' },
  yes: { en: 'Yes!', bn: 'ঠিক!' },
  next: { en: 'Next', bn: 'পরের' },
  finish: { en: 'Finish', bn: 'শেষ' },
  findSame: { en: 'Find the same letters', bn: 'একই হরফ খোঁজো' },
  matchFirst: { en: 'Match the first letter', bn: 'প্রথম হরফ মেলাও' },
  flipTwo: { en: 'Flip two cards to find a pair.', bn: 'দুটি কার্ড উল্টে জোড়া খোঁজো।' },
  dragOrTap: { en: 'Drag a line or tap two cards.', bn: 'দাগ টানো বা দুটি কার্ডে ট্যাপ করো।' },
  shuffle: { en: 'Shuffle', bn: 'এলোমেলো' },
  nextSet: { en: 'Next set', bn: 'পরের সেট' },
  greatMatch: { en: 'Great match!', bn: 'দারুণ মিল!' },
  allPairs: { en: 'You found every pair!', bn: 'সব জোড়া পেয়ে গেছ!' },
  choosePicture: { en: 'Now choose its picture.', bn: 'এবার এর ছবি বাছো।' },
  chooseLetter: { en: 'Now choose its letter.', bn: 'এবার এর হরফ বাছো।' },
  differentPair: { en: 'Try a different pair!', bn: 'অন্য জোড়া চেষ্টা করো!' },
  otherSide: { en: 'Drag to the other side.', bn: 'অন্য পাশে টেনে নাও।' },
  findAnother: { en: (x: string) => `Find another ${x}.`, bn: (x: string) => `আরেকটি ${x} খোঁজো।` },
  keepLooking: { en: 'Keep looking!', bn: 'খুঁজতে থাকো!' },
  soundOn: { en: 'Sound on', bn: 'সাউন্ড চালু' },
  soundOff: { en: 'Sound off', bn: 'সাউন্ড বন্ধ' },
  turnOn: { en: 'Turn sound on to listen', bn: 'শুনতে সাউন্ড চালু করো' },
  mute: { en: 'Mute sound', bn: 'সাউন্ড বন্ধ করো' },
  unmute: { en: 'Enable sound', bn: 'সাউন্ড চালু করো' },
  all: { en: 'All', bn: 'সব' },
  allLetters: { en: 'All letters', bn: 'সব হরফ' },
  close: { en: 'Close', bn: 'বন্ধ করো' },
  exit: { en: 'Exit', bn: 'বের হও' },
  exitHint: { en: 'Tap Exit to leave', bn: 'বের হতে “বের হও” চাপো' },
  // The language switch shows the language it switches to.
  otherLang: { en: 'বাং', bn: 'EN' },
  otherLangLabel: { en: 'বাংলায় দেখাও', bn: 'Switch to English' },
  stars: { en: 'Stars earned', bn: 'পাওয়া তারা' },
  prev: { en: 'Previous letter', bn: 'আগের হরফ' },
  nextLetter: { en: 'Next letter', bn: 'পরের হরফ' },
  chooseGame: { en: 'Choose a game', bn: 'খেলা বাছো' },
  hear: { en: (x: string) => `Hear ${x}`, bn: (x: string) => `${x} শোনো` },
  hidden: { en: (n: number) => `Hidden card ${n}`, bn: (n: number) => `লুকানো কার্ড ${n}` },
  draw: { en: 'Draw over the letter', bn: 'হরফের ওপর আঁকো' },
};

const PATHS: Record<string, string> = {
  Learn: 'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  Trace: 'M3 21L4 16L17 3Q18 2 19 3L21 5Q22 6 21 7L8 20Z M14 6L18 10M4 16L8 20',
  Play: 'M8 6H16Q21 5 22 16Q23 23 16 17H8Q1 23 2 16Q3 5 8 6ZM6 12H10M8 10V14M16 13h.1M18 10h.1',
  sound: 'M3 9H7L13 4V20L7 15H3ZM17 9Q20 12 17 15M20 5Q26 12 20 19',
  mute: 'M3 9H7L13 4V20L7 15H3ZM17 10L22 15M17 15L22 10',
  left: 'M15 5L8 12L15 19',
  right: 'M9 5L16 12L9 19',
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  rays: 'M6 3L15 8M3 13L13 13M10 22L16 18',
  exit: 'M10 4H5V20H10M15 8L19 12L15 16M19 12H9',
};
const MODE_ICONS = ['Learn', 'Trace', 'Play'];
const COLORS = ['ede3ff 743be4', 'd7f3ff 137ac6', 'cbf7eb 008977', 'ffedbe c47600', 'ffdbdf df4460', 'e7dcff 7745ce', 'd3eeff 227acf', 'd8f6dc 20894c', 'ffe0cb df641c'];

const icon = (k: string) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${['left', 'right', 'rays'].includes(k) ? 3.4 : 2.2}" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${PATHS[k]}"/></svg>`;
const star = (face?: boolean) =>
  `<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="#ffcf28" stroke="#ff9e16" stroke-width="3" d="M25 7Q30 -1 35 7L41 17L53 19Q62 21 55 29L47 38L49 50Q50 59 40 54L30 49L19 55Q10 59 11 49L13 38L5 30Q-2 21 7 19L19 17Z"/><path stroke="#fff598" stroke-width="4" stroke-linecap="round" d="M25 16L29 9"/>${
    face
      ? '<path stroke="#393161" stroke-width="4" stroke-linecap="round" fill="none" d="M21 27v3M39 27v3M26 35Q30 40 34 35"/><path stroke="#fa8849" stroke-linecap="round" stroke-width="5" d="M15 34h3M42 34h3"/>'
      : ''
  }</svg>`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function mix<T>(items: T[]) {
  for (let j = items.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [items[k], items[j]] = [items[j], items[k]];
  }
  return items;
}

const TEMPLATE = `<header><div class="brand"></div><nav></nav><div class="row"><div id="stars"></div><button id="sound" class="bubble"></button><button class="bubble lang" data-act="lang"></button><button class="bubble exit" data-act="exit"></button></div></header>
<main><h1></h1><div id="games" role="group"></div><div class="stage"><button class="step" data-step="-1"></button><section class="panel" aria-live="polite"></section><button class="step" data-step="1"></button></div>
<div class="tray"><div id="strip"></div><button id="all"></button></div></main>
<dialog><div class="row"><span id="dlgTitle"></span><button data-act="close">✕</button></div><div id="grid"></div></dialog><div role="status" id="toast" hidden></div>`;

export function startKids(root: HTMLElement, opts: { lang: KidsLang; onExit: () => void; onLang: (l: KidsLang) => void }) {
  let lang = opts.lang;
  const tr = <K extends keyof typeof STR>(k: K): (typeof STR)[K]['en'] => (STR[k] as Record<KidsLang, unknown>)[lang] as (typeof STR)[K]['en'];

  root.innerHTML = TEMPLATE;
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as E;
  const panel = $('.panel'),
    strip = $('#strip'),
    dialog = $<HTMLDialogElement>('dialog'),
    toastEl = $('#toast');
  const ac = new AbortController();
  const on = (el: EventTarget, type: string, fn: (e: never) => void) => el.addEventListener(type, fn as EventListener, { signal: ac.signal });

  let i = 0,
    mode = 0,
    sound = true,
    earned = new Set<string>(),
    toastTimer: ReturnType<typeof setTimeout> | undefined,
    actx: AudioContext | undefined,
    round = 0,
    score = 0,
    target = 0,
    locked = false,
    activity = 0,
    offset = 0,
    resetBoard: (() => void) | null = null;
  try {
    earned = new Set(JSON.parse(localStorage.alifStars || '[]'));
    i = Number(localStorage.alifIndex) || 0;
  } catch {}
  offset = i;

  // ---------- sound ----------
  const clips = new Map<string, HTMLAudioElement>();
  const clip = (id: string) => {
    let a = clips.get(id);
    if (!a) {
      a = new Audio(`/audio/alphabet/${id}.mp3`);
      a.preload = 'auto';
      clips.set(id, a);
    }
    return a;
  };
  let playing: HTMLAudioElement | null = null;
  let queue: string[] = [];
  function stopSound() {
    queue = [];
    playing?.pause();
    playing = null;
  }
  function playNext() {
    const id = queue.shift();
    if (!id) return;
    const a = clip(id);
    playing = a;
    a.currentTime = 0;
    a.onended = () => setTimeout(playNext, 120);
    a.play().catch(() => {});
  }
  function playSeq(ids: string[]) {
    stopSound();
    queue = ids;
    playNext();
  }
  function say(n: number, word = false) {
    if (!sound) return toast(tr('turnOn'));
    const slug = LETTERS[n][7];
    // Learn says the letter and its word; the other screens just the name.
    playSeq(word ? [`kid-${slug}`] : mode ? [`name-${slug}`] : [`name-${slug}`, `kid-${slug}`]);
  }
  function chime(win = false) {
    if (!sound || !window.AudioContext) return;
    actx ??= new AudioContext();
    actx.resume();
    (win ? [523, 659, 784, 1047] : [660]).forEach((f, j) => {
      const o = actx!.createOscillator(),
        g = actx!.createGain(),
        t = actx!.currentTime + j * 0.1;
      o.frequency.value = f;
      o.connect(g);
      g.connect(actx!.destination);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.start(t);
      o.stop(t + 0.3);
    });
  }

  function toast(msg: string) {
    clearTimeout(toastTimer);
    toastEl.hidden = false;
    toastEl.textContent = msg;
    toastTimer = setTimeout(() => (toastEl.hidden = true), 2800);
  }

  // ---------- chrome ----------
  function labels() {
    $('.brand').innerHTML = star(true) + '<span>Alifly</span>';
    $('.lang').textContent = tr('otherLang');
    $('.lang').setAttribute('aria-label', tr('otherLangLabel'));
    $('.lang').setAttribute('lang', lang === 'en' ? 'bn' : 'en');
    $('nav').innerHTML = tr('modes')
      .map((m, n) => `<button data-mode="${n}">${icon(MODE_ICONS[n])}${m}</button>`)
      .join('');
    $('#stars').setAttribute('aria-label', tr('stars'));
    const steps = root.querySelectorAll('.step');
    steps[0].innerHTML = icon('left');
    steps[0].setAttribute('aria-label', tr('prev'));
    steps[1].innerHTML = icon('right');
    steps[1].setAttribute('aria-label', tr('nextLetter'));
    $('#all').innerHTML = icon('grid') + tr('all');
    $('#dlgTitle').textContent = tr('allLetters');
    $('[data-act=close]').setAttribute('aria-label', tr('close'));
    $('.exit').innerHTML = icon('exit') + `<span>${tr('exit')}</span>`;
    $('.exit').setAttribute('aria-label', tr('exit'));
    $('#games').setAttribute('aria-label', tr('chooseGame'));
  }
  function update() {
    $('#stars').innerHTML = star() + earned.size;
    $('#sound').innerHTML = icon(sound ? 'sound' : 'mute');
    $('#sound').setAttribute('aria-label', sound ? tr('mute') : tr('unmute'));
  }

  function reward(key: string) {
    earned.add(key);
    try {
      localStorage.alifStars = JSON.stringify([...earned]);
    } catch {}
    update();
    chime(true);
    tiles();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      for (let j = 0; j < 22; j++) {
        const a = document.createElement('span');
        a.textContent = '★';
        a.style.cssText = 'position:fixed;pointer-events:none;top:46%;left:49%;font-size:32px;z-index:3;color:' + ['#ffb000', '#fc597a', '#06cebc', '#8349ff'][j % 4];
        root.append(a);
        a.animate(
          [{ transform: 'translate(0,0)' }, { transform: `translate(${Math.random() * 90 - 45}vw,${Math.random() * 84 - 42}vh) rotate(230deg)`, opacity: 0 }],
          { duration: 950, easing: 'ease-out' },
        ).onfinish = () => a.remove();
      }
  }

  function tile(n: number, game = false) {
    const [p, c] = COLORS[n % 9].split(' ');
    const starred = !game && ['t', 'p', 'drag', 'memory'].some((k) => earned.has(k + n));
    return `<button lang="ar" aria-label="${LETTERS[n][1]}" class="tile ${!game && n === i ? 'chosen' : ''}" style="--p:#${p};--c:#${c}" ${game ? 'data-ans' : 'data-sel'}="${n}">${LETTERS[n][0]}${starred ? '<small>★</small>' : ''}</button>`;
  }
  function tiles() {
    strip.innerHTML = LETTERS.map((_, n) => tile(n)).join('');
    const b = strip.children[i] as HTMLElement;
    if (b.offsetLeft - strip.offsetLeft < strip.scrollLeft || b.offsetLeft - strip.offsetLeft + b.offsetWidth > strip.scrollLeft + strip.clientWidth)
      strip.scrollLeft = b.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2;
  }
  function selectLetter(n: number) {
    if (dialog.open) dialog.close();
    i = (n + 28) % 28;
    try {
      localStorage.alifIndex = i;
    } catch {}
    render();
    chime();
  }
  function switchMode(n: number) {
    mode = n;
    if (n === 2) {
      activity = 0;
      offset = i;
      round = score = 0;
      target = i;
    }
    render();
    chime();
  }
  const meaning = (n: number) => LETTERS[n][lang === 'en' ? 5 : 6];
  function picture(n: number) {
    if (n === 25 || n === 27) return `<span class="picture">${n === 25 ? '🎁' : '✋'}</span>`;
    return `<img draggable="false" class="picture" alt="${esc(meaning(n))}" src="/kids/${n === 0 ? 'lion' : 'i' + (n === 26 ? 24 : n - 1)}.webp">`;
  }

  // ---------- screens ----------
  function render() {
    resetBoard?.();
    resetBoard = null;
    stopSound();
    toastEl.hidden = true;
    root.querySelectorAll('nav button').forEach((b, j) => {
      b.classList.toggle('active', j === mode);
      b.setAttribute('aria-pressed', String(j === mode));
    });
    $('h1').innerHTML = icon('rays') + tr('titles')[mode] + icon('rays');
    root.querySelectorAll<HTMLElement>('.step,.tray').forEach((el) => (el.style.display = mode === 2 ? 'none' : ''));
    panel.className = 'panel ' + ['learn', 'trace', 'game'][mode];
    panel.dataset.count = i + 1 + ' / 28';
    panel.style.animation = 'none';
    void panel.offsetWidth;
    panel.style.animation = 'k-pop .28s ease-out';
    const [a, b, , d, e] = LETTERS[i];
    const intro = `<div class="stack"><div class="large" lang="ar">${a}</div><div class="name">${b}</div><button class="action" data-say="name">${icon('sound')} ${tr('listen')}</button></div>`;
    if (!mode)
      panel.innerHTML =
        intro +
        `<button class="stack art" data-say="word" aria-label="${esc((tr('hear') as (x: string) => string)(e))}">${picture(i)}<span class="word" lang="ar">${d}</span><span class="meaning">${e} · ${esc(meaning(i))}</span></button>`;
    if (mode === 1) {
      panel.innerHTML =
        intro +
        `<div class="stack art"><canvas width="320" height="320" aria-label="${tr('draw')}"></canvas><div id="tip" class="hint">${tr('follow')}</div><button data-act="clear">${tr('clear')}</button></div>`;
      document.fonts.load('200px KidsAr').then(trace, trace);
    }
    if (mode === 2) playGames();
    else root.classList.remove('playing');
    tiles();
  }

  function trace() {
    const el = root.querySelector('canvas');
    if (!el) return;
    const c = el.getContext('2d', { willReadFrequently: true })!,
      a = LETTERS[i][0];
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, 320, 320);
    c.font = '210px KidsAr';
    c.textAlign = 'center';
    const m = c.measureText(a);
    c.fillStyle = '#dacdf9';
    c.fillText(a, 160, 160 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    const data = c.getImageData(0, 0, 320, 320).data,
      points: number[] = [];
    for (let j = 0; j < data.length; j += 16) if (data[j + 3] > 150) points.push(j);
    let last: [number, number] | null = null,
      done = false;
    c.lineCap = 'round';
    c.lineWidth = 27;
    c.strokeStyle = '#7847ea';
    $('#tip').textContent = tr('follow');
    const draw = (e: PointerEvent) => {
      if (done || !el.hasPointerCapture(e.pointerId)) return;
      const r = el.getBoundingClientRect(),
        x = ((e.clientX - r.left) * 320) / r.width,
        y = ((e.clientY - r.top) * 320) / r.height;
      c.globalCompositeOperation = 'source-atop';
      c.beginPath();
      c.moveTo(...(last || [x, y]));
      c.lineTo(x, y);
      c.stroke();
      last = [x, y];
    };
    el.onpointerdown = (e) => {
      last = null;
      el.setPointerCapture(e.pointerId);
      draw(e);
    };
    el.onpointermove = draw;
    el.onpointerup = () => {
      if (done) return;
      const res = c.getImageData(0, 0, 320, 320).data,
        p = points.filter((j) => res[j] < 170).length / points.length;
      done = p > 0.88;
      $('#tip').textContent = done ? tr('greatTrace') : Math.round(p * 100) + '% • ' + tr('keepGoing');
      if (done) reward('t' + i);
    };
  }

  function quiz() {
    locked = false;
    panel.dataset.count = '';
    if (round === 5) {
      panel.innerHTML = `<div class="stack" style="width:100%">${star(true)}<div class="name">${tr('wellDone')}</div>${(tr('firstTry') as (n: number) => string)(score)}<button class="action" data-act="again">${tr('playAgain')}</button><button data-act="back">${tr('backToLetters')}</button></div>`;
      return;
    }
    const choices = [target];
    while (choices.length < 3) {
      const r = Math.floor(Math.random() * 28);
      if (!choices.includes(r)) choices.push(r);
    }
    mix(choices);
    panel.innerHTML = `<button class="stack art" data-say="target">${picture(target)}<span class="meaning">${icon('sound')} ${LETTERS[target][4]} · ${esc(meaning(target))}</span></button><div class="stack"><div class="hint">${round + 1} / 5</div><div class="name" style="font-size:23px">${tr('whichLetter')}</div><div id="choices">${choices.map((n) => tile(n, true)).join('')}</div><div class="hint" id="feedback">${tr('tapLetter')}</div></div>`;
  }
  function answer(b: HTMLButtonElement, n: number) {
    if (locked) return;
    if (n !== target) {
      b.disabled = true;
      b.style.opacity = '.4';
      $('#feedback').textContent = tr('tryAnother');
      return;
    }
    locked = true;
    if (!root.querySelector('#choices :disabled')) score++;
    reward('p' + target);
    b.classList.add('chosen');
    $('#feedback').innerHTML = `${tr('yes')} ${LETTERS[n][1]} · <span lang="ar">${LETTERS[n][3]}</span><br><button class="action" data-act="next">${round === 4 ? tr('finish') : tr('next')}</button>`;
  }

  function playGames() {
    root.classList.add('playing');
    $('#games').innerHTML = tr('games')
      .map((name, j) => `<button aria-pressed="${activity === j}" data-game="${j}">${name}</button>`)
      .join('');
    if (activity === 2) return quiz();
    panel.classList.add('board');
    const total = activity ? 6 : 4;
    let count = 0;
    const ids = Array.from({ length: total }, (_, n) => (offset + n) % 28);
    panel.innerHTML = `<div class="boardTop"><strong>${activity ? tr('findSame') : tr('matchFirst')}</strong><span id="progress">0 / ${total}</span></div><div id="playfield"></div><div class="boardBottom"><div id="msg">${activity ? tr('flipTwo') : tr('dragOrTap')}</div><button id="again">${tr('shuffle')}</button></div>`;
    const field = $('#playfield'),
      msg = $('#msg'),
      again = $('#again');
    again.onclick = () => {
      if (count === total) offset = (offset + total) % 28;
      render();
    };
    const success = (n: number) => {
      count++;
      reward((activity ? 'memory' : 'drag') + n);
      $('#progress').textContent = count + ' / ' + total;
      msg.textContent = activity ? tr('greatMatch') + ' ' + LETTERS[n][1] : LETTERS[n][1] + ' · ' + LETTERS[n][4] + ' · ' + meaning(n);
      if (count === total) {
        msg.textContent = tr('allPairs');
        again.textContent = tr('nextSet');
        again.className = 'won';
      }
    };
    if (activity) return memoryGame(field, ids, msg, success);
    dragMatch(field, ids, msg, success);
  }

  function dragMatch(field: HTMLElement, ids: number[], msg: HTMLElement, success: (n: number) => void) {
    let right: number[];
    do right = mix([...ids]);
    while (right.some((n, j) => n === ids[j]));
    const inks = ['#7846dd', '#137ece', '#00896e', '#d64468'],
      bg = ['#eee4ff', '#d9f2ff', '#d5f7eb', '#ffe1e9'];
    field.className = 'pairs';
    field.innerHTML =
      '<div class="lane">' +
      ids.map((n, j) => `<button data-id="${n}" style="--bg:${bg[j]};--ink:${inks[j]}"><span lang="ar">${LETTERS[n][0]}</span>${LETTERS[n][1]}</button>`).join('') +
      '</div><svg aria-hidden="true"></svg><div class="lane">' +
      right.map((n) => `<button data-id="${n}">${picture(n)}${esc(meaning(n))}</button>`).join('') +
      '</div>';
    const svg = field.querySelector('svg')!,
      buttons = [...field.querySelectorAll<HTMLButtonElement>('button')];
    let selected: HTMLButtonElement | null = null,
      drag: { b: HTMLButtonElement; id: number; x: number; y: number; moved?: boolean; xy?: [number, number] } | null = null;
    const links: [HTMLButtonElement, HTMLButtonElement][] = [];
    const left = (b: HTMLElement) => b.parentNode === field.firstChild;
    const point = (b: HTMLElement): [number, number] => {
      const r = b.getBoundingClientRect(),
        box = field.getBoundingClientRect();
      return [(left(b) ? r.right : r.left) - box.left, r.top + r.height / 2 - box.top];
    };
    const line = (a: HTMLElement, [x, y]: [number, number], dash?: boolean) => {
      const [u, v] = point(a),
        mid = (x + u) / 2;
      return `<path d="M${u} ${v} C${mid} ${v} ${mid} ${y} ${x} ${y}" stroke="${getComputedStyle(a).getPropertyValue('--ink')}" ${dash ? 'stroke-dasharray="7 10"' : ''}/>`;
    };
    const paint = () => (svg.innerHTML = links.map(([a, b]) => line(a, point(b))).join('') + (drag?.moved ? line(drag.b, drag.xy!, true) : ''));
    const observer = new ResizeObserver(paint);
    observer.observe(field);
    resetBoard = () => observer.disconnect();
    function pick(b: HTMLButtonElement) {
      if (b.disabled) return;
      if (!selected || left(selected) === left(b)) {
        selected?.classList.remove('picked');
        selected = selected === b ? null : b;
        selected?.classList.add('picked');
        msg.textContent = selected ? (left(b) ? tr('choosePicture') : tr('chooseLetter')) : tr('dragOrTap');
        return;
      }
      let a = selected;
      selected = null;
      a.classList.remove('picked');
      if (a.dataset.id !== b.dataset.id) {
        msg.textContent = tr('differentPair');
        return;
      }
      if (!left(a)) [a, b] = [b, a];
      links.push([a, b]);
      for (const el of [a, b]) {
        el.disabled = true;
        el.classList.add('done');
      }
      b.style.setProperty('--ink', a.style.getPropertyValue('--ink'));
      paint();
      success(+a.dataset.id!);
    }
    const hit = (e: PointerEvent) =>
      buttons.find((b) => {
        const r = b.getBoundingClientRect();
        return !b.disabled && e.clientX >= r.left - 6 && e.clientX <= r.right + 6 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4;
      });
    for (const b of buttons) {
      b.onclick = (e) => {
        if (!e.detail) pick(b); // keyboard
      };
      b.onpointerdown = (e) => {
        if (drag || e.button !== 0 || b.disabled) return;
        b.setPointerCapture(e.pointerId);
        drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY };
      };
      b.onpointermove = (e) => {
        if (drag?.id !== e.pointerId) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        drag.moved = true;
        const box = field.getBoundingClientRect();
        drag.xy = [e.clientX - box.left, e.clientY - box.top];
        const over = hit(e);
        buttons.forEach((k) => k.classList.toggle('over', k === over && left(k) !== left(b)));
        paint();
      };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = (e: PointerEvent) => {
        if (drag?.id !== e.pointerId) return;
        const moved = drag.moved;
        drag = null;
        buttons.forEach((k) => k.classList.remove('over'));
        if (e.type === 'pointerup') {
          if (moved) {
            selected?.classList.remove('picked');
            selected = null;
            const end = hit(e);
            if (end && left(end) !== left(b)) {
              selected = b;
              pick(end);
            } else msg.textContent = tr('otherSide');
          } else pick(b);
        }
        paint();
      };
    }
  }

  function memoryGame(field: HTMLElement, ids: number[], msg: HTMLElement, success: (n: number) => void) {
    field.className = 'memory';
    let first: (HTMLButtonElement & { hide?: () => void }) | null = null,
      busy = false;
    mix([...ids, ...ids]).forEach((n, j) => {
      const b = document.createElement('button') as HTMLButtonElement & { hide?: () => void };
      const hide = () => {
        b.className = '';
        b.innerHTML = star(false);
        b.setAttribute('aria-label', (tr('hidden') as (n: number) => string)(j + 1));
      };
      hide();
      field.append(b);
      b.hide = hide;
      b.onclick = () => {
        if (busy || b.disabled || first === b) return;
        b.className = 'open';
        b.innerHTML = '<span lang="ar">' + LETTERS[n][0] + '</span>';
        b.setAttribute('aria-label', LETTERS[n][1]);
        b.dataset.id = String(n);
        if (!first) {
          first = b;
          msg.textContent = (tr('findAnother') as (x: string) => string)(LETTERS[n][1]);
          return;
        }
        const a = first;
        first = null;
        if (+a.dataset.id! === n) {
          a.disabled = b.disabled = true;
          a.className = b.className = 'done';
          success(n);
        } else {
          busy = true;
          msg.textContent = tr('keepLooking');
          setTimeout(() => {
            a.hide!();
            hide();
            busy = false;
          }, 1050);
        }
      };
    });
  }

  // ---------- input ----------
  on(root, 'click', (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!el || !root.contains(el)) return;
    const d = el.dataset;
    if (d.mode) switchMode(+d.mode);
    else if (d.sel) selectLetter(+d.sel);
    else if (d.ans) answer(el as HTMLButtonElement, +d.ans);
    else if (d.step) selectLetter(i + +d.step);
    else if (d.game) {
      activity = +d.game;
      offset = i;
      round = score = 0;
      target = i;
      render();
      chime();
    } else if (d.say) say(d.say === 'target' ? target : i, d.say !== 'name');
    else if (d.act === 'clear') trace();
    else if (d.act === 'close') dialog.close();
    else if (d.act === 'again') {
      target = (target + 1) % 28;
      score = round = 0;
      render();
    } else if (d.act === 'back') switchMode(0);
    else if (d.act === 'next') {
      round++;
      target = (target + 1) % 28;
      render();
    } else if (d.act === 'lang') {
      chime();
      opts.onLang(lang === 'en' ? 'bn' : 'en');
    } else if (d.act === 'exit') {
      stopSound();
      opts.onExit();
    } else if (el.id === 'sound') {
      sound = !sound;
      if (!sound) stopSound();
      update();
      toast(sound ? tr('soundOn') : tr('soundOff'));
      chime();
    } else if (el.id === 'all') {
      $('#grid').innerHTML = strip.innerHTML;
      dialog.showModal();
    }
  });
  // Swipe between letters on the Learn screen.
  let start: number | null = null;
  on(panel, 'pointerdown', (e: PointerEvent) => {
    if (!mode) start = e.clientX;
  });
  on(panel, 'pointerup', (e: PointerEvent) => {
    if (!mode && start !== null && Math.abs(e.clientX - start) > 60) selectLetter(i + (e.clientX < start ? 1 : -1));
    start = null;
  });
  on(document, 'keydown', (e: KeyboardEvent) => {
    if (!dialog.open && mode !== 2 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) selectLetter(i + (e.key === 'ArrowLeft' ? -1 : 1));
  });

  labels();
  update();
  render();

  return {
    setLang(l: KidsLang) {
      if (l === lang) return;
      lang = l;
      labels();
      update();
      render();
    },
    toast: (key: 'exitHint') => toast(tr(key)),
    destroy() {
      ac.abort();
      resetBoard?.();
      stopSound();
      clearTimeout(toastTimer);
      actx?.close().catch(() => {});
      root.innerHTML = '';
    },
  };
}
