// Small pixel art drawn as SVG rectangles: items, icons, rank crests, the stat
// chart and the jungle behind the page. The places live in places.js.
import { STATS, RANKS, CLOTHS } from './data.js';

export const K = '#2A1D12';
export const STAT_COLOR = { STR: '#5E6470', VIT: '#D9423A', INT: '#C9A56A', FOC: '#FF8A2A', SPR: '#3FA34D', SOC: '#E8743B', DIS: '#E0A81E' };
const rankI = id => Math.max(0, RANKS.findIndex(r => r.id === id));

// ---------- sprite engine ----------
// rows: strings, one char per pixel; pal: char -> colour ('.' is empty)
export function px(rows, pal, ox = 0, oy = 0) {
  let out = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      const col = c === 'K' ? (pal.K || K) : pal[c];
      if (c === '.' || !col) { x++; continue; }
      let w = 1;
      while (row[x + w] === c) w++;
      out += `<rect x="${ox + x}" y="${oy + y}" width="${w}" height="1" fill="${col}"/>`;
      x += w;
    }
  });
  return out;
}
const svg = (w, h, body, cls = '', label = '') =>
  `<svg class="pix ${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

// ---------- items and gadgets ----------
const ITEMS = {
  STR: { w: 10, h: 10, pal: { s: '#5E6470', S: '#8E96A3', D: '#3E434C' }, rows: [
    '...KKKK...', '..KK..KK..', '..K....K..', '.KKKKKKKK.', 'KSSsssssDK',
    'KSssssssDK', 'KsssssssDK', 'KsssssssDK', '.KDDDDDDK.', '..KKKKKK..'] },
  VIT: { w: 9, h: 8, pal: { r: '#D9423A', R: '#FF8A7A' }, rows: [
    '.KK...KK.', 'KrRK.KrrK', 'KrRrKrrrK', 'KrrrrrrrK', '.KrrrrrK.', '..KrrrK..', '...KrK...', '....K....'] },
  INT: { w: 10, h: 10, pal: { p: '#F6ECD2', P: '#C9A56A', l: '#8A6A42' }, rows: [
    'KKKKKKKKKK', 'KPPPPPPPPK', 'KKKKKKKKKK', '.KppppppK.', '.KpllllpK.',
    '.KppppppK.', '.KplllppK.', 'KKKKKKKKKK', 'KPPPPPPPPK', 'KKKKKKKKKK'] },
  FOC: { w: 8, h: 12, pal: { F: '#FFD23F', f: '#FF8A2A', b: '#8C8C7A', w: '#8A5A2E', W: '#6B4220' }, rows: [
    '...K....', '..KFK...', '..KFFK..', '.KFffFK.', '.KfFFfK.', '..KffK..',
    '.KbbbbK.', '..KwWK..', '..KwWK..', '..KwWK..', '..KwWK..', '..KKKK..'] },
  SPR: { w: 10, h: 10, pal: { L: '#8FD16F', g: '#3FA34D' }, rows: [
    '......KKKK', '....KKLLgK', '...KLLgggK', '..KLggKggK', '.KLggKgggK',
    '.KLgKgggK.', 'KLgKgggK..', 'KgKggKK...', 'KKKKK.....', 'K.........'] },
  SOC: { w: 10, h: 10, pal: { F: '#FFD23F', f: '#E8743B', w: '#8A5A2E', W: '#6B4220' }, rows: [
    '....K.....', '...KFK....', '...KFFK...', '..KFffFK..', '..KfFFfK..',
    '.KKfffffKK', 'KwwKKKKwwK', '.KWwwwwWK.', 'KwwKKKKwwK', 'KK......KK'] },
  DIS: { w: 10, h: 10, pal: { s: '#9AA3AE', S: '#C9D0D8', D: '#6E7782', a: '#E0A81E' }, rows: [
    'KKKKKKKKKK', 'KSsssssssK', 'KSsaaaasDK', 'KSsaaaasDK', 'KSsaaaasDK',
    '.KsaaaasK.', '.KSsaasDK.', '..KssssK..', '...KssK...', '....KK....'] },
  coin: { w: 8, h: 8, pal: { g: '#F2B632', G: '#FFE08A', D: '#B07A12' }, rows: [
    '..KKKK..', '.KGggDK.', 'KGgGDgDK', 'KGgDggDK', 'KggDggDK', 'KggDgDDK', '.KDDDDK.', '..KKKK..'] },
  gem: { w: 8, h: 8, pal: { L: '#B8F5CF', g: '#3FC97A', D: '#1F8A4C' }, rows: [
    '...KK...', '..KLgK..', '.KLggDK.', 'KLgggDDK', 'KggggDDK', '.KggDDK.', '..KgDK..', '...KK...'] },
  gemOff: { w: 8, h: 8, pal: { L: '#4A5A50', g: '#34413A', D: '#26302A' }, rows: [
    '...KK...', '..KLgK..', '.KLggDK.', 'KLgggDDK', 'KggggDDK', '.KggDDK.', '..KgDK..', '...KK...'] },
  chest: { w: 12, h: 10, pal: { w: '#A0662F', W: '#6B4220', b: '#D9A441' }, rows: [
    '.KKKKKKKKKK.', 'KwwwwwwwwwwK', 'KWWWWWWWWWWK', 'KbbbbbbbbbbK', 'KwwwwKKwwwwK',
    'KwwwKbbKwwwK', 'KWWWWKKWWWWK', 'KwwwwwwwwwwK', 'KWWWWWWWWWWK', 'KKKKKKKKKKKK'] },
  chestOpen: { w: 12, h: 12, pal: { w: '#A0662F', W: '#6B4220', b: '#D9A441', g: '#F2B632', G: '#FFE08A' }, rows: [
    '.KKKKKKKKKK.', 'KWWWWWWWWWWK', 'KbbbbbbbbbbK', 'KgGgGggGgggK', 'KGgggGgggGgK', 'KbbbbbbbbbbK',
    'KwwwwKKwwwwK', 'KwwwKbbKwwwK', 'KWWWWKKWWWWK', 'KwwwwwwwwwwK', 'KWWWWWWWWWWK', 'KKKKKKKKKKKK'] },
  pouch: { w: 10, h: 10, pal: { l: '#B07A4A', L: '#7A4E2A', t: '#D9A441', g: '#F2B632', G: '#FFE08A' }, rows: [
    '..KK..KK..', '...KttK...', '..KlLLlK..', '.KlllllLK.', 'KllgllllLK',
    'KlgGglllLK', 'KllgllllLK', 'KllllllLLK', '.KLLLLLLK.', '..KKKKKK..'] },
  flame: { w: 8, h: 8, pal: { F: '#FFD23F', f: '#FF8A2A' }, rows: [
    '...K....', '..KFK...', '..KFFK..', '.KFffFK.', 'KFfFFfFK', 'KfFFFFfK', '.KfFFfK.', '..KKKK..'] },
  flameOff: { w: 8, h: 8, pal: { F: '#E9D9B8', f: '#C9A56A' }, rows: [
    '...K....', '..KFK...', '..KFFK..', '.KFffFK.', 'KFfFFfFK', 'KfFFFFfK', '.KfFFfK.', '..KKKK..'] },
  shield: { w: 8, h: 9, pal: { s: '#6FB7E0', S: '#BFE3F5' }, rows: [
    'KKKKKKKK', 'KSsssssK', 'KSsssssK', 'KSsssssK', '.KsssssK', '.KSsssK.', '..KssK..', '...KK...', '........'] },
  boot: { w: 11, h: 10, pal: { l: '#A8743C', L: '#7A4E2A', t: '#E8D2A0', s: '#8E96A3' }, rows: [
    '..KKKKK....', '..KlllK....', '..KtltK....', '..KlllK....', '..KtltKK...',
    '..KllllKKK.', '..KlllllllK', '..KLLLLLLLK', '..KsKsKsKsK', '...K.K.K.K.'] },
  shoe: { w: 12, h: 8, pal: { r: '#D9423A', R: '#9A2A26', w: '#F6ECD2' }, rows: [
    '.KK.........', 'KrrKK.KK....', 'KrrrrKwrK...', 'KrrrrwrwrKK.', 'KRrrrrwrrrrK',
    'KRRRrrrrrrrK', 'KwwwwwwwwwwK', '.KKKKKKKKKK.'] },
  bike: { w: 14, h: 9, pal: { r: '#E8B84A', w: '#C9D0D8', s: '#8E96A3' }, rows: [
    '...sss....ss..', '....r......s..', '....rrrrrrrr..', '....rr...r.r..', '.www.rr.r.www.',
    'w..rr.rr.w.r.w', 'w..rrrrr.w.r.w', 'w...w....w...w', '.www......www.'] },
  peak: { w: 12, h: 9, pal: { w: '#F2F6F8', s: '#9AA3AE', S: '#7A848F', D: '#525B65' }, rows: [
    '....KK......', '...KwwK.....', '..KwwwsK.KK.', '..KwsssKKwwK', '.KSsssDDKwsK',
    '.KSssDDDSsDK', 'KSSssDDSSsDK', 'KSsssDDSssDK', 'KKKKKKKKKKKK'] },
  ball: { w: 10, h: 10, pal: { w: '#EADFC4' }, rows: [
    '...KKKK...', '.KKwwwwKK.', '.KwwKKwwK.', 'KwwKKKKwwK', 'KwwKKKKwwK',
    'KKwwKKwwKK', 'KKwwwwwwKK', '.KwKwwKwK.', '.KKKwwKKK.', '...KKKK...'] },
  wave: { w: 12, h: 9, pal: { b: '#4FB6D6', B: '#23708F', w: '#DFF3FA' }, rows: [
    '...KKKK.....', '..KbbbbK....', '.KbbwwbbK...', '.KbwKKwbK...', 'KbbK..KbK.KK',
    'KbbK...K.KbK', 'KbbbKKKKKbbK', 'KBbbbbbbbbBK', '.KKKKKKKKKK.'] },
  note: { w: 10, h: 10, pal: { v: '#B79AF0', V: '#E4D8FF' }, rows: [
    '...KKKKKKK', '...KvvvvvK', '...KvKKKvK', '...KvK.KvK', '...KvK.KvK',
    '.KKKvKKKvK', 'KvvvvKvvvK', 'KvVvvKVvvK', '.KvvK.KvK.', '..KK...K..'] },
  tree: { w: 10, h: 11, pal: { L: '#8FD16F', g: '#3FA34D', G: '#256B34', w: '#8A5A2E', W: '#5C3A1C' }, rows: [
    '....KK....', '..KKLgKK..', '.KLLgggGK.', '.KLggggGK.', 'KLggLggGGK',
    'KgLgggggGK', 'KGggggGGGK', '.KKGKKGKK.', '...KwWK...', '...KwWK...',
    '..KKKKKK..'] },
  temple: { w: 12, h: 11, pal: { g: '#FFD98A', r: '#B0482E', s: '#C9A56A', S: '#8A6A42', d: '#2A1D12' }, rows: [
    '.....KK.....', '....KggK....', '...KKrrKK...', '..KrrrrrrK..', '...KsddsK...',
    '.KKrrrrrrKK.', 'KrrrrrrrrrrK', '.KKsSddSsKK.', '..KsSddSsK..', '.KssssssssK.',
    '.KKKKKKKKKK.'] },
  house: { w: 11, h: 10, pal: { r: '#C2553A', c: '#8E96A3', w: '#EADFC4', y: '#FFD23F', d: '#6B4220' }, rows: [
    '.....K.....', '....KrK.KK.', '...KrrrKcK.', '..KrrrrrKK.', '.KrrrrrrrK.',
    'KKKKKKKKKKK', '.KwwwwwwwK.', '.KwyywddwK.', '.KwyywddwK.', '.KKKKKKKKK.'] },
  cup: { w: 11, h: 9, pal: { w: '#F6ECD2', W: '#C9A56A', s: '#A9B6A2' }, rows: [
    '..s...s....', '...s.s.....', 'KKKKKKKKK..', 'KwwwwwwwKK.', 'KwwwwwwwK.K',
    'KwwwwwwwK.K', 'KWwwwwwWKK.', '.KWWWWWK...', '..KKKKK....'] },
  camp: { w: 12, h: 9, pal: { o: '#F2B65A', O: '#B5672A', d: '#3A1E10' }, rows: [
    '.....KK.....', '....KooK....', '....KoOK....', '...KooOOK...', '...KodOOK...',
    '..KooddOOK..', '..KodddOOK..', '.KoodddOOOK.', 'KKKKKKKKKKKK'] },
  toucan: { w: 11, h: 8, pal: { b: '#26303A', w: '#FFFFFF', y: '#FFD23F', o: '#FF8A2A' }, rows: [
    '.KKKK......', 'KbbwbKKKKK.', 'KbyyyKooooK', 'KbyybKKKKK.', 'KbbbbK.....', '.KbbbK.....', '..KbbK.....', '...KK......'] },
};
export function item(name, size = 28, cls = '') {
  const it = ITEMS[name];
  if (!it) return '';
  const m = Math.max(it.w, it.h);
  return `<span class="item ${cls}" style="width:${size}px;height:${size}px">${svg(m, m, px(it.rows, it.pal, Math.floor((m - it.w) / 2), Math.floor((m - it.h) / 2)))}</span>`;
}
export const gadget = (id, size = 28) => item(id, size, 'gadget');
export const coin = (size = 20) => item('coin', size, 'coin');

// ---------- tab icons ----------
const TABS = {
  today: { w: 10, h: 10, pal: ITEMS.INT.pal, rows: ITEMS.INT.rows },
  dungeon: { w: 12, h: 11, pal: { S: '#8C9A90', s: '#66756C', d: '#070A08', g: '#3FA36E' }, rows: [
    '....KKKK....', '....KSsK....', '...KKKKKK...', '...KSsgsK...', '..KKKKKKKK..', '..KSsKKssK..',
    '.KKKKddKKKK.', '.KSgsddsssK.', 'KKKKKddKKKKK', 'KSsssddsgssK', 'KKKKKKKKKKKK'] },
  world: { w: 12, h: 12, pal: { o: '#2F7F9A', O: '#1C5674', g: '#4F9A4A', G: '#8FD16F', w: '#DFEAF0' }, rows: [
    '....KKKK....', '..KKwwwoKK..', '.KogGGwooOK.', '.KgGGGgooOK.', 'KoggGggooOOK', 'KooggooogOOK',
    'KoooogogGgOK', 'KooooogGggOK', '.KoooogggOK.', '.KOoooogOOK.', '..KKOOOOKK..', '....KKKK....'] },
  unplug: { w: 12, h: 12, pal: { s: '#8E96A3', S: '#C9D0D8', d: '#0E1813', g: '#4FE0A0', G: '#2FA36E', r: '#F27368' }, rows: [
    '..KKKKKKK...', '..KSSSSSK...', '..KdddddK...', '..KddgddK...', '..KdgGddKK..', '..KdgGgdK...',
    '..KddGgGK...', '..KddGddK...', '..KddGddK...', '..KsssssK...', '..KsKKKsK...', '..KKKKKKK...'] },
  explore: { w: 12, h: 10, pal: { p: '#E9D7AC', P: '#C9A96C', g: '#5E9A4C', b: '#3F9CB8', r: '#E0523F', w: '#FFF6D0' }, rows: [
    '......KKK...', '.....KrrrK..', 'KKKKKKrwrKKK', 'KpppPKrrrKpK', 'KpgpPpKrKPpK',
    'KggpPppKpPgK', 'KppbPpbpbPgK', 'KpbpPbppbPpK', 'KpppPppppPpK', 'KKKKKKKKKKKK'] },
  people: { w: 12, h: 12, pal: { r: '#C24A3E', R: '#F0C46A', b: '#2F8A98', B: '#DFEAF0', w: '#A0774A' }, rows: [
    'KKKKKK......', 'KrrrrK......', 'KrRRrKKKKKK.', 'KrRRrKbbbbK.', 'KrrrrKbBBbK.', 'KrrrrKbBBbK.',
    'KrKKrKbbbbK.', 'KKwwKKbbbbK.', '..wwKKbKKbK.', '..ww.KKwwKK.', '..ww...ww...', '..ww...ww...'] },
  shop: { w: 12, h: 10, pal: ITEMS.chest.pal, rows: ITEMS.chest.rows },
  review: { w: 10, h: 10, pal: { m: '#FFE08A', y: '#FFF6D0' }, rows: [
    '..KKKK....', '.KmmmmK...', 'KmmmKK....', 'KmmK...y..', 'KmmK..yyy.',
    'KmmK...y..', 'KmmK......', 'KmmmKK....', '.KmmmmK...', '..KKKK....'] },
};
export function tabIcon(id, rankId = 'E') {
  if (id === 'status') return `<span class="tab-ic">${badge(rankId, 24)}</span>`;
  const t = TABS[id];
  const m = Math.max(t.w, t.h);
  return `<span class="tab-ic">${svg(m, m, px(t.rows, t.pal, Math.floor((m - t.w) / 2), Math.floor((m - t.h) / 2)))}</span>`;
}

// ---------- small UI icons (blocky line style) ----------
const P = {
  check: '<path d="M4 12l5 5L20 6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  x: '<path d="M5 5l14 14M19 5 5 19"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  gear: '<path d="M10 3h4v3l2 1 2-2 3 3-2 2 1 2h3v4h-3l-1 2 2 2-3 3-2-2-2 1v3h-4v-3l-2-1-2 2-3-3 2-2-1-2H3v-4h3l1-2-2-2 3-3 2 2 2-1z"/><path d="M10 10h4v4h-4z"/>',
  copy: '<path d="M8 8h12v12H8zM16 8V4H4v12h4"/>',
  door: '<path d="M14 4h6v16h-6M10 7l-5 5 5 5M5 12h11"/>',
  rest: '<path d="M14 3a9 9 0 1 0 7 13A7 7 0 0 1 14 3z"/>',
  undo: '<path d="M8 4 4 8l4 4M4 8h10a6 6 0 0 1 0 12H8"/>',
  lock: '<path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/>',
  star: '<path d="M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z"/>',
  flame: '<path d="M12 21c-4 0-7-3-7-7 0-3 2-5 4-7 0 2 1 3 3 4 0-3 1-6 3-8 1 4 5 6 5 11 0 4-3 7-8 7z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3 8-8 9-5-1-8-4-8-9V6z"/>',
  crown: '<path d="M3 18h18l1-11-6 4-4-7-4 7-6-4z"/>',
  spark: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  sun: '<path d="M8 8h8v8H8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  dungeon: '<path d="M3 21V11l9-7 9 7v10M9 21v-6h6v6"/>',
  review: '<path d="M14 3a9 9 0 1 0 7 13A7 7 0 0 1 14 3z"/>',
  sprout: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2-6 6-6 0 3-2 6-6 6z"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  coin: '<path d="M8 3h8l4 4v10l-4 4H8l-4-4V7zM12 8v8M10 10h4"/>',
  minus: '<path d="M4 12h16"/>',
  play: '<path d="M8 5l8 7-8 7"/>',
  pin: '<path d="M12 21l-6-8V7l3-3h6l3 3v6zM11 9h2v2h-2z"/>',
  phone: '<path d="M7 3h10v18H7zM11 18h2"/>',
  hand: '<path d="M8 12V5h2v6V3h2v8V4h2v7V6h2v9l-3 6H9l-4-7 1-2z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M12 18v-7M9 13l3-3 3 3"/>',
  swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
  compass: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM15 9l-2 4-4 2 2-4z"/>',
  people: '<path d="M6 4h5v5H6zM3 20v-7h11v7M16 7h4v4h-4zM18 14h3v6"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v8h14v-8"/>',
  calendar: '<path d="M4 6h16v15H4zM4 11h16M8 3v4M16 3v4"/>',
  refresh: '<path d="M19 8a8 8 0 1 0 1 7M20 3v6h-6"/>',
  heart: '<path d="M12 20l-8-8V7l3-3h2l3 3 3-3h2l3 3v5z"/>',
  chat: '<path d="M4 4h16v12H10l-5 4v-4H4z"/>',
};
export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter">${P[name] || ''}</svg>`;
}

