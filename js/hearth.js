// Your circle around a fire at night, inside a ring of standing stones. Each
// person has a banner. Someone you saw lately stands in the firelight; the
// longer it has been, the further out they drift.
import { begin, put, rnd, copy, mix, shade } from './paint.js';

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;
const fr = v => v - Math.floor(v);
const val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = fr(x), v = fr(y), a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = rnd(i, j), q = rnd(i + 1, j), r = rnd(i, j + 1), s = rnd(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; };
const fbm = (x, y) => val(x, y) * .6 + val(x * 2.2 + 7, y * 2.2 + 3) * .28 + val(x * 4.6, y * 4.6) * .12;

// ---------- where everyone stands ----------
export const NAMED = 8; // up to this many banners carry their name
export function gather(people, w, h) {
  const cx = w / 2, cy = Math.round(h * .6), rx = Math.min(w / 2 - 20, h * .82), ry = h * .31;
  const n = people.length, pins = people.map((p, i) => {
    // All the way round, except right in front of the fire
    const a = (n === 1 ? 262 : 128 + 284 * i / (n - 1)) * Math.PI / 180, r = .4 + .6 * p.drift / 1.6;
    return { id: p.id, x: cx + Math.cos(a) * r * rx, y: cy + Math.sin(a) * r * ry };
  });
  const [gx, gy] = n > NAMED ? [21, 18] : [33, 35]; // room for the names
  for (let t = 0; t < 200; t++) {
    let moved = false;
    for (let i = 0; i < n; i++) {
      const a = pins[i];
      for (let j = 0; j < i; j++) {
        // Banners are boxes: slide apart along whichever way is shorter
        const b = pins[j], dx = a.x - b.x, dy = a.y - b.y, ox = gx - Math.abs(dx), oy = gy - Math.abs(dy);
        if (ox <= .2 || oy <= .2) continue;
        if (ox / gx < oy / gy) { const k = (dx < 0 ? -ox : ox) / 2; a.x += k; b.x -= k; } else { const k = (dy < 0 ? -oy : oy) / 2; a.y += k; b.y -= k; }
        moved = true;
      }
      // Nobody stands in the fire or hides it
      if (Math.abs(a.x - cx) < 20 && a.y > cy - 15 && a.y < cy + 32) { a.x = cx + (a.x < cx ? -20.5 : 20.5); moved = true; }
      a.x = Math.max(17, Math.min(w - 17, a.x)); a.y = Math.max(h * .33, Math.min(h - 12, a.y));
    }
    if (!moved) break;
  }
  return { w, h, cx, cy, rx, ry, pins };
}
// How much of the firelight reaches a point on the ground, 0 to 1
const light = (m, x, y, k = 1) => Math.max(0, 1 - Math.hypot((x - m.cx) / (1.35 + .5 * Math.max(0, m.w / m.h - 1)), (y - m.cy) * 1.75) / (m.h * .5 * k)) ** 1.15;
export const lit = (m, p) => light(m, p.x, p.y);

