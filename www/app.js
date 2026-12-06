'use strict';
/* Write the Word — type the whole Bible, memorize verses.
   Plain JavaScript, no build step. All progress lives on the device (localStorage + IndexedDB). */

// ---------------------------------------------------------------- constants
const BOOKS = [["GEN","Genesis"],["EXO","Exodus"],["LEV","Leviticus"],["NUM","Numbers"],["DEU","Deuteronomy"],["JOS","Joshua"],["JDG","Judges"],["RUT","Ruth"],["1SA","1 Samuel"],["2SA","2 Samuel"],["1KI","1 Kings"],["2KI","2 Kings"],["1CH","1 Chronicles"],["2CH","2 Chronicles"],["EZR","Ezra"],["NEH","Nehemiah"],["EST","Esther"],["JOB","Job"],["PSA","Psalms"],["PRO","Proverbs"],["ECC","Ecclesiastes"],["SNG","Song of Solomon"],["ISA","Isaiah"],["JER","Jeremiah"],["LAM","Lamentations"],["EZK","Ezekiel"],["DAN","Daniel"],["HOS","Hosea"],["JOL","Joel"],["AMO","Amos"],["OBA","Obadiah"],["JON","Jonah"],["MIC","Micah"],["NAM","Nahum"],["HAB","Habakkuk"],["ZEP","Zephaniah"],["HAG","Haggai"],["ZEC","Zechariah"],["MAL","Malachi"],["MAT","Matthew"],["MRK","Mark"],["LUK","Luke"],["JHN","John"],["ACT","Acts"],["ROM","Romans"],["1CO","1 Corinthians"],["2CO","2 Corinthians"],["GAL","Galatians"],["EPH","Ephesians"],["PHP","Philippians"],["COL","Colossians"],["1TH","1 Thessalonians"],["2TH","2 Thessalonians"],["1TI","1 Timothy"],["2TI","2 Timothy"],["TIT","Titus"],["PHM","Philemon"],["HEB","Hebrews"],["JAS","James"],["1PE","1 Peter"],["2PE","2 Peter"],["1JN","1 John"],["2JN","2 John"],["3JN","3 John"],["JUD","Jude"],["REV","Revelation"]];
const BOOK_IX = Object.fromEntries(BOOKS.map((b, i) => [b[0], i]));

// Free versions, downloaded on demand, grouped by language. Sources:
//   SM = scrollmapper/bible_databases on GitHub (public domain), GB = getBible.net (public domain),
//   local files in downloads/ (made from eBible.org; CC BY-SA 4.0, see README).
// Fields: id, name, short label, source url, size (bytes, for the progress bar), dir 'rtl' for right-to-left,
// ime for languages typed through a composing keyboard (Chinese, Japanese, Korean), credit for the licence line.
const SM = 'https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/';
const GB = 'https://api.getbible.net/v2/';
const IRV = 'Indian Revised Version © Bridge Connectivity Solutions, CC BY-SA 4.0 (via eBible.org). Cross-reference notes removed for typing.';
const CATALOG = [
  ['English', [
    ['BSB',   'Berean Standard Bible',            'BSB',   SM + 'BSB.json',   8133303],
    ['ASV',   'American Standard Version (1901)', 'ASV',   SM + 'ASV.json',   8401279],
    ['YLT',   "Young's Literal Translation",      'YLT',   SM + 'YLT.json',   8382339],
    ['BBE',   'Bible in Basic English',           'BBE',   SM + 'BBE.json',   8419831],
    ['DARBY', 'Darby Translation',                'Darby', SM + 'Darby.json', 8354331],
  ]],
  ['Español · Spanish',     [['RV1909', 'Reina-Valera 1909', 'RV1909', SM + 'SpaRV.json', 8188479]]],
  ['Português · Portuguese', [['ARC', 'Almeida Revista e Corrigida (1911)', 'Almeida', GB + 'almeida.json', 9e6]]],
  ['Français · French',     [['LSG', 'Louis Segond (1910)', 'LSG', GB + 'ls1910.json', 9.5e6]]],
  ['Italiano · Italian', [
    ['RIV', 'Riveduta (1927)',  'Riveduta', GB + 'riveduta.json', 9e6],
    ['DIO', 'Diodati (1649)',   'Diodati',  GB + 'giovanni.json', 9e6],
  ]],
  ['Deutsch · German', [
    ['LUT',  'Lutherbibel (1912)',  'Luther', SM + 'GerBoLut.json',   8314969],
    ['ELB',  'Elberfelder (1905)',  'ELB',    SM + 'GerElb1905.json', 8582023],
  ]],
  ['Nederlands · Dutch',    [['SV', 'Statenvertaling', 'SV', SM + 'DutSVV.json', 9381312]]],
  ['Ελληνικά · Greek',      [['VAM', 'Vamvas Bible (1850)', 'Vamvas', SM + 'GreVamvas.json', 11827486]]],
  ['עברית · Hebrew',        [['HEB', 'Modern Hebrew Bible', 'עברית', SM + 'HebModern.json', 7980050, 'rtl']]],
  ['العربية · Arabic',      [['SVD', 'Smith & Van Dyke (1865)', 'Van Dyke', GB + 'arabicsv.json', 1.1e7, 'rtl']]],
  ['Русский · Russian',     [['SYN', 'Synodal Translation (1876)', 'Synodal', SM + 'RusSynodal.json', 12311648]]],
  ['Polski · Polish',       [['GDA', 'Biblia Gdańska (1881)', 'Gdańska', SM + 'PolGdanska.json', 8254212]]],
  ['中文 · Chinese', [
    ['CUVS', 'Chinese Union Version (Simplified) 和合本', '和合本', GB + 'cus.json', 6e6, '', 1],
    ['CUVT', 'Chinese Union Version (Traditional) 和合本', '和合本 繁', SM + 'ChiUn.json', 7746719, '', 1],
  ]],
  ['日本語 · Japanese',     [['KOUGO', 'Colloquial Japanese (1955) 口語訳', '口語訳', SM + 'JapKougo.json', 9489465, '', 1]]],
  ['한국어 · Korean',       [['KRV', 'Korean Revised Version 개역한글', '개역한글', SM + 'KorRV.json', 8681250, '', 1]]],
  ['Indian languages', [
    ['HIN', 'हिन्दी · Hindi (IRV)',     'हिन्दी',   'downloads/hin2017.json.gz', 1.6e6, '', 0, IRV],
    ['BEN', 'বাংলা · Bengali (IRV)',    'বাংলা',    'downloads/benirv.json.gz',  1.6e6, '', 0, IRV],
    ['TAM', 'தமிழ் · Tamil (IRV)',      'தமிழ்',    'downloads/tam2017.json.gz', 1.7e6, '', 0, IRV],
    ['TEL', 'తెలుగు · Telugu (IRV)',    'తెలుగు',   'downloads/tel2017.json.gz', 1.7e6, '', 0, IRV],
    ['MAR', 'मराठी · Marathi (IRV)',    'मराठी',    'downloads/mar.json.gz',     1.8e6, '', 0, IRV],
    ['GUJ', 'ગુજરાતી · Gujarati (IRV)', 'ગુજરાતી',  'downloads/guj2017.json.gz', 1.7e6, '', 0, IRV],
    ['KAN', 'ಕನ್ನಡ · Kannada (IRV)',    'ಕನ್ನಡ',    'downloads/kanirv.json.gz',  1.7e6, '', 0, IRV],
    ['PAN', 'ਪੰਜਾਬੀ · Punjabi (IRV)',   'ਪੰਜਾਬੀ',   'downloads/pan.json.gz',     1.6e6, '', 0, IRV],
    ['MAL', 'മലയാളം · Malayalam (1910)', 'മലയാളം', SM + 'Mal1910.json', 15189986],
  ]],
  ['Tiếng Việt · Vietnamese', [['VIE', 'Kinh Thánh (1934)', 'VIE1934', SM + 'Viet.json', 9356159]]],
  ['Tagalog · Filipino',    [['ABTAG', 'Ang Biblia (1905)', 'Ang Biblia', SM + 'TagAngBiblia.json', 9112387]]],
  ['Svenska · Swedish',     [['SV1917', 'Bibeln 1917', 'SV1917', SM + 'Swe1917.json', 10066263]]],
  ['Magyar · Hungarian',    [['KAR', 'Károli Biblia', 'Károli', SM + 'HunKar.json', 8441215]]],
  ['Čeština · Czech',       [['BKR', 'Bible kralická', 'BKR', SM + 'CzeBKR.json', 8126939]]],
  ['Latina · Latin',        [['VUL', 'Vulgata (Clementine)', 'Vulgata', SM + 'Vulgate.json', 9305949]]],
];
const FREE = {};
CATALOG.forEach(([lang, list]) => list.forEach(([id, name, short, url, size, dir, ime, credit]) =>
  FREE[id] = { id, name, short, url, size, lang, rtl: dir === 'rtl', ime: !!ime, credit }));
const verInfo = id => FREE[id] || {};
// Licensed versions (NKJV etc.) come from API.Bible with the user's own key.
const API_BASES = ['https://rest.api.bible/v1', 'https://api.scripture.api.bible/v1'];
const NASB_RE = /^NASB(1995|2020|95|20)?$/i;

// Most-memorized verses, most popular first.
const POPULAR = ['JHN 3:16','JER 29:11','ROM 8:28','PHP 4:13','GEN 1:1','PRO 3:5-6','ROM 12:2','PHP 4:6-7','MAT 28:19-20','EPH 2:8-9','GAL 5:22-23','JHN 14:6','ISA 41:10','JOS 1:9','ROM 3:23','ROM 6:23','2TI 3:16-17','MAT 11:28-30','1CO 13:4-7','PSA 23','HEB 11:1','2CO 5:17','1JN 1:9','ROM 5:8','ISA 40:31','PSA 46:10','MAT 6:33','ROM 10:9','JHN 1:1','ROM 12:1','PSA 119:105','GAL 2:20','1PE 5:7','HEB 12:1-2','ROM 15:13','PHP 4:8','COL 3:23','2CH 7:14','ISA 53:5','JHN 10:10','MAT 5:16','MIC 6:8','DEU 31:6','PSA 37:4','LAM 3:22-23','JHN 11:25-26','JAS 1:2-3','1TH 5:16-18','EPH 6:10-11','HEB 4:12','2TI 1:7','PSA 1:1-2','PRO 22:6','JHN 15:5','ROM 1:16','MAT 22:37-39','PSA 139:14','1CO 10:13','ISA 26:3','JHN 13:34-35','ACT 1:8','PSA 27:1','PRO 16:3','ROM 8:38-39','MAT 6:9-13','1CO 15:3-4','REV 3:20','HEB 13:5','JAS 1:5','MRK 10:45','LUK 1:37','EPH 4:32','NEH 8:10','ZEP 3:17','PSA 121','JHN 16:33','ROM 8:1','2CO 12:9','PSA 51:10','MAT 5:3-10','ISA 9:6','JHN 14:27','PRO 18:10','PSA 91:1-2','1JN 4:19','ROM 12:12','EPH 3:20','COL 3:2','HEB 11:6','1PE 3:15','JHN 8:32','PSA 103:1-5','ECC 3:1','1CO 16:14','GAL 6:9','JAS 4:7','MAT 7:7','JHN 3:30','PSA 34:8','1JN 4:8'];

const LEVELS = [0, .15, .30, .45, .60, .75, .90, 1];      // share of words hidden per memorize level
const HL = ['yellow', 'green', 'pink'];                    // highlight colours (hold ½ s cycles them)
const FONTS = {
  serif: ['Serif', "Georgia, 'Times New Roman', serif"],
  book:  ['Book',  "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', serif"],
  sans:  ['Sans',  "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"],
  mono:  ['Mono',  "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"],
};
const THEMES = { light: ['Light', '#ffffff'], offwhite: ['Off-white', '#f5f0e6'], dark: ['Dark', '#111113'] };

// ---------------------------------------------------------------- state
const LS_KEY = 'bibletyper.v1';
const DEFAULTS = {
  settings: { theme: 'offwhite', font: 'serif', size: 20, version: 'KJV', apiKey: '' },
  cur: 0,            // book being typed (0 = Genesis)
  wv: {},            // version -> book -> {c, v, done}  each version is its own page: last verse written there
  written: {},       // book -> {c, v, done}  furthest point in ANY version (rebuilt from wv; plans, % and books use it)
  mem: {},           // passageKey -> {b,c,v1,v2,whole,level,runs,mastered,t}
  memVerses: {},     // "b.c.v" -> true once memorized
  hl: {},            // "b.c.v" -> colour
  notes: {},         // "b.c.v" -> text
  days: [],          // dates typed, for streak
  totals: { chars: 0, correct: 0, ms: 0, verses: 0 },
  last: null,        // {wpm, acc} of last verse
  installed: [],     // downloaded free versions
  licensed: [],      // [{id, abbr, name}] from API.Bible
  plan: null,        // {len: days, start: 'YYYY-MM-DD', done: {dayNumber: date finished}}
};
let S = loadState();
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_KEY));
    if (s) {
      const st = { ...structuredClone(DEFAULTS), ...s, settings: { ...DEFAULTS.settings, ...s.settings }, totals: { ...DEFAULTS.totals, ...s.totals } };
      st.wv = pagesOf(s); rebuildWritten(st); return st;
    }
  } catch (e) {}
  return structuredClone(DEFAULTS);
}
// Saved before versions had their own pages: everything written so far belongs to the KJV page.
function pagesOf(st) { return st.wv ? structuredClone(st.wv) : { KJV: structuredClone(st.written || {}) }; }
function aheadOf(a, b) { if (!a) return false; if (!b) return true; if (a.done !== b.done) return !!a.done; return a.c !== b.c ? a.c > b.c : a.v > b.v; }
function rebuildWritten(st = S) {
  const u = {};
  for (const m of Object.values(st.wv || {})) for (const [b, w] of Object.entries(m)) if (aheadOf(w, u[b])) u[b] = w;
  st.written = u;
}
// This version's page: book -> {c, v, done}
function page(v = S.settings.version) { return S.wv[v] || (S.wv[v] = {}); }
function setPage(b, w) { const p = page(); if (w) p[b] = w; else delete p[b]; rebuildWritten(); }
function save() { wordBase = null; S.modAt = Date.now(); localStorage.setItem(LS_KEY, JSON.stringify(S)); if (typeof scheduleSync === 'function') scheduleSync(); }
function saveQuiet() { wordBase = null; localStorage.setItem(LS_KEY, JSON.stringify(S)); }   // store without marking a change (used by sync)

