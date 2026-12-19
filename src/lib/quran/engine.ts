// @ts-nocheck
// The letter-by-letter recitation engine: tajweed analysis of each word,
// per-letter timing, and the animation that lights each letter as the
// reciter says it. It drives the DOM directly (one requestAnimationFrame
// loop, hundreds of letter spans), which React would only slow down, so
// QuranPlayer renders the frame and hands this module the elements to fill.
//
// Ported from the standalone quran-letter-by-letter MVP. The analysis code
// is kept as it was (dense, but tested against the passages); type checking
// is off for this file and the typed surface is mountPlayer() at the bottom.
// Everything it attaches (listeners, timers, frames) is torn down by
// destroy(), so client-side navigation leaves nothing running.

import type { QuranPassageData } from './types';

export type PlayerLang = 'en' | 'bn';

export interface PlayerSettings {
  /** Count madd in harakat ('h') or alif ('a'). */
  unit: 'h' | 'a';
  /** Length of madd 'arid and leen at a stop. */
  arid: 2 | 4 | 6;
  /** Length of muttasil / munfasil. */
  mutt: 4 | 5;
  /** Show madd by stretching the letter or by colour. */
  ms: 'stretch' | 'grad';
  lang: PlayerLang;
  rep: boolean;
  speed: number;
}

export interface PlayerCallbacks {
  onPlaying: (playing: boolean) => void;
  onReadingMode: (open: boolean) => void;
}

export interface PlayerController {
  load: (data: QuranPassageData) => void;
  set: (patch: Partial<PlayerSettings>) => void;
  toggle: () => void;
  /** Move to the next (1) or previous (-1) ayah. */
  verse: (d: 1 | -1) => void;
  playWord: () => void;
  playFrom: () => void;
  closeCard: () => void;
  openReading: () => void;
  closeReading: () => void;
  destroy: () => void;
}

