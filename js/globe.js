// A pixel globe you can turn: real coastlines, daylight from the upper left,
// and a pin for every stop on the journey. Drawn small and scaled up, so it
// matches the painted places.
import { LAND } from './land.js';
import { PLACES, PLACE_KINDS } from './data.js';

const SIZE = 184, BASE_R = 80, RAD = Math.PI / 180;
let W = SIZE, MX = SIZE / 2; // the canvas widens to fill its box
const MY = SIZE / 2;
const BITS = Uint8Array.from(atob(LAND.bits), c => c.charCodeAt(0));
const isLand = (lat, lon) => {
  const r = Math.min(LAND.h - 1, Math.max(0, Math.floor((90 - lat) / LAND.step)));
  const c = ((Math.floor((lon + 180) / LAND.step) % LAND.w) + LAND.w) % LAND.w;
  const i = r * LAND.w + c;
  return (BITS[i >> 3] >> (i & 7)) & 1;
};
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const noise = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Colour of the ground: ice, forest, dry belts, all from latitude and a little noise.
// Baked once, because it never changes.
const SKIN = (() => {
  const px = new Uint8Array(LAND.w * LAND.h * 3);
  const DESERT = [[15, 32, -17, 60], [35, 48, 55, 110], [-32, -19, 114, 145], [-30, -18, 12, 24], [23, 38, -118, -102], [-28, -5, -78, -69], [14, 32, 36, 72]];
  for (let r = 0; r < LAND.h; r++) for (let c = 0; c < LAND.w; c++) {
    const lat = 90 - (r + .5) * LAND.step, lon = -180 + (c + .5) * LAND.step, n = noise(r, c), a = Math.abs(lat) + (noise(c, r + 9) - .5) * 9;
    let col;
    if (isLand(lat, lon)) {
      const edge = n * 5;
      if (a > 74 - edge || (lat > 60 && lon > -58 && lon < -18) || lat < -62) col = '#dfeaf0';
      else if (DESERT.some(([s, t, w, e]) => lat > s + edge * .5 && lat < t - edge * .5 && lon > w + edge && lon < e - edge)) col = n > .5 ? '#cfa463' : '#bd8f51';
      else if (a > 56) col = n > .5 ? '#5f7f63' : '#4f6f58';
      else if (a < 14) col = n > .5 ? '#2f7d45' : '#276b3c';
      else col = n > .55 ? '#4f8f4a' : n > .2 ? '#437f43' : '#7f9350';
    } else {
      const coast = isLand(lat + 1.5, lon) || isLand(lat - 1.5, lon) || isLand(lat, lon + 1.5) || isLand(lat, lon - 1.5);
      col = coast ? '#2f7f9a' : n > .5 ? '#164a6b' : '#144564';
    }
    px.set(hex(col), (r * LAND.w + c) * 3);
  }
  return px;
})();

const vec = (lat, lon) => { const c = Math.cos(lat * RAD); return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)]; };
const PINS = PLACES.map(p => ({ p, v: vec(p.lat, p.lon), rgb: hex(PLACE_KINDS[p.kind].color) }));

// Camera, kept between renders so the globe stays where you left it
const cam = { lat: 25, lon: 10, zoom: 1 };
let live = null;
export const zoomLevel = () => cam.zoom;

function project(v, R) {
  const a = -cam.lon * RAD, b = cam.lat * RAD;
  const x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z0 = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
  const y = v[1] * Math.cos(b) - z0 * Math.sin(b), z = v[1] * Math.sin(b) + z0 * Math.cos(b);
  return [MX + x * R, MY - y * R, z];
}