// ---------------------------------------------------------------- tiny helpers
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bname = b => BOOKS[b][1];
const vkey = (b, c, v) => `${b}.${c}.${v}`;
const parseKey = k => k.split('.').map(Number);
const keyRef = k => { const [b, c, v] = parseKey(k); return `${bname(b)} ${c}:${v}`; };
const keyCmp = (a, b) => { const x = parseKey(a), y = parseKey(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 1800); }
const buzz = ms => navigator.vibrate && navigator.vibrate(ms);

// Make text typeable on any keyboard.
const CHARMAP = { '‘': "'", '’': "'", 'ʼ': "'", '′': "'", '“': '"', '”': '"', '″': '"', '–': '-', '—': '-', '‒': '-', '―': '-', ' ': ' ', 'Æ': 'AE', 'æ': 'ae', '…': '...' };
const CJK = '⺀-鿿豈-﫿＀-￯';
const CJK_GAP = new RegExp(`([${CJK}])\\s+(?=[${CJK}])`, 'g');
function norm(s) {
  s = String(s || '').normalize('NFC');
  if (/[A-Za-z]/.test(s)) s = s.replace(/[א-ת]+\.?\s*/g, '');   // KJV Psalm 119: drop the Hebrew letter headings
  return s.replace(/¶\s*/g, '')
    .replace(/־/g, '-').replace(/[֑-ֽֿ-ׇ]/g, '')    // Hebrew: maqaf -> '-', drop points
    .replace(/[ً-ٰٟـ]/g, '').replace(/ٱ/g, 'ا') // Arabic: drop tashkeel/tatweel, wasla -> alef
    .replace(/́/g, '')                                                   // stress marks
    .replace(/　/g, ' ')
    .replace(/[‘’ʼ′“”″–—‒― Ææ…]/g, c => CHARMAP[c])
    .replace(/\s+/g, ' ').trim()
    .replace(CJK_GAP, '$1');                                                  // no spaces between Chinese/Japanese characters
}
// Compare one typed character with the text: straight/curly quotes match, and full-width ，。！ match , . !
const FOLD = { '。': '.', '、': ',', '「': '"', '」': '"', '『': '"', '』': '"' };
const fold = c => { if (c == null) return c; c = (CHARMAP[c] && CHARMAP[c].length === 1) ? CHARMAP[c] : c; const n = c.charCodeAt(0); return n >= 0xFF01 && n <= 0xFF5E ? String.fromCharCode(n - 0xFEE0) : (FOLD[c] || c); };
const same = (typed, want) => typed != null && fold(typed) === fold(want);
// A letter plus its vowel signs/accents is drawn as one unit, so Hindi, Tamil, Bengali etc. render correctly.
const segmenter = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
function graphemes(t) {
  const out = [];
  if (segmenter) for (const g of segmenter.segment(t)) out.push([g.index, g.index + g.segment.length]);
  else for (let i = 0; i < t.length; i++) { const w = /[\uD800-\uDBFF]/.test(t[i]) ? 2 : 1; out.push([i, i + w]); i += w - 1; }
  return out;
}

// ---------------------------------------------------------------- IndexedDB (downloaded Bibles, API cache)
const idb = (() => {
  let p;
  const db = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('bibletyper', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction('kv', mode); const r = fn(t.objectStore('kv'));
      t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error);
    });
  };
  return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)) };
})();

// ---------------------------------------------------------------- Bible text
const loaded = {};   // versionId -> books[b][c][v]
let KJV;             // always loaded: gives book/chapter/verse structure
async function loadVersion(id) {
  if (loaded[id]) return loaded[id];
  // CapacitorWebFetch = the browser's own fetch inside the store apps (local file, not native HTTP)
  if (id === 'KJV') loaded.KJV = (await (await (window.CapacitorWebFetch || fetch)('data/kjv.json')).json()).books;
  else if (FREE[id]) {
    const b = await idb.get('ver:' + id);
    if (!b) throw new Error(`${id} isn't downloaded yet.`);
    loaded[id] = b;
  }
  return loaded[id];
}
const chapterCount = b => KJV[b].length;
const versionLabel = id => id.startsWith('api:') ? (S.licensed.find(l => 'api:' + l.id === id) || {}).abbr || 'Licensed' : FREE[id] ? FREE[id].short : id;

async function getChapter(b, c, version = S.settings.version) {
  if (version.startsWith('api:')) return apiChapter(version.slice(4), b, c);
  const books = await loadVersion(version);
  return (books[b] && books[b][c - 1]) || [];
}
// For read-only pages: never hits the network for licensed text; falls back to KJV.
async function getChapterQuiet(b, c) {
  const v = S.settings.version;
  if (v.startsWith('api:')) { const cached = await idb.get(`api:${v.slice(4)}:${b}:${c}`); return cached || KJV[b][c - 1]; }
  try { return await getChapter(b, c); } catch (e) { return KJV[b][c - 1]; }
}

const CONFIG = window.BT_CONFIG || {};
const apiKey = () => S.settings.apiKey || CONFIG.apiBibleKey || '';
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
async function apiFetch(path) {
  if (!apiKey()) throw new Error('Add your API.Bible key in Settings → Version.');
  let last;
  for (const base of API_BASES) {
    try {
      const r = await fetch(base + path, { headers: { 'api-key': apiKey() } });
      if (r.ok) return (await r.json()).data;
      last = new Error(r.status === 401 || r.status === 403 ? 'API.Bible did not accept this key for that version.' : `API.Bible error ${r.status}`);
    } catch (e) { last = new Error('Could not reach API.Bible (offline?)'); }
  }
  throw last;
}
async function apiChapter(bibleId, b, c) {
  const ck = `api:${bibleId}:${b}:${c}`;
  const hit = await idb.get(ck);
  if (hit) return hit;
  const d = await apiFetch(`/bibles/${bibleId}/chapters/${BOOKS[b][0]}.${c}?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=true&include-verse-spans=false`);
  const parts = d.content.split(/\[(\d+)\]/), out = [];
  for (let i = 1; i < parts.length; i += 2) out[+parts[i] - 1] = parts[i + 1].replace(/\s+/g, ' ').trim();
  for (let i = 0; i < out.length; i++) if (out[i] == null) out[i] = '';
  await idb.set(ck, out);   // cache chapters you open so they work offline
  return out;
}

async function downloadFree(id, onProgress) {
  const f = FREE[id];
  const local = !/^https?:/.test(f.url);      // files shipped with the app (downloads/*.json.gz)
  const r = await (local ? (window.CapacitorWebFetch || fetch) : fetch)(f.url);
  if (!r.ok) throw new Error('Download failed (' + r.status + ')');
  let bytes;
  if (r.body && r.body.getReader) {           // browsers: stream so we can show progress
    const reader = r.body.getReader(); const chunks = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length; onProgress(Math.min(0.99, got / f.size));
    }
    bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
  } else { onProgress(0.5); bytes = new Uint8Array(await r.arrayBuffer()); }   // native HTTP in the store apps
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {                                 // gzip
    if (!window.DecompressionStream) throw new Error('This browser is too old to unpack this version.');
    bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }
  const j = JSON.parse(new TextDecoder().decode(bytes));
  const clean = t => String(t || '').replace(/\s+/g, ' ').trim();
  let books;
  if (Array.isArray(j.books[0])) books = j.books.map(chs => chs.map(vs => vs.map(clean)));   // compact: books[b][c][v]
  else {
    // scrollmapper: {books:[{chapters:[{chapter, verses:[{verse,text}]}]}]}; getBible adds nr (book number)
    const list = j.books[0].nr != null ? j.books.filter(bk => bk.nr >= 1 && bk.nr <= 66).sort((a, b) => a.nr - b.nr) : j.books;
    books = list.map(bk => {
      const chs = [];
      bk.chapters.forEach(ch => {
        const vs = [];
        ch.verses.forEach(v => vs[v.verse - 1] = clean(v.text));
        for (let i = 0; i < vs.length; i++) if (vs[i] == null) vs[i] = '';
        chs[ch.chapter - 1] = vs;
      });
      for (let i = 0; i < chs.length; i++) if (!chs[i]) chs[i] = [];
      return chs;
    });
  }
  if (books.length !== 66) throw new Error('Unexpected file format');
  await idb.set('ver:' + id, books);
  loaded[id] = books;
  if (!S.installed.includes(id)) S.installed.push(id);
  save();
}

