// Your own explorer map: camp in the middle, fog all around, and a clearing for
// every place you have been. Direction is true, distance is squeezed (each ring
// is further than the last), and the land is painted from the kind of place.
import { begin, put, rnd, copy } from './paint.js';
import { SPOT_KINDS } from './data.js';

const RAD = Math.PI / 180;
const EDGES = [1, 5, 20, 100, 1000, 10000];
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const land = id => (SPOT_KINDS.find(k => k.id === id) || SPOT_KINDS[0]).land;
const seedOf = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };

// ---------- where everything goes ----------
export function layout(spots, w, h) {
  const far = Math.max(0, ...spots.map(s => s.km));
  const top = Math.max(5, far * 1.12), cx = w / 2, cy = h / 2 + 2, ry = h / 2 - 19, rx = Math.min(w / 2 - 19, ry * 1.8);
  const f = km => Math.log(1 + Math.min(km, top) / .5) / Math.log(1 + top / .5);
  const pins = spots.map(s => {
    const r = Math.max(.2, f(s.km)), a = s.dir * RAD;
    return { id: s.id, kind: s.kind, n: s.n, seed: seedOf(s.id), x: cx + Math.sin(a) * r * rx, y: cy - Math.cos(a) * r * ry };
  });
  // Push pins apart so each one can be tapped
  const gap = pins.length > 30 ? 13 : pins.length > 14 ? 16 : 19;
  for (let t = 0; t < 60; t++) {
    let moved = false;
    for (let i = 0; i < pins.length; i++) {
      const a = pins[i];
      for (let j = -1; j < i; j++) {
        const b = j < 0 ? { x: cx, y: cy } : pins[j];
        let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d >= gap) continue;
        if (d < .01) { dx = Math.cos(a.seed); dy = Math.sin(a.seed); d = 1; }
        const push = (gap - d) / (j < 0 ? 1 : 2) + .1;
        a.x += dx / d * push; a.y += dy / d * push;
        if (j >= 0) { b.x -= dx / d * push; b.y -= dy / d * push; }
        moved = true;
      }
      a.x = Math.max(11, Math.min(w - 11, a.x)); a.y = Math.max(12, Math.min(h - 11, a.y));
    }
    if (!moved) break;
  }
  const rings = EDGES.filter(e => e <= top).map((km, i) => ({ km, rx: f(km) * rx, ry: f(km) * ry, name: `${km.toLocaleString()} km` }));
  return { w, h, cx, cy, pins, rings };
}

// ---------- painting ----------
const fr = v => v - Math.floor(v);
const val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = fr(x), v = fr(y), a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); const p = rnd(i, j), q = rnd(i + 1, j), r = rnd(i, j + 1), s = rnd(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; };
const fbm2 = (x, y) => val(x, y) * .55 + val(x * 2.1 + 7, y * 2.1 + 3) * .3 + val(x * 4.3 + 1, y * 4.3 + 9) * .15;
const GRASS = [[27, 62, 41], [36, 80, 49], [47, 98, 57], [62, 116, 66]];
const LAND = {
  forest: [[18, 48, 32], [24, 62, 38], [31, 76, 44], [40, 90, 50]],
  hill: [[62, 66, 58], [80, 84, 72], [100, 104, 88], [122, 126, 106]],
  stone: [[84, 74, 50], [104, 92, 62], [124, 110, 76], [146, 130, 92]],
  town: [[74, 62, 44], [92, 78, 54], [110, 94, 66], [128, 112, 80]],
  field: [[52, 88, 44], [66, 106, 52], [82, 124, 60], [98, 140, 70]],
};
const SEA = [[20, 70, 96], [28, 88, 116], [40, 108, 136], [58, 132, 158]];
const FOG = [[8, 17, 20], [13, 26, 30], [20, 38, 43], [31, 54, 60], [47, 75, 81], [70, 102, 106]];

const glyph = (x, y, rows, pal) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (pal[c]) put(x + i - (r.length >> 1), y + j - rows.length + 1, pal[c]); }));
const G = {
  tree: ['..a..', '.aab.', '.abb.', 'aabbb', '.bbc.', '..t..'], bush: ['.ab.', 'abbc'],
  peak: ['....w....', '...wws...', '..wsssd..', '..asssdd.', '.aassddd.', 'aaassdddd'], small: ['..w..', '.wsd.', 'assdd'],
  house: ['.rr.', 'rrrr', 'wywd', 'wwwd'], ruin: ['s.s.s', 'sssss', 's.s.s', 's.s.s', 'ddddd'], reed: ['a.a', 'a.a', 'bab'], post: ['l.l.l', 'lllll', 'l.l.l'],
};
const PAL = {
  tree: { a: '#6FB35A', b: '#3C7F42', c: '#24552F', t: '#4A3320' }, bush: { a: '#5FA050', b: '#3A7540', c: '#22502C' },
  peak: { w: '#EEF3F5', s: '#8D979F', d: '#4E5861', a: '#A9B1B6' }, small: { w: '#DCE4E8', s: '#7F8990', d: '#4A535B', a: '#9AA3A9' },
  house: { r: '#B4543A', w: '#D8CBAA', y: '#FFD98A', d: '#8E8062' }, ruin: { s: '#D8C594', d: '#8C7A50' }, reed: { a: '#9CC46A', b: '#5E8C48' }, post: { l: '#E9DDBE' },
};
const AROUND = { forest: ['tree', 'tree', 'bush', 'tree'], water: ['reed', 'bush', 'reed', 'tree'], hill: ['peak', 'small', 'peak', 'small'], stone: ['ruin', 'bush', 'small', 'ruin'], town: ['house', 'house', 'tree', 'house'], field: ['post', 'bush', 'tree', 'bush'] };