// ---------- a person's banner: cloth, trim and an emblem ----------
const BANNER = [
  '.KKKKKKKKKKKKKKKK.', 'KWWWWWWWWWWWWWWWWK', '.KKKKKKKKKKKKKKKK.', ...Array(13).fill('.KTcccccccccddTTK.'.replace('ddTT', 'dddT')),
  '.KTcccccKKccdddTK.', '.KTccccKwwKccddTK.', '.KTcccK.ww.KcddTK.', '.KTTTK..ww..KTTTK.', '.KKKK...ww...KKKK.', ...Array(4).fill('........ww........'),
];
export function banner(cloth, emblem, size = 36) {
  const [c, d, T] = CLOTHS[cloth] || CLOTHS[0], g = ITEMS[emblem] || ITEMS.SOC;
  return `<span class="bnr" style="width:${size}px;height:${Math.round(size * 25 / 18)}px">${svg(18, 25, px(BANNER, { c, d, T, W: '#A0774A', w: '#6B4A2C' }) + px(g.rows, g.pal, Math.round((18 - g.w) / 2), 3 + Math.round((13 - g.h) / 2)))}</span>`;
}

// ---------- rank crest ----------
const CREST = [
  'KKKKKKKKKKKKKK', 'KRRRRRRRRRRRRK', 'KRppppppppppRK', 'KRppppppppppRK', 'KRppppppppppRK',
  'KRppppppppppRK', 'KRppppppppppRK', 'KRppppppppppRK', 'KRppppppppppRK', 'KRppppppppppRK',
  '.KRppppppppRK.', '.KRRppppppRRK.', '..KRRppppRRK..', '...KRRRRRRK...', '....KKRRKK....', '......KK......',
];
export function badge(rankId = 'E', size = 48) {
  const i = rankI(rankId);
  const r = RANKS[i];
  const crown = i >= 4 ? px(['.y..y..y.', '.yy.y.yy.', 'yyyyyyyyy'], { y: '#E2B04A' }, 3.5, 0) : '';
  return `<span class="crest" style="width:${size}px;height:${Math.round(size * 19 / 16)}px">${svg(16, 19, `<g transform="translate(1 3)">${px(CREST, { R: r.color, p: '#1C2B23', K: '#070A08' })}<text x="7" y="11" text-anchor="middle" font-family="'Jersey 10', monospace" font-size="11" fill="#EADFC4">${r.id}</text></g>${crown}`, 'crest-svg', `Rank ${r.id}, ${r.name}`)}</span>`;
}