// ---------------------------------------------------------------- progress maths
const bookTotal = b => KJV[b].reduce((a, c) => a + c.length, 0);
const BIBLE_TOTAL = () => KJV.reduce((a, _, b) => a + bookTotal(b), 0);
function bookWritten(b, m = S.written) {
  const w = m[b]; if (!w) return 0; if (w.done) return bookTotal(b);
  let n = 0; for (let c = 0; c < w.c - 1; c++) n += KJV[b][c].length;
  return n + Math.min(w.v, KJV[b][w.c - 1].length);
}
function chaptersDone(b) {
  const w = S.written[b]; if (!w) return 0; if (w.done) return chapterCount(b);
  return (w.c - 1) + (w.v >= KJV[b][w.c - 1].length ? 1 : 0);
}
function isWritten(b, c, v, m = S.written) {
  const w = m[b]; if (!w) return false; if (w.done) return true;
  return c < w.c || (c === w.c && v <= w.v);
}
// Next verse to type in a book (books are always done start → finish).
async function nextPos(b) {
  const w = page()[b] || { c: 1, v: 0 };   // where you are in THIS version
  if (w.done) return null;
  const ch = await getChapter(b, w.c);
  if (w.v < ch.length) return { c: w.c, v: w.v + 1 };
  if (w.c < chapterCount(b)) return { c: w.c + 1, v: 1 };
  return null;
}
function record(res) {
  S.totals.chars += res.total; S.totals.correct += res.correct; S.totals.ms += res.ms; S.totals.verses++;
  const d = today(); if (S.days[S.days.length - 1] !== d) S.days.push(d);
  if (S.days.length > 400) S.days = S.days.slice(-400);
  S.last = { wpm: res.wpm, acc: res.acc };
}
function streak() {
  const set = new Set(S.days); const d = new Date(); let n = 0;
  const fmt = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1);
  while (set.has(fmt(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function updateMini() {
  $('#mini').textContent = S.last ? `${S.last.wpm} wpm · ${Math.round(S.last.acc * 100)}%` : '';
}

// ---------------------------------------------------------------- verse decorations
function verseCls(b, c, v) {
  const k = vkey(b, c, v); let cls = '';
  if (S.hl[k]) cls += ' hl-' + S.hl[k];
  return cls;
}
const noteDot = k => S.notes[k] ? '<i class="dot"></i>' : '';
function refreshVerse(k) {
  document.querySelectorAll(`.v[data-k="${k}"]`).forEach(el => {
    HL.forEach(h => el.classList.remove('hl-' + h));
    if (S.hl[k]) el.classList.add('hl-' + S.hl[k]);
    const dot = el.querySelector('.dot');
    if (S.notes[k] && !dot) el.insertAdjacentHTML('beforeend', '<i class="dot"></i>');
    if (!S.notes[k] && dot) dot.remove();
  });
}

// Press & hold: tap = action, hold ½ s = cycle highlight, hold 1½ s = open notes.
function attachHold(container, onTap) {
  let st = null;
  const clear = () => { if (!st) return; clearTimeout(st.t1); clearTimeout(st.t2); st.el.classList.remove('holding', 'hold1'); st = null; };
  container.addEventListener('contextmenu', e => { if (e.target.closest('.v')) e.preventDefault(); });
  container.addEventListener('pointerdown', e => {
    const el = e.target.closest('.v[data-k]');
    if (!el) { st = { el: container, x: e.clientX, y: e.clientY, stage: 0, bare: true, t1: 0, t2: 0 }; return; }
    clear();
    st = { el, x: e.clientX, y: e.clientY, stage: 0 };
    el.classList.add('holding');
    st.t1 = setTimeout(() => { if (!st) return; st.stage = 1; el.classList.add('hold1'); buzz(10); toast('Release to highlight · keep holding for notes'); }, 500);
    st.t2 = setTimeout(() => { if (!st) return; const k = el.dataset.k; buzz(20); clear(); openNote(k); }, 1500);
  });
  container.addEventListener('pointermove', e => { if (st && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10) clear(); });
  container.addEventListener('pointercancel', clear);
  container.addEventListener('pointerup', () => {
    if (!st) return;
    const { el, stage, bare } = st; clear();
    if (bare || stage === 0) onTap(bare ? null : el);
    else if (stage === 1) cycleHighlight(el.dataset.k);
  });
}
function cycleHighlight(k) {
  const i = HL.indexOf(S.hl[k]);
  if (i === HL.length - 1) delete S.hl[k]; else S.hl[k] = HL[i + 1];
  save(); refreshVerse(k);
  toast(S.hl[k] ? 'Highlighted' : 'Highlight removed');
}

// ---------------------------------------------------------------- typing engine
const kbd = $('#kbd');
let activeTyper = null;
class Typer {
  constructor(el, opts) { this.el = el; this.opts = opts; this.segs = []; this.idx = 0; this.typed = ''; this.t0 = 0; }
  load(segs, idx = 0) {
    this.segs = segs; this.idx = idx; this.typed = ''; this.t0 = 0;
    this.skipEmpty(); this.render();
    if (this.idx >= this.segs.length && this.opts.onDone) setTimeout(() => this.opts.onDone(), 0);
  }
  skipEmpty() { while (this.idx < this.segs.length && !this.segs[this.idx].text) this.idx++; }
  activate() { activeTyper = this; this.typed = ''; setKbd(''); this.renderCur(); }
  staticText(s, i) {
    if (i < this.idx && s.doneHtml) return s.doneHtml;
    if (s.mask && s.mask.size) return graphemes(s.text).map(([a, z]) => s.mask.has(a) ? '<span class="blank">_</span>' : esc(s.text.slice(a, z))).join('');
    return esc(s.text);
  }
  render() {
    let h = '';
    this.segs.forEach((s, i) => {
      if (!s.text) return;
      const k = vkey(s.b, s.c, s.v);
      const st = i < this.idx ? 'done' : i === this.idx ? 'cur' : 'next';
      const mem = st !== 'cur' && !s.mask && S.memVerses[k] ? ' mem' : '';
      h += `<span class="v ${st}${verseCls(s.b, s.c, s.v)}" data-k="${k}"><sup>${s.v}</sup><span class="t${mem}">${st === 'cur' ? '' : this.staticText(s, i)}</span>${noteDot(k)}</span> `;
    });
    this.el.innerHTML = h;
    this.curEl = this.el.querySelector('.v.cur .t');
    this.renderCur();
  }
  renderCur() {
    if (!this.curEl) return;
    const s = this.segs[this.idx], t = s.text, ty = this.typed; let h = '';
    if (!s.gr) s.gr = graphemes(t);
    for (const [a, z] of s.gr) {
      let cls, ch = t.slice(a, z), bad = false;
      for (let i = a; i < z && i < ty.length; i++) if (!same(ty[i], t[i])) bad = true;
      const hidden = s.mask && s.mask.has(a);
      if (z <= ty.length) cls = bad ? 'bad' : 'ok';
      else if (a < ty.length) cls = bad ? 'bad' : 'todo';            // letter half-typed (vowel sign still to come)
      else if (hidden) { cls = 'blank'; ch = '_'; }
      else cls = 'todo';
      // In a blank, show what YOU typed (red if wrong), never the hidden letter, so mistakes don't give the answer away.
      if (hidden && a < ty.length && (bad || z > ty.length)) ch = ty.slice(a, Math.min(z, ty.length));
      if (a <= ty.length && ty.length < z) cls += ' caret';
      h += `<span class="${cls}">${esc(ch)}</span>`;
    }
    this.curEl.innerHTML = h;
    if (this.opts.onCaret) this.opts.onCaret(this);
  }
  onInput() {
    const s = this.segs[this.idx];
    if (!s) { setKbd(''); return; }
    // The input always starts with an invisible marker. If it's gone, Backspace was pressed with nothing
    // typed in this verse → step back into the previous verse.
    if (!kbd.value.startsWith(SENTINEL)) { this.back(); return; }
    // Chinese/Japanese/Korean keyboards build a character from several keys: wait until it's chosen.
    if (composing && verInfo(S.settings.version).ime) return;
    const v = kbd.value.slice(SENTINEL.length).replace(/[\r\n]/g, '');
    if (v.length && !this.t0) this.t0 = performance.now();
    if (v.length >= s.text.length) {
      const rest = v.slice(s.text.length).replace(/^ /, '');   // pasted/fast text carries into the next verse
      this.typed = v.slice(0, s.text.length); this.complete();
      if (rest && this.idx < this.segs.length && activeTyper === this) { setKbd(rest); this.onInput(); }
    }
    else { this.typed = v; this.renderCur(); }
  }
  complete() {
    const s = this.segs[this.idx], t = s.text, ty = this.typed;
    let ok = 0, mOk = 0, mTot = 0, dh = '';
    for (let i = 0; i < t.length; i++) {
      const good = same(ty[i], t[i]);
      if (good) ok++;
      if (s.mask && s.mask.has(i)) { mTot++; if (good) mOk++; }
    }
    for (const [a, z] of (s.gr || graphemes(t))) {
      let good = true; for (let i = a; i < z; i++) if (!same(ty[i], t[i])) good = false;
      dh += good ? esc(t.slice(a, z)) : `<span class="bad">${esc(t.slice(a, z))}</span>`;
    }
    // time from first key to last; floor at 40 ms/char (300 wpm) so bursts/pastes don't give silly numbers,
    // cap at 1.5 s/char so walking away mid-verse doesn't wreck your average
    const ms = Math.max(t.length * 40, Math.min(performance.now() - (this.t0 || performance.now()), t.length * 1500));
    const res = { total: t.length, correct: ok, mOk, mTot, ms, acc: ok / t.length, wpm: Math.round((t.length / 5) / (ms / 60000)) };
    s.doneHtml = dh; s.res = res; s.typedStr = ty;
    setKbd(''); this.typed = ''; this.t0 = 0; this.idx++; this.skipEmpty();
    if (this.opts.onVerse) this.opts.onVerse(s, res);
    this.render();
    if (this.idx >= this.segs.length) { if (this.opts.onDone) this.opts.onDone(); }
    else this.scrollCur();
  }
  // Backspace at the start of a verse: reopen the previous verse with its last character removed.
  back() {
    let p = this.idx - 1;
    while (p >= 0 && !this.segs[p].text) p--;
    const prev = this.segs[p];
    if (!prev || prev.typedStr == null) { setKbd(this.typed); return; }   // nothing typed before this here
    if (this.opts.onBack) this.opts.onBack(prev);
    this.idx = p; this.typed = prev.typedStr.slice(0, -1); this.t0 = 0;
    delete prev.doneHtml; delete prev.res; delete prev.typedStr;
    setKbd(this.typed); this.render(); this.scrollCur();
  }
  scrollCur(smooth = true) {
    const el = this.el.querySelector('.v.cur');
    if (el) el.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
  }
}
const SENTINEL = '​';   // invisible character so Backspace on an "empty" verse still fires an input event
function setKbd(text) { kbd.value = SENTINEL + text; const n = kbd.value.length; try { kbd.setSelectionRange(n, n); } catch (e) {} }
kbd.addEventListener('input', () => activeTyper && activeTyper.onInput());
let composing = false;
kbd.addEventListener('compositionstart', () => composing = true);
kbd.addEventListener('compositionend', () => { composing = false; if (activeTyper) activeTyper.onInput(); });
// keep the cursor at the end so typing/backspace always act on the end of the verse
kbd.addEventListener('select', () => { const n = kbd.value.length; if (kbd.selectionStart !== n) kbd.setSelectionRange(n, n); });
kbd.addEventListener('focus', () => { document.body.classList.add('kb'); updateHint(); setTimeout(() => activeTyper && activeTyper.scrollCur(), 300); });
kbd.addEventListener('blur', () => { document.body.classList.remove('kb'); updateHint(); });
function focusKbd() { kbd.focus({ preventScroll: true }); }
function updateHint() {
  const typingView = (tab === 'type' && !$('#typeArea').hidden && activeTyper === typeT && typeT.idx < typeT.segs.length) ||
                     (tab === 'mem' && !$('#memSession').hidden && $('#memResult').hidden);
  $('#tapHint').hidden = !(typingView && document.activeElement !== kbd) || !$('#gate').hidden;
}

// ---------------------------------------------------------------- TYPE tab
const typeT = new Typer($('#typeArea'), { onVerse: onTypeVerse, onDone: onTypeChapterDone, onBack: onTypeBack, onCaret: placeWordTag });

// "X words written": every word of every verse you've written (counted from the KJV, so the number means
// the same in every version), plus the words finished so far in the verse you're on.
const wordPrefix = {};   // book -> [chapter][verse] = words in the book up to and including that verse
function bookWordPrefix(b) {
  if (!wordPrefix[b]) { let n = 0; wordPrefix[b] = KJV[b].map(ch => ch.map(v => (n += (norm(v).match(/\S+/g) || []).length))); }
  return wordPrefix[b];
}
var wordBase = null;     // cleared by save() whenever progress changes
function wordsWritten() {
  if (wordBase == null) {
    wordBase = 0;
    // every version's page adds up: writing Genesis 1 in KJV and again in YLT counts both times
    for (const m of Object.values(S.wv)) for (const k in m) {
      const w = m[k], p = bookWordPrefix(+k);
      if (w.done) { const last = p[p.length - 1]; wordBase += last[last.length - 1] || 0; }
      else if (p[w.c - 1] && w.v > 0) wordBase += p[w.c - 1][Math.min(w.v, p[w.c - 1].length) - 1] || 0;
      else if (w.c > 1 && p[w.c - 2]) { const ch = p[w.c - 2]; wordBase += ch[ch.length - 1] || 0; }
    }
  }
  return wordBase;
}
// 11 → "Eleven", 119 → "One Hundred Nineteen"
function numWords(n) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
    'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const under100 = k => k < 20 ? ones[k] : tens[Math.floor(k / 10)] + (k % 10 ? '-' + ones[k % 10] : '');
  if (n < 100) return under100(n);
  return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + under100(n % 100) : '');
}
// swap the text with a soft fade, only when it actually changes
function setSide(el, html) {
  if (el.dataset.v === html) return;
  el.dataset.v = html; el.innerHTML = html;
  el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
}
function placeWordTag() {
  const tag = $('#wordTag'), area = $('#typeArea');
  const caret = activeTyper === typeT && !area.hidden && area.querySelector('.v.cur .caret');
  // running head: book on one side, chapter:verse on the other, moving on as verses are finished
  const seg = typeT.segs[typeT.idx], head = $('#runHead'), side = $('#runSide');
  head.hidden = side.hidden = !(tab === 'type' && !area.hidden && seg);
  if (seg) {
    head.dir = side.dir = area.dir;
    $('#runBook').textContent = bname(seg.b); $('#runRef').textContent = `${seg.c}:${seg.v}`;
    // wide screens: the same, large in the empty margins, chapter and verse spelled out
    setSide($('#sideBook'), bname(seg.b));
    setSide($('#sideRef'), `Chapter ${numWords(seg.c)}<br>Verse ${numWords(seg.v)}`);
  }
  if (!caret) { tag.hidden = true; return; }
  const live = (typeT.typed.match(/\S+(?=\s)/g) || []).length;   // words finished in this verse
  const n = wordsWritten() + live;
  const word = n === 1 ? 'word' : 'words';
  const tight = matchMedia('(max-width: 999px)').matches;   // phone: number over "words written", in the right column
  tag.classList.toggle('tight', tight); tag.classList.toggle('rtl', area.dir === 'rtl');
  tag.innerHTML = tight ? `${n.toLocaleString()}<small>${word} written</small>` : `${n.toLocaleString()} ${word} written`;
  tag.hidden = false;
  const box = $('#view-type').getBoundingClientRect(), r = caret.getBoundingClientRect(), a = area.getBoundingClientRect();
  const pad = area.dir === 'rtl' ? parseFloat(getComputedStyle(area).paddingLeft) : parseFloat(getComputedStyle(area).paddingRight);
  const rtl = area.dir === 'rtl', w = tag.offsetWidth, gap = tight ? 10 : 18;
  // the right end of the text column (left end for Hebrew/Arabic), level with the line being typed
  const edge = rtl ? a.left + pad - box.left : a.right - pad - box.left;
  tag.style.left = (rtl ? edge - gap - w : edge + gap) + 'px';
  tag.style.top = (r.top - box.top + (r.height - tag.offsetHeight) / 2) + 'px';
}
addEventListener('resize', () => placeWordTag());
if (document.fonts) document.fonts.ready.then(() => placeWordTag());
// Going back into a finished verse: un-count it so it's written again.
function onTypeBack(s) {
  const w = page()[s.b];
  if (w && !w.done && w.c === s.c && w.v === s.v) {
    if (s.v > 1) setPage(s.b, { c: s.c, v: s.v - 1 });
    else if (s.c > 1) setPage(s.b, { c: s.c - 1, v: KJV[s.b][s.c - 2].length });
    else setPage(s.b, null);
  }
  if (s.res) { const T = S.totals; T.chars -= s.res.total; T.correct -= s.res.correct; T.ms -= s.res.ms; T.verses--; }
  save();
}
let typeCtx = null;
attachHold($('#typeArea'), () => focusKbd());

async function showType(force) {
  const b = S.cur, sig = `${b}|${S.settings.version}`;
  setTitle();
  if (!force && typeCtx && typeCtx.sig === sig && typeT.idx < typeT.segs.length) { typeT.activate(); updateHint(); return; }
  $('#typeEnd').hidden = true; $('#typeArea').hidden = false;
  try {
    const pos = await nextPos(b);
    if (!pos) return showBookDone(b);
    const verses = await getChapter(b, pos.c);
    typeCtx = { b, c: pos.c, sig };
    typeT.load(verses.map((t, i) => ({ b, c: pos.c, v: i + 1, text: norm(t) })), pos.v - 1);
    typeT.activate(); setTitle();
    requestAnimationFrame(() => typeT.scrollCur(false));
  } catch (e) {
    typeCtx = null;
    $('#typeArea').innerHTML = `<p class="err" style="font-family:var(--ui);font-size:1rem">${esc(e.message)}</p><button class="glass-btn small" id="toKjv">Use KJV</button>`;
    $('#toKjv').onclick = () => setVersion('KJV');
  }
  updateHint();
}
function onTypeVerse(s, res) {
  setPage(s.b, { c: s.c, v: s.v });
  record(res);
  const fresh = planCheck();
  if (fresh.length) { toast(fresh.length > 1 ? `Plan days ${fresh.join(', ')} complete` : `Plan day ${fresh[0]} complete`); buzz([15, 50, 15]); }
  save(); updateMini();
}
// With a plan on: once this book's chapters for the day are written, move on to the day's next book
// (e.g. Genesis → Matthew → Psalms). Returns true if it switched.
function planHop(b, c) {
  if (!S.plan) return false;
  const d = planDays(S.plan.len).find(x => !dayDone(x) || x.chs.some(([xb, xc]) => xb === b && xc === c));
  if (!d || !d.chs.some(([xb, xc]) => xb === b && xc === c)) return false;      // that chapter isn't in the current day
  if (d.chs.some(([xb, xc]) => xb === b && !chDone(xb, xc))) return false;      // still more of this book today
  const next = d.chs.find(([xb, xc]) => !chDone(xb, xc));
  if (!next) return false;
  S.cur = next[0]; save(); toast(`Next today: ${next[0] === PS ? 'Psalm' : bname(next[0])} ${next[1]}`);
  return true;
}
async function onTypeChapterDone() {
  const { b, c } = typeCtx;
  if (c < chapterCount(b)) { if (!planHop(b, c)) toast(`${bname(b)} ${c} complete`); buzz(15); await showType(true); }
  else {
    setPage(b, { ...(page()[b] || {}), c, v: KJV[b][c - 1].length, done: true }); planCheck(); save();
    buzz([20, 60, 20]); showBookDone(b);
  }
}
function showBookDone(b) {
  typeCtx = null; activeTyper = null; kbd.blur();
  $('#typeArea').hidden = true;
  const pb = S.plan ? planNextBook() : null;   // with a plan, "continue" follows the plan's order
  const pg = page(), nb = pb != null ? pb : BOOKS.findIndex((_, i) => i > b && !(pg[i] && pg[i].done));
  const e = $('#typeEnd'); e.hidden = false;
  e.innerHTML = `<div class="card" style="margin-top:30px"><div class="big">${esc(bname(b))}</div><p class="muted">Book complete — every verse written by you.</p>
    <div class="row">${nb >= 0 ? `<button class="glass-btn is-primary" id="nextBook">Continue to ${esc(bname(nb))}</button>` : ''}<button class="glass-btn" id="chooseBook">Choose a book</button></div></div>`;
  if (nb >= 0) $('#nextBook').onclick = () => { S.cur = nb; save(); showType(true); };
  $('#chooseBook').onclick = openBooks;
  setTitle(); updateHint();
}
function openBooks() {
  const pg = page();   // progress in the version you're writing in
  $('#sheetBody').innerHTML = `<div class="list">${BOOKS.map((bk, i) => {
    const p = bookWritten(i, pg) / bookTotal(i);
    return `<button class="item" data-b="${i}"><span class="grow">${esc(bk[1])}${i === S.cur ? ' <small style="display:inline">· typing</small>' : ''}<div class="bar" style="margin-top:6px"><i style="width:${(p * 100).toFixed(1)}%"></i></div></span><span class="pct">${p ? Math.max(1, Math.floor(p * 100)) + '%' : ''}${pg[i] && pg[i].done ? ' ✓' : ''}</span></button>`;
  }).join('')}</div>`;
  $('#sheetBody').querySelectorAll('.item').forEach(el => el.onclick = () => {
    S.cur = +el.dataset.b; save(); closeAll(); switchTab('type', true);
  });
  openPanel('#sheet');
  const curEl = $('#sheetBody').querySelector(`[data-b="${S.cur}"]`); if (curEl) curEl.scrollIntoView({ block: 'center' });
}

// ---------------------------------------------------------------- MEMORIZE tab
const memT = new Typer($('#memArea'), { onDone: onMemDone });
attachHold($('#memArea'), () => focusKbd());
let memCtx = null, suggestion = null;
const pkey = p => `${p.b}.${p.c}.${p.v1}-${p.v2}`;
const pref = p => p.whole ? `${bname(p.b)} ${p.c}` : p.v1 === p.v2 ? `${bname(p.b)} ${p.c}:${p.v1}` : `${bname(p.b)} ${p.c}:${p.v1}–${p.v2}`;
function parsePop(s) {
  const m = s.match(/^(\w+) (\d+)(?::(\d+)(?:-(\d+))?)?$/);
  const b = BOOK_IX[m[1]], c = +m[2];
  if (!m[3]) return { b, c, v1: 1, v2: KJV[b][c - 1].length, whole: true };
  return { b, c, v1: +m[3], v2: +(m[4] || m[3]), whole: false };
}
function pickSuggestion(exclude) {
  const cands = POPULAR.map(parsePop).filter(p => !(S.mem[pkey(p)] || {}).mastered && (!exclude || pkey(p) !== pkey(exclude)));
  if (!cands.length) return null;
  const top = cands.slice(0, 5);
  return top[Math.floor(Math.random() * top.length)];
}
function levelBar(l) { return `<div class="lvl">${LEVELS.slice(1).map((_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div>`; }

async function renderMemHome() {
  memCtx = null; activeTyper = null;
  $('#memSession').hidden = true; $('#memHome').hidden = false;
  if (!suggestion || (S.mem[pkey(suggestion)] || {}).mastered) suggestion = pickSuggestion();
  let preview = '';
  if (suggestion) {
    const vs = await getChapterQuiet(suggestion.b, suggestion.c);
    preview = norm(vs.slice(suggestion.v1 - 1, suggestion.v2).join(' '));
    if (preview.length > 160) preview = preview.slice(0, 160).replace(/\s\S*$/, '') + '…';
  }
  const prog = Object.entries(S.mem).sort((a, b) => b[1].t - a[1].t);
  const bOpts = BOOKS.map((bk, i) => `<option value="${i}">${esc(bk[1])}</option>`).join('');
  $('#memHome').innerHTML = `
    <h3>Suggested</h3>
    ${suggestion ? `<div class="card"><b>${esc(pref(suggestion))}</b><p class="verse-preview">${esc(preview)}</p>
      <div class="row"><button class="glass-btn is-primary" id="sugStart">Start</button><button class="glass-btn" id="sugNext">Another</button></div></div>`
      : `<div class="card">You've memorized every suggested verse.</div>`}
    <h3>Choose verses</h3>
    <div class="card">
      <div class="field"><select id="pB">${bOpts}</select><select id="pC"></select></div>
      <div class="field"><select id="pV1"></select><select id="pV2"></select></div>
      <div class="row"><button class="glass-btn is-primary" id="pStart">Start</button><button class="glass-btn" id="pWhole">Whole chapter</button></div>
    </div>
    <h3>In progress</h3>
    ${prog.length ? `<div class="list">${prog.map(([k, r]) => `<button class="item" data-k="${k}"><span class="grow"><span class="${r.mastered ? 'mem' : ''}">${esc(pref(r))}</span>${levelBar(r.mastered ? 7 : r.level)}</span><span class="pct">${r.mastered ? 'Memorized' : r.level ? Math.round(LEVELS[r.level] * 100) + '% hidden' : 'Copying'}</span></button>`).join('')}</div>` : `<p class="muted">Nothing yet. Start with the suggested verse.</p>`}`;
  if (suggestion) {
    $('#sugStart').onclick = () => startMem(suggestion);
    $('#sugNext').onclick = () => { suggestion = pickSuggestion(suggestion); renderMemHome(); };
  }
  const pB = $('#pB'), pC = $('#pC'), pV1 = $('#pV1'), pV2 = $('#pV2');
  const fillC = () => { pC.innerHTML = KJV[+pB.value].map((_, i) => `<option value="${i + 1}">Chapter ${i + 1}</option>`).join(''); fillV(); };
  const fillV = () => {
    const n = KJV[+pB.value][+pC.value - 1].length;
    const o = Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    pV1.innerHTML = o.replace(/>(\d+)</g, '>From verse $1<'); pV2.innerHTML = o.replace(/>(\d+)</g, '>To verse $1<');
  };
  pB.onchange = fillC; pC.onchange = fillV;
  pV1.onchange = () => { if (+pV2.value < +pV1.value) pV2.value = pV1.value; };
  pV2.onchange = () => { if (+pV2.value < +pV1.value) pV1.value = pV2.value; };
  pB.value = 42; fillC(); pC.value = 3; fillV(); pV1.value = 16; pV2.value = 16;
  $('#pStart').onclick = () => startMem({ b: +pB.value, c: +pC.value, v1: +pV1.value, v2: +pV2.value, whole: false });
  $('#pWhole').onclick = () => { const b = +pB.value, c = +pC.value; startMem({ b, c, v1: 1, v2: KJV[b][c - 1].length, whole: true }); };
  $('#memHome').querySelectorAll('.item[data-k]').forEach(el => el.onclick = () => startMem(S.mem[el.dataset.k]));
  setTitle(); updateHint();
}
// Seeded shuffle so the same words stay hidden as the level rises.
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function buildMasks(segs, level, seedKey) {
  const words = [];
  // Chinese/Japanese: one character = one word
  segs.forEach((s, si) => { const re = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]|[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)?/gu; let m; while ((m = re.exec(s.text))) words.push([si, m.index, m[0].length]); });
  const rnd = seeded(seedKey), order = words.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const n = level === 0 ? 0 : Math.max(1, Math.round(LEVELS[level] * words.length));
  segs.forEach(s => s.mask = new Set());
  for (let k = 0; k < n; k++) {
    const [si, st, len] = words[order[k]];
    for (let j = 0; j < len; j++) if (/[\p{L}\p{M}]/u.test(segs[si].text[st + j])) segs[si].mask.add(st + j);
  }
}
async function startMem(p) {
  const key = pkey(p);
  const rec = S.mem[key] || { b: p.b, c: p.c, v1: p.v1, v2: p.v2, whole: !!p.whole, level: 0, runs: 0, mastered: false, t: Date.now() };
  try {
    const verses = await getChapter(p.b, p.c);
    const segs = verses.slice(p.v1 - 1, p.v2).map((t, i) => ({ b: p.b, c: p.c, v: p.v1 + i, text: norm(t) }));
    const level = rec.mastered ? 7 : rec.level;
    buildMasks(segs, level, key);
    memCtx = { key, rec, level };
    $('#memHome').hidden = true; $('#memSession').hidden = false; $('#memResult').hidden = true; $('#memArea').hidden = false;
    $('#memLevel').innerHTML = level === 0 ? 'Copy it first' : `${Math.round(LEVELS[level] * 100)}% hidden · fill the blanks`;
    memT.load(segs, 0); memT.activate();
    setTitle(); window.scrollTo(0, 0); updateHint(); focusKbd();
  } catch (e) { toast(e.message); }
}
function onMemDone() {
  const { key, rec, level } = memCtx;
  let tot = 0, ok = 0, mTot = 0, mOk = 0, ms = 0;
  memT.segs.forEach(s => { if (!s.res) return; tot += s.res.total; ok += s.res.correct; mTot += s.res.mTot; mOk += s.res.mOk; ms += s.res.ms; });
  const acc = tot ? ok / tot : 0, bacc = mTot ? mOk / mTot : acc;
  record({ total: tot, correct: ok, ms, acc, wpm: Math.round((tot / 5) / (ms / 60000)) });
  let msg;
  if (acc >= 0.9 && bacc >= 0.95) {
    if (level >= 7) {
      rec.mastered = true; rec.level = 7;
      for (let v = rec.v1; v <= rec.v2; v++) S.memVerses[vkey(rec.b, rec.c, v)] = true;
      msg = '<span class="mem" style="font-weight:700">Memorized!</span> It now shines blue in My Bible.';
    } else { rec.level = level + 1; msg = `Nice. Next time ${Math.round(LEVELS[rec.level] * 100)}% of the words will be hidden.`; }
  } else if (bacc < 0.8 && level > 1) { rec.level = level - 1; msg = 'A few slipped — stepping back one level.'; }
  else msg = level === 0 ? 'Copy it once more without mistakes to start hiding words.' : 'Almost — try this level again.';
  rec.runs++; rec.t = Date.now(); S.mem[key] = rec; save(); updateMini();
  activeTyper = null; kbd.blur();
  const r = $('#memResult'); r.hidden = false;
  r.innerHTML = `<div class="card"><div class="stats" style="margin-top:0"><div><b>${Math.round(acc * 100)}%</b><span>accuracy</span></div><div><b>${mTot ? Math.round(bacc * 100) + '%' : '—'}</b><span>blanks right</span></div><div><b>${Math.round((tot / 5) / (ms / 60000))}</b><span>wpm</span></div></div>
    <p>${msg}</p>${levelBar(rec.mastered ? 7 : rec.level)}<div class="row" style="margin-top:14px"><button class="glass-btn is-primary" id="memAgain">${rec.mastered ? 'Practice again' : 'Next round'}</button><button class="glass-btn" id="memDone">Done</button></div></div>`;
  $('#memAgain').onclick = () => startMem(rec);
  $('#memDone').onclick = renderMemHome;
  r.scrollIntoView({ block: 'center', behavior: 'smooth' });
  updateHint();
}
$('#memBack').onclick = () => { kbd.blur(); renderMemHome(); };

// ---------------------------------------------------------------- PLAN tab
// Write the whole Bible in a set time. A plan is a list of months: [title, what it covers, streams].
// A stream is a list of books (a number = the whole book, [book, from, to] = some chapters). Each stream is
// spread evenly (by verses, whole chapters) over the month's days, so a month with three streams gives every
// day a bit of each, e.g. Genesis 4–5 · Matthew 2 · Psalm 1. Books always run start to finish across months.
// To add a plan, add an entry here: the key is its number of days.
const range = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const PS = 18;   // Psalms
const PLANS = {
  90: { name: '3 months', parts: [
    ['Law, Job & early history', 'Creation, the patriarchs, the Exodus and the Law, with Job, then Israel in the land.', [[...range(0, 4), 17, 5, 6, 7, 8, 9]]],
    ['Kings, Chronicles & poetry', 'The kings, exile and return, then Psalms and the wisdom books.', [[10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21]]],
    ['Prophets & New Testament', 'Isaiah to Malachi, then the whole New Testament.', [[...range(22, 38), ...range(39, 65)]]],
  ] },
  180: { name: '6 months', parts: [
    ['Genesis → Deuteronomy', 'Creation, covenant, law, and Israel’s early identity.', [range(0, 4)]],
    ['Historical books', 'Israel enters the land, rises, falls, and returns from exile.', [range(5, 16)]],
    ['Wisdom & poetry', 'Reflection, worship, and human experience.', [range(17, 21)]],
    ['Major prophets', 'Warning, hope, and future restoration.', [range(22, 26)]],
    ['Minor prophets & Gospels', 'The short prophetic books, then the life and ministry of Jesus.', [[...range(27, 38), ...range(39, 42)]]],
    ['Acts → Revelation', 'The early church, the letters, and the final vision.', [range(43, 65)]],
  ] },
  365: { name: '1 year', parts: [
    ['Genesis + early Matthew', 'Old Testament, New Testament and Psalms side by side all year.', [[0], [[39, 1, 15]], [[PS, 1, 10]]]],
    ['Exodus + finish Matthew', '', [[1], [[39, 16, 28]], [[PS, 11, 20]]]],
    ['Leviticus, Numbers + Mark', '', [[2, [3, 1, 20]], [40], [[PS, 21, 30]]]],
    ['Numbers, Deuteronomy + Luke', '', [[[3, 21, 36], 4], [[41, 1, 12]], [[PS, 31, 40]]]],
    ['Joshua, Judges + finish Luke', '', [[5, 6], [[41, 13, 24]], [[PS, 41, 50]]]],
    ['Ruth, Samuel + John', '', [[7, 8, 9], [42], [[PS, 51, 60]]]],
    ['Kings + Acts', '', [[10, 11], [43], [[PS, 61, 70]]]],
    ['Chronicles + Romans → Colossians', '', [[12, 13], range(44, 50), [[PS, 71, 80]]]],
    ['Ezra → Esther + Thessalonians → Hebrews', '', [[14, 15, 16], range(51, 57), [[PS, 81, 90]]]],
    ['Job + James → Jude', '', [[17], range(58, 64), [[PS, 91, 100]]]],
    ['Psalms, Proverbs, Ecclesiastes, Song of Solomon', '', [[[PS, 101, 150], 19, 20, 21]]],
    ['Isaiah → Revelation', 'All the prophets, and Revelation.', [range(22, 38), [65]]],
  ] },
};
const segOf = s => typeof s === 'number' ? [s, 1, KJV[s].length] : s;
const segLabel = ([b, a, z]) => a === 1 && z === KJV[b].length ? bname(b) : `${b === PS ? 'Psalms' : bname(b)} ${a}–${z}`;
function streamLabel(stream) {  // runs of 3+ whole consecutive books become "Romans – Colossians"
  const segs = stream.map(segOf), out = []; let i = 0;
  while (i < segs.length) {
    let j = i; const whole = s => s[1] === 1 && s[2] === KJV[s[0]].length;
    while (j + 1 < segs.length && whole(segs[j]) && whole(segs[j + 1]) && segs[j + 1][0] === segs[j][0] + 1) j++;
    out.push(j - i >= 2 ? `${bname(segs[i][0])} – ${bname(segs[j][0])}` : segs.slice(i, j + 1).map(segLabel).join(', '));
    i = j + 1;
  }
  return out.join(', ');
}
const planCache = {};
function planDays(len) {            // -> [{part, chs:[[b,c],...], verses}]
  if (planCache[len]) return planCache[len];
  const days = [], parts = PLANS[len].parts;
  parts.forEach(([, , streams], pi) => {
    const D = Math.round(len / parts.length * (pi + 1)) - Math.round(len / parts.length * pi);
    const mine = Array.from({ length: D }, () => ({ part: pi, chs: [], verses: 0 }));
    streams.forEach(stream => {
      const chs = []; stream.map(segOf).forEach(([b, a, z]) => { for (let c = a; c <= z; c++) chs.push([b, c, KJV[b][c - 1].length]); });
      const total = chs.reduce((s, x) => s + x[2], 0); let cum = 0;
      chs.forEach(([b, c, n]) => { const d = Math.min(D - 1, Math.floor((cum + n / 2) / total * D)); mine[d].chs.push([b, c]); mine[d].verses += n; cum += n; });
    });
    days.push(...mine);    // a day can be empty when a long chapter (Psalm 119) fills two days' share: a catch-up day
  });
  return (planCache[len] = days);
}
const chDone = (b, c) => isWritten(b, c, KJV[b][c - 1].length);
const dayDone = d => d.chs.every(([b, c]) => chDone(b, c));
const dayWritten = d => d.chs.reduce((a, [b, c]) => { const w = S.written[b]; if (!w) return a; if (w.done || c < w.c) return a + KJV[b][c - 1].length; return a + (c === w.c ? Math.min(w.v, KJV[b][c - 1].length) : 0); }, 0);
function dayLabel(d) {              // "Genesis 4–5 · Matthew 2 · Psalm 1"
  if (!d.chs.length) return 'Catch-up day';
  const out = []; let i = 0;
  while (i < d.chs.length) {
    let j = i; while (j + 1 < d.chs.length && d.chs[j + 1][0] === d.chs[i][0] && d.chs[j + 1][1] === d.chs[j][1] + 1) j++;
    const b = d.chs[i][0], a = d.chs[i][1], z = d.chs[j][1];
    out.push(a === z ? `${b === PS ? 'Psalm' : bname(b)} ${a}` : `${bname(b)} ${a}–${z}`);
    i = j + 1;
  }
  return out.join(' · ');
}
const dateNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(new Date(y, m - 1, d) / 864e5); };
const planToday = () => Math.min(S.plan.len, Math.max(1, dateNum(today()) - dateNum(S.plan.start) + 1));   // day number, 1-based
// Record finished days; called after every verse. Returns the newly finished day numbers.
function planCheck() {
  if (!S.plan) return [];
  const days = planDays(S.plan.len), fresh = [];
  days.forEach((d, i) => { if (d.chs.length && !S.plan.done[i + 1] && dayDone(d)) { S.plan.done[i + 1] = today(); fresh.push(i + 1); } });
  return fresh;
}
function planStreak() {             // calendar days in a row (ending today or yesterday) on which you finished a plan day
  if (!S.plan) return 0;
  const set = new Set(Object.values(S.plan.done).map(dateNum)); let d = dateNum(today()), n = 0;
  if (!set.has(d)) d--;
  while (set.has(d)) { n++; d--; }
  return n;
}
function planNextBook() {           // book holding the first unfinished chapter in plan order
  for (const d of planDays(S.plan.len)) for (const [b, c] of d.chs) if (!chDone(b, c)) return b;
  return null;
}
function fmtMin(m) { m = Math.round(m); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim(); }
function myWpm() { const T = S.totals; return T.ms > 60000 ? Math.round((T.chars / 5) / (T.ms / 60000)) : 40; }
function dayWords(d) { return d.chs.reduce((a, [b, c]) => { const p = bookWordPrefix(b); const end = p[c - 1][p[c - 1].length - 1]; const start = c > 1 ? p[c - 2][p[c - 2].length - 1] : 0; return a + end - start; }, 0); }

let planPick = null;                // plan length highlighted on the chooser
function renderPlan() {
  const box = $('#planHome'); setTitle();
  if (S.plan && !PLANS[S.plan.len]) S.plan = null;
  if (!S.plan) {
    const wpm = myWpm(), totalWords = KJV.reduce((a, _, b) => { const p = bookWordPrefix(b); const l = p[p.length - 1]; return a + l[l.length - 1]; }, 0);
    const pick = planPick && PLANS[planPick] ? planPick : Object.keys(PLANS)[0];
    box.innerHTML = `<div class="card"><div class="big" style="font-size:1.6rem">Write the whole Bible</div>
      <p class="muted" style="margin:6px 0 12px">Pick how long. Each day gets an even share, with a daily streak to keep you going.</p>
      <div class="chips">${Object.entries(PLANS).map(([len, p]) => `<button class="chip ${len === pick ? 'on' : ''}" data-pick="${len}">${p.name}</button>`).join('')}</div>
      <p class="small-print" style="margin:12px 0">On average about ${Math.round(BIBLE_TOTAL() / pick).toLocaleString()} verses (${(1189 / pick).toFixed(1)} chapters) a day · about ${fmtMin(totalWords / pick / wpm)} a day at ${wpm} wpm</p>
      <button class="glass-btn is-primary" id="planStart">Start the ${PLANS[pick].name} plan</button></div>
      ${PLANS[pick].parts.map(([name, about, streams], i) => `<div class="card plan-month"><span class="muted small-print">Month ${i + 1}</span><div style="font-weight:600;margin:2px 0 4px">${esc(name)}</div>${about ? `<p class="small-print" style="margin:0 0 6px">${esc(about)}</p>` : ''}<p class="small-print muted" style="margin:0">${streams.map(st => esc(streamLabel(st))).join('<br>')}</p></div>`).join('')}`;
    box.querySelectorAll('[data-pick]').forEach(el => el.onclick = () => { planPick = el.dataset.pick; renderPlan(); });
    $('#planStart').onclick = () => { S.plan = { len: +pick, start: today(), done: {} }; planCheck(); save(); renderPlan(); window.scrollTo(0, 0); };
    return;
  }
  const days = planDays(S.plan.len), n = planToday(), doneN = Object.keys(S.plan.done).length;
  const firstOpen = days.findIndex(d => !dayDone(d)) + 1;     // 0 = everything written
  if (!firstOpen) {
    box.innerHTML = `<div class="card"><div class="big">Finished</div><p class="muted">You wrote the whole Bible: ${PLANS[S.plan.len]} plan, started ${esc(S.plan.start)}.</p><button class="glass-btn" id="planEnd">Start a new plan</button></div>`;
    $('#planEnd').onclick = () => { S.plan = null; save(); renderPlan(); };
    return;
  }
  const behind = n - firstOpen, cur = days[firstOpen - 1];
  const status = behind > 0 ? `${behind} day${behind > 1 ? 's' : ''} behind` : behind < 0 ? `${-behind} day${behind < -1 ? 's' : ''} ahead` : 'On track';
  const allV = days.reduce((a, d) => a + d.verses, 0), wroteV = days.reduce((a, d) => a + dayWritten(d), 0), pct = wroteV / allV * 100;
  const todayV = dayWritten(cur);
  box.innerHTML = `
    <div class="card"><div class="row" style="justify-content:space-between;align-items:baseline"><div class="big" style="font-size:1.6rem">Day ${n} <span class="muted" style="font-size:1rem;font-weight:500">of ${S.plan.len}</span></div><span class="plan-status ${behind > 0 ? 'late' : ''}">${status}</span></div>
      <div class="bar" style="margin-top:12px"><i style="width:${pct}%"></i></div>
      <div class="stats"><div><b>${planStreak()}</b><span>day streak</span></div><div><b>${doneN}</b><span>days done</span></div><div><b>${pct < 1 && wroteV ? pct.toFixed(1) : Math.floor(pct)}%</b><span>complete</span></div></div></div>
    <div class="card"><span class="muted small-print">${firstOpen < n ? `Day ${firstOpen} (catch up)` : firstOpen > n ? `Day ${firstOpen} (ahead)` : "Today's writing"}</span>
      <div class="big" style="font-size:1.25rem;margin:4px 0 2px">${esc(dayLabel(cur))}</div>
      <span class="muted small-print">${todayV.toLocaleString()} of ${cur.verses.toLocaleString()} verses · about ${fmtMin(dayWords(cur) / myWpm())}</span>
      <div class="bar" style="margin:10px 0 14px"><i style="width:${todayV / cur.verses * 100}%"></i></div>
      <button class="glass-btn is-primary" id="planGo">${todayV ? 'Continue writing' : 'Start writing'}</button></div>
    <div class="list plan-days">${days.map((d, i) => {
      const dn = i + 1, done = dayDone(d);
      const head = i === 0 || days[i - 1].part !== d.part ? `<div class="plan-part">Month ${d.part + 1} · ${esc(PLANS[S.plan.len].parts[d.part][0])}</div>` : '';
      return `${head}<div class="item${dn === n ? ' today' : ''}" ${dn === n ? 'id="planTodayRow"' : ''}><span class="plan-dn">${dn}</span><span class="grow">${esc(dayLabel(d))}<small>${d.chs.length ? d.verses + ' verses' : 'Nothing new: catch up if you’re behind'}</small></span><span class="pct">${!d.chs.length ? '' : done ? '✓' : dn < n ? '<span class="err">missed</span>' : ''}</span></div>`;
    }).join('')}</div>
    <div class="row" style="margin:18px 0 8px"><button class="glass-btn small" id="planEnd">End plan</button></div>`;
  $('#planGo').onclick = () => { const b = planNextBook(); if (b != null) { S.cur = b; save(); } switchTab('type', true); if (matchMedia('(hover: hover)').matches) focusKbd(); };
  $('#planEnd').onclick = () => { if (confirm('End this plan? Your written verses stay; only the schedule and its streak are removed.')) { S.plan = null; save(); renderPlan(); } };
}

// ---------------------------------------------------------------- MAIN MENU tab
function nextRef(b) {               // where typing resumes in a book (this version), without loading text: "2 Chronicles 1:2"
  const w = page()[b];
  if (w && w.done) return null;
  if (!w) return `${bname(b)} 1:1`;
  return w.v < KJV[b][w.c - 1].length ? `${bname(b)} ${w.c}:${w.v + 1}` : w.c < chapterCount(b) ? `${bname(b)} ${w.c + 1}:1` : null;
}
function renderHome() {
  setTitle();
  const ref = nextRef(S.cur), pct = BOOKS.reduce((a, _, b) => a + bookWritten(b), 0) / BIBLE_TOTAL() * 100;
  const memOpen = Object.values(S.mem).filter(m => !m.mastered).length;
  let plan;
  if (S.plan && PLANS[S.plan.len]) {
    const days = planDays(S.plan.len), firstOpen = days.findIndex(d => !dayDone(d)) + 1;
    if (!firstOpen) plan = `<p class="muted" style="margin:4px 0 12px">You finished the ${PLANS[S.plan.len].name} plan.</p><button class="glass-btn" data-go="plan">See plan</button>`;
    else {
      const d = days[firstOpen - 1], w = dayWritten(d);
      plan = `<p class="muted small-print" style="margin:2px 0">Day ${planToday()} of ${S.plan.len} · ${planStreak()} day streak</p>
        <div style="font-weight:600;margin:6px 0 2px">${esc(dayLabel(d))}</div><span class="muted small-print">${w} of ${d.verses} verses</span>
        <div class="bar" style="margin:10px 0 14px"><i style="width:${w / d.verses * 100}%"></i></div>
        <div class="row"><button class="glass-btn is-primary" id="homePlanGo">Continue plan</button><button class="glass-btn" data-go="plan">See plan</button></div>`;
    }
  } else {
    plan = `<p class="muted" style="margin:4px 0 12px">Write the whole Bible in a set time, with a daily streak.</p>
      <div class="chips">${Object.entries(PLANS).map(([len, p]) => `<button class="chip" data-plan="${len}">${p.name}</button>`).join('')}</div>`;
  }
  $('#homeBody').innerHTML = `
    <div class="card"><span class="muted small-print">Continue writing</span>
      <div class="big" style="font-size:1.5rem;margin:4px 0 12px">${ref ? esc(ref) : `${esc(bname(S.cur))} ✓`}</div>
      <div class="row">${ref ? '<button class="glass-btn is-primary" data-go="type">Continue</button>' : ''}<button class="glass-btn" id="homeBooks">Choose a book</button></div></div>
    <div class="card"><span class="muted small-print">${S.plan ? `${PLANS[S.plan.len] ? PLANS[S.plan.len].name : ''} plan` : 'Plans'}</span>${S.plan ? plan : `<div style="font-weight:600;margin:4px 0 0">Choose a plan</div>${plan}`}</div>
    <div class="card"><span class="muted small-print">Memorize</span>
      <p class="muted" style="margin:4px 0 12px">${memOpen ? `${memOpen} passage${memOpen > 1 ? 's' : ''} in progress` : 'Learn verses by heart, a few words hidden at a time.'}</p>
      <button class="glass-btn" data-go="mem">${memOpen ? 'Keep memorizing' : 'Start memorizing'}</button></div>
    <div class="card"><div class="stats" style="margin-top:0"><div><b>${wordsWritten().toLocaleString()}</b><span>words written</span></div><div><b>${pct && pct < 1 ? pct.toFixed(2) : Math.floor(pct)}%</b><span>of the Bible</span></div><div><b>${streak()}</b><span>day streak</span></div></div></div>`;
  const body = $('#homeBody');
  body.querySelectorAll('[data-go]').forEach(el => el.onclick = () => {
    switchTab(el.dataset.go, el.dataset.go === 'type');
    if (el.dataset.go === 'type' && matchMedia('(hover: hover)').matches) focusKbd();   // desktop: type right away
  });
  body.querySelectorAll('[data-plan]').forEach(el => el.onclick = () => { planPick = el.dataset.plan; switchTab('plan'); });
  $('#homeBooks').onclick = openBooks;
  const pg = $('#homePlanGo'); if (pg) pg.onclick = () => { const b = planNextBook(); if (b != null) { S.cur = b; save(); } switchTab('type', true); };
}

// Opening screen → Main Menu: the splash logo glides up and shrinks into the menu's logo, the black fades away,
// then the menu fades in underneath. Anywhere else (sign-in screen showing, another tab) it simply fades out.
function endIntro() {
  const intro = $('#intro'), art = intro.querySelector('.intro-art'), logo = $('.home-logo'), body = $('#homeBody');
  const done = () => { intro.remove(); logo.classList.remove('waiting'); body.classList.remove('waiting'); placeWordTag(); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tab !== 'home' || !$('#gate').hidden || reduce) { intro.classList.add('out'); setTimeout(done, 700); return; }
  window.scrollTo(0, 0);
  logo.classList.add('waiting'); body.classList.add('waiting');
  const s = art.getBoundingClientRect(), t = logo.querySelector('.home-art').getBoundingClientRect();
  const dx = (t.left + t.width / 2) - (s.left + s.width / 2), dy = (t.top + t.height / 2) - (s.top + s.height / 2);
  intro.classList.add('fly');
  art.style.transform = `translate(${dx}px, ${dy}px) scale(${t.width / s.width})`;
  setTimeout(() => { body.classList.remove('waiting'); body.classList.add('fade-in'); }, 650);   // menu fades in as the logo lands
  setTimeout(done, 950);
  setTimeout(() => body.classList.remove('fade-in'), 1500);
}

// ---------------------------------------------------------------- MY BIBLE tab
function renderMyHome() {
  $('#myBook').hidden = true; $('#myHome').hidden = false;
  const total = BIBLE_TOTAL(); let written = 0, chs = 0, books = 0;
  BOOKS.forEach((_, b) => { written += bookWritten(b); chs += chaptersDone(b); if (S.written[b] && S.written[b].done) books++; });
  const memN = Object.keys(S.memVerses).length, T = S.totals;
  const wpm = T.ms ? Math.round((T.chars / 5) / (T.ms / 60000)) : 0, acc = T.chars ? Math.round(T.correct / T.chars * 100) : 0;
  const pct = written / total * 100;
  $('#myHome').innerHTML = `
    <div class="card"><div class="big">${written && pct < 0.01 ? '&lt;0.01' : pct < 1 && written ? pct.toFixed(2) : pct.toFixed(1)}%</div><span class="muted">of the Bible written by you</span>
      <div class="bar" style="margin-top:12px"><i style="width:${pct}%"></i></div>
      <div class="stats"><div><b>${written.toLocaleString()}</b><span>verses</span></div><div><b>${chs}</b><span>chapters</span></div><div><b>${books}</b><span>books</span></div>
      <div><b>${wpm || '—'}</b><span>avg wpm</span></div><div><b>${acc ? acc + '%' : '—'}</b><span>accuracy</span></div><div><b>${streak()}</b><span>day streak</span></div></div>
      ${memN ? `<p class="muted" style="margin:12px 0 0"><span class="mem" style="font-weight:600">${memN} verse${memN > 1 ? 's' : ''} memorized</span></p>` : ''}</div>
    <div class="list">${BOOKS.map((bk, i) => {
      const pg = page(), p = bookWritten(i, pg) / bookTotal(i); const hasMem = Object.keys(S.memVerses).some(k => k.startsWith(i + '.'));
      return `<button class="item" data-b="${i}"><span class="grow">${esc(bk[1])}<div class="bar" style="margin-top:6px"><i style="width:${(p * 100).toFixed(1)}%"></i></div></span><span class="pct">${hasMem ? '<span class="mem">●</span> ' : ''}${p ? Math.max(1, Math.floor(p * 100)) + '%' : ''}${pg[i] && pg[i].done ? ' ✓' : ''}</span></button>`;
    }).join('')}</div>`;
  $('#myHome').querySelectorAll('.item').forEach(el => el.onclick = () => renderMyBook(+el.dataset.b));
  setTitle();
}
let myBookB = null;
async function renderMyBook(b) {
  myBookB = b;
  $('#myHome').hidden = true; const box = $('#myBook'); box.hidden = false;
  const pg = page(), w = pg[b];   // only what you wrote in this version
  box.innerHTML = `<div class="wrap sessbar"><button class="glass-btn small" id="myBack">All books</button><button class="glass-btn small is-primary" id="myCont">${w ? (w.done ? 'Book complete' : 'Continue writing') : 'Start this book'}</button></div><div class="page" id="myPage"><p class="muted">Loading…</p></div>`;
  $('#myBack').onclick = renderMyHome;
  $('#myCont').onclick = () => { S.cur = b; save(); switchTab('type', true); };
  if (w && w.done) $('#myCont').disabled = true;
  setTitle(); window.scrollTo(0, 0);
  let h = '';
  for (let c = 1; c <= chapterCount(b); c++) {
    const n = KJV[b][c - 1].length, show = [];
    for (let v = 1; v <= n; v++) if (isWritten(b, c, v, pg) || S.memVerses[vkey(b, c, v)]) show.push(v);
    h += `<div class="ch">Chapter ${c}</div>`;
    if (!show.length) { h += '<div class="blankpage"></div>'; continue; }
    const text = await getChapterQuiet(b, c);
    h += '<p style="margin:0">' + show.map(v => {
      const k = vkey(b, c, v); const t = norm(text[v - 1] || KJV[b][c - 1][v - 1]);
      return `<span class="v${verseCls(b, c, v)}" data-k="${k}"><sup>${v}</sup><span class="t${S.memVerses[k] ? ' mem' : ''}">${esc(t)}</span>${noteDot(k)}</span> `;
    }).join('') + '</p>';
    if (myBookB !== b) return;
  }
  $('#myPage').innerHTML = h;
}
// Tap a verse on your page → continue writing that book where you left off.
attachHold($('#myBook'), el => { if (el && myBookB != null) { S.cur = myBookB; save(); switchTab('type', true); } });

// ---------------------------------------------------------------- NOTES tab
let notesMode = 'notes';
async function renderNotes() {
  const keys = (notesMode === 'notes' ? Object.keys(S.notes) : Object.keys(S.hl)).sort(keyCmp);
  let items = '';
  for (const k of keys) {
    const [b, c, v] = parseKey(k);
    const t = norm((await getChapterQuiet(b, c))[v - 1] || '');
    items += `<button class="item" data-k="${k}"><span class="grow"><b class="${S.hl[k] ? 'hl-' + S.hl[k] : ''}" style="border-radius:4px;padding:0 3px">${esc(keyRef(k))}</b>
      <small>${esc(notesMode === 'notes' ? S.notes[k] : t).slice(0, 140)}</small></span></button>`;
  }
  $('#notesHome').innerHTML = `<div class="chips" style="margin:6px 0 10px"><button class="chip ${notesMode === 'notes' ? 'on' : ''}" data-m="notes">Notes</button><button class="chip ${notesMode === 'hl' ? 'on' : ''}" data-m="hl">Highlights</button></div>
    ${keys.length ? `<div class="list">${items}</div>` : `<p class="empty">${notesMode === 'notes' ? 'No notes yet.<br>Press and hold a verse for 1½ seconds to write one.' : 'No highlights yet.<br>Press and hold a verse for ½ second, then let go.'}</p>`}`;
  $('#notesHome').querySelectorAll('.chip').forEach(el => el.onclick = () => { notesMode = el.dataset.m; renderNotes(); });
  $('#notesHome').querySelectorAll('.item').forEach(el => el.onclick = () => openNote(el.dataset.k));
  setTitle();
}
let noteKey = null;
async function openNote(k) {
  noteKey = k; kbd.blur();
  const [b, c, v] = parseKey(k);
  $('#noteRef').textContent = keyRef(k);
  $('#noteVerse').textContent = norm((await getChapterQuiet(b, c))[v - 1] || '');
  $('#noteText').value = S.notes[k] || '';
  renderNoteColors();
  openPanel('#note');
}
function renderNoteColors() {
  const k = noteKey, colors = { none: 'transparent', yellow: 'rgb(255 214 10 / .6)', green: 'rgb(52 199 89 / .5)', pink: 'rgb(255 55 95 / .45)' };
  $('#noteColors').innerHTML = Object.entries(colors).map(([n, col]) => `<button class="swatch ${(S.hl[k] || 'none') === n ? 'on' : ''}" data-c="${n}" style="background:${col}" aria-label="${n}"></button>`).join('');
  $('#noteColors').querySelectorAll('.swatch').forEach(el => el.onclick = () => {
    if (el.dataset.c === 'none') delete S.hl[k]; else S.hl[k] = el.dataset.c;
    save(); refreshVerse(k); renderNoteColors();
  });
}
$('#noteText').addEventListener('input', e => {
  const t = e.target.value; if (t.trim()) S.notes[noteKey] = t; else delete S.notes[noteKey];
  save(); refreshVerse(noteKey);
});

// ---------------------------------------------------------------- accounts & sync (Supabase, username + password)
// Talks to Supabase's REST endpoints directly with fetch (no library). The whole progress state is one
// JSON row per account; Row Level Security on the server keeps each row private (supabase/setup.sql).
const AUTH_KEY = 'bibletyper.auth';
let auth = (() => { try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; } })();
let syncState = { busy: false, again: false, timer: 0, msg: '' };
const cloudOn = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);
const cleanName = u => String(u || '').trim().toLowerCase();
const loginId = u => `${cleanName(u)}@${CONFIG.usernameDomain || 'example.com'}`;

async function sb(path, { method = 'GET', body, token, headers = {} } = {}) {
  let r;
  try {
    r = await fetch(CONFIG.supabaseUrl.replace(/\/+$/, '') + path, {
      method, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { apikey: CONFIG.supabaseAnonKey, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers },
    });
  } catch (e) { throw new Error("Couldn't reach the server. Check your connection."); }
  const txt = await r.text(); let j = null;
  try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
  if (!r.ok) {
    const raw = (j && (j.msg || j.error_description || j.message || j.error)) || `Server error ${r.status}`;
    const e = new Error(/invalid login/i.test(raw) ? 'Wrong username or password.'
      : /already (registered|exists)/i.test(raw) ? 'That username is taken.'
      : /password/i.test(raw) && /(short|least|weak)/i.test(raw) ? 'Password is too short or too weak.'
      : raw);
    e.status = r.status; throw e;
  }
  return j;
}
function setAuth(d, username) {
  auth = { username, userId: d.user.id, access: d.access_token, refresh: d.refresh_token, exp: Date.now() + ((d.expires_in || 3600) - 60) * 1000 };
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}
function clearAuth() { auth = null; localStorage.removeItem(AUTH_KEY); }
async function accessToken() {
  if (!auth) throw new Error('Not signed in');
  if (Date.now() > auth.exp) {
    try { setAuth(await sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: auth.refresh } }), auth.username); }
    catch (e) { if (e.status === 400 || e.status === 401) { clearAuth(); renderMenuIfOpen(); showGate(); throw new Error('Signed out. Please sign in again.'); } throw e; }
  }
  return auth.access;
}
function checkCreds(u, p) {
  if (!/^[a-z0-9_]{3,20}$/.test(cleanName(u))) throw new Error('Username: 3–20 letters, numbers or _');
  if (String(p || '').length < 8) throw new Error('Password: at least 8 characters');
}
async function signUp(u, p) {
  checkCreds(u, p);
  const d = await sb('/auth/v1/signup', { method: 'POST', body: { email: loginId(u), password: p, data: { username: cleanName(u) } } });
  if (!d || !d.access_token) throw new Error('Account made, but the server wants email confirmation. Turn off "Confirm email" in Supabase.');
  setAuth(d, cleanName(u));
  await syncNow(true);
}
async function signIn(u, p) {
  checkCreds(u, p);
  setAuth(await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: loginId(u), password: p } }), cleanName(u));
  await syncNow(true);
}
// Signing out saves first, then clears this device so the next person starts fresh.
async function signOut() {
  try { await syncNow(); await sb('/auth/v1/logout', { method: 'POST', token: auth.access }); } catch (e) {}
  clearAuth(); resetLocal(); gateMode = 'in'; showGate();
}
async function deleteAccount() {
  await sb('/rest/v1/rpc/delete_user', { method: 'POST', token: await accessToken(), body: {} });
  clearAuth(); resetLocal(); gateMode = 'in'; showGate();
}
function resetLocal() {
  const keep = { settings: { ...S.settings }, installed: S.installed, licensed: S.licensed };
  S = { ...structuredClone(DEFAULTS), ...keep, modAt: 0 }; saveQuiet();
  typeCtx = null; memCtx = null; refreshCurrentTab(true); updateMini();
}

// Merge two progress states: typing positions and memorized verses only ever move forward;
// notes, highlights and settings come from whichever side changed most recently.
function mergeState(local, remote) {
  if (!remote || typeof remote !== 'object') return local;
  const newer = (remote.modAt || 0) >= (local.modAt || 0) ? remote : local;   // tie → the account's copy wins
  const out = { ...structuredClone(DEFAULTS), ...newer };
  // each version's page moves forward on its own; the "any version" progress is rebuilt from them
  const lw = pagesOf(local), rw = pagesOf(remote); out.wv = {};
  for (const v of new Set([...Object.keys(lw), ...Object.keys(rw)])) {
    const o = { ...(rw[v] || {}) };
    for (const [b, w] of Object.entries(lw[v] || {})) if (aheadOf(w, o[b])) o[b] = w;
    out.wv[v] = o;
  }
  rebuildWritten(out);
  out.mem = { ...(remote.mem || {}) };
  for (const [k, m] of Object.entries(local.mem || {})) {
    const o = out.mem[k];
    if (!o || (m.mastered && !o.mastered) || (m.mastered === o.mastered && (m.level > o.level || (m.level === o.level && m.t > o.t)))) out.mem[k] = m;
  }
  out.memVerses = { ...(remote.memVerses || {}), ...(local.memVerses || {}) };
  out.days = [...new Set([...(remote.days || []), ...(local.days || [])])].sort().slice(-400);
  const rt = remote.totals || {}, lt = local.totals || {};
  out.totals = (rt.verses || 0) > (lt.verses || 0) ? { ...DEFAULTS.totals, ...rt } : { ...DEFAULTS.totals, ...lt };
  out.hl = { ...(newer.hl || {}) }; out.notes = { ...(newer.notes || {}) };
  out.plan = newer.plan ? structuredClone(newer.plan) : null;      // same plan on both sides: keep every finished day
  const other = newer === remote ? local : remote;
  if (out.plan && other.plan && other.plan.len === out.plan.len && other.plan.start === out.plan.start) out.plan.done = { ...other.plan.done, ...out.plan.done };
  out.settings = { ...DEFAULTS.settings, ...(newer.settings || {}), apiKey: local.settings.apiKey };
  out.installed = local.installed || [];                       // downloads live on each device
  const lic = [...(local.licensed || [])];
  (remote.licensed || []).forEach(l => { if (!lic.some(x => x.id === l.id)) lic.push(l); });
  out.licensed = lic;
  if (!out.installed.includes(out.settings.version) && !out.settings.version.startsWith('api:') && out.settings.version !== 'KJV') out.settings.version = 'KJV';
  out.modAt = Math.max(local.modAt || 0, remote.modAt || 0);
  return out;
}
function forCloud(s) { const c = structuredClone(s); c.settings = { ...c.settings, apiKey: '' }; delete c.syncedAt; return c; }

// Pull → merge → push. Runs after sign-in, on app open, when the app comes back to the front,
// and a few seconds after any change.
async function syncNow(initial) {
  if (!auth || !cloudOn()) return;
  if (syncState.busy) { syncState.again = true; return; }
  syncState.busy = true; clearTimeout(syncState.timer);
  try {
    const t = await accessToken();
    const rows = await sb(`/rest/v1/progress?user_id=eq.${auth.userId}&select=data`, { token: t });
    const before = JSON.stringify(forCloud(S));
    if (rows && rows[0]) S = mergeState(S, rows[0].data);
    const changedHere = JSON.stringify(forCloud(S)) !== before;
    await sb('/rest/v1/progress?on_conflict=user_id', {
      method: 'POST', token: t, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: auth.userId, data: forCloud(S), updated_at: new Date().toISOString() },
    });
    S.syncedAt = Date.now(); saveQuiet(); syncState.msg = '';
    if (changedHere || initial) {
      applySettings(); updateMini();
      if (document.activeElement !== kbd) { typeCtx = typeCtx && { ...typeCtx, sig: '' }; refreshCurrentTab(true); }
    }
  } catch (e) { syncState.msg = e.message; if (initial) throw e; }
  finally {
    syncState.busy = false; renderMenuIfOpen();
    if (syncState.again) { syncState.again = false; scheduleSync(); }
  }
}
function scheduleSync() { if (!auth || !cloudOn()) return; clearTimeout(syncState.timer); syncState.timer = setTimeout(syncNow, 6000); }
function flushSync() { if (syncState.timer) { clearTimeout(syncState.timer); syncNow(); } }
function renderMenuIfOpen() { if ($('#menu').classList.contains('open') && !$('#menu').contains(document.activeElement)) renderMenu(); }
function ago(t) { if (!t) return 'not yet'; const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : new Date(t).toLocaleDateString(); }

function accountHtml() {
  if (!cloudOn()) return `<h3>Account</h3><p class="small-print">Sign-in turns on once the app is connected to its server (see STORE.md → Accounts).</p>`;
  if (auth) return `<h3>Account</h3>
    <div class="card" style="margin-top:0"><b>${esc(auth.username)}</b><br><span class="muted">${syncState.msg ? `<span class="err">${esc(syncState.msg)}</span>` : `Progress saved ${ago(S.syncedAt)}`}</span>
    <div class="row" style="margin-top:12px"><button class="glass-btn small" id="accSync">Sync now</button><button class="glass-btn small" id="accOut">Sign out</button></div></div>
    <button class="chip" id="accDel" style="font-size:.8rem">Delete account</button>`;
  return `<h3>Account</h3>
    <p class="small-print">Sign in to keep your progress safe and pick up on any device.</p>
    <input type="text" id="accUser" placeholder="Username" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-bottom:8px">
    <input type="password" id="accPass" placeholder="Password" autocomplete="current-password">
    <p class="small-print err" id="accErr" hidden></p>
    <div class="row" style="margin-top:10px"><button class="glass-btn small is-primary" id="accIn">Sign in</button><button class="glass-btn small" id="accNew">Create account</button></div>
    <p class="small-print" style="margin-top:8px">There's no email, so keep your password somewhere safe. It can't be reset.</p>`;
}
function bindAccount() {
  const run = async (btn, fn) => {
    const err = $('#accErr'); if (err) err.hidden = true;
    btn.disabled = true; const label = btn.textContent; btn.textContent = '…';
    try { await fn(); renderMenu(); }
    catch (e) { btn.disabled = false; btn.textContent = label; if (err) { err.textContent = e.message; err.hidden = false; } else toast(e.message); }
  };
  const u = () => $('#accUser').value, p = () => $('#accPass').value;
  if ($('#accIn')) {
    $('#accIn').onclick = e => run(e.target, async () => { await signIn(u(), p()); toast(`Signed in as ${auth.username}`); });
    $('#accNew').onclick = e => run(e.target, async () => { await signUp(u(), p()); toast(`Welcome, ${auth.username}`); });
    $('#accPass').onkeydown = e => { if (e.key === 'Enter') $('#accIn').click(); };
  }
  if ($('#accSync')) {
    $('#accSync').onclick = e => run(e.target, async () => { await syncNow(true); toast('Progress saved'); });
    $('#accOut').onclick = e => run(e.target, async () => { await signOut(); toast('Signed out'); });
    $('#accDel').onclick = e => {
      if (!confirm(`Delete the account "${auth.username}" and all its saved progress? This can't be undone.`)) return;
      run(e.target, async () => { await deleteAccount(); toast('Account deleted'); });
    };
  }
}