// ---------- the scene ----------
const GRASS = [[17, 30, 26], [22, 40, 32], [29, 52, 38], [38, 66, 45]];
function stone(m, x, y, sw, sh, k) {
  const near = light(m, x, y, k * 1.35), side = x < m.cx ? 1 : -1, top = [Math.round(rnd(x, 3) * 2), 0, Math.round(rnd(x, 5) * 2)];
  for (let i = 0; i < sw; i++) for (let j = 0; j < sh - top[Math.min(2, Math.floor(i / sw * 3))]; j++) {
    const face = side > 0 ? i / sw : 1 - i / sw, grain = rnd(x + i, y - j);
    const cold = mix([26, 34, 42], [58, 72, 84], (j / sh) * .55 + grain * .2 + (fbm((x + i) / 3, (y - j) / 3) > .62 ? .2 : 0));
    const warm = near * (.25 + face ** 1.4) * (1.35 - j / sh * .5) * 1.5;
    put(x - (sw >> 1) + i, y - j, mix(cold, shade([226, 142, 70], .75 + grain * .3), Math.min(.85, Math.floor(warm * 7 + dith(x + i, j)) / 7)));
  }
  for (let i = -1; i <= sw; i++) put(x - (sw >> 1) + i, y + 1, [4, 8, 8], .6);
}
function paint(m, f, blaze) {
  const { w, h, cx, cy } = m, hz = Math.round(h * .25), k = (blaze ? 1.3 : 1) * (1 + [0, .035, -.03, .02][f]);
  begin(w, h, 23);
  // sky, stars and a line of far trees
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (y < hz) { const t = Math.floor(y / hz * 6 + dith(x, y)) / 6; put(x, y, mix([9, 15, 30], [26, 46, 62], t)); continue; }
    const g = fbm(x / 7, y / 4.5), q = Math.max(0, Math.min(3, Math.floor(g * 5 - .9 + dith(x, y))));
    let c = GRASS[q];
    // trodden earth close to the fire
    const near = Math.hypot((x - cx) / 1.3, (y - cy) * 1.9), bare = Math.max(0, Math.min(1, (34 + g * 22 - near) / 26));
    if (bare > dith(x + 2, y + 1)) c = mix([34, 28, 22], [62, 49, 35], Math.floor(g * 5 + dith(x, y)) / 5);
    const l = Math.floor(light(m, x, y, k) * 11 + dith(x, y)) / 11;
    c = [c[0] * (.6 + l * 1.5) + 50 * l * l, c[1] * (.62 + l * 1.15) + 30 * l * l, c[2] * (.72 + l * .5)];
    put(x, y, c);
  }
  for (let i = 0; i < 46; i++) put(rnd(i, 1) * w, rnd(i, 2) * hz * .8, [214, 228, 240], .25 + rnd(i, 3) * .6);
  for (let x = 0; x < w; x++) {
    const t = Math.round(4 + fbm(x / 9, 1) * 12 + (rnd(x, 8) > .6 ? 2 : 0));
    for (let j = 0; j < t; j++) put(x, hz - j, mix([10, 20, 22], [15, 30, 30], j / t));
  }
  // the ring of stones, back to front, open towards you
  const ring = [], wide = Math.min(w / 2 - 7, m.rx * 1.14);
  const spot = deg => { const a = deg * Math.PI / 180; return [Math.round(cx + Math.cos(a) * wide), Math.round(cy + Math.sin(a) * h * .36)]; };
  [150, 171, 192, 213, 327, 348, 369, 390].forEach((deg, i) => ring.push([...spot(deg), 8 + Math.round(rnd(i, 9) * 2), 19 + Math.round(rnd(i, 10) * 8)]));
  ring.sort((a, b) => a[1] - b[1]).forEach(([x, y, a, b]) => stone(m, x, y, a, b, k));
  // three pairs at the back still carry their lintel, like Stonehenge
  for (const deg of [237, 270, 303]) {
    const [x, y] = spot(deg), tall = deg === 270 ? 30 : 26;
    for (const side of [-8, 8]) stone(m, x + side, y, 7, tall, k);
    for (let i = -13; i <= 13; i++) for (let t = 0; t < 5; t++) {
      const warm = light(m, x + i, y, k * 1.35) * (t === 0 ? 1.1 : t < 3 ? .55 : .15);
      put(x + i, y - tall + 1 - t, mix(mix([34, 44, 52], [66, 82, 94], t / 5 + rnd(x + i, t) * .25), [226, 142, 70], Math.min(.8, Math.floor(warm * 7 + dith(x + i, t)) / 7)));
    }
  }
  // banners throw their shadows away from the fire
  for (const p of m.pins) {
    const d = Math.hypot(p.x - cx, p.y - cy) || 1, ux = (p.x - cx) / d, uy = (p.y - cy) / d;
    for (let t = 1; t < 17; t++) for (let s = -2; s <= 2; s++) if (t > 5 || Math.abs(s) < 1) put(p.x + ux * t - uy * s, p.y + uy * t + ux * s * .6, [4, 8, 8], .42 * (1 - t / 18));
    for (let s = -3; s <= 3; s++) put(p.x + s, p.y, [4, 8, 8], .4);
  }
  // seats: three logs around the fire
  for (const [lx, ly, len] of [[cx - 25, cy + 12, 13], [cx + 12, cy + 14, 13], [cx - 6, cy - 12, 12]]) for (let i = 0; i < len; i++) for (let j = 0; j < 4; j++) {
    const end = i > len - 3; put(lx + i, ly + j, end ? (j === 1 || j === 2 ? [214, 170, 110] : [150, 104, 62]) : mix([58, 38, 24], [168, 104, 54], (ly > cy ? 3 - j : j) / 4 + rnd(i, j) * .15));
  }
  // the fire: stones, logs, flames, sparks
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = cx + Math.cos(a) * 10, y = cy + 2 + Math.sin(a) * 4.6; for (const [dx, dy] of [[0, 0], [1, 0], [0, -1], [1, -1]]) put(x + dx, y + dy, dy ? [150, 128, 108] : [84, 74, 68]); }
  for (let i = -6; i <= 6; i++) { put(cx + i, cy + 2 - i * .25, [46, 26, 16]); put(cx + i, cy + 3 - i * .25, [88, 48, 24]); put(cx + i, cy + 2 + i * .25, [58, 32, 18]); put(cx + i, cy + 1 + i * .25, [255, 120, 40], .5); }
  const H = blaze ? 27 : 18, W0 = blaze ? 8 : 6;
  for (let j = 0; j < H; j++) {
    const t = j / H, sway = Math.sin(j * .55 + f * 1.7) * t * 3.2, half = W0 * (1 - t) ** .75 * (.8 + .45 * val(j * .5 + f * 3.3, f)) + (t < .2 ? 0 : 0);
    for (let x = -Math.ceil(half); x <= Math.ceil(half); x++) {
      const e = 1 - Math.abs(x) / (half + .01); if (e <= 0) continue;
      const heat = e * 1.25 - t * .75 + dith(x + 8, j) * .22;
      put(cx + x + sway, cy + 1 - j, heat > .62 ? [255, 244, 190] : heat > .36 ? [255, 206, 92] : heat > .1 ? [255, 140, 44] : [206, 66, 30], heat > -.15 ? 1 : .6);
    }
  }
  for (let i = 0; i < (blaze ? 16 : 9); i++) { const t = fr(rnd(i, 40) + f * .25), x = cx + (rnd(i, 41) - .5) * 18 + Math.sin(t * 5 + i) * 4; put(x, cy - H * .7 - t * h * .34, [255, 190, 90], (1 - t) * .9); }
  // dark corners
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x / w - .5) * 1.7, (y / h - .56) * 1.5) - .62; if (d > 0) put(x, y, [4, 8, 10], Math.min(.75, Math.floor((d * 1.7) * 6 + dith(x, y)) / 6)); }
}