function paintGlobe(g, im, states, t, showRoad) {
  const R = BASE_R * cam.zoom, d = im.data, R2 = R * R;
  const sb = Math.sin(cam.lat * RAD), cb = Math.cos(cam.lat * RAD), lon0 = cam.lon;
  for (let py = 0, o = 0; py < SIZE; py++) for (let px = 0; px < W; px++, o += 4) {
    const x = px + .5 - MX, y = MY - py - .5, q = x * x + y * y;
    if (q > R2) {
      const e = Math.sqrt(q) - R, k = Math.max(0, 1 - e / 11);
      d[o] = 96; d[o + 1] = 190; d[o + 2] = 214;
      d[o + 3] = k * k * 150 * (BAYER[(py & 3) * 4 + (px & 3)] / 16 < k + .15 ? 1 : .45) * (x - y < 0 ? 1 : .55);
      continue;
    }
    const nx = x / R, ny = y / R, nz = Math.sqrt(1 - nx * nx - ny * ny);
    const wy = ny * cb + nz * sb, wz = nz * cb - ny * sb;
    const lat = Math.asin(wy) / RAD, lon = Math.atan2(nx, wz) / RAD + lon0;
    const r = Math.min(LAND.h - 1, Math.max(0, Math.floor((90 - lat) / LAND.step)));
    const c = ((Math.floor((lon + 180) / LAND.step) % LAND.w) + LAND.w) % LAND.w, s = (r * LAND.w + c) * 3;
    // light in four steps, dithered between them
    let l = Math.max(0, nx * -.5 + ny * .45 + nz * .74);
    l = Math.floor(l * 6 + BAYER[(py & 3) * 4 + (px & 3)] / 16) / 6;
    const k = .3 + l * .86, rim = (1 - nz) ** 3 * .5;
    d[o] = Math.min(255, SKIN[s] * k + 70 * rim); d[o + 1] = Math.min(255, SKIN[s + 1] * k + 150 * rim); d[o + 2] = Math.min(255, SKIN[s + 2] * k + 190 * rim); d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  if (!states) return;

  // the road so far, along great circles
  const road = !showRoad ? [] : PINS.filter(q => states[q.p.id] === 'done' || states[q.p.id] === 'here');
  g.fillStyle = '#fff2c4';
  for (let i = 1; i < road.length; i++) {
    const a = road[i - 1].v, b = road[i].v, dot = Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), w = Math.acos(dot);
    const n = Math.max(2, Math.round(w * R / 4));
    for (let j = 1; j < n; j++) {
      const f = j / n, u = Math.sin((1 - f) * w) / Math.sin(w), z = Math.sin(f * w) / Math.sin(w), h = 1 + Math.sin(f * Math.PI) * w * .06;
      const [x, y, q] = project([(a[0] * u + b[0] * z) * h, (a[1] * u + b[1] * z) * h, (a[2] * u + b[2] * z) * h], R);
      if (q > 0) g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
  const order = { locked: 0, next: 1, done: 2, here: 3 };
  for (const q of [...PINS].sort((a, b) => order[states[a.p.id]] - order[states[b.p.id]])) {
    const [fx, fy, z] = project(q.v, R), st = states[q.p.id];
    if (z < .08) continue;
    const x = Math.round(fx), y = Math.round(fy), [cr, cg, cb2] = q.rgb;
    const col = st === 'locked' ? `rgb(${cr * .5 + 30},${cg * .5 + 34},${cb2 * .5 + 40})` : `rgb(${cr},${cg},${cb2})`;
    if (st === 'here' || st === 'next') {
      const r = 4 + (t * 7 % 7);
      g.fillStyle = `rgba(255,242,196,${(1 - (r - 4) / 7) * (st === 'here' ? .95 : .55)})`;
      for (let a = 0; a < 28; a++) g.fillRect(Math.round(x + Math.cos(a / 28 * 6.284) * r), Math.round(y + Math.sin(a / 28 * 6.284) * r), 1, 1);
    }
    const s = st === 'here' ? 2 : 1;
    g.fillStyle = '#050806'; g.fillRect(x - s - 1, y - s, s * 2 + 3, s * 2 + 1); g.fillRect(x - s, y - s - 1, s * 2 + 1, s * 2 + 3);
    g.fillStyle = col; g.fillRect(x - s, y - s, s * 2 + 1, s * 2 + 1);
    if (st === 'done') { g.fillStyle = '#fffbe6'; g.fillRect(x, y, 1, 1); }
    if (st === 'here') { g.fillStyle = '#fffbe6'; g.fillRect(x - 1, y - 1, 2, 2); }
  }
}

const ease = t => 1 - (1 - t) ** 3;
const near = (a, b) => a + ((((b - a) % 360) + 540) % 360 - 180);

// states: { placeId: 'done' | 'here' | 'next' | 'locked' }, or null for a plain spinning globe
export function mountGlobe(canvas, { states = null, focus = null, spin = false, calm = false, road = true, onPick = null } = {}) {
  live?.stop();
  const box = canvas.getBoundingClientRect();
  W = Math.max(SIZE, Math.min(420, Math.round(SIZE * (box.width / box.height || 1)))); MX = W / 2;
  canvas.width = W; canvas.height = SIZE;
  const g = canvas.getContext('2d'), im = g.createImageData(W, SIZE), t0 = performance.now();
  let raf = 0, last = 0, move = null, drag = null, vel = 0, dirty = true, on = true;
  const target = focus && PLACES.find(p => p.id === focus);
  const fly = (lat, lon, ms = 1100, zoom = cam.zoom) => { move = { a: { ...cam }, b: { lat, lon: near(cam.lon, lon), zoom }, t: performance.now(), ms: calm ? 1 : ms }; };
  if (spin) { cam.zoom = 1; cam.lat = 18; }
  else if (target && live?.focus !== focus) fly(Math.max(-50, Math.min(50, target.lat * .8)), target.lon, live ? 1100 : 1600, live ? cam.zoom : 1.06);

  const pulse = states && !calm;
  const frame = now => {
    if (!on) return;
    if (!canvas.isConnected) return stop();
    raf = requestAnimationFrame(frame);
    if (move) {
      const f = Math.min(1, (now - move.t) / move.ms), e = ease(f);
      for (const k of ['lat', 'lon', 'zoom']) cam[k] = move.a[k] + (move.b[k] - move.a[k]) * e;
      dirty = true;
      if (f >= 1) move = null;
    } else if (vel && !drag) { cam.lon += vel; vel *= .94; if (Math.abs(vel) < .05) vel = 0; dirty = true; }
    // moving: every frame (about 30 a second). Resting: only the pulse, slowly.
    const gap = dirty || spin ? 30 : pulse ? 120 : Infinity;
    if (now - last < gap) return;
    if (spin && !calm && !drag) cam.lon += Math.min(60, now - last) * .008;
    last = now; dirty = false;
    paintGlobe(g, im, states, calm ? .4 : (now - t0) / 1000, road);
  };
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * SIZE]; };
  canvas.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, lat: cam.lat, lon: cam.lon, far: 0, px: e.clientX, id: e.pointerId }; vel = 0; move = null; };
  canvas.onpointermove = e => {
    if (!drag) { if (onPick) canvas.style.cursor = hit(at(e)) ? 'pointer' : 'grab'; return; }
    const k = 90 / (canvas.getBoundingClientRect().height * .43 * cam.zoom), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.far = Math.max(drag.far, Math.hypot(dx, dy));
    if (drag.far > 5 && !canvas.hasPointerCapture(drag.id)) { try { canvas.setPointerCapture(drag.id); } catch { /* gone */ } }
    cam.lon = drag.lon - dx * k * .75; cam.lat = Math.max(-75, Math.min(75, drag.lat + dy * k * .75));
    vel = calm ? 0 : -(e.clientX - drag.px) * k * .75; drag.px = e.clientX; dirty = true;
  };
  const hit = ([x, y]) => {
    let best = null, bd = 9;
    for (const q of PINS) { const [px, py, z] = project(q.v, BASE_R * cam.zoom); if (z < .08) continue; const dd = Math.hypot(px - x, py - y); if (dd < bd) { bd = dd; best = q.p.id; } }
    return best;
  };
  canvas.onpointerup = e => { const tap = drag && drag.far < 8; drag = null; if (tap && onPick) { vel = 0; const id = hit(at(e)); if (id) onPick(id); } };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onkeydown = e => {
    const d = { ArrowLeft: [0, -12], ArrowRight: [0, 12], ArrowUp: [10, 0], ArrowDown: [-10, 0] }[e.key];
    if (d) { e.preventDefault(); move = null; cam.lat = Math.max(-75, Math.min(75, cam.lat + d[0])); cam.lon += d[1]; dirty = true; }
  };
  function stop() { on = false; cancelAnimationFrame(raf); if (live?.canvas === canvas) live = { focus: live.focus, stop() {} }; }
  live = { canvas, focus, stop, fly, zoom: z => fly(cam.lat, cam.lon, 350, Math.max(1, Math.min(3.4, z))) };
  raf = requestAnimationFrame(frame);
}
export const zoomBy = f => live?.zoom?.(cam.zoom * f);
export const flyTo = id => { const p = PLACES.find(x => x.id === id); if (p) live?.fly?.(Math.max(-60, Math.min(60, p.lat)), p.lon, 900, Math.max(cam.zoom, 1.8)); };