// Sign-in screen in front of the app. Required whenever accounts are switched on in config.js.
let gateMode = 'in';
function showGate() {
  const need = cloudOn() && !auth;
  $('#gate').hidden = !need;
  if (need) { kbd.blur(); closeAll(); setGateMode(gateMode); }
  updateHint();
}
function setGateMode(m) {
  gateMode = m; const up = m === 'up';
  $('#gateTitle').textContent = up ? 'Create account' : 'Sign in';
  $('#gateSub').textContent = up ? 'Pick a username and password. Your progress is saved to this account.' : 'Sign in to save your progress.';
  $('#gGo').textContent = up ? 'Create account' : 'Sign in';
  $('#gSwitch').textContent = up ? 'Have an account? Sign in' : 'New here? Create an account';
  $('#gPass2').hidden = !up; $('#gNote').hidden = !up;
  $('#gPass').autocomplete = up ? 'new-password' : 'current-password';
  $('#gErr').hidden = true;
}
$('#gSwitch').onclick = () => setGateMode(gateMode === 'in' ? 'up' : 'in');
$('#gateForm').onsubmit = async e => {
  e.preventDefault();
  const btn = $('#gGo'), err = $('#gErr'), label = btn.textContent;
  err.hidden = true; btn.disabled = true; btn.textContent = '…';
  try {
    const u = $('#gUser').value, p = $('#gPass').value;
    if (gateMode === 'up') {
      if (p !== $('#gPass2').value) throw new Error("Passwords don't match.");
      await signUp(u, p); toast(`Welcome, ${auth.username}`);
    } else { await signIn(u, p); toast(`Signed in as ${auth.username}`); }
    $('#gPass').value = $('#gPass2').value = '';
    showGate();
    if (matchMedia('(hover: hover)').matches && tab === 'type') focusKbd();
  } catch (x) { err.textContent = x.message; err.hidden = false; }
  finally { btn.disabled = false; btn.textContent = label; }
};

