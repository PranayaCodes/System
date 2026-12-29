// A small painter for landscapes: a pixel buffer with gradients, light, haze,
// stone texture and reflections. places.js uses it to paint every stop.
export let W = 160, H = 90;
let buf = null, sd = 1;

const cache = new Map();
export function rgb(c) {
  if (typeof c !== 'string') return c;
  let v = cache.get(c);
  if (!v) { const n = parseInt(c.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; cache.set(c, v); }
  return v;
}
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const shade = (c, k) => { c = rgb(c); return k <= 1 ? [c[0] * k, c[1] * k, c[2] * k] : mix(c, '#ffffff', k - 1); };
const fr = v => v - Math.floor(v);
export const rnd = (a, b = 0) => fr(Math.sin(a * 127.1 + b * 311.7 + sd * 74.7) * 43758.5453);
export const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return rnd(i) + (rnd(i + 1) - rnd(i)) * u; };
export const fbm = x => noise(x) * .55 + noise(x * 2.1 + 9) * .28 + noise(x * 4.3 + 31) * .17;

export function begin(w, h, seed) { W = w; H = h; sd = seed; buf = new Float32Array(w * h * 3); }
export function put(x, y, c, a = 1) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  c = rgb(c);
  const i = (y * W + x) * 3;
  for (let j = 0; j < 3; j++) buf[i + j] += (c[j] - buf[i + j]) * a;
}
export const get = (x, y) => { const i = (Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0))) * 3; return [buf[i], buf[i + 1], buf[i + 2]]; };
export function rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === 'function' ? c(i, j) : c, a); }

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const at = (stops, t) => { const n = stops.length - 1, p = Math.min(.9999, Math.max(0, t)) * n, i = Math.floor(p); return mix(stops[i], stops[i + 1], p - i); };
// Dithered sky, like an old 16-bit painting
export function sky(stops, y1 = H, steps = 14) {
  for (let y = 0; y < y1; y++) for (let x = 0; x < W; x++) {
    const v = (y / y1) * steps, q = Math.floor(v) + (fr(v) > (B4[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0);
    put(x, y, at(stops, q / steps));
  }
  rect(0, y1, W, H - y1, stops[stops.length - 1]);
}
export function stars(n, y1 = H * .6, c = '#ffffff') { for (let i = 0; i < n; i++) put(rnd(i, 1) * W, rnd(i, 2) * y1, c, .25 + rnd(i, 3) * .7); }
export function glow(cx, cy, r, c, a = .5, flat = 1) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.sqrt(x * x + y * y * flat * flat) / r;
    if (d < 1) put(cx + x, cy + y, c, a * Math.round((1 - d) ** 2 * 8 + B4[((cy + y) & 3) * 4 + ((cx + x) & 3)] / 16 - .5) / 8);
  }
}
export function disc(cx, cy, r, c, a = 1) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) put(cx + x, cy + y, typeof c === 'function' ? c(x, y) : c, a); }
export function haze(y0, y1, c, a0, a1) { for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) { const a = a0 + (a1 - a0) * (y - y0) / (y1 - y0); for (let x = 0; x < W; x++) put(x, y, c, a); } }
// Filled polygon; c can be a function of x and y
export function poly(pts, c, a = 1) {
  const ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]) - 1; x++) put(x, y, typeof c === 'function' ? c(x, y) : c, a);
  }
}
export function line(x0, y0, x1, y1, c, a = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, a); }
// Rolling land from a noisy skyline down to yb
export function land(y, amp, scale, off, top, bottom = top, yb = H) {
  for (let x = 0; x < W; x++) {
    const t = y - amp * (fbm(x / scale + off) - .5) * 2;
    for (let j = Math.round(t); j < yb; j++) put(x, j, mix(top, bottom, Math.min(1, (j - t) / Math.max(1, yb - t))));
  }
}
// One mountain: light on one side, optional snow that follows the rock
export function peak(cx, base, h, wl, wr, { lit = '#6b7a80', dark = '#2c383e', snow = 0, white = '#eef4f8', blue = '#7f9bb4', rough = 1, curve = 1, light = -1 } = {}) {
  const top = base - h;
  for (let y = 0; y <= h; y++) {
    const t = (y / h) ** curve;
    const l = cx - wl * t - (noise(y / 3 + cx) - .4) * 3 * rough * Math.min(1, y / 6), r = cx + wr * t + (noise(y / 3 + cx + 50) - .4) * 3 * rough * Math.min(1, y / 6);
    const mid = cx + (noise(y / 5 + cx * 2) - .5) * 9 * t * rough + (wr - wl) * .12 * t;
    for (let x = Math.round(l); x <= r; x++) {
      const on = (x < mid) === (light < 0);
      const grain = rnd(x, y + cx);
      const gully = noise(x / 2.6 + cx) - .5 + (noise(y / 4 + x / 7) - .5) * .6;
      let c = on ? lit : dark;
      if (snow && y < h * snow * (1 + gully * .9)) c = on ? white : blue;
      put(x, top + y, shade(c, .88 + grain * .1 + (gully > .12 ? .1 : gully < -.15 ? -.1 : 0)));
    }
  }
}
// A turned shape: half width for each row, lit from one side (domes, towers, statues)
export function lathe(cx, y0, h, half, c, { light = -.45, tex = .06, dark = .42 } = {}) {
  for (let j = 0; j < h; j++) {
    const w = half(j / (h - 1 || 1), j);
    for (let x = -Math.round(w); x <= Math.round(w); x++) {
      const u = w ? x / (w + .01) : 0;
      const k = Math.max(0, 1 - Math.abs(u - light) * .78);
      put(cx + x, y0 + j, shade(typeof c === 'function' ? c(x, j) : c, dark + k * (1.02 - dark) + (rnd(cx + x, y0 + j) - .5) * tex * 2));
    }
  }
}
// Block of stone, lit on the left edge
export function block(x, y, w, h, c, { tex = .08, rim = 1.18, side = .7 } = {}) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (i === 0 ? rim : i >= w - Math.max(1, w * .28) ? side : 1) * (j === 0 ? 1.1 : 1);
    put(x + i, y + j, shade(c, Math.min(1.5, k * (1 - tex + rnd(x + i, y + j) * tex * 2))));
  }
}
// Mirror what stands above the waterline, broken up by ripples
export function water(y, tint, a = .45, { depth = H - y, ripple = 1, spark = null } = {}) {
  for (let j = 0; j < depth && y + j < H; j++) for (let x = 0; x < W; x++) {
    const wob = Math.sin(j * 1.7 + x * .05) * ripple * (j / 10 + .4) + (rnd(j, 7) - .5) * ripple * 2;
    put(x, y + j, mix(get(x + wob, Math.max(0, y - 1 - j * 1.05)), tint, Math.min(.93, a + j / depth * .3)));
  }
  if (spark) for (let i = 0; i < 40; i++) { const jj = rnd(i, 5) ** 1.5 * depth, xx = rnd(i, 6) * W, ln = 1 + jj / 6; for (let q = 0; q < ln; q++) put(xx + q, y + jj, spark, .35); }
}
// Turn the picture into the deep: tint, light shafts, drifting specks
export function undersea(top = '#2f8f9a', deep = '#04141f', shafts = 6) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, mix(top, deep, Math.min(1, y / H * 1.15)), .42 + .2 * y / H);
  for (let i = 0; i < shafts; i++) { const x0 = rnd(i, 21) * W * 1.1, w = 3 + rnd(i, 22) * 8; for (let y = 0; y < H * .85; y++) for (let q = 0; q < w + y / 12; q++) put(x0 - y * .35 + q, y, '#c8fff0', .10 * (1 - y / (H * .85))); }
  for (let i = 0; i < 46; i++) put(rnd(i, 31) * W, rnd(i, 32) * H, '#d8fff4', .12 + rnd(i, 33) * .3);
}
export function clouds(y, amp, scale, off, c, a = .8, thick = 10) {
  for (let x = 0; x < W; x++) { const t = y - amp * fbm(x / scale + off) * 1.6; for (let j = 0; j < thick + amp; j++) { const k = Math.min(1, j / 3) * (1 - j / (thick + amp)); if (k > (B4[((t + j) & 3) * 4 + (x & 3)] + .5) / 22) put(x, t + j, shade(c, 1 - j * .012), a); } }
}
export function flame(x, y, s = 1) { glow(x, y, 10 * s, '#ffa040', .5); put(x, y, '#ffe9a0'); put(x, y - 1, '#ffc050'); put(x, y - 2 * s, '#ff8a30', .8); }
export function palm(x, y, h, c = '#0d1a14') { for (let j = 0; j < h; j++) put(x + Math.sin(j / h * 1.3) * h * .12, y - j, c); const tx = x + Math.sin(1.3) * h * .12, ty = y - h; for (const [dx, dy] of [[-6, 1], [-5, -2], [-2, -4], [2, -4], [5, -2], [6, 1], [-4, 3], [4, 3]]) for (let q = 0; q <= 6; q++) put(tx + dx * q / 6, ty + dy * q / 6 + (q / 6) ** 2 * 2, c); }
export function tree(x, y, s, c) { for (let j = 0; j < s * 2; j++) { const w = (1 - Math.abs(j / s - 1)) * s * .8 + .6; for (let i = -w; i <= w; i++) put(x + i, y - j, shade(c, .8 + rnd(x + i, y - j) * .4)); } }
export function cypress(x, y, h, c) { for (let j = 0; j < h; j++) { const w = Math.sin((j / h) ** .7 * 3.1) * h * .13 + .4; for (let i = -w; i <= w; i++) put(x + i, y - h + j, shade(c, i < 0 ? 1.08 : .8)); } }
// A tiny person, for scale
export function person(x, y, c = '#0a0f0d') { put(x, y - 4, c); for (const j of [3, 2, 1]) { put(x, y - j, c); put(x + 1, y - j, c, j === 1 ? .55 : .9); } put(x, y, c); put(x + 1, y, c, .7); }
export function boat(x, y, s, c = '#1a1410', sail = '#d8c9a0') { for (let i = -s; i <= s; i++) { put(x + i, y, c); if (Math.abs(i) < s - 1) put(x + i, y + 1, c); } put(x - s, y - 1, c); put(x + s, y - 1, c); for (let j = 1; j < s * 1.7; j++) { put(x, y - j, c); if (j > 2) for (let i = 1; i < s * .9; i++) put(x + i - s * .45, y - j, sail, .92); } }
export function vignette(a = .5) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.max(0, Math.hypot((x / W - .5) * 1.5, (y / H - .5) * 1.5) - .55); put(x, y, '#04080a', Math.min(.8, d * a * 1.6)); } }

// Copy the picture into canvas pixels
export function copy(out) { for (let i = 0, j = 0; i < buf.length; i += 3, j += 4) { out[j] = buf[i]; out[j + 1] = buf[i + 1]; out[j + 2] = buf[i + 2]; out[j + 3] = 255; } }
export function finish(dim) {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const cx = cv.getContext('2d'), im = cx.createImageData(W, H);
  for (let i = 0, j = 0; i < buf.length; i += 3, j += 4) {
    let [r, g, b] = [buf[i], buf[i + 1], buf[i + 2]];
    if (dim) { const l = (r * .3 + g * .59 + b * .11) * .34 + 8; r = l * .8; g = l * 1.02; b = l; }
    im.data[j] = r; im.data[j + 1] = g; im.data[j + 2] = b; im.data[j + 3] = 255;
  }
  cx.putImageData(im, 0, 0);
  return cv.toDataURL('image/png');
}