export function mountPlayer(
  root: HTMLElement,
  initial: PlayerSettings,
  cb: PlayerCallbacks
): PlayerController {
  const ac = new AbortController();
  const signal = ac.signal;
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...opts, signal });
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const cancel = (id) => {
    clearTimeout(id);
    timers.delete(id);
  };

  const $ = (k) => root.querySelector(`[data-q="${k}"]`);
  const au = $('audio');
  const textEl = $('text');
  const card = $('card');
  const rm = $('rm');
  const prog = $('prog');

  const ZWJ = '‍',
    TAT = 'ـ';
  const R = new Set('اأإآٱدذرزوؤة'),
    U = new Set('ءآ'),
    ALIF = new Set('اأإآ'),
    HAMZA = new Set('ءأإؤئ');
  // Harakat, Quranic annotation marks and tatweel: they attach to the letter before.
  const isMark = (ch) => /[ؐ-ًؚ-ٰٟۖ-ۭـ]/.test(ch);
  const H = 0.85;
  const S = { ...initial, rep: false, stopAt: null, repV: null };
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  const L = (en, bn) => ({ en, bn });
  const tx = (o) => (typeof o === 'string' ? o : o[S.lang] || o.en);

  // ---------- letter table: [EN name, BN name, Arabic name, sound] ----------
  const LET = {'ب':['Ba','বা','باء','b'],'ت':['Ta','তা','تاء','t'],'ث':['Tha','ছা','ثاء','th'],'ج':['Jim','জীম','جيم','j'],'ح':['Ḥa','হা (বড়)','حاء','ḥ'],'خ':['Kha','খা','خاء','kh'],'د':['Dal','দাল','دال','d'],'ذ':['Dhal','যাল','ذال','dh'],'ر':['Ra','রা','راء','r'],'ز':['Zay','যা','زاي','z'],'س':['Sin','সীন','سين','s'],'ش':['Shin','শীন','شين','sh'],'ص':['Ṣad','ছোয়াদ','صاد','ṣ'],'ض':['Ḍad','দোয়াদ','ضاد','ḍ'],'ط':['Ṭa','ত্বোয়া','طاء','ṭ'],'ظ':['Ẓa','যোয়া','ظاء','ẓ'],'ع':['ʿAyn','আইন','عين','ʿ'],'غ':['Ghayn','গাইন','غين','gh'],'ف':['Fa','ফা','فاء','f'],'ق':['Qaf','ক্বাফ','قاف','q'],'ك':['Kaf','কাফ','كاف','k'],'ل':['Lam','লাম','لام','l'],'م':['Mim','মীম','ميم','m'],'ن':['Nun','নূন','نون','n'],'ه':['Ha','হা (ছোট)','هاء','h'],'و':['Waw','ওয়াও','واو','w'],'ي':['Ya','ইয়া','ياء','y'],'ى':['Ya','ইয়া','ياء','y'],'ء':['Hamza','হামযা','همزة','ʾ'],'ؤ':['Hamza on waw','ওয়াওয়ের উপর হামযা','همزة','ʾ'],'ئ':['Hamza on ya','ইয়ার উপর হামযা','همزة','ʾ'],'ا':['Alif','আলিফ','ألف',''],'أ':['Alif + hamza','হামযা','همزة','ʾ'],'إ':['Alif + hamza','হামযা','همزة','ʾ'],'ٱ':['Alif wasla','আলিফ ওয়াসলা','همزة الوصل',''],'ة':['Ta marbuta','গোল তা','تاء مربوطة','t']};
  const HEAVY = 'خصضغطقظ',
    QALQ = 'قطبجد',
    THROAT = { 'ء': 0, 'أ': 0, 'إ': 0, 'ه': 0, 'ع': 1, 'ح': 1, 'غ': 2, 'خ': 2 };
  const THROAT_P = [L('the deepest part of the throat','গলার একদম গভীর অংশ'),L('the middle of the throat','গলার মাঝখান'),L('the top of the throat','গলার উপরের অংশ')];
  const PAUSE = {'ۚ':L('Jim: stopping or continuing are both fine','জীম: থামা বা মিলানো দুটোই চলে'),'ۖ':L('Sala: continuing is better','সলা: মিলিয়ে পড়া উত্তম'),'ۗ':L('Qala: stopping is better','কলা: থামা উত্তম'),'ۛ':L("Mu'anaqa: stop at one of the pair, not both",'মুআনাকা: দুটোর একটিতে থামুন'),'ۘ':L('Mim: stopping is required','মীম: থামা জরুরি'),'ۙ':L('La: do not stop here','লা: এখানে থামবেন না'),'ۜ':L('Sakt: a brief pause without taking a breath','সাকতা: শ্বাস না নিয়ে সামান্য থামা')};
  const BV = { a: 'আ', i: 'ই', u: 'উ', 'ā': 'আ-', 'ī': 'ঈ', 'ū': 'ঊ', ay: 'আই', aw: 'আউ' },
    bv = (x) => BV[x] || x;
  const VN = { a: L('fatha', 'যবর'), i: L('kasra', 'যের'), u: L('damma', 'পেশ') };
  const TYPES = {tabee:L("Madd tabee'i",'মদ্দে তবয়ী'),badal:L('Madd badal','মদ্দে বদল'),iwad:L("Madd 'iwad",'মদ্দে ইওয়ায'),silah:L('Madd silah','মদ্দে সিলাহ'),silahK:L('Madd silah kubra','মদ্দে সিলাহ কুবরা'),muttasil:L('Madd muttasil','মদ্দে মুত্তাসিল'),munfasil:L('Madd munfasil','মদ্দে মুনফাসিল'),arid:L("Madd 'arid lis-sukun",'মদ্দে আরিয লিস সুকুন'),leen:L('Madd leen','মদ্দে লীন'),lazim:L('Madd lazim','মদ্দে লাযিম'),harfi:L('Madd lazim harfi','মদ্দে লাযিম হারফী'),ghunna:L('Ghunna','গুন্নাহ')};
  const GROUP = {tabee:'m2',badal:'m2',iwad:'m2',silah:'m2',silahK:'mm',muttasil:'mm',munfasil:'mm',arid:'arid',leen:'arid',lazim:'lazim',harfi:'lazim',ghunna:'gh'};
  const cnt = (c) => ({tabee:2,badal:2,iwad:2,silah:2,ghunna:2,lazim:6,harfi:6,silahK:S.mutt,muttasil:S.mutt,munfasil:S.mutt,arid:S.arid,leen:S.arid})[c.type] || 2;
  const cntLabel = (c) => {
    const n = cnt(c);
    return S.unit === 'a' ? L(`${n / 2} alif`, `${n / 2} আলিফ`) : L(`${n} harakat`, `${n} হরকত`);
  };
  const jt = (c) => (c.seat ? 'D' : U.has(c.b) ? 'U' : R.has(c.b) ? 'R' : 'D');

  // ---------- parse a word into clusters ----------
  function parseWord(t) {
    const ch = [...t], cl = [];
    for (let j = 0; j < ch.length; j++) {
      const c0 = ch[j];
      if (c0 === TAT) {
        let k = j + 1;
        while (k < ch.length && /[ً-ْ]/.test(ch[k])) k++;
        if (ch[k] === 'ٔ') { cl.push({ b: 'ء', t: c0, seat: 1, ci: j }); continue; }
      }
      if (isMark(c0) && cl.length) { cl[cl.length - 1].t += c0; continue; }
      cl.push({ b: c0, t: c0, ci: j });
    }
    cl.forEach((c) => {
      const m = c.t.slice(1);
      Object.assign(c, {bare:!/[ً-ْٰ]/.test(m),fat:m.includes('َ'),kas:m.includes('ِ'),dam:m.includes('ُ'),
        tf:m.includes('ً'),td:m.includes('ٌ'),tk:m.includes('ٍ'),shd:m.includes('ّ'),suk:m.includes('ْ'),
        dag:m.includes('ٰ'),mad:m.includes('ٓ'),zero:m.includes('۟'),rz:m.includes('۠'),sw:m.includes('ۥ'),sy:m.includes('ۦ'),tat:m.includes(TAT)});
      c.tan = c.tf || c.td || c.tk;
    });
    for (let i = 0; i < cl.length - 1; i++) {
      const c = cl[i], n = cl[i + 1];
      if (c.b === 'ل' && ALIF.has(n.b) && !n.seat) { c.t += n.t; c.la = n; cl.splice(i + 1, 1); }
    }
    return cl;
  }
  const vowelOf = (c) => (c.fat || c.tf ? 'a' : c.kas || c.tk ? 'i' : c.dam || c.td ? 'u' : '');
  const isHamza = (c) => c && (HAMZA.has(c.b) || c.seat);

  // ---------- build a passage ----------
  let P = null, all = [], allW = [], SP = [];
  function analyse() {
    all = []; allW = [];
    P.verses.forEach((v, vi) => {
      v.idx = vi;
      v.words.forEach((w, wi) => {
        w.v = v; w.wi = wi; w.gi = allW.length; allW.push(w);
        w.cl.forEach((c, ci) => {
          Object.assign(c, { v, w, ci2: ci, i: all.length, sil: false, kind: null, type: null, notes: [], gh: null, drop: false, stopC: false, snd: null });
          all.push(c);
        });
      });
    });
    // pass 1: stops, written-only letters
    allW.forEach((w) => {
      const cl = w.cl, n = cl.length, prevW = w.v.words[w.wi - 1];
      w.startAfterStop = w.wi === 0 || (prevW && prevW.stop);
      cl.forEach((c, i) => {
        if (c.zero) c.sil = 'zero';
        if (c.rz && !(w.stop && i === n - 1)) c.sil = 'rz';
        if (c.rz && w.stop && i === n - 1) c.rzStop = true;
        if (c.b === 'ٱ' && !(w.startAfterStop && i === 0)) c.sil = 'wasl';
        if ((c.b === 'ا' || c.b === 'ى') && c.bare && !c.mad && !c.dag && i === n - 1 && cl[i - 1] && cl[i - 1].tf) c.sil = 'tanalif';
        if (c.bare && !c.mad && !c.dag && cl[i + 1] && cl[i + 1].shd && c.b !== 'ٱ' && !'اويىن م'.includes(c.b)) c.sil = c.b === 'ل' && cl[i + 1].b !== 'ل' ? 'shams' : 'same';
      });
      // the letter actually stopped on
      if (w.stop) {
        let k = n - 1;
        while (k > 0 && (cl[k].sil === 'tanalif' || cl[k].sil === 'zero')) k--;
        cl[k].stopC = true; w.stopK = k;
      }
    });
    // pass 2: madd, nasal rules
    const nextSpoken = (c) => {
      for (let j = c.i + 1; j < all.length && all[j].v === c.v; j++) { if (!all[j].sil) return all[j]; }
      return null;
    };
    allW.forEach((w) => {
      const cl = w.cl, n = cl.length, nextW = w.v.words[w.wi + 1];
      const muq = cl.some((c) => c.mad && !ALIF.has(c.b) && !c.dag && c.bare && 'لمنصقكعسطحيرهي'.includes(c.b)) && cl.every((c) => c.bare);
      cl.forEach((c, i) => {
        const p = cl[i - 1], nx = cl[i + 1];
        if (c.sil) return;
        if (muq) {
          if (c.mad) { c.kind = 'car'; c.type = 'harfi'; c.muqName = ({'ل':'lām','م':'mīm','ن':'nūn','ص':'ṣād','ق':'qāf','ك':'kāf','ع':'ʿayn','س':'sīn','ط':'ṭā','ح':'ḥā','ي':'yā','ر':'rā','ه':'hā'})[c.b]; }
          else if (c.b === 'ا') c.muqAlif = true;
          return;
        }
        let kind = null, type = 'tabee';
        const longOf = (x) => (x.b === 'ا' ? 'ā' : x.b === 'ى' ? (p && p.fat ? 'ā' : 'ī') : x.b === 'ي' ? 'ī' : x.b === 'و' ? 'ū' : 'ā');
        if (c.dag && (c.b === 'و' || c.b === 'ى') && !c.fat && !c.kas && !c.dam) { kind = 'let'; c.long = 'ā'; c.dagWritten = true; }
        else if (c.dag) kind = 'car';
        else if (c.la) { if (c.la.bare && c.fat) { kind = 'let'; c.long = 'ā'; } }
        else if (c.bare && !c.shd && p && !p.tan && ((c.b === 'ا' && p.fat) || (c.b === 'ى' && (p.kas || p.fat)) || (c.b === 'ي' && p.kas) || (c.b === 'و' && p.dam) || (c.b === 'ا' && c.mad))) { kind = 'let'; c.long = longOf(c); }
        else if (c.b === 'ل' && c.shd && nx && nx.b === 'ه' && i + 1 === n - 1 && !nx.sw && !nx.sy && p && p.b === 'ل') kind = 'allah';
        else if (c.b === 'ه' && (c.sw || c.sy)) kind = 'silah';
        if (kind === 'allah') { c.kind = 'car'; c.type = 'tabee'; c.allah = true; return; }
        if (kind === 'silah') {
          if (c.stopC || (w.stop && i === n - 1)) { c.silahStop = true; return; }
          c.kind = 'car'; c.long = c.sw ? 'ū' : 'ī';
          const nxt = nextW && nextW.cl[0];
          c.type = c.mad && nxt && isHamza(nxt) ? 'silahK' : 'silah';
          return;
        }
        if (!kind) return;
        // classify
        if (p && isHamza(p) && !c.mad) type = 'badal';
        if (c.mad || (c.la && c.la.mad)) {
          const nxtSame = nx && isHamza(nx), nxtWord = i === n - 1 && nextW && isHamza(nextW.cl[0]);
          type = nxtSame ? 'muttasil' : nxtWord ? 'munfasil' : nx && (nx.shd || nx.suk) ? 'lazim' : 'muttasil';
          if (type === 'munfasil' && w.stop) type = 'tabee';
        }
        // dropped before hamzat al-wasl
        if (kind === 'let' && i === n - 1 && !w.stop && nextW && nextW.cl[0].b === 'ٱ') { c.drop = true; if (!c.la) c.sil = 'drop'; return; }
        // at a stop: madd right before the stopped letter
        if (w.stop && i === w.stopK - 1 && (type === 'tabee' || type === 'badal')) type = 'arid';
        c.kind = kind; c.type = type;
      });
      if (w.stop) {
        const z = cl[n - 1];
        if (z.rzStop && z.b === 'ا' && cl[n - 2] && cl[n - 2].fat) { cl[n - 2].stopC = false; z.kind = 'let'; z.type = 'tabee'; z.long = 'ā'; z.stopC = false; }
      }
      // madd 'iwad and leen at stop
      if (w.stop) {
        const k = w.stopK, p = cl[k - 1];
        const ta = cl[n - 1];
        if (ta.sil === 'tanalif' && cl[n - 2] && cl[n - 2].tf && cl[n - 2].stopC) { ta.sil = false; ta.kind = 'let'; ta.type = 'iwad'; ta.long = 'ā'; ta.stopC = false; cl[n - 2].stopC = false; cl[n - 2].iwadBase = true; }
        if (p && (p.b === 'ي' || p.b === 'و') && p.suk && cl[k - 2] && cl[k - 2].fat && !p.kind) { p.kind = 'let'; p.type = 'leen'; p.long = p.b === 'ي' ? 'ay' : 'aw'; }
      }
    });
    // pass 3: nun sakin / tanween / mim sakin / ghunna
    all.forEach((c) => {
      if (c.sil || (c.kind && c.type !== 'ghunna')) return;
      const w = c.w, isLast = c.ci2 === w.cl.length - 1;
      if (c.stopC) return;
      const X = nextSpoken(c);
      const nunS = c.b === 'ن' && !c.fat && !c.kas && !c.dam && !c.shd && !c.tan;
      const tan = c.tan && !w.stop && !c.iwadBase;
      if ((c.b === 'ن' || c.b === 'م') && c.shd) { c.gh = 'shadda'; c.kind = 'gh'; c.type = 'ghunna'; return; }
      if ((nunS || tan) && X) {
        const xb = X.b;
        if (THROAT[xb] !== undefined) { c.gh = 'izhar'; c.ghX = X; return; }
        if ('ينمو'.includes(xb)) {
          c.gh = 'idghamG'; c.ghX = X;
          if ('نم'.includes(xb) && X.shd) { if (nunS) c.sil = 'idgham'; return; }
          c.kind = 'gh'; c.type = 'ghunna'; return;
        }
        if ('لر'.includes(xb)) { c.gh = 'idghamN'; c.ghX = X; if (nunS) c.sil = 'idgham'; return; }
        if (xb === 'ب') { c.gh = 'iqlab'; c.ghX = X; c.kind = 'gh'; c.type = 'ghunna'; return; }
        c.gh = 'ikhfa'; c.ghX = X; c.kind = 'gh'; c.type = 'ghunna'; return;
      }
      if (c.b === 'م' && (c.suk || c.bare) && !c.shd && X && !(w.stop && isLast)) {
        if (X.b === 'ب') { c.gh = 'ikhfaS'; c.kind = 'gh'; c.type = 'ghunna'; c.ghX = X; }
        else if (X.b === 'م') { c.gh = 'idghamM'; c.sil = 'idgham'; c.ghX = X; }
        else { c.gh = 'izharS'; c.ghX = X; }
      }
    });
    // definite article: sun or moon letter
    allW.forEach((w) => w.cl.forEach((c, i) => {
      const p = w.cl[i - 1], nx = w.cl[i + 1];
      if (c.b !== 'ل' || !p || !nx) return;
      const art = p.b === 'ٱ' || (i === 1 && p.b === 'ل' && p.kas && !c.shd);
      if (!art) return;
      if (c.sil === 'shams' || c.sil === 'same' || (p.b === 'ٱ' && c.shd)) { c.art = 'sun'; (c.shd ? c : nx).sunL = true; }
      else if (c.suk) { c.art = 'moon'; nx.moonL = true; }
    }));
    // joining
    allW.forEach((w) => w.cl.forEach((c, i) => {
      const p = w.cl[i - 1], nx = w.cl[i + 1];
      const fwd = (x) => !x.la && jt(x) === 'D', back = (x) => jt(x) !== 'U' || x.seat;
      c.jp = !!(p && fwd(p) && back(c)); c.jn = !!(nx && fwd(c) && back(nx));
    }));
    all.forEach((c) => {
      if (c.kind) c.st = c.tat ? 'inner' : c.la ? 'scale' : c.kind === 'let' || c.kind === 'gh' ? (c.jp ? 'before' : c.jn ? 'after' : 'scale') : c.jn ? 'after' : c.jp ? 'before' : 'scale';
    });
  }

  // ---------- timeline ----------
  function build() {
    allW.forEach((w) => {
      if (w.A) { // aligned per-letter timings: [charIndex, start, end, (maddStart)]
        const m = new Map(w.A.map((a) => [a[0], a])); let t = w.s;
        w.cl.forEach((c) => {
          const a = m.get(c.ci);
          if (a && !c.sil) { c.s = a[1]; c.e = a[2]; c.ms = a[3] != null ? a[3] : c.kind === 'car' ? c.s + (c.e - c.s) * 0.35 : c.s; t = c.e; }
          else { c.s = c.e = t; }
        });
        return;
      }
      const ws = w.cl.map((c) => {
        if (c.sil) return 0;
        if (c.muqAlif) return 2.2;
        let x = c.kind === 'let' ? cnt(c) * H : c.kind === 'gh' ? 1 + cnt(c) * H : 1 + (c.shd ? 0.6 : 0) + (c.kind === 'car' ? cnt(c) * H : 0);
        if (c.stopC) x += 0.6;
        return x;
      });
      const tot = ws.reduce((a, b) => a + b, 0) || 1, D = w.e - w.s; let t = w.s;
      w.cl.forEach((c, i) => {
        const d = (ws[i] / tot) * D; c.s = t; c.e = t + d; t += d;
        if (c.kind) { const mw = cnt(c) * H; c.ms = c.kind === 'let' || c.kind === 'gh' ? c.s : c.e - (mw / ws[i]) * d; }
      });
    });
    SP = all.filter((c) => c.e > c.s);
  }

  // ---------- explanations ----------
  function entries(w) {
    const out = [];
    w.cl.forEach((c) => {
      if (c.la) {
        const lt = c.t.slice(0, c.t.length - c.la.t.length);
        out.push(info(c, { t: lt, b: 'ل', part: 'lam' }));
        out.push(info(c, { t: c.la.t, b: c.la.b, part: 'alif' }));
      } else out.push(info(c, { t: c.t, b: c.b }));
    });
    return out;
  }
  function info(c, x) {
    const N = [], LN = LET[x.b] || [x.b, x.b, '', '']; let snd = '', tag = null;
    const add = (en, bn, k) => N.push({ ...L(en, bn), k }); let vc = null;
    const glyph = c.seat ? 'ء' + x.t.slice(1).replace('ٔ', '') : x.t.replace(/ـ/g, '');
    const v = vowelOf(c), cons = LN[3];
    const nm = (b) => L(LET[b] ? LET[b][0] : b, LET[b] ? LET[b][1] : b);
    const tg = (t, g) => (tag = [t, g]);
    const typeLine = () => {
      const n = cntLabel(c);
      const add = (en, bn) => N.push({ ...L(en, bn), k: GROUP[c.type] });
      const f = {
        tabee:()=>add(`Held ${n.en}: <b>madd tabee'i</b>, the natural madd.`,`${n.bn} টানা: <b>মদ্দে তবয়ী</b> (স্বাভাবিক মদ)।`),
        badal:()=>add(`<b>Madd badal.</b> A hamza comes before the madd letter, so it's held ${n.en}.`,`<b>মদ্দে বদল।</b> মদের হরফের আগে হামযা, তাই ${n.bn} টানা।`),
        iwad:()=>add(`<b>Madd 'iwad.</b> Stopping on fathatan turns it into a long ā for ${n.en}.`,`<b>মদ্দে ইওয়ায।</b> দুই যবরে ওয়াকফ করলে আলিফ পড়া হয়, ${n.bn} টানা।`),
        arid:()=>add(`The reading stops on the next letter, so this becomes <b>madd 'arid lis-sukun</b>: 2, 4 or 6 counts. This player holds it ${n.en}.`,`পরের হরফে ওয়াকফ হয়, তাই এটি <b>মদ্দে আরিয লিস সুকুন</b>: ২, ৪ বা ৬ হরকত। এখানে ${n.bn} ধরা হয়েছে।`),
        leen:()=>add(`<b>Madd leen.</b> A sukun ${x.b==='ي'?'yā':'wāw'} after a fatha, right before a stop: a soft glide held 2, 4 or 6 counts (${n.en} here).`,`<b>মদ্দে লীন।</b> যবরের পরে সাকিন ${x.b==='ي'?'ইয়া':'ওয়াও'}, ওয়াকফের ঠিক আগে: নরম টান ২, ৪ বা ৬ হরকত (এখানে ${n.bn})।`),
        muttasil:()=>add(`<b>Madd muttasil.</b> The madd and a hamza are in the same word, so it's stretched ${n.en} (4 or 5 in Hafs).`,`<b>মদ্দে মুত্তাসিল।</b> মদ আর হামযা একই শব্দে, তাই ${n.bn} টানা (হাফসে ৪ বা ৫)।`),
        munfasil:()=>add(`<b>Madd munfasil.</b> The madd ends this word and the next word starts with a hamza: stretched ${n.en} (4 or 5 in Hafs).`,`<b>মদ্দে মুনফাসিল।</b> মদ এই শব্দের শেষে, পরের শব্দ হামযা দিয়ে শুরু: ${n.bn} টানা (হাফসে ৪ বা ৫)।`),
        lazim:()=>add(`<b>Madd lazim.</b> A shadda or sukun comes right after the madd, so it's always held 6 counts, the longest madd.`,`<b>মদ্দে লাযিম।</b> মদের পরেই তাশদীদ বা সাকিন, তাই সবসময় ৬ হরকত, সবচেয়ে লম্বা মদ।`),
      };
      (f[c.type] || (() => {}))();
    };
    if (x.part === 'alif') {
      if (c.drop) { snd = '—'; tg(L('Silent','নীরব'),''); add(`<b>Not stretched here.</b> The next word starts with hamzat al-wasl, so the "a" stays short and joins straight on.`,`<b>এখানে টানা হয় না।</b> পরের শব্দ হামযাতুল ওয়াসল দিয়ে শুরু, তাই "আ" ছোট থেকে মিলিয়ে পড়া হয়।`,'x'); }
      else if (c.kind) { snd = 'ā'; tg(cntLabel(c), GROUP[c.type]); add(`<b>Madd letter.</b> After the fatha on the lam, this alif stretches the "a" into a long ā.`,`<b>মদের হরফ।</b> লামের যবরের পরে এই আলিফ "আ"-কে লম্বা করে।`); typeLine(); }
      add(`Written joined with the lam as the lam-alif ligature <span lang="ar">لا</span>.`,`লামের সাথে লাম-আলিফ (<span lang="ar">لا</span>) রূপে লেখা।`);
      return pack();
    }
    if (c.sil) {
      snd = '—'; tg(L('Silent','নীরব'),'');
      ({zero:()=>add(`<b>Written but not read.</b> The small round zero (۟) above it marks it as silent.`,`<b>লেখা আছে, পড়া হয় না।</b> উপরের ছোট গোল চিহ্ন (۟) মানে এটি নীরব।`,'x'),
        wasl:()=>add(`<b>Hamzat al-wasl.</b> Silent here, because the reading flows on from the word before.`,`<b>হামযাতুল ওয়াসল।</b> এখানে পড়া হয় না, কারণ আগের শব্দ থেকে মিলিয়ে পড়া চলছে।`,'wasl'),
        rz:()=>add(`<b>Alif not read in continuous reading.</b> The small upright zero (۠) means it's silent unless the reciter stops on this word.`,`<b>মিলিয়ে পড়লে আলিফ পড়া হয় না।</b> ছোট খাড়া শূন্য (۠) মানে এই শব্দে ওয়াকফ না করলে এটি নীরব।`,'x'),
        tanalif:()=>add(`<b>Silent alif after tanween.</b> In continuous reading it isn't read; the tanween already gives "an".`,`<b>তানবীনের পরের আলিফ।</b> মিলিয়ে পড়লে পড়া হয় না; তানবীন থেকেই "আন" উচ্চারণ।`,'x'),
        shams:()=>{const nx=c.w.cl[c.ci2+1];add(`<b>Lam shamsiyya.</b> Not pronounced: ${nm(nx.b).en} is a "sun letter", so the lam merges into it and it takes a shadda.`,`<b>লাম শামসিয়া।</b> উচ্চারণ হয় না: ${nm(nx.b).bn} শামসী হরফ, তাই লাম তাতে মিশে যায় আর সেখানে তাশদীদ।`,'sun');},
        same:()=>add(`<b>Merged (idgham).</b> No vowel of its own; it runs into the letter after it, which carries the shadda.`,`<b>ইদগাম।</b> নিজের হরকত নেই; পরের হরফে মিশে যায়, তাই সেখানে তাশদীদ।`,'x'),
        drop:()=>add(`<b>Written, but not stretched.</b> The next word starts with hamzat al-wasl, so the vowel before it stays short.`,`<b>লেখা আছে, টানা হয় না।</b> পরের শব্দ হামযাতুল ওয়াসল দিয়ে শুরু, তাই আগের স্বর ছোট থাকে।`,'x'),
        idgham:()=>nasal()})[c.sil]();
      return pack();
    }
    if (c.b === 'ٱ') {
      const nx = c.w.cl[1], th = c.w.cl[2]; const vv = nx && nx.b === 'ل' ? 'a' : th && th.dam ? 'u' : 'i'; snd = vv;
      add(`<b>Hamzat al-wasl.</b> Reading starts on this word, so it's said as a short "${vv}".`,`<b>হামযাতুল ওয়াসল।</b> এই শব্দ থেকে পড়া শুরু, তাই ছোট "${bv(vv)}" উচ্চারণ।`,'x');
      return pack();
    }
    if (c.muqAlif) { snd = 'alif'; add(`<b>Disjointed letter (muqatta'at).</b> Read by its name, "alif", with no stretch.`,`<b>হুরূফে মুকাত্তাআত।</b> নাম ধরে পড়া হয়, "আলিফ"; কোনো টান নেই।`); return pack(); }
    if (c.type === 'harfi') { snd = c.muqName; tg(cntLabel(c),'lazim'); add(`<b>Disjointed letter (muqatta'at).</b> Read by its name, "${c.muqName}", with <b>madd lazim harfi</b>: 6 counts.`,`<b>হুরূফে মুকাত্তাআত।</b> নাম ধরে পড়া হয়, "${c.muqName}"; <b>মদ্দে লাযিম হারফী</b>: ৬ হরকত।`,'lazim'); return pack(); }
    if (c.kind === 'let' && x.part !== 'lam') {
      const lv = c.long || 'ā'; snd = lv; tg(cntLabel(c), GROUP[c.type]);
      if (c.type === 'iwad') { add(`<b>Alif after fathatan.</b> Silent in continuous reading, but read here because the reciter stops on this word.`,`<b>দুই যবরের পরের আলিফ।</b> মিলিয়ে পড়লে নীরব, কিন্তু এখানে ওয়াকফ হওয়ায় পড়া হয়।`); typeLine(); return pack(); }
      if (c.type === 'leen') { typeLine(); return pack(); }
      if (c.dagWritten) add(`Written as ${nm(c.b).en} with a small standing alif: read as a long ā, not as ${nm(c.b).en}.`,`${nm(c.b).bn} লেখা, উপরে খাড়া যবর: ${nm(c.b).bn} নয়, লম্বা "আ" পড়া হয়।`);
      else if (c.b === 'ا' && c.mad && !c.v) add(`<b>Alif with madda sign.</b>`,`<b>মাদ্দা চিহ্নসহ আলিফ।</b>`);
      else { const af = { 'ā': 'a', 'ī': 'i', 'ū': 'u' }[lv] || 'a'; add(`<b>Madd letter.</b> It has no vowel of its own; after a ${VN[af].en} it stretches that vowel into a long ${lv}.`,`<b>মদের হরফ।</b> নিজের হরকত নেই; আগের ${VN[af].bn}-এর পরে স্বরকে লম্বা "${bv(lv)}" করে।`); }
      if (c.mad) add(`The wavy madda sign (◌ٓ) marks a longer madd than the natural 2.`,`ঢেউ খেলানো মাদ্দা চিহ্ন (◌ٓ) মানে স্বাভাবিক ২ হরকতের চেয়ে লম্বা মদ।`);
      typeLine(); return pack();
    }
    // consonant
    snd = (c.shd ? cons + cons : cons) + (c.stopC ? '' : v);
    if (c.tan && !c.stopC && !c.iwadBase) snd += 'n';
    if (c.stopC && c.b === 'ة') snd = 'h';
    if (c.seat) add(`<b>Hamza on a stretch line.</b> It sits on a tatweel so the word stays joined. A clean catch in the throat, then the vowel.`,`<b>টানা রেখার উপর হামযা।</b> শব্দ জোড়া রাখতে তাতবীলের উপর বসানো। গলায় স্পষ্ট বিরতি, তারপর স্বর।`);
    else if ('أإءؤئ'.includes(c.b)) add(`<b>Hamza.</b> A clean catch in the throat, then the vowel.`,`<b>হামযা।</b> গলায় একটা স্পষ্ট বিরতি, তারপর স্বর।`);
    if (c.shd && !c.allah) { tg(L('Shadda','তাশদীদ'),''); add(`<b>Shadda.</b> The letter is doubled: it closes the syllable before and opens this one, so it's held a moment.`,`<b>তাশদীদ।</b> হরফ দুবার পড়া হয়: আগের অক্ষরের শেষে একবার, এখানে আবার; তাই একটু থেমে পড়া।`,'x'); }
    if (c.suk || (c.bare && !c.tan && !c.dag && !c.shd && !c.stopC && !c.kind)) {
      const p = c.w.cl[c.ci2 - 1];
      if ((c.b === 'ي' || c.b === 'و') && p && p.fat) add(`<b>Leen letter.</b> Sukun after a fatha makes a soft glide, "a${c.b==='ي'?'y':'w'}", not a stretch.`,`<b>লীনের হরফ।</b> যবরের পরে সাকিন, তাই নরম "আ${c.b==='ي'?'ই':'উ'}" উচ্চারণ, টান নেই।`);
      else if (c.suk) add(`<b>Sukun.</b> No vowel: the sound stops on this letter.`,`<b>সাকিন (জযম)।</b> কোনো স্বর নেই; শব্দ এই হরফে থেমে যায়।`);
      if (QALQ.includes(c.b)) add(`<b>Qalqalah.</b> A small echoing bounce as the letter is released.`,`<b>কলকলা।</b> হরফ ছাড়ার সময় হালকা প্রতিধ্বনির মতো ধাক্কা।`,'x');
    }
    if (c.gh) nasal();
    if (v && !c.stopC && !c.allah) vc = c.tan && !c.iwadBase ? L(`tanween · ${v}n`,`তানবীন · ${bv(v)}ন`) : L(`${VN[v].en} · ${v}`,`${VN[v].bn} · ${bv(v)}`);
    if (c.art === 'moon') { const nx = c.w.cl[c.ci2 + 1]; add(`<b>Lam qamariyya.</b> ${nm(nx.b).en} is a "moon letter", so the lam keeps its sukun and is said clearly: "al-".`,`<b>লাম কামারিয়া।</b> ${nm(nx.b).bn} কামারী হরফ, তাই লাম সাকিনসহ স্পষ্ট পড়া হয়: "আল-"।`,'moon'); }
    if (c.art === 'sun' && c.shd) add(`<b>Lam shamsiyya.</b> The article's lam is merged into this lam, so it's written once with a shadda.`,`<b>লাম শামসিয়া।</b> আর্টিকেলের লাম এই লামে মিশে গেছে, তাই একবার তাশদীদসহ লেখা।`,'sun');
    if (c.kind === 'car' && !c.allah) {
      if (c.type === 'silah' || c.type === 'silahK') {
        snd = 'h' + (c.long || ''); tg(cntLabel(c), GROUP[c.type]);
        const sm = c.sw ? L('wāw (ۥ)','ওয়াও (ۥ)') : L('yā (ۦ)','ইয়া (ۦ)');
        if (c.type === 'silah') add(`<b>Madd silah.</b> The small ${sm.en} after this hā links it to the next word with a long ${c.long}, ${cntLabel(c).en}.`,`<b>মদ্দে সিলাহ সুগরা।</b> এই হা-এর পরের ছোট ${sm.bn} পরের শব্দের সাথে মিলিয়ে লম্বা "${bv(c.long)}" করে, ${cntLabel(c).bn}।`,'m2');
        else add(`<b>Madd silah kubra.</b> The small ${sm.en} is followed by a hamza in the next word, so it's stretched ${cntLabel(c).en}.`,`<b>মদ্দে সিলাহ কুবরা।</b> ছোট ${sm.bn}-এর পরে পরের শব্দে হামযা, তাই ${cntLabel(c).bn} টানা।`,'mm');
      } else {
        snd = (c.shd ? cons + cons : cons) + 'ā'; tg(cntLabel(c), GROUP[c.type]);
        add(`<b>Small standing alif.</b> It makes the "a" long (ā).`,`<b>খাড়া যবর।</b> "আ"-কে লম্বা (আ-) করে।`); typeLine();
      }
    }
    if (c.silahStop) add(`<b>Silah dropped.</b> The reciter stops on this word, so the small wāw/yā is not read.`,`<b>সিলাহ বাদ।</b> এই শব্দে ওয়াকফ, তাই ছোট ওয়াও/ইয়া পড়া হয় না।`,'x');
    if (c.allah) {
      snd = 'llā'; tg(cntLabel(c),'m2');
      const pv = (() => { for (let j = c.i - 1; j >= 0 && all[j].v === c.v; j--) { if (!all[j].sil) return all[j]; } return null; })();
      const light = pv && vowelOf(pv) === 'i';
      add(`<b>Lam of the name Allah.</b> ${light?'Light (tarqiq) here, because a kasra comes just before it.':'Heavy (tafkhim) here, because a fatha or damma comes before it.'} Its "a" is stretched to ā for 2 counts.`,`<b>আল্লাহ শব্দের লাম।</b> ${light?'আগে যের থাকায় এখানে বারিক (পাতলা)।':'আগে যবর বা পেশ থাকায় এখানে পুর (মোটা)।'} "আ" ২ হরকত টানা।`,'m2');
    }
    if (c.b === 'ر') {
      if (c.fat || c.dam || c.tf || c.td) add(`<b>Heavy ra (tafkhim).</b> With a ${c.fat||c.tf?'fatha':'damma'} the ra is full and deep.`,`<b>পুর রা।</b> ${c.fat||c.tf?'যবর':'পেশ'}-এর সাথে রা মোটা করে পড়া হয়।`,'x');
      else if (c.kas || c.tk) add(`<b>Light ra (tarqiq).</b> With a kasra the ra is thin.`,`<b>বারিক রা।</b> যেরের সাথে রা পাতলা।`,'x');
      else { const p = c.w.cl[c.ci2 - 1]; const hv = p && (p.fat || p.dam); add(`<b>Ra with sukun</b> follows the vowel before it: ${hv?'heavy':'light'} here.`,`<b>সাকিন রা</b> আগের স্বর অনুযায়ী: এখানে ${hv?'পুর':'বারিক'}।`); }
    }
    if (HEAVY.includes(c.b)) add(`<b>Heavy letter.</b> ${LN[0]} is always said full, with the back of the tongue raised.`,`<b>পুর হরফ।</b> ${LN[1]} সবসময় মোটা করে, জিভের পেছন উঁচু করে পড়া হয়।`);
    if (THROAT[c.b] !== undefined) add(`<b>Throat letter.</b> Comes from ${THROAT_P[THROAT[c.b]].en}.`,`<b>কণ্ঠের হরফ।</b> উচ্চারণ ${THROAT_P[THROAT[c.b]].bn} থেকে।`);
    if (c.stopC) {
      tag = tag || [L('Stop','ওয়াকফ'),''];
      if (QALQ.includes(c.b)) add(`<b>Qalqalah kubra.</b> Stopping on this letter makes the bounce stronger.`,`<b>কলকলা কুবরা।</b> এই হরফে ওয়াকফ করলে ধাক্কা আরও জোরালো।`,'x');
      add(`<b>Waqf (stop).</b> The reciter pauses here, so the last vowel${c.tan?' and the tanween are':' is'} dropped and the letter is read with sukun.`,`<b>ওয়াকফ।</b> এখানে থামা হয়, তাই শেষ স্বর${c.tan?' ও তানবীন':''} বাদ দিয়ে সাকিন করে পড়া হয়।`,'x');
      if (c.b === 'ة') add(`Ta marbuta at a stop is read as a soft "h".`,`ওয়াকফে গোল তা "হ" উচ্চারণ হয়।`);
    }
    if (!N.length) add(`Plain ${LN[0]}, read "${snd||cons}".`,`সাধারণ ${LN[1]}, পড়া হয় "${snd||cons}"।`);
    return pack();

    function nasal() {
      const X = c.ghX, xn = X ? nm(X.b) : L('', ''), src = c.tan ? L('Tanween','তানবীন') : c.b === 'م' ? L('Mim sakin','মীম সাকিন') : L('Nun sakin','নূন সাকিন');
      const G = {
        shadda:()=>{tg(cntLabel(c),'gh');add(`<b>Ghunna.</b> ${LN[0]} with shadda carries a 2-count nasal hum.`,`<b>গুন্নাহ।</b> তাশদীদযুক্ত ${LN[1]}-এ ২ হরকত নাক দিয়ে গুনগুন শব্দ।`,'gh');},
        izhar:()=>add(`<b>Izhar.</b> ${src.en} before a throat letter (${xn.en}) is said clearly, with no nasal hold.`,`<b>ইযহার।</b> কণ্ঠের হরফ ${xn.bn}-এর আগে ${src.bn} স্পষ্ট পড়া হয়, গুন্নাহ ছাড়া।`,'x'),
        idghamG:()=>{if(c.kind==='gh')tg(cntLabel(c),'gh');add(`<b>Idgham with ghunna.</b> ${src.en} merges into ${xn.en} with a 2-count nasal hum${c.kind==='gh'?'':`, held on the ${xn.en} with shadda`}.`,`<b>গুন্নাহসহ ইদগাম।</b> ${src.bn} পরের ${xn.bn}-এ মিশে যায়, ২ হরকত গুন্নাহ।`,'gh');},
        idghamN:()=>add(`<b>Idgham without ghunna.</b> ${src.en} disappears into ${xn.en} completely, with no nasal hum.`,`<b>গুন্নাহ ছাড়া ইদগাম।</b> ${src.bn} পুরোপুরি ${xn.bn}-এ মিশে যায়, গুন্নাহ নেই।`,'x'),
        iqlab:()=>{tg(cntLabel(c),'gh');add(`<b>Iqlab.</b> Before bā, ${src.en.toLowerCase()} turns into a hidden mīm with a 2-count ghunna.`,`<b>ইকলাব।</b> বা-এর আগে ${src.bn} মীমে বদলে যায়, ২ হরকত গুন্নাহ।`,'gh');},
        ikhfa:()=>{tg(cntLabel(c),'gh');add(`<b>Ikhfa.</b> ${src.en} before ${xn.en} is half-hidden: the tongue gets ready for ${xn.en} while the nose hums for 2 counts.`,`<b>ইখফা।</b> ${xn.bn}-এর আগে ${src.bn} আধা লুকানো; জিভ ${xn.bn}-এর জন্য তৈরি হয় আর নাকে ২ হরকত গুন্নাহ।`,'gh');},
        ikhfaS:()=>{tg(cntLabel(c),'gh');add(`<b>Ikhfa shafawi.</b> Mim sakin before bā: the lips close lightly with a 2-count hum.`,`<b>ইখফায়ে শাফাভী।</b> বা-এর আগে মীম সাকিন: ঠোঁট হালকা বন্ধ, ২ হরকত গুন্নাহ।`,'gh');},
        idghamM:()=>add(`<b>Idgham mithlayn.</b> Mim sakin merges into the next mīm, which carries a 2-count ghunna.`,`<b>ইদগামে মিসলাইন।</b> মীম সাকিন পরের মীমে মিশে যায়, সেখানে ২ হরকত গুন্নাহ।`,'x'),
        izharS:()=>add(`<b>Izhar shafawi.</b> Mim sakin before ${xn.en} is said clearly: close the lips once, with no hum.`,`<b>ইযহারে শাফাভী।</b> ${xn.bn}-এর আগে মীম সাকিন স্পষ্ট; ঠোঁট একবার বন্ধ, গুন্নাহ নেই।`,'x'),
      };
      (G[c.gh] || (() => {}))();
      if (c.kind === 'gh' && c.gh !== 'shadda') { if (c.b === 'ن' && !c.tan) snd = c.gh === 'iqlab' ? 'm~' : 'n~'; }
    }
    function pack() {
      const cls = c.sil || (x.part === 'alif' && c.drop) ? 'sil' : c.kind && (x.part !== 'lam' || !c.la) ? GROUP[c.type] || '' : '';
      const ico = c.art && x.part !== 'alif' ? c.art : c.sunL && !x.part ? 'sun' : c.moonL && !x.part ? 'moon' : null;
      return { i: c.i, glyph, name: L(LN[0], LN[1]), ar: LN[2], sound: snd, notes: N, tag, cls, vc, ico };
    }
  }

  // ---------- syllables ----------
  const ICON = {
    sun: '<svg class="ico sun" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.1"/><path fill="none" stroke-width="1.5" stroke-linecap="round" d="M8 1.3v1.9M8 12.8v1.9M1.3 8h1.9M12.8 8h1.9M3.3 3.3l1.3 1.3M11.4 11.4l1.3 1.3M3.3 12.7l1.3-1.3M11.4 4.6l1.3-1.3"/></svg>',
    moon: '<svg class="ico moon" viewBox="0 0 16 16" aria-hidden="true"><path d="M10.6 1.8a6.3 6.3 0 1 0 3.6 11 5.2 5.2 0 0 1-3.6-11z"/></svg>',
  };
  function sylls(w) {
    const out = []; let cur = null, lead = ''; const V = { 'ā': 'a', 'ī': 'i', 'ū': 'u' };
    const op = (on, c) => { cur = { on, v: '', cod: '', cis: [c.i], n: 0, g: '', gh: false }; out.push(cur); return cur; };
    w.cl.forEach((c) => {
      if (c.sil) return;
      const cons = c.seat ? 'ʾ' : (LET[c.b] || [])[3] || '';
      const v = c.stopC ? '' : vowelOf(c);
      if (c.b === 'ٱ') { const nx = c.w.cl[1], th = c.w.cl[2]; op('', c).v = nx && nx.b === 'ل' ? 'a' : th && th.dam ? 'u' : 'i'; return; }
      if (c.muqAlif) { op('', c).v = 'a'; op('l', c).v = 'i'; cur.cod = 'f'; return; }
      if (c.type === 'harfi') { const m = c.muqName.match(/^([^āīū]*)([āīū])(.*)$/); const s = op(m[1], c); s.v = V[m[2]]; s.n = 6; s.g = 'lazim'; s.cod = m[3]; return; }
      if (c.la) { const s = op('l', c); s.v = 'a'; if (c.kind) { s.n = cnt(c); s.g = GROUP[c.type]; } return; }
      if (c.kind === 'let') {
        if (!cur) op('', c); else cur.cis.push(c.i);
        if (c.type === 'leen') cur.cod += c.long === 'ay' ? 'y' : 'w';
        cur.n = cnt(c); cur.g = GROUP[c.type]; return;
      }
      if (c.shd) { if (cur) cur.cod += cons; else lead = cons; }
      if (v || c.kind === 'car') {
        const s = op(cons, c);
        if (c.kind === 'car') { s.v = V[c.long] || 'a'; s.n = cnt(c); s.g = GROUP[c.type]; } else s.v = v;
        if (c.tan && !c.stopC && !c.iwadBase) s.cod = 'n';
        if (c.kind === 'gh' && c.tan) s.gh = true;
        if (c.kind === 'gh' && c.shd) s.ghOn = true;
        return;
      }
      if (!cur) op('', c); else cur.cis.push(c.i);
      cur.cod += c.kind === 'gh' && c.b === 'ن' ? (c.gh === 'iqlab' ? 'm' : 'n') : c.b === 'ة' ? 'h' : cons;
      if (c.kind === 'gh') cur.gh = true;
    });
    return { lead, out };
  }
  function autoTl(w) {
    if (w.tl) return w.tl;
    const { lead, out } = sylls(w), M = { a: 'ā', i: 'ī', u: 'ū' };
    return (lead ? lead + '-' : '') + out.map((s) => s.on + (s.n ? M[s.v] || s.v : s.v) + s.cod).join('');
  }
  function sylHTML(w) {
    const { lead, out } = sylls(w);
    const lat = (s) => {
      let x = esc(s.on);
      x += s.n ? `<i>${s.v.repeat(Math.max(2, s.n / 2 + 1))}</i>` : s.ghOn ? `<u>${esc(s.v)}</u>` : esc(s.v);
      if (s.cod) x += s.gh ? esc(s.cod.slice(0, -1)) + `<u>${esc(s.cod.slice(-1))}~</u>` : esc(s.cod);
      return x;
    };
    const ar = (s) => esc(s.cis.map((i) => all[i].t.replace(/ـ/g, '')).join(''));
    const leadTip = S.lang === 'bn' ? 'আগের শব্দের সাথে যুক্ত (তাশদীদের প্রথম অংশ)' : 'joins the previous word (first half of the shadda)';
    return (
      (lead ? `<div class="sy lead" title="${esc(leadTip)}"><span class="sa">&nbsp;</span><span class="sl">${esc(lead)}‿</span></div>` : '') +
      out.map((s) => `<div class="sy ${s.g}" data-cis="${s.cis.join(',')}"><span class="sa" lang="ar">${ar(s)}</span><span class="sl">${lat(s)}</span>${s.n ? `<span class="dt">${'<s></s>'.repeat(S.unit === 'a' ? s.n / 2 : s.n)}</span>` : ''}</div>`).join('')
    );
  }
  const tilesHTML = (E, withK) =>
    E.map((e, k) => `<div class="tile ${e.cls}"${withK ? ` data-k="${k}"` : ''} data-i="${e.i}">${e.ico ? ICON[e.ico] : ''}<span class="g" lang="ar">${esc(e.glyph)}</span><span class="n">${esc(tx(e.name))}</span><span class="s">${esc(e.sound || '—')}</span></div>`).join('');

  // ---------- render ----------
  const arDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  function glyph(c, k) {
    const K = TAT.repeat(k); let t = c.t;
    if (c.kind && k) {
      if (c.tat) { const j = t.indexOf(TAT); t = t.slice(0, j + 1) + K + t.slice(j + 1); }
      else if (c.st === 'before') t = K + t;
      else if (c.st === 'after') t = t + K;
    }
    return (c.jp ? ZWJ : '') + t + (c.jn ? ZWJ : '');
  }
  let vEls = [];
  function render() {
    textEl.innerHTML = P.verses.map((v) =>
      `<p class="v" data-v="${v.idx}">` +
      v.words.map((w) => `<span class="w" data-w="${w.gi}">` + w.cl.map((c) =>
        `<span class="c${c.sil ? ' sil' : ''}${c.kind ? ' m ' + GROUP[c.type] : ''}" data-i="${c.i}"><b></b>${c.kind ? '<span class="bd"><i></i><u></u></span>' : ''}</span>`).join('') +
        (w.p ? `<span class="ps">${esc(w.p)}</span>` : '') + `</span>`).join(' ') +
      ` <span class="end">۝${arDigits(v.n)}</span></p>` +
      `<p class="vtr" data-tr="${v.idx}"></p>`
    ).join('');
    const els = [...textEl.querySelectorAll('.c')];
    all.forEach((c) => { c.el = els[c.i]; c.g = c.el.firstChild; c.k = 0; c.h = 0; c.g.textContent = glyph(c, 0); });
    allW.forEach((w) => (w.el = textEl.querySelector(`.w[data-w="${w.gi}"]`)));
    vEls = [...textEl.querySelectorAll('.v')];
    renderTr();
    lockLines();
    $('ticks').innerHTML = P.verses.map((v) => {
      const D = P.dur, x = (Math.max(0, v.f) / D) * 100;
      return `<span class="tk" style="left:${x}%"></span><span class="tl" style="left:${x + ((v.to - v.f) / D) * 50}%">${v.n}</span>`;
    }).join('');
    // Kahf has 110 ayat: numbers under every tick would overlap.
    $('ticks').classList.toggle('dense', P.verses.length > 12);
    textEl.style.opacity = 1;
  }
  function renderTr() {
    textEl.querySelectorAll('.vtr').forEach((el) => {
      const v = P.verses[+el.dataset.tr];
      el.textContent = (v.tr && (v.tr[S.lang] || v.tr.en)) || '';
      el.lang = S.lang;
    });
  }
  // Freeze line breaks so stretching letters never pushes a word onto another line.
  function lockLines() {
    vEls.forEach((p) => {
      p.querySelectorAll('.ln').forEach((l) => { while (l.firstChild) p.insertBefore(l.firstChild, l); l.remove(); });
    });
    vEls.forEach((p) => {
      const groups = []; let top = null;
      [...p.childNodes].forEach((n) => {
        if (n.nodeType === 1) {
          const y = n.offsetTop + n.offsetHeight / 2;
          if (top === null || Math.abs(y - top) > n.offsetHeight * 0.5) { groups.push([]); top = y; }
        }
        if (!groups.length) groups.push([]);
        groups[groups.length - 1].push(n);
      });
      groups.forEach((g) => { const l = document.createElement('span'); l.className = 'ln'; p.insertBefore(l, g[0]); g.forEach((n) => l.appendChild(n)); });
    });
  }
  let rlT = 0, lastW = innerWidth;
  on(window, 'resize', () => {
    cancel(rlT);
    rlT = later(() => {
      if (!P) return;
      // Phones fire resize when the address bar slides; only a width change re-flows the text.
      if (innerWidth !== lastW) { lastW = innerWidth; refreshMadd(); lockLines(); }
      cw && place();
      if (RM) { rmSnap = true; fitBar(); }
    }, 150);
  });

  // ---------- madd display (shared by the page and reading mode) ----------
  const gx = (c) => (RM && c.rg ? c.rg : c.g); // glyph element that is visible now
  const gAll = (c) => (c.rg ? [c.g, c.rg] : [c.g]); // every copy of the glyph
  const bdAll = (c) => [c.el.querySelector('.bd'), c.rbd].filter(Boolean);
  function setGlyph(c, k) { c.k = k; const s = glyph(c, k); gAll(c).forEach((g) => (g.textContent = s)); }
  function setStrip(html) { $('strip').innerHTML = html; }
  function setMadd(c, h) {
    if (h === c.h) return;
    c.h = h;
    const total = cnt(c);
    const k = S.ms === 'grad' ? 0 : Math.min(h, 6);
    if (c.st === 'scale') c.sx = 1 + 0.07 * k;
    else if (k !== c.k) setGlyph(c, k);
    if (h > 0) {
      const a = S.unit === 'a', val = a ? Math.ceil(h / 2) : h, tot = a ? total / 2 : total;
      bdAll(c).forEach((bd) => {
        bd.querySelector('i').innerHTML = val + '<small>/' + tot + (a ? ' alif' : '') + '</small>';
        bd.querySelector('u').innerHTML = Array.from({ length: tot }, (_, j) => `<s class="${j < val ? 'f' : ''}"></s>`).join('');
        bd.classList.add('show');
        bd.querySelector('i').animate([{ transform: 'scale(1.3)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
      });
      setStrip(`<b>${esc(tx(TYPES[c.type]))}</b> · ${val} / ${tot} ${S.lang === 'bn' ? (a ? 'আলিফ' : 'হরকত') : a ? 'alif' : 'harakat'}`);
    }
  }
  // Green to red as the madd is held. Darker on the light themes so it reads on paper.
  function heat(h) {
    const dark = document.documentElement.dataset.theme === 'semi-dark' || RM && rmDark();
    const hue = Math.round(130 * (1 - Math.min(h, 6) / 6)), l = dark ? 56 : 40;
    return [`hsl(${hue} 82% ${l}%)`, `hsl(${hue} 90% ${l}% / .6)`];
  }
  const rmDark = () => getComputedStyle(rm).getPropertyValue('--q-rm-dark').trim() === '1';
  function paintGrad(c, p) {
    const held = p * cnt(c), [col, glow] = heat(held);
    gAll(c).forEach((g) => { const s = g.style; s.color = col; s.textShadow = 'none'; s.filter = `drop-shadow(0 0 ${(3 + held * 1.4).toFixed(1)}px ${glow})`; });
    bdAll(c).forEach((bd) => bd.style.setProperty('--bc', col));
    c.grad = true;
  }
  function clearGrad(c) {
    if (!c.grad) return;
    gAll(c).forEach((g) => { const s = g.style; s.color = ''; s.textShadow = ''; s.filter = ''; });
    bdAll(c).forEach((bd) => bd.style.removeProperty('--bc'));
    c.grad = false;
  }
  const intervals = new Set();
  function shrink(c) {
    clearGrad(c);
    bdAll(c).forEach((bd) => later(() => bd.classList.remove('show'), 350));
    c.h = 0; let k = c.k; clearInterval(c.tm); intervals.delete(c.tm);
    if (c.st === 'scale') { c.sx = 1; return; }
    c.tm = setInterval(() => { k--; if (k < 0) { clearInterval(c.tm); intervals.delete(c.tm); return; } setGlyph(c, k); }, 45);
    intervals.add(c.tm);
  }

  // ---------- playback ----------
  let cur = null, curV = null, last = -1, raf = 0;
  const ayahLabel = (n) => (S.lang === 'bn' ? `আয়াত ${n}` : `Ayah ${n}`);
  function setActive(c) {
    if (cur === c) return;
    if (cw) syncTiles(c && c.w === cw ? c : null);
    if (cur) {
      const o = cur; o.el.classList.remove('on'); o.an && o.an.cancel();
      o.an = gx(o).animate([{ transform: `scale(1.08) scaleX(${o.sx || 1})` }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
      o.w.el.classList.remove('cur');
      if (o.kind) shrink(o);
    }
    cur = c;
    if (RM) { if (c && c.w !== rmW) rmGo(c.w); rmLetters(c); }
    if (!c) return;
    c.el.classList.add('on'); c.an && c.an.cancel(); clearInterval(c.tm);
    c.an = gx(c).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.4 }, { transform: 'scale(1.05)', offset: 0.68 }, { transform: 'scale(1.1)', offset: 0.86 }, { transform: 'scale(1.08)' }], { duration: 480, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'forwards' });
    c.w.el.classList.add('cur');
    const newVerse = curV !== c.v;
    if (newVerse) {
      vEls.forEach((e) => e.classList.toggle('cur', +e.dataset.v === c.v.idx));
      curV = c.v;
    }
    // Keep the line being recited on screen; not while the reader looks at a
    // word or has just scrolled away on purpose.
    if (c.w !== curW) { curW = c.w; if (!cw && !RM && !au.paused) follow(c, newVerse); }
    if (!c.kind) $('strip').textContent = ayahLabel(c.v.n);
  }

  // ---------- auto-scroll ----------
  // The visible band: below the site's sticky header, above the sticky dock.
  let curW = null, userScrollT = 0;
  const markUserScroll = () => { userScrollT = performance.now(); };
  on(window, 'wheel', markUserScroll, { passive: true });
  on(window, 'touchmove', markUserScroll, { passive: true });
  on(window, 'keydown', (e) => { if (['PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) markUserScroll(); });
  function band() {
    let top = 12;
    const hdr = document.querySelector('body > header, header.sticky, [data-site-header]');
    if (hdr) { const p = getComputedStyle(hdr).position; if (p === 'sticky' || p === 'fixed') top += Math.max(0, hdr.getBoundingClientRect().bottom); }
    const bottom = Math.min(innerHeight, $('dock').getBoundingClientRect().top) - 12;
    return { top, bottom };
  }
  function follow(c, newVerse, force) {
    if (!force && performance.now() - userScrollT < 2500) return;
    const { top, bottom } = band(), h = bottom - top;
    if (h < 80) return;
    const w = c.w.el.getBoundingClientRect();
    // A new ayah that fits shows whole, translation included; otherwise
    // follow the word's line once it leaves the middle of the band.
    const vEl = vEls[c.v.idx], tr = vEl && vEl.nextElementSibling && vEl.nextElementSibling.matches('[data-tr]') ? vEl.nextElementSibling : null;
    if (newVerse && vEl) {
      const v = vEl.getBoundingClientRect(), vb = tr && tr.offsetParent ? tr.getBoundingClientRect().bottom : v.bottom;
      if (vb - v.top <= h * 0.85) {
        if (v.top < top || vb > bottom) scrollByPx(v.top - top - Math.max(0, (h - (vb - v.top)) * 0.25));
        return;
      }
    }
    const lo = top + h * 0.12, hi = bottom - Math.max(w.height * 1.2, h * 0.2);
    if (w.top < lo || w.bottom > hi) scrollByPx(w.top - (top + h * 0.3));
  }
  function scrollByPx(d) { if (Math.abs(d) > 4) window.scrollBy({ top: d, behavior: 'smooth' }); }
  function markPast(t) {
    for (const c of all) { const p = c.s <= t && (c.e > c.s || c.s < t); if (p !== c.past) { c.past = p; c.el.classList.toggle('past', p); } }
  }
  function tick() {
    const t = au.currentTime;
    if (S.rep && S.repV && t >= S.repV.to - 0.05) au.currentTime = Math.max(0, S.repV.f);
    if (S.stopAt && t >= S.stopAt) { S.stopAt = null; au.pause(); }
    let a = null;
    for (let lo = 0, hi = SP.length - 1; lo <= hi;) { const m = (lo + hi) >> 1; if (SP[m].s <= t) { a = SP[m]; lo = m + 1; } else hi = m - 1; }
    if (a && t >= a.e + 0.25) a = null;
    setActive(a);
    if (a && a.kind) {
      if (t < a.ms) setMadd(a, 0);
      else {
        const total = cnt(a), pr = (t - a.ms) / Math.max(a.e - a.ms, 0.01);
        setMadd(a, Math.min(total, Math.floor(pr * total) + 1));
        if (S.ms === 'grad') paintGrad(a, Math.min(1, pr));
      }
      if (a.st === 'scale') { a.an && a.an.cancel(); gx(a).style.transform = `scale(1.08) scaleX(${a.sx || 1})`; }
    }
    const ti = Math.floor(t * 10);
    if (ti !== last) { last = ti; markPast(t); ui(t); }
    raf = au.paused ? 0 : requestAnimationFrame(tick);
  }
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function ui(t) {
    const D = au.duration || P.dur;
    $('fill').style.width = (t / D) * 100 + '%';
    $('time').textContent = fmt(t) + ' / ' + fmt(D);
    prog.setAttribute('aria-valuenow', String(Math.round(t)));
    prog.setAttribute('aria-valuemax', String(Math.round(D)));
    prog.setAttribute('aria-valuetext', fmt(t));
  }
  async function play() {
    try { await au.play(); } catch (e) { $('strip').textContent = S.lang === 'bn' ? 'অডিও চালু করতে আবার চাপুন।' : 'Tap play again to allow audio.'; }
  }
  on(au, 'play', () => {
    cb.onPlaying(true); if (!raf) raf = requestAnimationFrame(tick);
    // Pressing play brings the recitation back into view.
    userScrollT = 0; if (cur && !cw && !RM) follow(cur, false, true);
  });
  on(au, 'pause', () => cb.onPlaying(false));
  on(au, 'ended', () => { cb.onPlaying(false); setActive(null); });
  on(au, 'seeked', () => { last = -1; if (au.paused) tick(); });
  const seekAt = (e) => {
    if (!P) return;
    const r = prog.getBoundingClientRect(); S.stopAt = null;
    au.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (au.duration || P.dur);
  };
  on(prog, 'pointerdown', (e) => { prog.setPointerCapture(e.pointerId); seekAt(e); });
  on(prog, 'pointermove', (e) => { if (e.buttons) seekAt(e); });
  on(prog, 'keydown', (e) => {
    if (!P) return;
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0;
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    au.currentTime = Math.max(0, Math.min(au.duration || P.dur, au.currentTime + d));
  });

  // ---------- word card ----------
  const canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  // On phones the card is a bottom sheet instead of a popover beside the word.
  const sheetMode = () => !canHover || innerWidth < 640;
  let cw = null, openT = 0, closeT = 0;
  function openCard(w, force) {
    cancel(closeT);
    if (!force && cw === w && card.classList.contains('open')) return place();
    cw && cw.el.classList.remove('sel'); cw = w; w.el.classList.add('sel');
    const E = entries(w), lang = S.lang;
    $('cw').textContent = w.t;
    $('ct').textContent = autoTl(w);
    $('cm').textContent = (lang === 'bn' ? w.bn : w.en) || '';
    const pz = w.p && PAUSE[w.p] ? ` · ${w.p} ${tx(PAUSE[w.p])}` : '';
    const stopTxt = w.stop && w.wi < w.v.words.length - 1 ? (lang === 'bn' ? ' · কারী এখানে থেমেছেন' : ' · reciter pauses here') : '';
    $('cx').textContent = (lang === 'bn' ? `আয়াত ${w.v.n} · শব্দ ${w.wi + 1} · ${E.length} হরফ` : `Ayah ${w.v.n} · word ${w.wi + 1} · ${E.length} letters`) + pz + stopTxt;
    // rule summary chips (unique by heading)
    const seen = new Set(), chips = [];
    E.forEach((e) => e.notes.forEach((n) => {
      if (!n.k) return;
      const m = tx(n).match(/<b>([^<]+?)[.।]?<\/b>/);
      if (!m) return;
      const h = m[1];
      if (seen.has(h)) return;
      seen.add(h); chips.push([h.charAt(0).toUpperCase() + h.slice(1), n.k]);
    }));
    $('rules').innerHTML = chips.map(([h, k]) => `<span class="rc ${k}">${k === 'sun' || k === 'moon' ? ICON[k] : ''}${esc(h)}</span>`).join('');
    $('rules').style.display = chips.length ? '' : 'none';
    $('syl').innerHTML = sylHTML(w);
    $('tiles').style.setProperty('--n', E.length);
    $('tiles').innerHTML = tilesHTML(E, true);
    $('notes').innerHTML = E.map((e, k) => `<li data-k="${k}"><div class="lg" lang="ar">${esc(e.glyph)}</div><div><h4>${esc(tx(e.name))}<em lang="ar">${esc(e.ar)}</em>${e.tag ? `<span class="tag ${e.tag[1]}">${esc(tx(e.tag[0]))}</span>` : ''}${e.vc ? `<span class="vc">${esc(tx(e.vc))}</span>` : ''}</h4>${e.notes.map((n) => `<p>${tx(n)}</p>`).join('')}</div></li>`).join('');
    const wasOpen = card.classList.contains('open');
    card.classList.add('open');
    if (!wasOpen) card.classList.remove('vis');
    place();
    if (!wasOpen) requestAnimationFrame(() => card.classList.add('vis'));
    if (cur && cur.w === w) syncTiles(cur);
  }
  function place() {
    if (!cw) return;
    const notes = $('notes');
    if (sheetMode()) {
      card.classList.add('sheet'); card.classList.remove('below', 'above');
      card.style.left = card.style.top = ''; notes.style.maxHeight = '';
      return;
    }
    card.classList.remove('sheet');
    const r = cw.el.getBoundingClientRect(), vh = innerHeight, bottomLimit = vh - 10;
    const below = bottomLimit - r.bottom - 14, above = r.top - 70 - 14; notes.style.maxHeight = 'none';
    const want = card.offsetHeight, useBelow = below >= want || below >= above, room = Math.max(160, (useBelow ? below : above) - 6);
    if (want > room) notes.style.maxHeight = Math.max(90, notes.offsetHeight - (want - room)) + 'px';
    const h = card.offsetHeight, W = card.offsetWidth;
    let x = r.left + r.width / 2 - W / 2; x = Math.max(10, Math.min(innerWidth - W - 10, x));
    card.style.left = x + 'px';
    card.style.top = Math.max(8, useBelow ? r.bottom + 12 : r.top - 12 - h) + 'px';
    card.classList.toggle('below', useBelow); card.classList.toggle('above', !useBelow);
    card.style.setProperty('--dy', useBelow ? '6px' : '-6px');
    card.style.setProperty('--ax', Math.max(18, Math.min(W - 18, r.left + r.width / 2 - x)) + 'px');
  }
  function closeCard() { card.classList.remove('open', 'vis'); cw && cw.el.classList.remove('sel'); cw = null; }
  function syncTiles(c) {
    card.querySelectorAll('.tile').forEach((t) => t.classList.toggle('on', !!c && +t.dataset.i === c.i));
    card.querySelectorAll('.sy[data-cis]').forEach((s) => s.classList.toggle('on', !!c && s.dataset.cis.split(',').includes(String(c.i))));
  }
  if (canHover) {
    on(textEl, 'mouseover', (e) => {
      const el = e.target.closest('.w'); if (!el) return;
      cancel(closeT); cancel(openT);
      openT = later(() => openCard(allW[+el.dataset.w]), cw ? 40 : 160);
    });
    on(textEl, 'mouseout', (e) => {
      if (e.relatedTarget && (e.relatedTarget.closest('.w') || card.contains(e.relatedTarget))) return;
      cancel(openT); closeT = later(closeCard, 220);
    });
    on(card, 'mouseenter', () => cancel(closeT));
    on(card, 'mouseleave', (e) => {
      if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.w')) return;
      if (card.classList.contains('sheet')) return;
      closeT = later(closeCard, 220);
    });
  }
  on(document, 'pointerdown', (e) => { if (!cw || card.contains(e.target) || e.target.closest('.w')) return; closeCard(); });
  const hl = (k, onn) => card.querySelectorAll(`[data-k="${k}"]`).forEach((n) => n.classList.toggle('hl', onn));
  on($('tiles'), 'pointerover', (e) => {
    const t = e.target.closest('.tile'); if (!t) return;
    hl(t.dataset.k, true);
    const li = $('notes').querySelector(`li[data-k="${t.dataset.k}"]`);
    li && li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  on($('tiles'), 'pointerout', (e) => { const t = e.target.closest('.tile'); t && hl(t.dataset.k, false); });
  on($('notes'), 'pointerover', (e) => { const l = e.target.closest('li'); l && hl(l.dataset.k, true); });
  on($('notes'), 'pointerout', (e) => { const l = e.target.closest('li'); l && hl(l.dataset.k, false); });
  on($('syl'), 'pointerover', (e) => {
    const s = e.target.closest('.sy[data-cis]'); if (!s) return;
    const ids = s.dataset.cis.split(',');
    card.querySelectorAll('.tile').forEach((x) => x.classList.toggle('hl', ids.includes(x.dataset.i)));
  });
  on($('syl'), 'pointerout', () => card.querySelectorAll('.tile.hl').forEach((x) => x.classList.remove('hl')));
  on(window, 'scroll', () => cw && !card.classList.contains('sheet') && place(), { passive: true });
  on(textEl, 'click', (e) => {
    const we = e.target.closest('.w'); if (!we) return;
    if (!canHover) { openCard(allW[+we.dataset.w]); return; }
    const el = e.target.closest('.c'); if (!el) return;
    let c = all[+el.dataset.i];
    if (c.e <= c.s) c = SP.find((x) => x.s >= c.s) || c;
    S.stopAt = null; au.currentTime = Math.max(0, c.s - 0.02);
    if (S.rep) S.repV = c.v;
    if (au.paused) play();
  });

  // ---------- keyboard ----------
  const typing = (t) => t && t.closest && t.closest('input,select,textarea,button,a,[contenteditable],[role="slider"]');
  on(document, 'keydown', (e) => {
    if (RM) return rmKey(e);
    if (e.key === 'Escape') closeCard();
    if (e.altKey || e.ctrlKey || e.metaKey || typing(e.target)) return;
    if (e.code === 'Space') { e.preventDefault(); au.paused ? play() : au.pause(); }
    // The text runs right to left: the left arrow moves forward.
    if (P && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); verse(e.key === 'ArrowLeft' ? 1 : -1); }
  });
  function verse(d) {
    if (!P) return;
    const vi = P.verses.findIndex((v) => au.currentTime < v.to);
    const n = P.verses[Math.max(0, Math.min(P.verses.length - 1, (vi < 0 ? P.verses.length - 1 : vi) + d))];
    S.stopAt = null;
    au.currentTime = Math.max(0, n.f);
    if (S.rep) S.repV = n;
    if (!RM && vEls[n.idx]) { userScrollT = 0; const c0 = all.find((c) => c.v === n); c0 ? follow(c0, true, true) : vEls[n.idx].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  // ---------- settings ----------
  const refreshMadd = () => {
    all.forEach((c) => {
      if (c.kind) { clearGrad(c); if (c.k) setGlyph(c, 0); c.h = -1; bdAll(c).forEach((bd) => bd.classList.remove('show')); }
    });
    last = -1;
  };
  const reopen = () => { if (cw) openCard(cw, true); };
  function set(patch) {
    const prev = { ...S };
    Object.assign(S, patch);
    if ('speed' in patch) au.playbackRate = S.speed;
    if ('rep' in patch && patch.rep !== prev.rep) {
      S.repV = S.rep && P ? (cur ? cur.v : P.verses.find((v) => au.currentTime < v.to) || P.verses[0]) : null;
    }
    if (!P) return;
    if (('arid' in patch && patch.arid !== prev.arid) || ('mutt' in patch && patch.mutt !== prev.mutt)) { build(); refreshMadd(); reopen(); }
    if ('ms' in patch && patch.ms !== prev.ms) refreshMadd();
    if ('unit' in patch && patch.unit !== prev.unit) {
      if (cur && cur.kind) { const h = cur.h; cur.h = -1; setMadd(cur, h); }
      reopen();
    }
    if ('lang' in patch && patch.lang !== prev.lang) {
      renderTr(); reopen();
      if (RM && rmW) { const w = rmW; rmV = null; rmW = null; rmGo(w, false); rmLabels(); }
      if (au.paused && !cur) setStrip(esc(idleStrip()));
    }
  }
  const idleStrip = () =>
    canHover
      ? S.lang === 'bn' ? 'প্লে চাপুন, বা কোনো শব্দের উপর মাউস রাখুন: তার হরফগুলো দেখাবে।' : 'Press play, or hover a word to see its letters.'
      : S.lang === 'bn' ? 'প্লে চাপুন, বা কোনো শব্দে ট্যাপ করুন: তার হরফগুলো দেখাবে।' : 'Press play, or tap a word to see its letters.';

  // ---------- reading mode ----------
  let RM = false, rmW = null, rmEls = [], rmV = null;
  function rmBuild() {
    $('rtrack').innerHTML = allW.map((w) =>
      `<span class="rw" data-w="${w.gi}">${w.cl.map((c) => `<span class="rl${c.kind ? ' m ' + GROUP[c.type] : ''}" data-i="${c.i}"><b>${esc(glyph(c, c.k || 0))}</b>${c.kind ? '<span class="bd"><i></i><u></u></span>' : ''}</span>`).join('')}</span>` +
      (w.wi === w.v.words.length - 1 ? `<span class="rend">۝${arDigits(w.v.n)}</span>` : '')
    ).join('');
    rmEls = [...$('rtrack').querySelectorAll('.rl')];
    all.forEach((c) => { const e = rmEls[c.i]; c.rel2 = e; c.rg = e.firstChild; c.rbd = e.querySelector('.bd'); });
    allW.forEach((w) => (w.rel = $('rtrack').querySelector(`.rw[data-w="${w.gi}"]`)));
    rmW = null; rmV = null;
  }
  // continuous scroll: the point being recited glides through the centre of the screen
  let rmX = null, rmSnap = true, rmLoop = 0, rmLast = 0;
  function rmTarget() {
    const t = au.currentTime; let lo = 0, hi = allW.length - 1, k = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (allW[m].s <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    const w = allW[k], el = w.rel, Lf = el.offsetLeft, Rt = Lf + el.offsetWidth; let x;
    if (t < w.s) x = Rt;
    else if (t <= w.e) {
      let c = null; for (const q of w.cl) { if (q.e > q.s && q.s <= t) c = q; }
      if (c && c.rel2) { const ce = c.rel2, pc = Math.min(1, Math.max(0, (t - c.s) / Math.max(0.01, c.e - c.s))); x = ce.offsetLeft + ce.offsetWidth * (1 - pc); }
      else x = Rt - (Rt - Lf) * Math.min(1, (t - w.s) / Math.max(0.01, w.e - w.s));
    } else {
      const n = allW[k + 1];
      if (!n) x = Lf;
      else { const nr = n.rel.offsetLeft + n.rel.offsetWidth; x = Lf + (nr - Lf) * Math.min(1, (t - w.e) / Math.max(0.05, n.s - w.e)); }
    }
    return $('rstage').clientWidth / 2 - x;
  }
  function rmTick(ts) {
    if (!RM) { rmLoop = 0; rmLast = 0; return; }
    const dt = rmLast ? Math.min(0.1, (ts - rmLast) / 1000) : 0; rmLast = ts;
    const tgt = rmTarget();
    if (rmX === null || rmSnap) { rmX = tgt; rmSnap = false; } else rmX += (tgt - rmX) * (1 - Math.exp(-dt / 0.2));
    $('rtrack').style.transform = `translate3d(${rmX.toFixed(2)}px,0,0)`;
    rmLoop = requestAnimationFrame(rmTick);
  }
  function rmGo(w, anim = true) {
    if (!w) return;
    if (rmW && rmW !== w) { rmW.rel.classList.remove('cur'); rmW.rel.querySelectorAll('.p,.on').forEach((e) => e.classList.remove('p', 'on')); }
    rmW = w; w.rel.classList.add('cur');
    const E = entries(w);
    $('rsyl').innerHTML = sylHTML(w);
    $('rtiles').style.setProperty('--n', E.length);
    $('rtiles').innerHTML = tilesHTML(E, false);
    $('rtlit').textContent = autoTl(w);
    $('ren').textContent = w.en || '';
    $('rbn').textContent = w.bn || '';
    if (rmV !== w.v) {
      rmV = w.v; const tr = w.v.tr || {};
      $('rk').textContent = `${P.title} · ${S.lang === 'bn' ? 'আয়াত' : 'Ayah'} ${w.v.k}`;
      $('rte').textContent = tr.en || '';
      $('rtb').textContent = tr.bn || '';
    }
    fitBar();
    $('rhead').textContent = `${P.title} · ${w.v.idx + 1} / ${P.verses.length}`;
    rmLetters(cur && cur.w === w ? cur : null);
  }
  function fitBar() {
    if (!RM) return;
    const bar = $('rbar'), below = $('rbelow').getBoundingClientRect().bottom;
    const avail = innerHeight - below - 10; let f = Math.min(19, Math.max(14, innerWidth / 80));
    bar.style.setProperty('--bf', f + 'px');
    while (bar.offsetHeight > avail && f > 10.5) { f -= 0.5; bar.style.setProperty('--bf', f + 'px'); }
  }
  function rmLetters(c) {
    if (!RM || !rmW) return;
    const t = au.currentTime;
    rmW.cl.forEach((x) => { const e = rmEls[x.i]; e.classList.toggle('on', !!c && x === c); e.classList.toggle('p', x.s <= t && x !== c && x.e > x.s && x.e <= t + 0.001); });
    $('rtiles').querySelectorAll('.tile').forEach((e) => e.classList.toggle('on', !!c && +e.dataset.i === c.i));
    $('rsyl').querySelectorAll('.sy[data-cis]').forEach((s) => s.classList.toggle('on', !!c && s.dataset.cis.split(',').includes(String(c.i))));
  }
  function rmJump(w) { if (!w) return; S.stopAt = null; au.currentTime = Math.max(0, w.s + 0.005); rmGo(w); }
  function rmStep(d) { if (!rmW) return; rmJump(allW[Math.max(0, Math.min(allW.length - 1, rmW.gi + d))]); }
  function rmVerse(d) { if (!rmW) return; const v = P.verses[Math.max(0, Math.min(P.verses.length - 1, rmW.v.idx + d))]; rmJump(v.words[0]); }
  function rmLabels() {
    const bn = S.lang === 'bn';
    $('rhint').textContent = canHover
      ? bn ? 'স্পেস: চালু/বন্ধ · ← → শব্দ · ↑ ↓ আয়াত · Esc: বের হন' : 'Space: play/pause · ← → words · ↑ ↓ ayat · Esc: exit'
      : bn ? 'ট্যাপ: চালু/বন্ধ · ডানে/বামে সোয়াইপ: শব্দ · উপরে/নিচে: আয়াত' : 'Tap: play/pause · swipe sideways: words · swipe up/down: ayat';
    $('rte').dataset.src = 'English · ' + ((P.trNames || {}).en || 'Abdel Haleem');
    $('rtb').dataset.src = 'বাংলা · ' + ((P.trNames || {}).bn || 'তাইসীরুল কুরআন');
  }
  let prevOverflow = '';
  function rmOpen() {
    if (!P || RM) return;
    closeCard(); refreshMadd(); RM = true; rm.classList.add('open');
    prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    rmBuild(); rmX = null; rmSnap = true; if (!rmLoop) rmLoop = requestAnimationFrame(rmTick);
    const t = au.currentTime, start = (cur && cur.w) || allW.find((w) => w.e > t) || allW[0];
    rmGo(start, false);
    rmLabels();
    $('rhint').style.opacity = 1; later(() => ($('rhint').style.opacity = 0), 4500);
    try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
    $('rmexit').focus();
    cb.onReadingMode(true);
  }
  function rmClose() {
    if (!RM) return;
    refreshMadd(); RM = false; rm.classList.remove('open');
    document.body.style.overflow = prevOverflow;
    try { document.fullscreenElement && document.exitFullscreen().catch(() => {}); } catch (e) {}
    if (cur) cur.w.el.scrollIntoView({ block: 'center' });
    cb.onReadingMode(false);
  }
  // Leaving fullscreen with the browser's own control (Esc on desktop, back on Android) closes reading mode too.
  on(document, 'fullscreenchange', () => { if (!document.fullscreenElement && RM && rmFull) rmClose(); rmFull = !!document.fullscreenElement; });
  let rmFull = false;
  function rmKey(e) {
    const k = e.key; let used = true;
    if (k === 'Escape') rmClose();
    else if (k === 'ArrowLeft') rmStep(1);
    else if (k === 'ArrowRight') rmStep(-1);
    else if (k === 'ArrowDown') rmVerse(1);
    else if (k === 'ArrowUp') rmVerse(-1);
    else if (e.code === 'Space' && !typing(e.target)) au.paused ? play() : au.pause();
    else used = false;
    if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  let sw = null;
  on(rm, 'pointerdown', (e) => { if (e.target.closest('.rmx')) return; sw = { x: e.clientX, y: e.clientY, el: e.target }; });
  on(rm, 'pointerup', (e) => {
    if (!sw) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, el = sw.el; sw = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { rmStep(dx > 0 ? 1 : -1); return; }
    if (Math.abs(dy) > 45) { rmVerse(dy < 0 ? 1 : -1); return; }
    const rw = el.closest && el.closest('.rw');
    if (rw && allW[+rw.dataset.w] !== rmW) { rmJump(allW[+rw.dataset.w]); return; }
    au.paused ? play() : au.pause();
  });

  // ---------- load ----------
  function load(d) {
    au.pause(); setActive(null); closeCard();
    const t0 = P && P.id === d.id ? au.currentTime : 0;
    d.verses.forEach((v) => (v.words = v.w.map((w) => ({ ...w, cl: parseWord(w.t) }))));
    P = d; analyse(); build(); render();
    au.src = '/quran-data/' + d.audio;
    au.playbackRate = S.speed;
    // Switching reciter keeps the place: same ayah, at the new reciter's timing.
    if (t0) {
      const old = curVIdx(t0);
      const v = P.verses[old];
      if (v) on(au, 'loadedmetadata', () => (au.currentTime = v.f), { once: true });
    }
    ui(0); cur = null; curV = null; last = -1;
    setStrip(esc(idleStrip()));
    if (RM) { rmBuild(); rmSnap = true; rmGo(allW[0], false); rmLabels(); }
  }
  let lastVIdx = 0;
  const curVIdx = () => lastVIdx;
  on(au, 'timeupdate', () => {
    if (!P) return;
    const i = P.verses.findIndex((v) => au.currentTime < v.to);
    lastVIdx = i < 0 ? P.verses.length - 1 : i;
  });

  return {
    load,
    set,
    toggle: () => (au.paused ? play() : au.pause()),
    verse,
    playWord: () => { if (!cw) return; S.stopAt = cw.e + 0.05; au.currentTime = Math.max(0, cw.s - 0.02); play(); },
    playFrom: () => { if (!cw) return; S.stopAt = null; au.currentTime = Math.max(0, cw.s - 0.02); play(); },
    closeCard,
    openReading: rmOpen,
    closeReading: rmClose,
    destroy() {
      if (RM) rmClose();
      ac.abort();
      timers.forEach((id) => clearTimeout(id));
      intervals.forEach((id) => clearInterval(id));
      all.forEach((c) => c.tm && clearInterval(c.tm));
      cancelAnimationFrame(raf); cancelAnimationFrame(rmLoop);
      raf = 0; rmLoop = 0; RM = false;
      au.pause(); au.removeAttribute('src'); au.load();
    },
  };
}