// ---------------------------------------------------------------- settings menu (☰)
function applySettings() {
  const s = S.settings, root = document.documentElement;
  root.dataset.theme = s.theme;
  root.style.setProperty('--font', FONTS[s.font][1]);
  root.style.setProperty('--size', s.size + 'px');
  $('meta[name=theme-color]').content = THEMES[s.theme][1];
}
function renderMenu() {
  const s = S.settings;
  const versions = [['KJV', 'King James Version', 'Built in'], ...S.installed.map(id => [id, FREE[id].name, 'Downloaded']), ...S.licensed.map(l => ['api:' + l.id, l.name, l.abbr + ' · API.Bible'])];
  $('#menuBody').innerHTML = `
    ${accountHtml()}
    <h3>Version</h3>
    <div class="list">${versions.map(([id, name, sub]) => `<button class="item" data-ver="${id}"><span class="radio ${s.version === id ? 'on' : ''}"></span><span class="grow">${esc(name)}<small>${esc(sub)}</small></span></button>`).join('')}</div>
    <h3>Download free versions</h3>
    ${CATALOG.map(([lang, list]) => `<details class="lang"${list.some(([id]) => S.installed.includes(id)) ? ' open' : ''}><summary>${esc(lang)}<span class="pct">${list.length}</span></summary>
      <div class="list">${list.map(([id]) => { const f = FREE[id], have = S.installed.includes(id); return `<div class="item"><span class="grow">${esc(f.name)}<small id="dl-${id}">${have ? 'On this device' : `${f.credit ? 'CC BY-SA' : 'Public domain'} · about ${Math.max(1, Math.round(f.size / 1e6))} MB`}</small></span>${have ? `<button class="glass-btn small" data-del="${id}">Remove</button>` : `<button class="glass-btn small" data-dl="${id}">Get</button>`}</div>`; }).join('')}</div></details>`).join('')}
    <h3>NKJV, NASB &amp; licensed versions</h3>
    <p class="small-print">The New King James Version (Thomas Nelson) and the New American Standard Bible (Lockman Foundation) are copyrighted, so they can't be built into the app. You can still use them legally through API.Bible: create a free account at <b>api.bible</b>, copy your API key, paste it here, then tap Find versions. Chapters you open are saved on this phone for offline use.</p>
    <input type="password" id="apiKey" placeholder="${CONFIG.apiBibleKey ? 'Included with the app (optional: your own key)' : 'API.Bible key'}" value="${esc(s.apiKey)}" autocomplete="off">
    <div class="row" style="margin-top:10px"><button class="glass-btn small" id="apiFind">Find versions</button></div>
    <div id="apiList"></div>
    <h3>Font</h3>
    <div class="chips">${Object.entries(FONTS).map(([id, f]) => `<button class="chip ${s.font === id ? 'on' : ''}" data-font="${id}" style="font-family:${f[1]}">${f[0]}</button>`).join('')}</div>
    <div class="row" style="margin-top:14px;flex-wrap:nowrap"><span class="muted">A</span><input type="range" id="size" min="15" max="30" value="${s.size}"><span style="font-size:1.3rem">A</span></div>
    <p class="preview">In the beginning God created the heaven and the earth.</p>
    <h3>Theme</h3>
    <div class="chips">${Object.entries(THEMES).map(([id, t]) => `<button class="chip ${s.theme === id ? 'on' : ''}" data-theme="${id}">${t[0]}</button>`).join('')}</div>
    <h3>Your data</h3>
    <p class="small-print">Everything is stored only on this device. Back it up now and then.</p>
    <div class="row"><button class="glass-btn small" id="exp">Export backup</button><label class="glass-btn small" style="display:inline-block">Import<input type="file" id="imp" accept="application/json" hidden></label></div>
    <p class="small-print" style="margin-top:24px">KJV and most free versions: public domain, from scrollmapper/bible_databases and getBible.net. Indian Revised Version (Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Punjabi) © Bridge Connectivity Solutions, licensed CC BY-SA 4.0, from eBible.org; cross-reference notes removed for typing. <a href="privacy.html" style="color:inherit">Privacy</a></p>`;
  const body = $('#menuBody');
  body.querySelectorAll('[data-ver]').forEach(el => el.onclick = () => setVersion(el.dataset.ver));
  body.querySelectorAll('[data-font]').forEach(el => el.onclick = () => { s.font = el.dataset.font; save(); applySettings(); renderMenu(); });
  body.querySelectorAll('[data-theme]').forEach(el => el.onclick = () => { s.theme = el.dataset.theme; save(); applySettings(); renderMenu(); });
  $('#size').oninput = e => { s.size = +e.target.value; save(); applySettings(); };
  body.querySelectorAll('[data-dl]').forEach(el => el.onclick = async () => {
    const id = el.dataset.dl; el.disabled = true; const lab = $('#dl-' + id);
    try { await downloadFree(id, p => lab.textContent = `Downloading… ${Math.round(p * 100)}%`); toast(`${FREE[id].short} ready offline`); renderMenu(); }
    catch (e) { lab.textContent = e.message; el.disabled = false; }
  });
  body.querySelectorAll('[data-del]').forEach(el => el.onclick = async () => {
    const id = el.dataset.del; await idb.del('ver:' + id); delete loaded[id];
    S.installed = S.installed.filter(x => x !== id); if (s.version === id) s.version = 'KJV';
    save(); renderMenu(); refreshCurrentTab(true);
  });
  $('#apiKey').onchange = e => { s.apiKey = e.target.value.trim(); save(); };
  $('#apiFind').onclick = findApiVersions;
  bindAccount();
  $('#exp').onclick = () => {
    const data = { ...S, settings: { ...S.settings, apiKey: '' } };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = `write-the-word-backup-${today()}.json`; a.click();
  };
  $('#imp').onchange = async e => {
    try { const d = JSON.parse(await e.target.files[0].text()); const key = S.settings.apiKey; S = { ...structuredClone(DEFAULTS), ...d }; S.settings.apiKey = key; save(); applySettings(); renderMenu(); refreshCurrentTab(true); toast('Backup restored'); }
    catch (err) { toast('That file is not a Write the Word backup'); }
  };
}
async function findApiVersions() {
  S.settings.apiKey = $('#apiKey').value.trim(); save();
  const box = $('#apiList'); box.innerHTML = '<p class="muted">Looking…</p>';
  try {
    const list = (await apiFetch('/bibles?language=eng')).map(x => ({ id: x.id, abbr: x.abbreviationLocal || x.abbreviation, name: x.nameLocal || x.name }));
    const rank = x => /^NKJV$/i.test(x.abbr) ? 2 : NASB_RE.test(x.abbr) ? 1 : 0;
    list.sort((a, b) => (rank(b) - rank(a)) || a.name.localeCompare(b.name));
    const missing = [list.some(x => rank(x) === 2) ? '' : 'New King James Version', list.some(x => rank(x) === 1) ? '' : 'New American Standard Bible'].filter(Boolean);
    box.innerHTML = `${missing.length ? `<p class="small-print err">Not enabled for this key yet: ${missing.join(', ')}. In your API.Bible dashboard, request access to it, then tap Find versions again.</p>` : ''}
      <div class="list">${list.map(x => `<div class="item"><span class="grow">${esc(x.name)}<small>${esc(x.abbr)}</small></span>${S.licensed.some(l => l.id === x.id) ? '<span class="pct">Added</span>' : `<button class="glass-btn small" data-add="${esc(x.id)}">Add</button>`}</div>`).join('')}</div>`;
    box.querySelectorAll('[data-add]').forEach(el => el.onclick = () => {
      const x = list.find(l => l.id === el.dataset.add); S.licensed.push(x); save(); setVersion('api:' + x.id); renderMenu();
    });
  } catch (e) { box.innerHTML = `<p class="small-print err">${esc(e.message)}</p>`; }
}
function setVersion(id) {
  S.settings.version = id; save();
  if ($('#menu').classList.contains('open')) renderMenu();
  refreshCurrentTab(true); setTitle();
}