function ground(m) {
  const { w, h, cx, cy, pins } = m;
  begin(w, h, 11);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // the closest place decides the ground, with ragged edges
    let near = null, nd = 1e9;
    for (const p of pins) { const d = Math.hypot(p.x - x, (p.y - y) * 1.15); if (d < nd) { nd = d; near = p; } }
    const e = fbm2(x / 9, y / 9), t = fbm2(x / 13 + 40, y / 11 + 40), kind = near && nd < 13 + e * 7 ? land(near.kind) : null;
    const shore = kind === 'water' ? nd - (8 + e * 6) : 9;
    const set = shore < 0 ? SEA : shore < 2 ? LAND.stone : LAND[kind] || GRASS;
    // light from the upper left, in four dithered steps
    const l = t * 1.15 + (fbm2(x / 13 + 40, y / 11 + 40) - fbm2((x + 2) / 13 + 40, (y + 2) / 11 + 40)) * 2.4;
    const q = Math.max(0, Math.min(3, Math.floor(l * 4 - .3 + B4[(y & 3) * 4 + (x & 3)] / 16)));
    put(x, y, set[q]);
    if (shore < -2 && (y + Math.floor(x / 5)) % 5 === 0 && rnd(x >> 2, y) > .72) put(x, y, [150, 206, 220]);
  }
  // trails from camp, slightly bent like a real path
  for (const p of pins) {
    const bend = (rnd(p.seed) - .5) * .5, mx = (cx + p.x) / 2 - (p.y - cy) * bend, my = (cy + p.y) / 2 + (p.x - cx) * bend;
    p.path = [];
    const n = Math.max(6, Math.round(Math.hypot(p.x - cx, p.y - cy)));
    for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; p.path.push([cx * a + mx * b + p.x * c, cy * a + my * b + p.y * c]); }
    p.path.forEach(([x, y], i) => { put(x, y + 1, [20, 34, 22], .5); if (i % 4 < 2) put(x, y, [234, 214, 160]); });
  }
  // trees, houses and hills around each place, back to front
  const bits = [];
  const keep = (x, y) => Math.hypot(x - cx, y - cy) > 10 && pins.every(p => Math.hypot(p.x - x, p.y + 4 - y) > 7);
  for (const p of pins) {
    const list = AROUND[land(p.kind)], count = 9 + Math.min(5, p.n);
    for (let i = 0; i < count; i++) {
      const a = rnd(p.seed, i) * 6.283, r = 8 + rnd(p.seed + 3, i) * 13, x = Math.round(p.x + Math.cos(a) * r), y = Math.round(p.y + Math.sin(a) * r * .85 + 2);
      if (keep(x, y)) bits.push([list[i % list.length], x, y]);
    }
  }
  for (let i = 0; i < 12; i++) { const a = rnd(5, i) * 6.283, r = 11 + rnd(6, i) * 9, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * .8 + 2); if (keep(x, y)) bits.push([i % 3 ? 'tree' : 'bush', x, y]); }
  bits.sort((a, b) => a[2] - b[2]).forEach(([g, x, y]) => { put(x - 1, y + 1, [0, 0, 0], .3); put(x, y + 1, [0, 0, 0], .3); put(x + 1, y + 1, [0, 0, 0], .3); glyph(x, y, G[g], PAL[g]); });
}

// How far the fog has lifted at a point: 1 is clear, 0 is unknown
function lift(m, fresh, t) {
  const { w, h, cx, cy, pins } = m, out = new Float32Array(w * h);
  const clear = (x0, y0, r) => {
    for (let y = Math.max(0, Math.floor(y0 - r)); y <= Math.min(h - 1, y0 + r); y++) for (let x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(w - 1, x0 + r); x++) {
      const v = 1 - Math.hypot(x - x0, (y - y0) * 1.12) / r, i = y * w + x;
      if (v > 0) out[i] = Math.max(out[i], Math.min(1, v * 2.4));
    }
  };
  clear(cx, cy, 25);
  for (const p of pins) {
    const f = p.id === fresh ? t : 1, end = Math.round((p.path.length - 1) * Math.min(1, f * 1.6));
    for (let i = 0; i <= end; i += 3) clear(...p.path[i], 9);
    const r = (21 + Math.min(9, (p.n - 1) * 1.5)) * Math.max(0, f * 1.6 - .6);
    if (r > 1) clear(p.x, p.y, r);
  }
  return out;
}