// ---------- daily progress: one gem per quest ----------
export function flower(done, total) {
  if (!total) return '';
  const n = Math.min(total, 10);
  const lit = Math.round((done / total) * n);
  return `<div class="gems" role="img" aria-label="${done} of ${total} quests done">${Array.from({ length: n }, (_, i) => item(i < lit ? 'gem' : 'gemOff', 26, i < lit ? 'on' : '')).join('')}<b>${done}/${total}</b></div>`;
}

// ---------- quest button: a chest that opens when done ----------
export function plot(state) {
  const name = state === 'full' ? 'chestOpen' : state === 'min' ? 'pouch' : 'chest';
  return item(name, 40, `plot ${state || 'closed'}`);
}

// ---------- jungle scenery helpers ----------
// a deterministic random so the jungle looks the same on every visit
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canopy(w, base, amp, step, color, seed, wobble = 3) {
  const r = rng(seed);
  let out = '';
  let phase = r() * 6;
  for (let x = 0; x < w; x += step) {
    const hgt = Math.round(base + Math.sin(x / (8 + wobble) + phase) * amp + Math.sin(x / 3.1 + phase * 2) * (amp / 3) + r() * 1.5);
    out += `<rect x="${x}" y="${hgt}" width="${step}" height="${200 - hgt}" fill="${color}"/>`;
  }
  return out;
}
function vines(w, color, leaf, seed, count) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = Math.round(r() * w);
    const len = Math.round(6 + r() * 16);
    out += `<rect x="${x}" y="0" width="1" height="${len}" fill="${color}"/>`;
    for (let y = 2; y < len; y += 3) out += `<rect x="${x + (y % 2 ? 1 : -1)}" y="${y}" width="1" height="1" fill="${leaf}"/>`;
  }
  return out;
}