// ---------------------------------------------------------------- panels / tabs
function openPanel(sel) { closeAll(true); $(sel).classList.add('open'); $('#scrim').classList.add('on'); kbd.blur(); }
function closeAll(keepScrim) {
  ['#menu', '#note', '#sheet'].forEach(s => $(s).classList.remove('open'));
  if (!keepScrim) $('#scrim').classList.remove('on');
  if (tab === 'notes' && noteKey) renderNotes();
}
$('#scrim').onclick = () => closeAll();
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeAll());
$('#menuBtn').onclick = () => { renderMenu(); openPanel('#menu'); };
$('#title').onclick = () => { if (tab === 'type') openBooks(); };

let tab = 'home';
function setTitle() {
  const rtl = verInfo(S.settings.version).rtl ? 'rtl' : 'ltr';   // Hebrew, Arabic read right to left
  ['#typeArea', '#memArea'].forEach(s => $(s).dir = rtl);
  if (tab !== 'type') $('#wordTag').hidden = true; else requestAnimationFrame(placeWordTag);
  const t = $('#title'); t.classList.toggle('pick', tab === 'type');
  if (tab === 'type') t.textContent = typeCtx ? `${bname(typeCtx.b)} ${typeCtx.c}` : bname(S.cur);
  else if (tab === 'mem') t.textContent = memCtx ? pref(memCtx.rec) : 'Memorize';
  else if (tab === 'my') t.textContent = !$('#myBook').hidden && myBookB != null ? bname(myBookB) : 'My Bible';
  else if (tab === 'home') t.textContent = '';   // the logo below says it
  else if (tab === 'plan') t.textContent = S.plan && PLANS[S.plan.len] ? `${PLANS[S.plan.len].name} plan` : 'Plan';
  else t.textContent = 'Notes';
  const v = versionLabel(S.settings.version);
  if (tab === 'type' || tab === 'mem') t.textContent += ` · ${v}`;
}
function switchTab(name, force) {
  tab = name; kbd.blur();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== 'view-' + name);
  window.scrollTo(0, 0);
  refreshCurrentTab(force);
}
function refreshCurrentTab(force) {
  if (tab === 'type') showType(force);
  else if (tab === 'mem') { if (!memCtx || force) renderMemHome(); else { memT.activate(); setTitle(); } }
  else if (tab === 'my') { if (!$('#myBook').hidden && myBookB != null && !force) renderMyBook(myBookB); else renderMyHome(); }
  else if (tab === 'plan') renderPlan();
  else if (tab === 'home') renderHome();
  else renderNotes();
  updateHint();
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
// Keep the line you're typing visible when the phone keyboard opens.
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (document.activeElement === kbd && activeTyper) activeTyper.scrollCur(false); });