function fog(m, open) {
  const { w, h, cx, cy, rings } = m;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = open[y * w + x] + (fbm2(x / 7 + 90, y / 7) - .5) * .5, dt = B4[(y & 3) * 4 + (x & 3)] / 16;
    const a = 1 - Math.max(0, Math.min(1, o));
    if (Math.floor(a * 5 + dt) <= 0) continue;
    // rolling cloud tops, brighter where they meet the clearing
    const c = fbm2(x / 19 + 5, y / 12 + 5), b = 1 - Math.abs(2 * c - 1), lit = (c - fbm2((x + 3) / 19 + 5, (y + 3) / 12 + 5)) * 5;
    const edge = o > 0 ? Math.min(1, o * 2.2) : 0;
    const q = Math.max(0, Math.min(5, Math.floor(b * b * 2.7 + lit + edge * 1.7 - .35 + dt)));
    put(x, y, FOG[q], Math.min(1, Math.floor(a * 5 + dt) / 4));
  }
  for (const r of rings) {
    const n = Math.round(Math.PI * (r.rx + r.ry));
    for (let i = 0; i < n; i++) if (i % 5 < 2) { const a = i / n * 6.2832; put(cx + Math.sin(a) * r.rx, cy - Math.cos(a) * r.ry, [234, 223, 196], .3); }
  }
}

function paint(canvas, m, fresh, t) {
  ground(m);
  fog(m, lift(m, fresh, t));
  const g = canvas.getContext('2d'), im = g.createImageData(m.w, m.h);
  copy(im.data);
  g.putImageData(im, 0, 0);
}

// The spot on a ring that is furthest from any pin, for its label
const quiet = (m, q) => {
  let best = 2.45, far = -1;
  for (let a = 0; a < 6.28; a += .3) {
    const x = m.cx + Math.sin(a) * q.rx, y = m.cy - Math.cos(a) * q.ry;
    if (x < 16 || x > m.w - 16 || y < 8 || y > m.h - 8 || (x > m.w - 34 && y < 30)) continue;
    const d = Math.min(26, ...m.pins.map(p => Math.hypot((p.x - x) * .7, p.y - y))) + (Math.abs(a - 2.4) < .4 ? 3 : 0);
    if (d > far) { far = d; best = a; }
  }
  return best;
};

// ---------- mounting ----------
let shown = null; // the last picture, so a redraw of the page costs nothing
let timer = 0;
export function mountMap(box, spots, { fresh = null, calm = false } = {}) {
  clearInterval(timer);
  const canvas = box.querySelector('canvas'), r = canvas.getBoundingClientRect();
  const w = Math.max(120, Math.min(400, Math.round(r.width / 2))), h = Math.max(120, Math.round(r.height / 2));
  const key = `${w}x${h}|${spots.map(s => `${s.id},${s.kind},${s.km},${s.dir},${s.n}`).join('|')}`;
  canvas.width = w; canvas.height = h;
  if (shown?.key !== key) shown = { key, m: layout(spots, w, h), im: null };
  const { m } = shown;
  const place = (el, x, y) => { el.style.left = `${x / w * 100}%`; el.style.top = `${y / h * 100}%`; };
  box.querySelectorAll('[data-pin]').forEach(el => { const p = m.pins.find(q => q.id === el.dataset.pin); if (p) place(el, p.x, p.y); });
  const c = box.querySelector('.camp'); if (c) place(c, m.cx, m.cy);
  const labels = box.querySelector('.ring-names');
  if (labels) labels.innerHTML = m.rings.filter(q => q.rx > 16).map(q => { const a = quiet(m, q); return `<i style="left:${(m.cx + Math.sin(a) * q.rx) / w * 100}%;top:${(m.cy - Math.cos(a) * q.ry) / h * 100}%">${q.name}</i>`; }).join('');
  const g = canvas.getContext('2d');
  const settle = () => { paint(canvas, m, null, 1); shown.im = g.getImageData(0, 0, w, h); box.classList.add('ready'); };
  if (fresh && !calm && m.pins.some(p => p.id === fresh)) {
    // The fog rolls back along the trail, then opens around the new place
    let t = 0;
    paint(canvas, m, fresh, 0);
    box.classList.add('ready');
    timer = setInterval(() => {
      if (!canvas.isConnected) return clearInterval(timer);
      t += .07;
      if (t >= 1) { clearInterval(timer); settle(); } else paint(canvas, m, fresh, t);
    }, 90);
  } else if (shown.im) { g.putImageData(shown.im, 0, 0); box.classList.add('ready'); } else settle();
}