// Page background: a far temple, jungle canopy at the bottom, vines at the top
export function hills() {
  return `<svg class="jungle-bottom" viewBox="0 0 160 60" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">
    <g fill="var(--j0)"><rect x="92" y="4" width="10" height="60"/><rect x="88" y="9" width="18" height="60"/><rect x="84" y="14" width="26" height="60"/><rect x="80" y="19" width="34" height="60"/><rect x="96" y="1" width="2" height="4"/></g>
    ${canopy(160, 22, 5, 2, 'var(--j1)', 7, 4)}${canopy(160, 34, 5, 2, 'var(--j2)', 19, 2)}${canopy(160, 46, 3, 2, 'var(--j3)', 31, 1)}
  </svg>`;
}
export function cloud() {
  return `<svg class="jungle-top" viewBox="0 0 160 30" preserveAspectRatio="xMidYMin slice" shape-rendering="crispEdges" aria-hidden="true">
    ${Array.from({ length: 80 }, (_, i) => `<rect x="${i * 2}" y="0" width="2" height="${Math.round(4 + Math.abs(Math.sin(i * .7)) * 4 + (i % 3))}" fill="var(--j3)"/>`).join('')}
    ${vines(160, 'var(--v1)', 'var(--v2)', 11, 26)}
  </svg>`;
}