// ---------------------------------------------------------------- start
(async function init() {
  applySettings();
  try { KJV = await loadVersion('KJV'); }
  catch (e) { document.body.innerHTML = '<p style="padding:40px">Could not load the Bible text.</p>'; return; }
  if (S.settings.version !== 'KJV' && !S.settings.version.startsWith('api:') && !S.installed.includes(S.settings.version)) S.settings.version = 'KJV';
  updateMini();
  switchTab('home');                           // opens on the Main Menu
  showGate();                                 // accounts on + not signed in → sign-in screen first
  if (auth) syncNow();                         // signed in: pull progress from other devices
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && auth) syncNow(); else if (auth) flushSync(); });
  // fade out the opening screen
  setTimeout(endIntro, 2000);
  // Offline cache for the web version (the store apps already ship every file inside the app).
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !isNative()) {
    // a new version took over just after opening: reload once so it shows straight away
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && performance.now() < 10000) location.reload(); });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  // Published app with a built-in API.Bible key: add NKJV and NASB automatically.
  if (CONFIG.apiBibleKey && !S.autoAdded) {
    apiFetch('/bibles?language=eng').then(list => {
      const ab = x => x.abbreviationLocal || x.abbreviation;
      [list.find(x => /^NKJV$/i.test(ab(x))), list.find(x => NASB_RE.test(ab(x)))].forEach(x => {
        if (x && !S.licensed.some(l => l.id === x.id)) S.licensed.push({ id: x.id, abbr: ab(x), name: x.nameLocal || x.name });
      });
      S.autoAdded = true; save();
    }).catch(() => {});
  }
})();