// ---------- mounting ----------
let shown = null, timer = 0;
export function mountHearth(box, people, { calm = false, blaze = false } = {}) {
  clearInterval(timer);
  const canvas = box.querySelector('canvas'), r = canvas.getBoundingClientRect();
  const w = Math.max(130, Math.min(400, Math.round(r.width / 2))), h = Math.max(120, Math.round(r.height / 2));
  const key = `${w}x${h}|${blaze}|${people.map(p => `${p.id},${p.drift.toFixed(2)}`).join('|')}`;
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  if (shown?.key !== key) shown = { key, m: gather(people, w, h), frames: [] };
  const { m, frames } = shown;
  box.querySelectorAll('[data-pin]').forEach(el => {
    const p = m.pins.find(q => q.id === el.dataset.pin);
    if (!p) return;
    el.style.left = `${p.x / w * 100}%`; el.style.top = `${p.y / h * 100}%`; el.style.zIndex = Math.round(p.y);
    el.style.setProperty('--lit', (.42 + .72 * lit(m, p) ** .7).toFixed(2));
  });
  const draw = f => {
    if (!frames[f]) { paint(m, f, blaze); frames[f] = g.createImageData(w, h); copy(frames[f].data); }
    g.putImageData(frames[f], 0, 0);
  };
  draw(0);
  box.classList.add('ready');
  if (calm) return;
  let f = 0;
  timer = setInterval(() => { if (!canvas.isConnected) return clearInterval(timer); if (!document.hidden) draw(f = (f + 1) % 4); }, 150);
}