// ---------- stat chart ----------
export function radar(stats, size = 260) {
  const n = STATS.length;
  const max = Math.max(10, ...STATS.map(s => stats[s.id] || 0));
  const R = 86;
  const pt = (i, r) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; };
  const poly = f => STATS.map((_, i) => pt(i, R * f).map(v => v.toFixed(1)).join(',')).join(' ');
  const grid = [1, 0.75, 0.5, 0.25].map(f => `<polygon points="${poly(f)}" fill="${f === 1 ? '#101C16' : 'none'}" stroke="#3A5244" stroke-width="1.5" stroke-dasharray="${f === 1 ? '0' : '3 3'}"/>`).join('');
  const pts = STATS.map((s, i) => pt(i, Math.max(6, (R * (stats[s.id] || 0)) / max)));
  const labels = STATS.map((s, i) => { const [x, y] = pt(i, R + 24); return `<text x="${x.toFixed(1)}" y="${(y - 1).toFixed(1)}" text-anchor="middle" class="rl">${s.id}</text><text x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}" text-anchor="middle" class="rv">${stats[s.id] || 0}</text>`; }).join('');
  return `<svg class="radar" role="img" aria-label="Stat chart" width="${size}" height="${size}" viewBox="-135 -132 270 266">
  ${grid}
  <polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#3FE0A0" fill-opacity=".22" stroke="#3FE0A0" stroke-width="2.5" stroke-linejoin="miter"/>
  ${pts.map(([x, y]) => `<rect x="${(x - 4).toFixed(1)}" y="${(y - 4).toFixed(1)}" width="8" height="8" fill="#E2B04A" stroke="#070A08" stroke-width="2"/>`).join('')}
  ${labels}
</svg>`;
}

// ---------- shop sign ----------
export function awning() {
  const n = 12;
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = i * 8;
    s += `<rect x="${x}" y="0" width="8" height="6" fill="${i % 2 ? '#8C7440' : '#6E1E22'}"/><rect x="${x + 1}" y="6" width="6" height="1" fill="${i % 2 ? '#8C7440' : '#6E1E22'}"/><rect x="${x + 2}" y="7" width="4" height="1" fill="${i % 2 ? '#8C7440' : '#6E1E22'}"/>`;
    s += `<rect x="${x}" y="6" width="1" height="1" fill="${K}"/><rect x="${x + 1}" y="7" width="1" height="1" fill="${K}"/><rect x="${x + 2}" y="8" width="4" height="1" fill="${K}"/><rect x="${x + 6}" y="7" width="1" height="1" fill="${K}"/><rect x="${x + 7}" y="6" width="1" height="1" fill="${K}"/>`;
  }
  s += `<rect x="0" y="0" width="96" height="1" fill="${K}"/>`;
  return `<svg class="awning" viewBox="0 0 96 9" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}

// For tests: every sprite row must be the same width
export function checkSprites() {
  const bad = [];
  const chk = (name, rows) => rows && rows.forEach((r, i) => { if (r.length !== rows[0].length) bad.push(`${name} row ${i}: ${r.length} vs ${rows[0].length}`); });
  chk('crest', CREST);
  Object.entries(ITEMS).forEach(([k, v]) => { chk(k, v.rows); if (v.rows.length !== v.h || v.rows[0].length !== v.w) bad.push(`${k} size ${v.rows[0].length}x${v.rows.length} vs ${v.w}x${v.h}`); });
  Object.entries(TABS).forEach(([k, v]) => { if (v.rows) chk('tab ' + k, v.rows); });
  chk('banner', BANNER);
  return bad;
}
