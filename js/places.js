// Every stop on the world journey, painted at 160 x 90.
import * as B from './paint.js';
import { PLACES } from './data.js';
const { sky, stars, glow, disc, haze, poly, line, land, peak, lathe, block, water, undersea, clouds, flame, palm, tree, cypress, person, boat, vignette, put, rect, rnd, noise, fbm, mix, shade } = B;
const INK = '#0a0f0d';

function pyramid(cx, base, h, half, lit, dark) {
  const edge = cx + half * .22;
  for (let y = 0; y <= h; y++) {
    const w = half * y / h, m = cx + (edge - cx) * y / h;
    for (let x = Math.round(cx - w); x <= cx + w; x++) {
      const row = y % 3 === 0 ? .9 : 1, gap = rnd(Math.floor(x / 3 + (y / 3 | 0) * .5), y / 3 | 0);
      put(x, base - h + y, shade(x < m ? lit : dark, row * (.9 + gap * .16)));
    }
  }
}
function column(x, y, w, h, c) { block(x, y, w, h, c, { tex: .04 }); rect(x - 1, y, w + 2, 1, shade(c, 1.15)); rect(x - 1, y + h - 1, w + 2, 1, shade(c, .8)); }
function temple(x, y, w, h, c, n, dark = '#1a1512') {
  const roof = Math.round(h * .34);
  rect(x + 1, y + roof, w - 2, h - roof, dark);
  for (let i = 0; i < n; i++) column(Math.round(x + 1 + i * (w - 4) / (n - 1)), y + roof + 1, 2, h - roof - 1, c);
  rect(x - 1, y + roof - 2, w + 2, 3, (i, j) => shade(c, j ? .95 : 1.15));
  poly([[x - 2, y + roof - 2], [x + w / 2, y], [x + w + 2, y + roof - 2]], (a, b) => shade(c, a < x + w / 2 ? 1.05 : .78));
  for (let j = 0; j < 3; j++) rect(x - 1 - j, y + h + j, w + 2 + j * 2, 1, shade(c, .9 - j * .14));
}
function trilithon(x, y, w, h, c) {
  const p = Math.round(w * .3);
  block(x, y + 4, p, h - 4, c, { tex: .16, rim: 1.5 }); block(x + w - p, y + 4, p, h - 4, c, { tex: .16, rim: 1.5 });
  block(x - 1, y, w + 2, 5, shade(c, 1.12), { tex: .16, rim: 1.4 });
}
const spire = (cx, base, h, w, c) => lathe(cx, base - h, h, t => Math.max(.4, w * Math.sin(Math.min(1, t * 1.02) * 1.57) ** 1.5 * (1 - .07 * (Math.round(t * h) % 4 === 0))), c);

const SCENES = {
  stonehenge() {
    sky(['#1d2440', '#4a3a5e', '#a8586a', '#f0995a', '#ffd98a'], 62);
    stars(26, 26); clouds(30, 7, 26, 3, '#c9707a', .5, 5); clouds(42, 5, 20, 8, '#f2b06a', .5, 4);
    glow(82, 60, 46, '#ffd27a', .85); disc(82, 58, 7, '#fff2c4');
    land(62, 3, 40, 2, '#5b5a3a', '#1a2216');
    for (const [x, y, w, h] of [[30, 47, 14, 17], [118, 46, 14, 18]]) trilithon(x, y, w, h, '#4e4a52');
    trilithon(8, 40, 19, 27, '#3a3842'); trilithon(134, 41, 19, 26, '#3a3842');
    trilithon(68, 32, 28, 35, '#454049');
    for (const [x, y, w, h] of [[50, 52, 5, 14], [104, 50, 6, 16], [47, 64, 12, 4], [108, 66, 11, 4]]) block(x, y, w, h, '#454049', { tex: .16, rim: 1.4 });
    for (let i = 0; i < 260; i++) { const x = rnd(i, 1) * 160, y = 67 + rnd(i, 2) * 23; put(x, y, rnd(i, 3) > .5 ? '#6e7440' : '#101810', .6); put(x, y - 1, '#8a8a4a', .3); }
    poly([[70, 68], [94, 68], [104, 90], [60, 90]], '#ffcf7a', .16);
    person(100, 71);
  },
  knossos() {
    rect(0, 0, 160, 90, '#17110e');
    // a maze carved with a depth-first walk
    const n = 26, m = 14, c = 6, open = {}; const st = [[1, 1]]; open['1,1'] = 1; let k = 0;
    while (st.length) { const [x, y] = st[st.length - 1]; const d = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => x + a > 0 && y + b > 0 && x + a < n && y + b < m + 1 && !open[(x + a) + ',' + (y + b)]); if (!d.length) { st.pop(); continue; } const [a, b] = d[Math.floor(rnd(k++, 5) * d.length)]; open[(x + a / 2) + ',' + (y + b / 2)] = 1; open[(x + a) + ',' + (y + b)] = 1; st.push([x + a, y + b]); }
    for (let y = 0; y < 16; y++) for (let x = 0; x < 28; x++) {
      const room = Math.abs(x - 13) <= 2 && Math.abs(y - 7) <= 1, o = open[x + ',' + y] || room;
      const px = x * c - 2, py = y * c - 2;
      if (o) rect(px, py, c, c, (i, j) => shade('#4a382a', .8 + rnd(px + i, py + j) * .25));
      else { const face = open[x + ',' + (y + 1)] ? 3 : 0; rect(px, py, c, c, (i, j) => shade('#b08a62', (i === 0 ? 1.12 : 1) * (.84 + rnd(px + i, py + j) * .2))); if (face) rect(px, py + c - face, c, face, (i, j) => shade('#5a3e2c', .8 + rnd(px + i, j) * .3)); }
    }
    glow(78, 42, 44, '#ff9a48', .75);
    // something waits in the middle
    poly([[73, 47], [74, 40], [78, 37], [83, 40], [84, 47]], INK); disc(78, 37, 2, INK);
    line(76, 36, 72, 33, '#1a100a'); line(72, 33, 72, 31, '#e8d8b0'); line(81, 36, 85, 33, '#1a100a'); line(85, 33, 85, 31, '#e8d8b0');
    put(77, 37, '#ff5030'); put(80, 37, '#ff5030');
    flame(66, 38, .6); flame(90, 38, .6);
    vignette(1.5);
    glow(7, 76, 14, '#ffd27a', .6); person(7, 78, '#120c08');
  },
  troy() {
    sky(['#0a1024', '#18244a', '#3a3a62', '#8a5a58'], 70); stars(70, 44); disc(130, 16, 6, '#f2ead0'); glow(130, 16, 22, '#c8d4ff', .35);
    land(62, 5, 34, 4, '#2a2a3a', '#14141c');
    block(0, 44, 160, 24, '#5c5460', { tex: .14 }); for (let x = 0; x < 160; x += 6) block(x, 40, 4, 4, '#665d68');
    for (let y = 48; y < 68; y += 4) for (let x = (y % 8 ? 0 : 4); x < 160; x += 9) rect(x, y, 1, 3, '#2e2934', .7);
    for (const x of [12, 58, 134]) { block(x, 28, 17, 40, '#6e6570', { tex: .12 }); for (let i = 0; i < 4; i++) block(x - 1 + i * 5, 24, 3, 4, '#7a707c'); rect(x + 7, 36, 3, 6, '#ffb050'); glow(x + 8, 39, 9, '#ffa040', .5); }
    for (let i = 0; i < 5; i++) { rect(36 + i * 4, 33 + (i % 2) * 3, 5, 9, '#4a4350'); if (i % 2) rect(38 + i * 4, 37, 1, 2, '#ffc060'); }
    land(72, 2, 30, 8, '#4a3e34', '#171310');
    // the wooden horse
    const w = (x, y) => shade('#7a4e2c', (y % 4 === 0 ? .62 : 1) * (.82 + rnd(x, y) * .3) * (x < 98 ? 1.15 : .85));
    poly([[80, 50], [84, 45], [106, 45], [112, 48], [112, 60], [82, 61]], w);
    poly([[80, 58], [76, 40], [70, 34], [76, 27], [84, 27], [90, 36], [92, 50]], w);
    poly([[78, 28], [64, 36], [66, 41], [78, 38]], w); poly([[79, 28], [80, 22], [83, 28]], w);
    for (const x of [82, 88, 102, 108]) { rect(x, 58, 3, 18, w2 => shade('#5e3a20', w2 ? .75 : 1.1)); }
    line(112, 49, 117, 62, '#5e3a20'); line(113, 49, 118, 62, '#3a2414'); for (let i = 0; i < 8; i++) line(84 + i, 28 + i * 2, 88 + i, 30 + i * 2, '#3a2414');
    rect(78, 75, 38, 3, '#4a2e1a'); for (const x of [84, 110]) { disc(x, 80, 5, '#4a2e1a'); disc(x, 80, 3, '#7a4e2c'); put(x, 80, INK); } put(76, 31, '#ffd070');
    for (const x of [30, 44, 130]) { line(x, 82, x, 75, '#2a1c12'); flame(x, 74, .9); } person(38, 84); person(50, 83); person(124, 84);
    vignette(.7);
  },
  olympus() {
    sky(['#24406e', '#5a7ab0', '#c89a9a', '#ffd9a0'], 74); glow(118, 34, 50, '#ffe0a0', .6);
    peak(28, 78, 38, 40, 34, { lit: '#8a86a0', dark: '#4e5478', snow: .3, blue: '#8c9cc8' }); peak(138, 80, 42, 40, 40, { lit: '#a08a96', dark: '#565678', snow: .32, blue: '#8c9cc8', light: 1 });
    haze(30, 80, '#d8b0b0', 0, .5);
    peak(80, 92, 62, 66, 64, { lit: '#a89a98', dark: '#45496a', snow: .5, white: '#fff0dc', blue: '#8a9cc4', light: 1, curve: .62 });
    glow(81, 26, 30, '#fff0b8', .8); poly([[62, 40], [66, 33], [95, 33], [101, 40]], (x, y) => shade('#fff0dc', .82 + rnd(x, y) * .2)); temple(69, 20, 22, 12, '#f4e6c8', 6, '#8a6a4a');
    clouds(52, 10, 22, 5, '#e8c8c4', .85, 12); clouds(64, 9, 30, 12, '#f4dcc8', .95, 14); clouds(74, 8, 18, 20, '#fff0dc', 1, 18);
    for (const [x, y] of [[36, 22], [41, 20], [47, 23]]) { put(x, y, INK); put(x - 1, y - 1, INK); put(x + 1, y - 1, INK); }
  },
  acropolis() {
    sky(['#1a2450', '#5a4a80', '#c86a70', '#ffb070'], 66); stars(20, 20); glow(20, 62, 54, '#ffc070', .7);
    land(62, 6, 30, 3, '#6a5068', '#4a3a50');
    poly([[34, 72], [44, 50], [56, 44], [122, 42], [134, 48], [146, 72]], (x, y) => shade('#8a6a56', (x < 80 ? 1.12 : .74) * (.8 + noise(x / 3) * .3 + rnd(x, y) * .1)));
    rect(50, 43, 78, 4, (i, j) => shade('#a88a6c', .85 + rnd(i, j) * .25));
    temple(66, 18, 46, 25, '#f0d8b0', 9, '#5a3a34'); block(52, 34, 11, 9, '#d8b890'); for (let i = 0; i < 3; i++) column(118 + i * 4, 33, 2, 10, '#e0c49c');
    land(74, 4, 26, 11, '#3a3440', '#14141a');
    for (let i = 0; i < 34; i++) { const x = rnd(i, 1) * 160, y = 74 + rnd(i, 2) * 12; block(x, y, 6, 5, mix('#8a6a5a', '#2a2430', (y - 74) / 14)); rect(x - 1, y - 1, 8, 1, '#a0563c'); if (rnd(i, 4) > .5) put(x + 2, y + 2, '#ffd070'); }
    for (const [x, h] of [[10, 26], [17, 20], [148, 28], [26, 15], [155, 21]]) cypress(x, 90, h, '#16261e');
  },
  camelot() {
    sky(['#0c1630', '#1e3354', '#4a6480', '#a0a8a8'], 62); stars(50, 30); disc(34, 18, 8, '#eef0e4'); glow(34, 18, 30, '#d0e0ff', .5);
    peak(20, 64, 26, 30, 40, { lit: '#4a6078', dark: '#32465e' }); peak(140, 64, 30, 44, 30, { lit: '#4a6078', dark: '#32465e' }); haze(36, 64, '#90a4b0', 0, .6);
    poly([[40, 64], [56, 52], [110, 50], [128, 64]], (x, y) => shade('#2c4034', .8 + rnd(x, y) * .4));
    const T = (x, y, w, h, r = 8) => { lathe(x, y, h, () => w, '#a8aab0', { tex: .05 }); for (let i = -w; i <= w; i += 2) put(x + i, y - 1, '#c8cad0'); lathe(x, y - r - 1, r + 1, t => (w + 1) * t, '#3a5688', { tex: .04 }); line(x, y - r - 2, x, y - r - 5, '#6a5a3a'); rect(x + 1, y - r - 5, 4, 2, '#c03a34'); rect(x, y + 5, 1, 3, '#ffd070'); };
    block(56, 38, 54, 18, '#8a8e98', { tex: .07 }); for (let x = 56; x < 110; x += 4) block(x, 36, 2, 2, '#a0a4ac');
    T(70, 24, 4, 30); T(96, 26, 4, 28); T(83, 14, 5, 40, 11); T(57, 34, 4, 22); T(109, 34, 4, 22);
    rect(80, 47, 7, 9, '#20160e'); rect(81, 46, 5, 1, '#20160e'); for (let i = 0; i < 9; i++) if (rnd(i, 3) > .3) rect(62 + i * 5, 43, 1, 2, '#ffcf70');
    glow(83, 48, 14, '#ffc060', .35);
    water(64, '#122238', .42, { spark: '#cfe0f0' }); clouds(60, 5, 24, 7, '#b8c8d0', .55, 6);
    poly([[0, 90], [0, 78], [22, 84], [30, 90]], '#0a1410'); tree(8, 80, 9, '#12241c'); boat(120, 78, 4, '#0a1014', '#8a98a8'); vignette(.6);
  },
  rome() {
    sky(['#2e5a94', '#7aa0c0', '#e8c48c', '#ffdf9c'], 60); clouds(20, 6, 30, 4, '#fff0d8', .7, 6); glow(150, 46, 60, '#ffe0a0', .6);
    land(56, 5, 26, 2, '#8a8a78', '#6e6a58'); for (let i = 0; i < 26; i++) { const x = rnd(i, 1) * 160, y = 48 + rnd(i, 2) * 8; block(x, y, 8, 9, '#c8a07c'); rect(x - 1, y - 1, 10, 1, '#b0583a'); }
    // the Colosseum, whole again
    for (let y = 0; y < 38; y++) { const tier = Math.floor(y / 9.5), ly = y - tier * 9.5; for (let x = -47; x <= 47; x++) { const u = x / 47, yy = 24 + y + Math.sqrt(1 - u * u) * 7 - 4; const a = Math.asin(u) * 9; const ar = Math.abs(fr(a) - .5); const hole = tier > 0 && ly > 2.5 && ar < .3 && !(ly < 4.5 && ar > .2); const lit = .62 + .5 * Math.max(0, 1 - Math.abs(u - .45)); const c = hole ? '#4a2a1a' : ly < 1.2 ? '#fff0cc' : '#e4c08c'; put(78 + x, yy, shade(c, lit * (.93 + rnd(x, y) * .1))); if (tier === 0 && ly > 4 && ly < 7 && ar < .12) put(78 + x, yy, '#6a4024'); } }
    for (let i = 0; i < 7; i++) { const x = 40 + i * 12.6; line(x, 21 + Math.abs(i - 3), x, 17 + Math.abs(i - 3), '#6a4a2a'); rect(x + 1, 17 + Math.abs(i - 3), 4, 2, '#c03028'); }
    land(72, 1, 40, 1, '#caa57a', '#6a4c34'); poly([[70, 72], [90, 72], [116, 90], [44, 90]], (x, y) => shade('#d8bc94', ((x + (y >> 2) * 3) % 7 === 0 || y % 4 === 0) ? .78 : 1));
    for (const x of [6, 22, 134, 150]) { const h = 48; column(x, 32, 5, h, '#f0dcb8'); rect(x - 2, 29, 9, 3, '#fff0d0'); rect(x - 2, 80, 9, 3, '#c8a880'); } rect(0, 24, 31, 5, (i, j) => shade('#f0dcb8', j ? .92 : 1.1)); rect(130, 24, 30, 5, (i, j) => shade('#e0c8a0', j ? .9 : 1.1));
    for (const [x, y] of [[74, 77], [80, 80], [92, 76], [66, 82], [98, 82]]) person(x, y, '#5a2a20'); cypress(34, 78, 18, '#3a5030'); cypress(126, 78, 20, '#2e4428');
  },
  pompeii() {
    sky(['#0c0a12', '#241420', '#5a2420', '#b0502a'], 64);
    peak(84, 70, 44, 62, 60, { lit: '#5a3a38', dark: '#1e1418', curve: 1.25 }); rect(76, 26, 16, 2, '#ff8a40');
    for (let i = 0; i < 900; i++) { const t = rnd(i, 1), y = 26 - t * 30, w = 6 + t ** 1.3 * 60, x = 84 + (rnd(i, 2) - .5) * 2 * w; disc(x, y, 2 + t * 3 | 0, shade(mix('#8a4a34', '#2a2026', t), .7 + rnd(i, 3) * .5), .55); }
    glow(84, 26, 30, '#ff7a30', .9); for (const [dx, k] of [[-10, 3], [4, 5], [14, 7]]) for (let j = 0; j < 30; j++) { put(84 + dx * (.4 + j / 26) + noise(j / 3 + k) * 5, 28 + j, '#ff9a40'); put(85 + dx * (.4 + j / 26) + noise(j / 3 + k) * 5, 28 + j, '#d84a20'); }
    for (let i = 0; i < 40; i++) put(rnd(i, 8) * 160, rnd(i, 9) * 66, '#ffb060', .7);
    land(72, 1, 30, 2, '#3a2624', '#120c0c');
    for (let i = 0; i < 9; i++) { const x = i < 4 ? i * 13 - 4 : 92 + (i - 4) * 15, h = 14 + rnd(i, 4) * 10; block(x, 72 - h, 12, h + 4, '#5a3e38', { tex: .1 }); rect(x - 1, 71 - h, 14, 2, '#8a4430'); rect(x + 4, 78 - h, 2, 3, '#ffb858'); }
    poly([[54, 76], [90, 76], [116, 90], [30, 90]], (x, y) => shade('#5c4844', ((x + y) % 6 === 0 || y % 5 === 0) ? .66 : 1));
    for (const x of [40, 104]) { column(x, 44, 5, 36, '#b89a88'); rect(x - 2, 41, 9, 3, '#d0b4a0'); } column(118, 56, 5, 24, '#a08474'); rect(36, 37, 78, 4, (i, j) => shade('#b89a88', j ? .8 : 1.1));
    for (const [x, y] of [[62, 82], [68, 84], [80, 81]]) person(x, y); haze(0, 90, '#5a2a1c', 0, .16); vignette(.8);
  },
  giza() {
    sky(['#2c3a72', '#8a5a8a', '#f08a62', '#ffd48a'], 66); stars(18, 16); disc(38, 54, 9, '#fff0c0'); glow(38, 54, 52, '#ffc070', .75);
    clouds(24, 5, 34, 6, '#e89a90', .6, 4);
    pyramid(128, 66, 26, 26, '#d89a62', '#7a4a4a'); pyramid(104, 68, 38, 38, '#e8ac6a', '#80504a'); pyramid(66, 72, 52, 52, '#f6be78', '#8a5648');
    land(72, 3, 36, 5, '#d8985c', '#6a3e34'); land(80, 4, 24, 9, '#8a5440', '#2c1a1c');
    // caravan
    for (let i = 0; i < 6; i++) { const x = 92 + i * 9, y = 76 + (i % 2); rect(x, y - 3, 5, 2, '#2a1614'); put(x + 1, y - 4, '#2a1614'); put(x + 3, y - 4, '#2a1614'); for (const q of [0, 4]) rect(x + q, y - 1, 1, 3, '#2a1614'); line(x, y - 3, x - 2, y - 5, '#2a1614'); if (i % 2 === 0) person(x + 2, y - 4, '#2a1614'); }
    palm(10, 86, 26, '#1c1214'); palm(18, 88, 19, '#1c1214'); palm(152, 88, 22, '#1c1214');
  },
  pharos() {
    sky(['#060a1c', '#101c3c', '#24345a', '#4a4a68'], 66); stars(80, 50);
    poly([[78, 14], [0, 0], [0, 20]], '#ffe0a0', .20); poly([[82, 14], [160, 24], [160, 2]], '#ffe0a0', .20); poly([[78, 14], [0, 6], [0, 13]], '#fff0c8', .22); poly([[82, 14], [160, 16], [160, 9]], '#fff0c8', .22);
    land(66, 3, 20, 3, '#2a3048', '#1a1e30', 70);
    poly([[62, 66], [67, 36], [93, 36], [98, 66]], (x, y) => shade('#c8b490', (x < 78 ? 1.05 : .62) * (.9 + rnd(x, y) * .14) * (y % 4 === 0 ? .88 : 1)));
    rect(65, 34, 30, 3, '#e8d8b4'); poly([[71, 34], [73, 21], [87, 21], [89, 34]], (x, y) => shade('#d8c4a0', (x < 79 ? 1.05 : .64) * (.9 + rnd(x, y) * .14))); rect(71, 20, 18, 2, '#f0e0bc');
    lathe(80, 12, 8, () => 4, '#d8c4a0'); lathe(80, 5, 5, t => 4.5 * t, '#c0a880'); rect(77, 11, 7, 4, '#fff0b0'); glow(80, 13, 26, '#ffb850', .95);
    for (let i = 0; i < 9; i++) rect(70 + (i % 3) * 9, 42 + Math.floor(i / 3) * 8, 2, 3, '#ffb858'); rect(77, 60, 6, 7, '#2a1c14');
    block(40, 62, 80, 6, '#8a7a68', { tex: .12 }); water(68, '#0a1430', .45, { spark: '#ffd890' });
    boat(30, 78, 6, '#120e10', '#c8b890'); boat(126, 74, 4, '#120e10', '#a89a80'); vignette(.5);
  },
  iram() {
    sky(['#1c1430', '#4a2c4a', '#9a5a50', '#d89a66'], 70); stars(30, 24); disc(122, 20, 9, '#ffe8c0'); glow(122, 20, 32, '#ffd0a0', .5);
    haze(30, 74, '#d89a70', 0, .5);
    for (const [x, h, w] of [[14, 30, 3], [30, 36, 3], [128, 38, 3], [146, 30, 3]]) lathe(x, 70 - h, h, () => w, '#a87464', { tex: .06 });
    land(66, 6, 30, 5, '#c88a5c', '#8a5640');
    for (const [x, top, w] of [[48, 16, 5], [72, 6, 6], [98, 12, 5], [116, 30, 5]]) {
      lathe(x, top, 78 - top, () => w, '#e0b080', { tex: .05 }); for (let j = top + 6; j < 78; j += 6) for (let i = -w; i <= w; i++) put(x + i, j, '#7a4a38', .55); for (let i = -w + 1; i < w; i += 3) line(x + i, top + 2, x + i, 78, '#7a4a38', .3);
      block(x - w - 2, top - 4, w * 2 + 5, 4, '#f4cc98'); block(x - w - 1, top, w * 2 + 3, 2, '#c08a60');
    }
    rect(46, 12, 30, 0, INK); poly([[88, 70], [104, 64], [130, 74], [112, 80]], (x, y) => shade('#c08a64', y % 7 < 1 ? .6 : (.9 + rnd(x, y) * .15)));
    land(76, 5, 26, 14, '#e0a068', '#5a3228'); land(84, 4, 20, 30, '#7a4634', '#2a1618');
    for (let i = 0; i < 160; i++) { const x = rnd(i, 1) * 160, y = 50 + rnd(i, 2) * 34; line(x, y, x + 5, y - .6, '#ffd8a0', .22); }
    person(60, 80, '#1a0e10'); person(64, 81, '#1a0e10'); vignette(.6);
  },
  petra() {
    rect(0, 0, 160, 90, (x, y) => shade(mix('#e8906a', '#a84e3e', y / 90), .84 + fbm(x / 12 + Math.sin(y / 9)) * .2 + Math.sin(y / 3 + noise(x / 18) * 6) * .06));
    rect(50, 0, 60, 6, '#ffd0a0', .4); glow(80, 0, 60, '#ffe0b0', .6);
    const c = '#f0a880', d = '#5a221e';
    block(46, 80, 68, 3, '#e09a74'); block(48, 45, 64, 4, c); block(48, 41, 64, 2, c);
    for (const x of [49, 59, 70, 86, 97, 107]) column(x, 50, 4, 30, c); rect(74, 52, 12, 28, d); block(73, 50, 14, 2, c);
    rect(53, 50, 6, 30, '#c0684e'); rect(63, 50, 7, 30, '#a0503e'); rect(90, 50, 7, 30, '#a0503e'); rect(101, 50, 6, 30, '#b05c46');
    poly([[64, 45], [80, 38], [96, 45]], (x, y) => shade(c, x < 80 ? 1.08 : .82));
    for (const x of [50, 58, 98, 106]) column(x, 22, 3, 18, c); rect(53, 22, 5, 18, '#a85644'); rect(101, 22, 5, 18, '#a85644');
    poly([[48, 21], [48, 17], [61, 11], [61, 21]], c); poly([[112, 21], [112, 17], [99, 11], [99, 21]], shade(c, .85));
    lathe(80, 20, 20, () => 9, '#d8886a'); for (const x of [71, 77, 83, 88]) column(x, 21, 2, 19, c); lathe(80, 11, 9, t => 10 * t ** .8, c); lathe(80, 5, 6, t => 1 + Math.sin(t * 3.1) * 1.8, '#ffd0a8');
    // the narrow canyon that leads here
    for (let y = 0; y < 90; y++) { const l = 30 + fbm(y / 14) * 15 - (y > 70 ? (y - 70) * .4 : 0), r = 128 - fbm(y / 13 + 40) * 14 + (y > 70 ? (y - 70) * .4 : 0); for (let x = 0; x < l; x++) put(x, y, shade(mix('#2a1216', '#a85240', (x / l) ** 5 * .8), .75 + noise(y / 5 + x / 9) * .3)); for (let x = Math.round(r); x < 160; x++) put(x, y, shade('#2a1218', .7 + noise(y / 5 + x / 9 + 9) * .3)); }
    poly([[40, 83], [122, 83], [136, 90], [22, 90]], '#c88058'); person(72, 85, '#2a1010'); person(92, 86, '#2a1010');
  },
  rhodes() {
    sky(['#3a6ea8', '#8ab4cc', '#f0cfa0', '#ffe2a8'], 62); glow(24, 50, 56, '#fff0c0', .6); clouds(22, 7, 28, 9, '#fff4e0', .8, 7);
    land(56, 7, 32, 6, '#8a98a0', '#6e8088', 62); water(62, '#1e5a78', .5, { spark: '#fff0c8' });
    // stone mole and pedestal
    block(66, 72, 94, 18, '#b8a48c', { tex: .12 }); block(82, 63, 38, 10, '#e0d0b4', { tex: .06 }); block(80, 61, 42, 3, '#f0e2c8');
    const br = '#c88e4a', lo = '#7a4a24';
    lathe(96, 41, 20, t => 3.6 - t * 1.4, br, { tex: .03, dark: .3 }); lathe(105, 41, 20, t => 3.6 - t * 1.4, br, { tex: .03, dark: .3 }); rect(92, 59, 7, 2, '#a06c34'); rect(102, 59, 7, 2, '#8a5a2c');
    poly([[92, 38], [109, 38], [112, 56], [105, 50], [94, 47]], (x, y) => shade('#a87238', (x * 2 + y) % 5 ? 1 : .68));
    lathe(100, 20, 20, t => t < .12 ? 5 + t * 30 : 8.6 - Math.sin(t * 2.5) * 3.4, br, { tex: .03, dark: .3 }); rect(99, 17, 4, 4, lo);
    lathe(101, 10, 9, t => 1.4 + Math.sin(t * 2.6 + .25) * 2.3, br, { tex: .02, dark: .35 });
    for (let i = -3; i <= 3; i++) line(101 + Math.sin(i * .42) * 4, 13 - Math.cos(i * .42) * 4, 101 + Math.sin(i * .42) * 9, 13 - Math.cos(i * .42) * 9, '#ffd878');
    for (const [q, col] of [[0, '#e0a860'], [1, br], [2, lo]]) { line(91 + q, 22, 86 + q, 33, col); line(86 + q, 33, 90 + q, 43, col); line(107 + q, 22, 114 + q, 28, col); line(114 + q, 28, 119 + q, 20, col); }
    disc(119, 17, 2, '#ffd878'); glow(119, 17, 16, '#ffe0a0', .5);
    boat(30, 72, 8, '#3a2418', '#e8d8b8'); boat(56, 66, 4, '#3a2418', '#e0c8a0'); for (const x of [74, 128, 136]) person(x, 75, '#3a2a24');
  },
  vicfalls() {
    sky(['#4a7ab0', '#a8c4cc', '#f4dcb0'], 34); clouds(12, 6, 24, 3, '#ffffff', .7, 6); land(24, 5, 22, 3, '#3a6a48', '#2a5038', 36);
    for (let x = 0; x < 160; x++) { const top = 27 + fbm(x / 16 + 2) * 6, isle = noise(x / 8 + 5) > .74; for (let y = top; y < 90; y++) { if (isle) put(x, y, shade('#4a4038', .7 + rnd(x, y >> 1) * .5)); else { const v = noise(x / 1.6) * .5 + noise(x / 1.2 + y / 26) * .5; put(x, y, mix('#5a8a9a', '#f4ffff', Math.min(1, v * .95 + (y < top + 2 ? .4 : 0)))); } } if (!isle) put(x, top - 1, '#3a7a80'); }
    for (let i = 0; i < 260; i++) { const x = rnd(i, 1) * 160; disc(x, 74 + rnd(i, 2) * 18 - fbm(x / 20) * 14, 3 + rnd(i, 3) * 4 | 0, '#eafcff', .16); }
    haze(52, 90, '#e8f8f8', 0, .7);
    ['#e85a5a', '#f0a04a', '#f4e06a', '#6ac87a', '#5a9ae0', '#9a6ad0'].forEach((c, i) => { for (let a = .15; a < 2.2; a += .008) put(112 - Math.cos(a) * (60 - i * 1.6), 92 - Math.sin(a) * (54 - i * 1.6), c, .42); });
    for (let i = 0; i < 26; i++) { tree(rnd(i, 7) * 34 - 4, 92 - rnd(i, 8) * 14 + 0, 7 + rnd(i, 9) * 7, '#1e4a2e'); tree(164 - rnd(i, 11) * 26, 92 - rnd(i, 12) * 20, 7 + rnd(i, 13) * 7, '#183e28'); } person(38, 82, '#0a1410');
  },
  taj() {
    sky(['#4a5a94', '#b08ab0', '#f0b0a0', '#ffe0b8'], 58); glow(80, 52, 60, '#fff0d0', .6); disc(126, 26, 6, '#fff4dc'); clouds(30, 5, 28, 6, '#f4c8c0', .6, 5);
    const m = '#f4e8e4'; land(56, 3, 26, 3, '#5a7a68', '#4a6458', 60);
    for (const x of [22, 138]) { lathe(x, 22, 36, t => 1.7 + t * .6, m); lathe(x, 16, 6, t => .5 + Math.sin(t * 2.4) * 2, m); for (const y of [30, 40]) rect(x - 3, y, 7, 1, '#d8c4c4'); }
    for (const x of [40, 120]) { lathe(x, 24, 34, t => 1.5 + t * .5, shade(m, .93)); lathe(x, 18, 6, t => .5 + Math.sin(t * 2.4) * 2, m); for (const y of [32, 42]) rect(x - 2, y, 6, 1, '#d8c4c4'); }
    block(54, 36, 53, 22, m, { tex: .03, side: .84 }); block(16, 57, 128, 3, '#e8d4cc');
    lathe(80, 10, 26, t => t < .12 ? .7 : Math.min(13, 2 + Math.sin(Math.min(1.9, (t - .1) * 2.5)) * 11.5), m, { tex: .03, dark: .5 }); line(80, 10, 80, 5, '#d8a850'); for (const x of [62, 98]) lathe(x, 26, 10, t => t < .15 ? .6 : 1 + Math.sin(Math.min(1.9, t * 2.4)) * 4.5, m, { tex: .03, dark: .5 });
    block(71, 33, 19, 25, m, { tex: .02 }); const arch = (x, y, w, h) => { for (let j = 0; j < h; j++) { const k = j < w / 2 ? Math.sqrt(1 - (1 - j / (w / 2)) ** 2) : 1; rect(x - w / 2 * k, y + j, w * k, 1, j < 3 ? '#a88a98' : '#8a6e86'); } };
    arch(80, 38, 12, 20); rect(78, 48, 4, 10, '#4a3a50'); for (const x of [59, 66, 95, 102]) { arch(x, 39, 5, 7); arch(x, 49, 5, 8); }
    water(60, '#6a6a98', .28, { ripple: .7, spark: '#fff0e0' }); for (const side of [0, 1]) poly(side ? [[106, 60], [160, 60], [160, 90], [128, 90]] : [[0, 60], [54, 60], [32, 90], [0, 90]], (x, y) => shade('#4a7a50', .75 + rnd(x, y) * .35));
    for (let i = 0; i < 5; i++) { cypress(50 - i * 6, 64 + i * 6, 9 + i * 3, '#1e4030'); cypress(110 + i * 6, 64 + i * 6, 9 + i * 3, '#1a3a2c'); }
  },
  lanka() {
    sky(['#241a4a', '#7a3a5e', '#e07050', '#ffc870'], 62); stars(24, 20); disc(120, 52, 12, '#fff0b8'); glow(120, 52, 54, '#ffb060', .8); clouds(26, 6, 24, 2, '#c85a60', .6, 5);
    poly([[4, 64], [18, 50], [30, 46], [74, 44], [88, 52], [98, 64]], (x, y) => shade('#3a3a34', (x < 46 ? .7 : 1.1) * (.8 + rnd(x, y) * .3)));
    const g = '#ffc860'; for (let i = 0; i < 9; i++) block(18 + i * 8, 44 + (i % 2) * 2, 8, 9, shade(g, .8), { tex: .05 });
    for (const [x, b, h, w] of [[26, 46, 20, 4], [38, 45, 26, 5], [66, 45, 27, 5], [79, 47, 19, 4]]) { block(x - w, b - 6, w * 2 + 1, 8, g, { tex: .04 }); spire(x, b - 6, h - 6, w, g); }
    block(43, 32, 18, 14, g, { tex: .04 }); block(46, 24, 12, 8, shade(g, 1.08), { tex: .04 }); spire(52, 24, 18, 6, shade(g, 1.05)); for (let i = 0; i < 8; i++) rect(22 + i * 8, 48, 2, 3, '#7a3018'); rect(50, 38, 4, 8, '#7a3018');
    glow(52, 34, 40, '#ffe090', .5); for (let i = 0; i < 12; i++) tree(6 + i * 8, 64 - Math.sin(i / 11 * 3.1) * 8 + 2, 4, '#1a2e24');
    water(64, '#3a2448', .4, { spark: '#ffd080' });
    // the bridge of stones
    for (let i = 0; i < 30; i++) { const t = i / 29, x = 96 + t * 70, y = 65 + t * t * 20; block(x, y, 3 + t * 5, 2 + t * 3, mix('#7a6a60', '#2a2024', t * .7), { tex: .16, rim: 1.4 }); }
    vignette(.5);
  },
  dwarka() {
    rect(0, 0, 160, 90, (x, y) => mix('#7ad0c8', '#0a2a3c', (y / 90) ** .7)); land(66, 8, 30, 4, '#3a6a66', '#1a3a40');
    const c = '#d8c8a0'; for (const [x, b, h, w] of [[24, 68, 30, 6], [48, 66, 42, 8], [112, 66, 44, 8], [138, 70, 32, 6]]) { block(x - w, b - 9, w * 2 + 1, 12, c, { tex: .12 }); spire(x, b - 9, h - 9, w, c); lathe(x, b - h - 3, 3, () => 1.6, '#f0d890'); rect(x - 1, b - 6, 3, 9, '#1a3038'); }
    block(64, 46, 34, 22, c, { tex: .1 }); block(68, 36, 26, 10, c, { tex: .1 }); spire(81, 36, 26, 10, '#f0dca8'); lathe(81, 7, 4, () => 2, '#ffe8a0'); for (const x of [66, 72, 87, 94]) column(x, 49, 3, 19, '#e8d8b0'); rect(77, 50, 8, 18, '#10262e');
    land(74, 5, 22, 12, '#6a8a78', '#1a3038'); for (let i = 0; i < 7; i++) block(8 + i * 22, 76 + rnd(i, 2) * 6, 6 + rnd(i, 3) * 6, 3, '#8a8a70', { tex: .2 });
    undersea('#2a9aa0', '#04202e', 7); glow(81, 34, 34, '#ffe8a8', .55); glow(81, 60, 12, '#ffd890', .6);
    for (let i = 0; i < 26; i++) { const x = 20 + rnd(i, 1) * 50, y = 16 + rnd(i, 2) * 16; rect(x, y, 2, 1, '#062028', .8); put(x - 1, y, '#062028', .5); }
    for (let i = 0; i < 12; i++) { const x = 4 + rnd(i, 5) * 152; for (let j = 0; j < 8 + rnd(i, 6) * 12; j++) put(x + Math.sin(j / 3 + i) * 1.5, 90 - j, '#0c3a34'); }
    vignette(.7);
  },
  babel() {
    sky(['#20242e', '#4a4a58', '#9a7a64', '#e8b478'], 72); glow(30, 60, 60, '#ffcf90', .6);
    land(70, 3, 26, 4, '#8a6a50', '#4a382c'); for (let i = 0; i < 40; i++) { const x = rnd(i, 1) * 160, y = 64 + rnd(i, 2) * 8; block(x, y, 6, 6, '#a07c5c'); }
    const c = '#d0a070'; for (let t = 0; t < 8; t++) { const w = 46 - t * 5, h = 10 - t * .4, y = 74 - t * 9.2 - h; for (let j = 0; j < h + 3; j++) for (let x = -w; x <= w; x++) { const u = x / w, bow = Math.sqrt(1 - u * u) * 3.5, a = fr(Math.asin(u) * (9 - t * .7)), ar = Math.abs(a - .5), hole = j > 3 && j < h - 1 && ar < .24; put(84 + x, y + j + bow + x * .05 * (t % 2 ? 1 : -1), shade(hole ? '#3a2820' : j < 1.5 ? '#ecc898' : c, (.5 + .62 * Math.max(0, 1 - Math.abs(u + .45))) * (.9 + rnd(x, j + t * 11) * .16))); } }
    for (let i = 0; i < 6; i++) { const x = 98 + i * 3, y = 6 + i * 9; line(x, y + 9, x, y, '#4a3424'); line(x, y, x + 6, y - 1, '#4a3424'); }
    clouds(8, 9, 20, 3, '#c8b0a0', .92, 12); clouds(22, 5, 26, 9, '#d8c0a8', .6, 5);
    block(0, 82, 160, 8, '#5a4434', { tex: .12 }); for (let i = 0; i < 24; i++) person(8 + i * 6.4, 83 + rnd(i, 3) * 4, '#1c120e'); vignette(.6);
  },
  babylon() {
    sky(['#3a6aa0', '#a0c0c0', '#f4d8a0'], 70); clouds(16, 6, 26, 5, '#fff4e0', .7, 6); glow(132, 40, 46, '#fff0c0', .6);
    land(70, 3, 30, 4, '#a89a68', '#7a6a48');
    const c = '#c89868'; for (let t = 0; t < 5; t++) { const w = 62 - t * 11, y = 70 - t * 12; block(80 - w, y, w * 2, 13, shade(c, 1 - t * .02), { tex: .1, side: .72 }); for (let i = 0; i < w / 5; i++) { const x = 80 - w + 4 + i * 10; rect(x, y + 5, 4, 8, '#5a3828'); rect(x + 1, y + 4, 2, 1, '#5a3828'); } rect(80 - w, y, w * 2, 2, '#4a88b0'); for (let i = 0; i < w * 1.3; i++) { const x = 80 - w + rnd(i, t) * w * 2, d = 2 + rnd(i, t + 9) * 9; for (let j = 0; j < d; j++) put(x + Math.sin(j) * .6, y + j, mix('#5aa848', '#1e5a34', j / d), .95); } for (let i = 0; i < w / 6; i++) tree(80 - w + rnd(i, t + 20) * w * 2, y + 1, 3 + rnd(i, t + 30) * 4, i % 3 ? '#3a8a48' : '#5a9a3c'); }
    for (const [x, y] of [[26, 70], [134, 70], [44, 46], [116, 46], [70, 23], [90, 23]]) palm(x, y, 13, '#1e5030');
    for (const x of [58, 102]) for (let y = 36; y < 82; y++) for (let i = 0; i < 3; i++) put(x + i, y, rnd(i, y) > .4 ? '#e0f8ff' : '#7ac0d8', .85);
    rect(0, 83, 160, 7, '#3a7a98'); water(83, '#1e5870', .5, { spark: '#e8f8ff' }); for (const x of [50, 66, 110]) person(x, 82, '#3a2018'); palm(8, 88, 34, '#0e2018'); palm(152, 88, 30, '#0e2018');
  },
  kathmandu() {
    sky(['#141c44', '#3a4a80', '#a07898', '#f4b8a0'], 60); stars(40, 24);
    for (const [x, h, w] of [[12, 30, 30], [44, 40, 34], [80, 34, 30], [112, 44, 38], [150, 32, 34]]) peak(x, 62, h, w, w * .9, { lit: '#a8a4c0', dark: '#565a88', snow: .8, white: '#ffe8dc', blue: '#8c98cc', light: 1 });
    haze(40, 62, '#d8a8b0', 0, .55); land(58, 6, 24, 6, '#2e4a50', '#1c3438', 64);
    water(62, '#1c2c58', .4, { ripple: .8, spark: '#ffe0c0' });
    // Swayambhu on its hill
    poly([[86, 66], [100, 52], [130, 51], [146, 66]], (x, y) => shade('#24483a', .75 + rnd(x, y) * .5)); for (let i = 0; i < 16; i++) tree(88 + i * 3.6, 67 - Math.sin(i / 15 * 3.1) * 10, 4, i % 2 ? '#2a5a40' : '#1e4432');
    lathe(116, 41, 11, t => Math.sqrt(1 - (1 - t) ** 2) * 11, '#f4f0ea', { dark: .5 }); block(105, 51, 23, 2, '#e8e0d4'); block(112, 35, 9, 6, '#ffc850', { tex: .03 }); rect(113, 37, 2, 1, '#1a2040'); rect(118, 37, 2, 1, '#1a2040'); put(116, 39, '#c03030');
    lathe(116, 22, 13, t => .6 + t * 3.2, '#ffd060', { tex: .02 }); for (let j = 24; j < 35; j += 2) rect(113, j, 7, 1, '#a87420', .5); lathe(116, 18, 4, t => .5 + t * 1.4, '#fff0a0'); glow(116, 30, 26, '#ffe0a0', .5);
    const fl = ['#e03a3a', '#f4f4f0', '#3a8a4a', '#f0c030', '#3a6ad0']; for (let i = 0; i < 24; i++) { const t = i / 23; put(116 - t * 40, 20 + t * 38 + Math.sin(t * 3.1) * 5, fl[i % 5]); put(116 + t * 36, 20 + t * 36 + Math.sin(t * 3.1) * 5, fl[(i + 2) % 5]); }
    // the lotus that lit the lake
    glow(46, 74, 34, '#ffe8a8', .85); for (let a = -3; a <= 3; a++) for (let q = 0; q < 8; q++) { put(46 + Math.sin(a * .42) * q * 1.3, 77 - Math.cos(a * .42) * q, mix('#e87aa8', '#fff0f4', q / 8)); put(47 + Math.sin(a * .42) * q * 1.3, 77 - Math.cos(a * .42) * q, mix('#d86098', '#ffe0ea', q / 8)); } rect(40, 78, 14, 1, '#3a7a50'); put(46, 70, '#fffce0');
    for (const x of [20, 66, 78]) { rect(x, 82, 6, 1, '#2e6a48'); rect(x + 1, 83, 4, 1, '#1e4a34'); }
  },
  ararat() {
    sky(['#3a4a6a', '#7a94a8', '#e8d4b0', '#fff0cc'], 66); glow(126, 26, 60, '#fff4d0', .7); clouds(14, 8, 26, 4, '#8a94a8', .8, 9);
    peak(128, 74, 40, 40, 40, { lit: '#8a8a90', dark: '#566070', snow: .6, light: 1 }); peak(56, 82, 66, 66, 76, { lit: '#9a948e', dark: '#4e5868', snow: .58, light: 1 });
    ['#e06060', '#f0a860', '#f0e080', '#78c088', '#6098d0', '#9078c0'].forEach((c, i) => { for (let a = .1; a < 3; a += .008) put(104 - Math.cos(a) * (56 - i * 1.5), 78 - Math.sin(a) * (62 - i * 1.5), c, .3); });
    // the Ark at rest
    const w = (x, y) => shade('#8a5a34', (y % 3 === 0 ? .7 : 1) * (.85 + rnd(x, y) * .25)); poly([[60, 52], [66, 64], [110, 64], [120, 50]], w); rect(60, 50, 60, 2, '#a87444'); block(70, 41, 38, 9, '#9a683c', { tex: .1 }); poly([[67, 42], [72, 36], [106, 36], [111, 42]], (x, y) => shade('#6a4424', y % 2 ? 1 : .8)); for (let x = 74; x < 106; x += 6) rect(x, 44, 2, 3, '#2a1a10'); rect(86, 52, 6, 9, '#3a2414'); line(92, 61, 104, 70, '#6a4424'); line(92, 62, 104, 71, '#4a2e18');
    land(72, 4, 22, 9, '#6a6a5a', '#4a4a44', 80); water(78, '#3a5a70', .45, { spark: '#fff4d8' }); for (let i = 0; i < 30; i++) disc(rnd(i, 3) * 60 - 10, 74 + rnd(i, 4) * 6, 2, '#5a5a50', .6);
    // the dove
    rect(34, 26, 3, 1, '#ffffff'); put(33, 25, '#ffffff'); put(32, 24, '#ffffff'); put(37, 25, '#ffffff'); put(38, 24, '#ffffff'); put(35, 27, '#dde8ee'); put(39, 26, '#5a9a4a');
  },
  wall() {
    sky(['#4a6a94', '#a8b8c0', '#f4d0a0', '#ffe0b0'], 56); glow(24, 40, 50, '#fff0c8', .7);
    land(40, 14, 26, 3, '#94a4a8', '#a8b4b0', 70); haze(34, 66, '#f0d8b8', 0, .4); land(50, 16, 24, 21, '#6a8a78', '#7a9480', 80); haze(48, 80, '#e0d0b0', 0, .3);
    const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push([166 - t * 134 + Math.sin(t * 9) * 16 * (.3 + t), 34 + t ** 1.5 * 50 + Math.sin(t * 7.5 + 1) * 5 * (.4 + t), 1.2 + t * 8]); }
    for (let x = 0; x < 160; x++) { let y = 90; for (const p of pts) if (Math.abs(p[0] - x) < 8) y = Math.min(y, p[1] + 5); const g = Math.min(y, 66 + fbm(x / 20) * 14); for (let j = Math.round(g); j < 90; j++) put(x, j, shade('#3a6a48', (.75 + rnd(x, j) * .35) * (1 - (j - g) / 90))); }
    for (const [x, y, w] of pts) { const h = w * 1.3 + 1; for (let q = -w / 2; q <= w / 2; q += .5) for (let j = 0; j < h; j++) put(x + q, y + j, shade('#c8b08c', (j < h * .28 ? 1.12 : .78) * (.9 + rnd(x + q, j) * .16))); }
    for (let i = 0; i < pts.length; i++) { const [x, y, w] = pts[i]; if (i % 2 === 0) rect(x - w / 2, y - 1 - w * .12, Math.max(1, w * .24), Math.max(1, w * .24), '#e0cca8'); }
    for (const i of [8, 24, 41, 57]) { const [x, y, w] = pts[i], s = w * 1.5 + 2; block(x - s / 2, y - s * 1.1, s, s * 1.7, '#d0b890', { tex: .1 }); for (let q = 0; q < s; q += Math.max(2, s / 4)) rect(x - s / 2 + q, y - s * 1.1 - Math.max(1, s * .13), Math.max(1, s / 7), Math.max(1, s * .13), '#e8d4b0'); if (s > 6) { rect(x - s * .28, y - s * .55, Math.max(1, s * .16), s * .3, '#3a2a20'); rect(x + s * .1, y - s * .55, Math.max(1, s * .16), s * .3, '#3a2a20'); } }
    for (let i = 0; i < 16; i++) tree(rnd(i, 3) * 160, 92 + rnd(i, 4) * 4, 5 + rnd(i, 5) * 6, i % 2 ? '#1e4a34' : '#2a5a3a'); clouds(56, 5, 30, 14, '#fff0dc', .4, 6);
  },
  angkor() {
    sky(['#3a2a5a', '#a04a5a', '#f08a4a', '#ffd070'], 56); disc(80, 34, 12, '#fff0a8'); glow(80, 34, 60, '#ffc060', .8); clouds(18, 5, 26, 7, '#d86a60', .6, 4);
    const c = '#4a3440'; for (const [x, h, w] of [[48, 22, 5], [112, 22, 5], [62, 26, 6], [98, 26, 6], [80, 38, 8]]) { block(x - w - 1, 44, w * 2 + 3, 12, c, { tex: .1, rim: 1.6 }); lathe(x, 45 - h, h, t => (Math.sin(Math.min(1, t * 1.1) * 1.57) ** .8 * w) * (1 - .16 * (Math.round(t * h) % 3 === 0)), '#5e4048', { tex: .1, dark: .5 }); }
    block(14, 49, 132, 8, c, { tex: .1, rim: 1.3 }); poly([[12, 49], [16, 46], [144, 46], [148, 49]], '#62444a'); for (let x = 18; x < 144; x += 4) rect(x, 51, 2, 5, '#1e1420'); rect(77, 46, 7, 11, '#1e1420'); block(8, 57, 144, 2, '#6a4a4c');
    for (const [x, h] of [[8, 24], [20, 17], [150, 26], [140, 16], [34, 13]]) palm(x, 59, h, '#160e18');
    water(59, '#5a2a3c', .3, { ripple: .8, spark: '#ffe090' }); for (let i = 0; i < 14; i++) { const x = rnd(i, 1) * 156, y = 74 + rnd(i, 2) * 15; rect(x, y, 6, 1, '#1e3a30'); rect(x + 1, y + 1, 4, 1, '#142a24'); if (i % 3 === 0) { put(x + 3, y - 1, '#ff9ab8'); put(x + 2, y - 1, '#e86a94'); put(x + 3, y - 2, '#ffd0dc'); } } vignette(.4);
  },
  ys() {
    sky(['#0a1220', '#1c2c40', '#3a5060', '#5a6a6c'], 60); clouds(8, 12, 26, 3, '#3a4a5a', .9, 12); disc(118, 17, 7, '#e8ecdc'); glow(118, 17, 30, '#c0d4dc', .5); clouds(20, 7, 22, 15, '#4a5c68', .7, 5);
    const c = '#7a8088'; const tw = (x, y, w, r) => { lathe(x, y, 90 - y, () => w, c, { tex: .08 }); lathe(x, y - r, r, t => (w + 1) * t, '#3a4658', { tex: .05 }); rect(x, y + 5, 1, 4, '#ffd070'); rect(x - 2, y + 13, 1, 3, '#ffc060'); };
    tw(30, 44, 4, 11); tw(54, 34, 5, 14); tw(70, 42, 4, 10); tw(108, 40, 5, 12); block(30, 56, 82, 30, '#6a7078', { tex: .1 }); for (let x = 30; x < 112; x += 5) block(x, 53, 3, 3, '#8a9098');
    block(80, 20, 13, 50, '#8a8e94', { tex: .08 }); lathe(86, 4, 16, t => 8 * t, '#465468', { tex: .05 }); rect(83, 25, 7, 8, '#0e141c'); lathe(86, 27, 5, t => 1 + t * 1.8, '#d8a848'); rect(85, 40, 3, 5, '#ffd070'); glow(86, 42, 14, '#ffc060', .4);
    // the sea coming in through the gate
    for (let l = 0; l < 4; l++) for (let x = 0; x < 160; x++) { const s = x / 160, y = 58 + l * 8 - Math.sin(x / (15 + l * 3) + l * 2) * (5 - l * .6) - (l === 1 ? Math.max(0, 1 - Math.abs(x - 138) / 26) * 26 : 0) - fbm(x / 9 + l * 7) * 4; for (let j = 0; j < 90 - y; j++) put(x, y + j, j < 1.6 ? '#e8f4f4' : j < 4 && rnd(x, j + l) > .5 ? '#b8d4d8' : mix(['#4a7a88', '#34606e', '#244a5a', '#163444'][l], '#0a1a26', Math.min(1, j / 34)), .96); }
    for (let i = 0; i < 90; i++) put(rnd(i, 1) * 160, 34 + rnd(i, 2) * 44, '#e8f4f4', .5); for (let i = 0; i < 80; i++) { const x = rnd(i, 5) * 170, y = rnd(i, 6) * 90; line(x, y, x - 2, y + 5, '#a8c0cc', .22); } vignette(.6);
  },
  fuji() {
    sky(['#34447c', '#9a7aa4', '#f4a49a', '#ffd8b4'], 60); glow(128, 48, 50, '#fff0c8', .7); clouds(40, 5, 34, 3, '#ffd0c4', .6, 5);
    for (let y = 0; y <= 48; y++) { const t = y / 48, w = 5 + t ** 1.35 * 74; for (let x = -w; x <= w; x++) { const g = noise(x / 3.4) * .5 + noise(x / 1.4 + 40) * .2, sn = t < .34 + g * .34 - .1; const lit = x > w * .06 - 2; put(76 + x, 14 + y, shade(sn ? (lit ? '#fff4ee' : '#a4acd4') : mix(lit ? '#7a7aa8' : '#4c5488', '#8a86ac', t * .5), .93 + rnd(x, y) * .1)); } }
    haze(46, 62, '#ffd4c0', 0, .65); land(60, 3, 18, 8, '#3a5060', '#2a3c4c', 64); water(62, '#5a4a7a', .25, { ripple: .6, spark: '#fff0e0' });
    // torii in the shallows
    const r = '#c8402c'; rect(22, 50, 3, 28, r); rect(40, 50, 3, 28, shade(r, .8)); rect(17, 46, 31, 3, r); rect(15, 44, 35, 2, '#2a1a1c'); rect(20, 53, 25, 2, shade(r, .85)); rect(31, 49, 3, 4, shade(r, .7)); for (let j = 0; j < 9; j++) { put(23 + Math.sin(j) * 1.4, 79 + j, r, .5); put(41 + Math.sin(j) * 1.4, 79 + j, r, .5); }
    // blossom
    line(160, 6, 136, 14, '#2a1a1e'); line(160, 7, 138, 15, '#2a1a1e'); line(146, 11, 128, 8, '#2a1a1e'); line(150, 9, 140, 24, '#2a1a1e'); for (let i = 0; i < 120; i++) { const t = rnd(i, 1), b = i % 3; const x = b === 0 ? 160 - t * 26 : b === 1 ? 148 - t * 22 : 150 - t * 11, y = b === 0 ? 7 + t * 8 : b === 1 ? 11 - t * 3 : 9 + t * 17; put(x + (rnd(i, 2) - .5) * 7, y + (rnd(i, 3) - .5) * 6, ['#ffd0dc', '#f4a0b8', '#ffeef2'][i % 3]); } for (let i = 0; i < 12; i++) put(90 + rnd(i, 8) * 66, 20 + rnd(i, 9) * 60, '#ffc8d8');
  },
  penglai() {
    sky(['#2a5a78', '#7ab0a8', '#f0dca0', '#ffe8b8'], 74); glow(80, 28, 60, '#fff4c8', .6);
    const crag = (cx, top, base, w, l, d) => { for (let y = top; y < base; y++) { const t = (y - top) / (base - top), hw = w * (.55 + t * .45) + noise(y / 4 + cx) * 4 - 2; for (let x = -hw; x <= hw; x++) put(cx + x, y, shade(x < hw * .15 ? l : d, .78 + noise(x / 1.6 + cx) * .3 + rnd(x, y) * .1)); } for (let i = 0; i < w * 1.3; i++) tree(cx - w * .7 + rnd(i, cx) * w * 1.4, top + 3 + rnd(i, cx + 1) * 5, 3 + rnd(i, cx + 2) * 2, '#3a7a50'); };
    crag(18, 34, 90, 10, '#7aa09a', '#58807e'); crag(142, 28, 90, 12, '#7aa09a', '#58807e'); haze(30, 90, '#e8e8c8', .1, .5); crag(48, 40, 90, 13, '#5c8a80', '#3c6460'); crag(116, 44, 90, 13, '#5c8a80', '#3c6460'); crag(80, 36, 90, 19, '#4a7a6c', '#2c5048');
    const pag = (x, b, n, s) => { for (let i = 0; i < n; i++) { const w = s * (1 - i * .13), y = b - i * s * 1.05; block(x - w * .6, y - s * .8, w * 1.2, s * .8, '#c84a34', { tex: .03 }); for (let q = 0; q < Math.max(1, w / 3); q++) rect(x - w * .4 + q * 3, y - s * .5, 1, 2, '#ffe090'); poly([[x - w * 1.25, y - s * .72], [x - w * .6, y - s * 1.15], [x + w * .6, y - s * 1.15], [x + w * 1.25, y - s * .72]], '#2e5a5c'); put(x - w * 1.3, y - s * .85, '#e8c060'); put(x + w * 1.3, y - s * .85, '#e8c060'); } line(x, b - n * s * 1.05, x, b - n * s * 1.05 - 5, '#ffd870'); };
    pag(80, 40, 4, 7); pag(116, 46, 2, 5); pag(48, 42, 2, 4); line(60, 48, 104, 50, '#8a4a34'); line(60, 49, 104, 51, '#5a2c24');
    clouds(60, 9, 22, 3, '#fff4dc', .95, 13); clouds(70, 8, 18, 17, '#ffe8c8', .95, 14); clouds(78, 6, 26, 29, '#fff8e8', 1, 16);
    for (const [x, y] of [[28, 20], [38, 14], [104, 18]]) { line(x - 5, y - 2, x, y, '#ffffff'); line(x, y, x + 5, y - 2, '#ffffff'); put(x + 1, y + 1, '#1a1a1a'); put(x - 5, y - 3, '#1a1a1a'); put(x + 5, y - 3, '#1a1a1a'); }
  },
  reef() {
    rect(0, 0, 160, 90, (x, y) => mix('#5ad0e0', '#0a3a6a', (y / 90) ** .8)); land(64, 12, 24, 3, '#3a7a9a', '#1a4a6a'); land(76, 12, 18, 14, '#c8b48c', '#5a6a70');
    undersea('#30b0d0', '#062a50', 7);
    const coral = (x, y, s, c) => { const k = (x + s) % 4 | 0; if (k === 0) lathe(x, y - s * .7, s * .7, t => Math.sqrt(1 - (1 - t) ** 2) * s * .8, c, { tex: .16 }); else if (k === 1) for (let i = 0; i < 7; i++) { const a = -1 + i / 3; line(x, y, x + a * s * .7, y - s + Math.abs(a) * 3, c); line(x + a * s * .35, y - s * .5, x + a * s * .8 + 2, y - s * .8, shade(c, .8)); } else if (k === 2) for (let i = 0; i < 4; i++) { const h = s * (.5 + rnd(i, x) * .6); lathe(x + i * 3 - 5, y - h, h, () => 1.2, c, { tex: .1 }); } else for (let r = s * .8; r > 0; r -= 1) for (let a = 0; a < 3.15; a += .08) put(x + Math.cos(a) * r, y - Math.sin(a) * r, (r | 0) % 3 && Math.sin(a * 17) < .75 ? c : shade(c, .55)); };
    const C = ['#ff6a5a', '#ff9ac0', '#ffb84a', '#b87af0', '#5ae0b0', '#f05a90', '#ffe070']; for (let i = 0; i < 34; i++) coral(rnd(i, 1) * 164 - 2, 74 + i * .5 + rnd(i, 3) * 4, 6 + rnd(i, 2) * 8 | 0, shade(C[i % 7], .72 + i / 80));
    const fish = (x, y, s, c, d = 1) => { for (let i = -s; i <= s; i++) for (let j = -s * .55; j <= s * .55; j++) if ((i / s) ** 2 + (j / (s * .55)) ** 2 <= 1) put(x + i, y + j, Math.abs(i) % 3 < 1 ? shade(c, 1.4) : c); for (let q = 0; q < s * .8; q++) for (let j = -q * .7; j <= q * .7; j++) put(x - d * (s + q * .8), y + j, shade(c, .85)); put(x + d * s * .55, y - 1, '#0a1420'); };
    fish(46, 40, 5, '#ff9a30'); fish(60, 46, 4, '#ff9a30'); fish(112, 52, 5, '#ffe04a', -1); fish(100, 44, 4, '#5a8aff', -1); for (let i = 0; i < 40; i++) { const x = 106 + rnd(i, 5) * 44, y = 14 + rnd(i, 6) * 16; rect(x, y, 3, 1, '#d8f4ff', .85); put(x + 3, y, '#7ab8d8'); }
    // a turtle overhead
    lathe(34, 14, 9, t => Math.sin(t * 3.1) * 8 + 1, '#6a8a4a', { tex: .2 }); disc(45, 17, 2, '#8aa86a'); poly([[36, 20], [46, 28], [40, 20]], '#8aa86a'); poly([[26, 20], [20, 27], [29, 22]], '#7a9a5c'); poly([[38, 15], [44, 8], [34, 14]], '#6a8a50'); put(46, 16, INK); vignette(.4);
  },
  moai() {
    sky(['#060818', '#101a3a', '#2a3460', '#6a5a7a', '#c88a78'], 68); for (let i = 0; i < 420; i++) { const t = rnd(i, 1), x = t * 170 - 5, y = 46 - t * 48 + (rnd(i, 2) + rnd(i, 3) - 1) * 18; put(x, y, ['#ffffff', '#c8d4ff', '#ffe0d0'][i % 3], .2 + rnd(i, 4) * .6); } for (let i = 0; i < 9; i++) glow(i * 20, 44 - i * 5.4, 18, '#8a8ad0', .22); stars(70, 60);
    land(64, 2, 60, 3, '#2a3a5a', '#1a2a48', 70); land(70, 3, 44, 9, '#3a4a38', '#0e1612');
    block(6, 70, 148, 6, '#4a4648', { tex: .2 });
    const m = (cx, b, h, hat) => { const w = h * .2, c = '#7a7478'; lathe(cx, b - h * .42, h * .42, t => w * (1.15 + t * .3), c, { tex: .12, light: .6 }); lathe(cx, b - h, h * .62, t => w * (.78 + Math.sin(t * 2.7) * .26), c, { tex: .12, light: .6 }); const y = b - h; rect(cx - w * .85, y + h * .15, w * 1.75, h * .06, '#3a3438'); rect(cx - w * .7, y + h * .21, w * .5, h * .06, '#1a1618'); rect(cx + w * .25, y + h * .21, w * .5, h * .06, '#1a1618'); poly([[cx - w * .16, y + h * .18], [cx + w * .2, y + h * .18], [cx + w * .36, y + h * .4], [cx - w * .3, y + h * .4]], (x) => shade(c, x > cx ? 1.35 : .85)); rect(cx - w * .5, y + h * .46, w * 1.05, Math.max(1, h * .03), '#2a2428'); rect(cx + w * .92, y + h * .16, Math.max(1, w * .16), h * .26, shade(c, 1.3)); rect(cx - w * 1.05, y + h * .16, Math.max(1, w * .16), h * .26, shade(c, .5)); if (hat) lathe(cx, y - h * .16, h * .18, t => w * (.6 + Math.sin(t * 2.4) * .22), '#8a4a3c', { tex: .12, light: .6 }); };
    m(20, 71, 34); m(46, 71, 40, 1); m(76, 72, 46); m(107, 72, 42, 1); m(136, 71, 36);
    glow(160, 66, 40, '#ffb890', .4); for (let i = 0; i < 120; i++) put(rnd(i, 7) * 160, 77 + rnd(i, 8) * 13, '#5a6a48', .5); person(92, 82, '#05080a'); vignette(.5);
  },
  eldorado() {
    sky(['#0c1a20', '#1c3a38', '#5a6a40', '#d8a848'], 50); stars(30, 20); land(44, 16, 34, 3, '#24443a', '#1a3430', 56); land(50, 10, 22, 17, '#16302a', '#0e2420', 58); for (let i = 0; i < 40; i++) tree(rnd(i, 1) * 160, 57, 3 + rnd(i, 2) * 4, i % 2 ? '#1a3c30' : '#122c24');
    glow(80, 52, 70, '#ffc850', .65); water(56, '#3a3418', .35, { ripple: 1, spark: '#ffe080' });
    // the golden raft
    const g = '#ffc840'; poly([[44, 66], [116, 66], [108, 72], [52, 72]], (x, y) => shade('#d89a2c', (x % 4 === 0 ? .7 : 1) * (.9 + rnd(x, y) * .2))); rect(43, 64, 74, 2, g);
    const fig = (x, h, c) => { const r = Math.max(1.4, h * .11); lathe(x, 64 - h * .76, h * .76, t => h * (t < .1 ? .1 + t : .2 - Math.sin(t * 2.6) * .05 + t * .04), c, { tex: .04 }); lathe(x, 64 - h, r * 2 + 1, t => Math.sin(t * 2.7 + .22) * r, shade(c, 1.12), { tex: .02 }); };
    for (const x of [52, 60, 68, 92, 100, 108]) fig(x, 13, '#c88a28'); fig(80, 28, '#ffd860'); for (let i = -3; i <= 3; i++) line(80 + i, 37 + Math.abs(i) * .5, 80 + i * 2.4, 31 + Math.abs(i) * 1.2, i % 2 ? '#ff9a40' : '#fff0a0'); rect(77, 46, 7, 1, '#fff4b0'); rect(79, 47, 3, 2, '#fff4b0'); for (const q of [0, 1]) { line(75, 45 + q, 70, 52 + q, g); line(86, 45 + q, 91, 50 + q, g); } line(91, 64, 91, 34, '#d8a030'); rect(91, 33, 2, 2, '#fff0a0');
    glow(80, 44, 30, '#fff0a0', .7); for (const x of [46, 114]) { line(x, 64, x, 53, '#6a4418'); flame(x, 52, 1.1); }
    for (let i = 0; i < 60; i++) { const t = rnd(i, 4); put(80 + (rnd(i, 5) - .5) * (30 + t * 90), 74 + t * 16, '#ffe890', .4 + rnd(i, 6) * .6); } for (let i = 0; i < 8; i++) { const x = 6 + i * 21; for (let j = 0; j < 9 + rnd(i, 9) * 9; j++) put(x + Math.sin(j / 4 + i) * 1.5, 90 - j, '#0a1a14'); } vignette(.8);
  },
  machu() {
    sky(['#4a7098', '#a8c4c8', '#f0dcb8'], 50); land(38, 18, 30, 3, '#7a98a0', '#90a8a8', 70); haze(26, 64, '#e8e0cc', 0, .45);
    peak(108, 62, 56, 24, 28, { lit: '#5a8a5c', dark: '#2e5a48', curve: .8, light: 1, rough: 1.3 }); peak(84, 62, 28, 14, 16, { lit: '#5a8a5c', dark: '#34604a', curve: .8, light: 1 }); peak(18, 80, 52, 34, 30, { lit: '#4a7a58', dark: '#2a5244', curve: .85, light: 1 }); clouds(44, 8, 20, 6, '#ffffff', .75, 7);
    // the saddle, its houses and terraces
    for (let x = 0; x < 160; x++) { const y = 58 + Math.abs(x - 84) ** 1.3 * .05 + fbm(x / 12) * 4; for (let j = y | 0; j < 90; j++) put(x, j, shade('#5a9a4c', .78 + rnd(x, j) * .3)); }
    for (let t = 0; t < 8; t++) { const y = 63 + t * 3.6, x0 = 98 + t * 1.5; for (let x = x0; x < 160; x++) { const yy = y + Math.sin(x / 16 + t * .2) * 2 + (x - x0) * .05; put(x, yy, '#a8a090'); put(x, yy + 1, '#7a7468'); put(x, yy + 2, '#6ab054'); put(x, yy + 3, '#5a9a4c'); } }
    for (let i = 0; i < 26; i++) { const r = i % 3, x = 16 + (i / 3 | 0) * 9.6 + r * 3, y = 62 + r * 8 + rnd(i, 2) * 2; block(x, y, 8, 5, '#b8b0a0', { tex: .14 }); poly([[x, y], [x + 4, y - 4], [x + 8, y]], (a) => shade('#a8a090', a < x + 4 ? 1.1 : .75)); rect(x + 3, y + 2, 2, 3, '#3a342e'); }
    rect(30, 82, 66, 1, '#c8c0ac'); for (const [x, y] of [[104, 60], [124, 88]]) { rect(x, y - 4, 5, 2, '#f4ead8'); rect(x + 4, y - 8, 1, 5, '#f4ead8'); put(x + 5, y - 8, '#f4ead8'); rect(x, y - 2, 1, 3, '#d8c8b0'); rect(x + 4, y - 2, 1, 3, '#d8c8b0'); } person(80, 87, '#c03a2c'); clouds(86, 4, 20, 40, '#ffffff', .3, 6);
  },
  aztlan() {
    sky(['#3a3a7a', '#b06a8a', '#f4a878', '#ffe0a0'], 56); disc(80, 40, 13, '#fff4cc'); glow(80, 40, 60, '#ffd890', .7); land(50, 7, 26, 3, '#7a6a8a', '#8a7088', 58);
    poly([[34, 60], [50, 55], [110, 55], [126, 60]], (x, y) => shade('#4a6a48', .8 + rnd(x, y) * .3));
    const c = '#f0e4d0'; for (let t = 0; t < 5; t++) block(56 + t * 5, 50 - t * 5, 48 - t * 10, 6, shade(c, 1 - t * .02), { tex: .05, side: .7 }); poly([[74, 55], [77, 30], [83, 30], [86, 55]], (x, y) => shade('#d8c8b0', y % 2 ? .8 : 1.05)); block(74, 22, 12, 8, '#d85a40', { tex: .05 }); rect(78, 25, 4, 5, '#3a1a18'); block(72, 19, 16, 3, c); flame(70, 28, .7); flame(90, 28, .7);
    for (let i = 0; i < 10; i++) { const x = 38 + i * 8.6; if (Math.abs(x - 80) > 22) { block(x, 53, 6, 4, '#e8dcc4'); poly([[x - 1, 53], [x + 3, 49], [x + 7, 53]], '#a87a4a'); } }
    water(60, '#5a4a80', .3, { ripple: .7, spark: '#fff0c0' });
    const heron = (x, y, s, d = 1) => { line(x, y, x, y - s, '#e8e8e4'); line(x + 2, y, x + 2, y - s, '#c8c8c8'); disc(x + 1, y - s - 2, 3, '#ffffff'); poly([[x - d * 2, y - s - 3], [x - d * 8, y - s], [x, y - s]], '#e0e4e8'); line(x + d * 3, y - s - 3, x + d * 5, y - s - 10, '#ffffff'); line(x + d * 4, y - s - 3, x + d * 6, y - s - 10, '#ffffff'); rect(x + d * 5 - (d < 0 ? 2 : 0), y - s - 11, 3, 2, '#ffffff'); line(x + d * 8, y - s - 10, x + d * 11, y - s - 9, '#f0b040'); put(x + d * 6, y - s - 11, INK); };
    heron(26, 82, 9); heron(44, 78, 7, -1); heron(132, 80, 8, -1); for (let i = 0; i < 40; i++) { const x = i < 20 ? rnd(i, 1) * 22 : 142 + rnd(i, 1) * 20, h = 10 + rnd(i, 2) * 20; line(x, 90, x + (rnd(i, 3) - .5) * 5, 90 - h, i % 2 ? '#2a4a34' : '#1a3428'); if (i % 3 === 0) rect(x + (rnd(i, 3) - .5) * 5, 88 - h, 1, 4, '#8a5a34'); }
    rect(88, 79, 18, 2, '#4a2a1a'); put(87, 78, '#4a2a1a'); put(106, 78, '#4a2a1a'); person(96, 78, '#2a1614'); line(99, 70, 101, 82, '#4a2a1a');
  },
  chichen() {
    sky(['#24508a', '#6aa0c0', '#f4d49a', '#ffe6b0'], 66); clouds(16, 7, 24, 8, '#fff4e4', .75, 7); glow(10, 46, 50, '#fff0c0', .7); land(62, 5, 14, 3, '#2e6a44', '#245a3a', 72);
    rect(0, 70, 160, 20, (x, y) => shade('#8aa85a', .82 + rnd(x, y) * .3 - y * .008));
    const c = '#e4d0a8'; for (let t = 0; t < 9; t++) { const w = 58 - t * 5.2, y = 72 - (t + 1) * 5.6; for (let j = 0; j < 6; j++) for (let x = -w; x <= w; x++) { const right = x > w * .5; put(80 + x, y + j, shade(right ? '#8a7258' : c, (j < 1 ? 1.12 : j === 5 ? .72 : .95) * (.88 + rnd(x, j + t * 9) * .18))); } }
    for (let y = 22; y < 73; y++) { const w = 6.5 + (y - 22) * .06; for (let x = -w; x <= w; x++) put(70 + x + (y - 22) * -.03, y, shade('#f4e4c0', y % 2 ? .78 : 1.05)); }
    // the serpent of light
    for (let y = 22; y < 74; y++) { const x = 80 + (y - 22) * .02, tri = Math.abs(((y - 22) % 9) - 4.5) / 4.5; rect(x, y, 4, 1, tri > .42 ? '#fff4d0' : '#5a4636'); } poly([[78, 74], [80, 70], [87, 70], [92, 75], [88, 78], [79, 78]], '#e8d8b0'); put(87, 72, INK); rect(88, 76, 4, 1, '#5a3a2a');
    block(62, 10, 27, 12, c, { tex: .08 }); rect(60, 9, 31, 2, '#f8e8c4'); for (const x of [66, 73, 80]) rect(x, 14, 4, 8, '#3a2a20'); for (const [x, y] of [[36, 80], [40, 81], [120, 82], [104, 79]]) person(x, y, '#3a2418');
    for (let i = 0; i < 12; i++) { tree(rnd(i, 3) * 18 - 4, 92, 6 + rnd(i, 4) * 6, '#1e4a30'); tree(148 + rnd(i, 5) * 18, 92, 6 + rnd(i, 6) * 6, '#1a4028'); }
  },
  cibola() {
    sky(['#2a2a5a', '#8a4a6a', '#f07a4a', '#ffc870'], 60); disc(132, 44, 9, '#fff0b8'); glow(132, 44, 50, '#ffc060', .7); clouds(18, 6, 34, 4, '#e8745a', .6, 4); stars(16, 14);
    const mesa = (x, w, y, b, c) => { for (let j = y; j < b; j++) { const s = (j - y) < 6 ? 0 : (j - y - 6) * .5; for (let i = -w / 2 - s; i <= w / 2 + s; i++) put(x + i, j, shade(c, (i < 0 ? .72 : 1.05) * (.85 + noise(j / 2 + x) * .25 + rnd(i, j) * .08))); } };
    mesa(18, 26, 42, 70, '#a85a4a'); mesa(150, 24, 46, 70, '#a85a4a'); haze(36, 70, '#f0905a', 0, .4); mesa(80, 92, 48, 80, '#b0603c');
    const g = '#ffc858'; const pueblo = (x, b, n, w) => { for (let t = 0; t < n; t++) { const ww = w - t * w / n * .85, y = b - (t + 1) * 6; block(x - ww / 2 + t, y, ww, 7, shade(g, .82 + t * .06), { tex: .05, side: .62 }); for (let q = 0; q < ww / 6; q++) rect(x - ww / 2 + t + 2 + q * 6, y + 2, 2, 3, '#6a2c18'); for (let q = 0; q < ww / 5; q++) put(x - ww / 2 + t + 1 + q * 5, y + 1, '#8a4a20'); } line(x + w * .3, b, x + w * .2, b - 9, '#6a3a1c'); line(x + w * .3 + 2, b, x + w * .2 + 2, b - 9, '#6a3a1c'); };
    pueblo(56, 50, 4, 34); pueblo(104, 50, 4, 32); pueblo(80, 51, 6, 40); pueblo(18, 43, 2, 18); pueblo(150, 47, 2, 16); glow(80, 32, 44, '#ffe890', .5);
    land(78, 4, 26, 8, '#8a4a38', '#241418'); for (const [x, h] of [[14, 20], [146, 16], [32, 11]]) { rect(x, 86 - h, 3, h, '#1e2e22'); rect(x - 4, 84 - h * .6, 2, h * .3, '#1e2e22'); rect(x - 4, 84 - h * .36, 4, 2, '#1e2e22'); rect(x + 5, 84 - h * .75, 2, h * .3, '#1e2e22'); rect(x + 3, 84 - h * .48, 4, 2, '#1e2e22'); }
    for (let i = 0; i < 5; i++) { const x = 92 + i * 8; rect(x, 82, 5, 2, '#140c0e'); rect(x, 84, 1, 3, '#140c0e'); rect(x + 4, 84, 1, 3, '#140c0e'); put(x - 1, 80, '#140c0e'); person(x + 2, 82, '#140c0e'); line(x + 4, 82, x + 5, 74, '#140c0e'); } vignette(.4);
  },
  canyon() {
    sky(['#3a5a94', '#c08aa0', '#ffc890'], 36); glow(118, 28, 50, '#fff0c0', .7); clouds(8, 5, 26, 9, '#ffd8c8', .7, 5);
    const S = ['#e8a878', '#c86a48', '#f0c090', '#a84e3c', '#d88a5c', '#8a3e38', '#c87a5a', '#6a3236'];
    const wall = (off, y0, k, amp, sc, hz) => { for (let x = 0; x < 160; x++) { const n = Math.floor(fbm(x / sc + off) * 6) / 6, top = y0 - amp * n; for (let y = Math.max(0, top | 0); y < 90; y++) { const d = y - top, st = Math.floor(d / 4 + noise(x / 20 + off) * 1.2), lit = noise(x / 3.2 + off * 3 + st * .4) > .45; put(x, y, mix(shade(S[(st + k) % 8], (lit ? 1.06 : .68) * (d % 4 < 1 ? 1.12 : 1) * (.93 + rnd(x, y) * .1)), '#e8a898', hz)); } } };
    wall(3, 40, 0, 12, 26, .55); wall(12, 50, 2, 20, 20, .32); wall(27, 64, 4, 28, 17, .12);
    for (let y = 56; y < 90; y++) { const t = (y - 56) / 34, cx = 84 + Math.sin(t * 5) * 20 * (1 - t * .3), w = 1 + t * t * 12; for (let x = -w * 2.4; x <= w * 2.4; x++) put(cx + x, y, Math.abs(x) < w ? mix('#7ac8c0', '#2a6a78', Math.abs(x) / w) : '#8a4a3c', Math.abs(x) < w ? 1 : .6); }
    for (let y = 40; y < 90; y++) { const l = 6 + (y - 40) ** 1.25 * .34 + noise(y / 4) * 6; for (let x = 0; x < l; x++) put(x, y, shade(S[(y >> 2) % 8], .52 + rnd(x, y) * .14)); } rect(0, 38, 18, 3, '#e0a070'); person(9, 37, '#1a1014'); person(13, 37, '#1a1014'); line(100, 14, 104, 16, INK); line(104, 16, 108, 14, INK);
  },
  aurora() {
    sky(['#040a1c', '#0a1a34', '#143048', '#1e4a54'], 62); stars(110, 56);
    for (let b = 0; b < 4; b++) for (let x = 0; x < 160; x++) { const y = 34 - b * 7 + Math.sin(x / 21 + b * 1.4) * 9 + fbm(x / 13 + b * 9) * 12, h = 16 + noise(x / 2.4 + b * 30) * 18, br = .3 + noise(x / 6 + b * 11) * .45; for (let j = 0; j < h; j++) { const t = j / h; put(x, y - j, t < .55 ? mix('#5affa8', '#40e0c0', t / .55) : mix('#40e0c0', '#b070ff', (t - .55) / .45), br * (1 - t) ** 1.1 * (b === 3 ? .6 : 1)); } put(x, y + 1, '#c8ffe0', br * .5); }
    for (const [x, h, w] of [[20, 26, 34], [58, 18, 26], [96, 30, 36], [140, 22, 32]]) peak(x, 62, h, w, w * .9, { lit: '#4a7a88', dark: '#1a3448', snow: .75, white: '#b8f0e4', blue: '#3a6a84', light: 1 });
    water(62, '#06182a', .3, { ripple: .6 }); land(84, 3, 22, 5, '#d0e8ec', '#6a94a8'); block(118, 73, 16, 11, '#3a2620', { tex: .1 }); poly([[115, 74], [126, 65], [137, 74]], '#e4f4f8'); rect(122, 77, 3, 4, '#ffc860'); rect(129, 77, 2, 3, '#ffc860'); glow(124, 79, 16, '#ffb850', .55); for (let j = 0; j < 7; j++) put(131 + Math.sin(j) * 1.2, 66 - j, '#a8c0c8', .5); person(98, 84); person(102, 84); vignette(.4);
  },
  shambhala() {
    sky(['#1a2a5a', '#6a6aa8', '#f0b8b0', '#fff0c8'], 60); glow(80, 40, 76, '#fff4d0', .8);
    for (const [x, h, w] of [[4, 54, 36], [156, 56, 36], [34, 40, 28], [128, 42, 28], [80, 30, 34]]) peak(x, 66, h, w, w, { lit: '#b0a8c0', dark: '#606a9c', snow: .95, white: '#fff8f0', blue: '#98a8dc', light: x < 80 ? 1 : -1 });
    haze(44, 70, '#ffe8c8', 0, .6); ['#f08080', '#f4b070', '#f4e890', '#90d8a0', '#80b0e8', '#b090e0'].forEach((c, i) => { for (let a = 0; a < 3.15; a += .008) put(80 - Math.cos(a) * (54 - i * 1.4), 66 - Math.sin(a) * (54 - i * 1.4), c, .35); });
    land(68, 5, 26, 8, '#6aa868', '#2e6a50'); const g = '#f4c050', w = '#fff4e0';
    for (let t = 0; t < 4; t++) block(56 + t * 5, 62 - t * 7, 48 - t * 10, 8, w, { tex: .04, side: .8 }); for (let t = 0; t < 4; t++) { rect(55 + t * 5, 61 - t * 7, 50 - t * 10, 2, '#a83a30'); for (let q = 0; q < 7 - t; q++) rect(60 + t * 5 + q * 6, 65 - t * 7, 2, 3, '#4a2a30'); } poly([[68, 40], [74, 33], [87, 33], [93, 40]], g); poly([[73, 33], [80, 26], [88, 33]], '#ffe080'); line(80, 26, 80, 20, '#ffe890'); rect(80, 19, 2, 2, '#fffce0'); glow(80, 34, 36, '#ffe8a0', .7);
    water(74, '#4a8aa0', .3, { ripple: .6, spark: '#ffffff' }); for (let i = 0; i < 30; i++) { const x = rnd(i, 1) * 160; if (Math.abs(x - 80) > 30) tree(x, 74 + rnd(i, 2) * 2, 4 + rnd(i, 3) * 4, i % 2 ? '#2e6a4a' : '#3a7a50'); } clouds(66, 4, 18, 11, '#ffffff', .4, 5); rect(74, 84, 6, 1, '#ff9ac0'); rect(110, 80, 4, 1, '#ffb0d0'); rect(40, 82, 5, 1, '#ff9ac0');
  },
  everest() {
    sky(['#0a1a44', '#2a4a8a', '#7a90b8', '#f0c8b0'], 74); stars(46, 26);
    peak(146, 78, 48, 50, 40, { lit: '#a89aa8', dark: '#4a5a86', snow: .9, white: '#ffe4d4', blue: '#7a94c8' }); peak(18, 80, 46, 40, 46, { lit: '#a89aa8', dark: '#4a5a86', snow: .9, white: '#ffe4d4', blue: '#7a94c8' }); haze(40, 80, '#c8b0c0', 0, .3);
    peak(80, 92, 78, 74, 74, { lit: '#8a7e8c', dark: '#34447a', snow: .62, white: '#fff0dc', blue: '#6a8acc', curve: .92, rough: 1.4 }); for (let i = 0; i < 16; i++) line(82, 16 + i * .35, 104 + i * 2.2, 10 + i * .9 + Math.sin(i) * 1.5, '#ffffff', .16); glow(78, 16, 20, '#ffe0a8', .5);
    for (let j = 0; j < 3; j++) { const y = 42 + j * 9; for (let x = 0; x < 60 - j * 8; x++) if (noise(x / 3 + j * 9) > .55) put(50 + x + j * 3, y + noise(x / 6 + j) * 5, '#c8a878', .5); }
    land(82, 7, 26, 4, '#e4ecf4', '#7a94b8'); const fl = ['#3a6ad0', '#f4f4f0', '#e03a3a', '#3a9a4a', '#f0c030'];
    line(8, 90, 8, 60, '#3a2a24'); line(152, 90, 152, 58, '#3a2a24'); for (let i = 0; i < 48; i++) { const t = i / 47, x = 8 + t * 144, y = 61 + Math.sin(t * 3.14) * 13; put(x, y, '#d8d0c0'); if (i % 2 === 0) rect(x, y + 1, 2, 3, fl[(i / 2) % 5]); }
    for (let i = 0; i < 4; i++) { person(92 + i * 9, 84 - i * 1.4, ['#c83a2c', '#e0a030', '#2a4a8a', '#c83a2c'][i]); } line(93, 82, 119, 78, '#1a1a2a', .5);
  },
  atlantis() {
    rect(0, 0, 160, 90, (x, y) => mix('#2a90a0', '#041828', (y / 90) ** .55)); glow(80, 0, 90, '#a0fff0', .35);
    land(54, 12, 28, 3, '#1a4a5c', '#0c2a3a', 70);
    // rings of land and water, seen from above
    for (let r = 5; r >= 0; r--) { const R = 16 + r * 13, y0 = 66; for (let y = -R * .32; y <= R * .32; y++) for (let x = -R; x <= R; x++) { const d = (x / R) ** 2 + (y / (R * .32)) ** 2; if (d <= 1) put(80 + x, y0 + y, r % 2 ? shade('#14607a', .8 + noise(x / 4 + y) * .4) : shade(d > .86 ? '#c8b888' : '#4a7a78', .78 + rnd(x, y) * .3)); } }
    for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * 6.28, r = [1, 3, 5][i % 3] === 1 ? 24 : i % 3 === 1 ? 50 : 76, x = 80 + Math.cos(a) * r, y = 65 + Math.sin(a) * r * .32, h = 3 + rnd(i, 2) * 5; block(x, y - h, 3, h, shade('#c8c0a0', .6 + (y - 40) / 70), { tex: .08 }); if (i % 3 === 0) put(x + 1, y - h + 1, '#9affea'); if (i % 9 === 0) spire(x + 1, y - h, 4, 1.6, '#d8a850'); }
    for (const x of [58, 102]) { lathe(x, 36, 26, () => 2.5, '#c8c0a4'); spire(x, 37, 10, 3.5, '#e0b050'); }
    for (let j = 0; j < 4; j++) block(62 + j * 3, 62 - j * 3, 36 - j * 6, 4, '#d0c8ac', { tex: .06 }); rect(72, 36, 17, 14, '#0e3040'); for (let x = 71; x <= 88; x += 4) column(x, 36, 2, 15, '#f0e8cc'); block(69, 33, 23, 3, '#f4ecd0'); lathe(80, 18, 15, t => Math.sqrt(1 - (1 - t) ** 2) * 10, '#e8b850', { tex: .04 }); line(80, 18, 80, 11, '#ffe8a0'); rect(80, 10, 2, 2, '#e0fff8');
    undersea('#2aa8b0', '#031420', 6); glow(80, 32, 46, '#9affea', .6); glow(80, 44, 14, '#ffe8a0', .7); rect(80, 10, 2, 2, '#ffffff'); glow(80, 10, 14, '#c8fff4', .7);
    // something very large swims past
    for (let i = 0; i < 40; i++) { const t = i / 39, w = Math.sin(t ** .7 * 3.1) * 5.5; for (let j = -w; j <= w * .8; j++) put(8 + i, 22 + j - t * 4 + Math.sin(t * 3) * 2, '#052430', .82); } poly([[48, 17], [57, 10], [54, 17], [58, 23]], '#052430', .82); poly([[22, 25], [30, 34], [28, 24]], '#052430', .82); put(13, 21, '#c8fff0');
    for (let i = 0; i < 22; i++) rect(116 + rnd(i, 7) * 34, 16 + rnd(i, 8) * 14, 2, 1, '#04202c', .8); vignette(.8);
  },
};
const fr = v => v - Math.floor(v);
export const PAINTED = SCENES;

// Panoramas for the weekly treks, 240 x 56, read from left (start) to right (finish)
const camel = (x, y, c) => { rect(x, y - 5, 6, 3, c); rect(x + 1, y - 7, 2, 2, c); rect(x + 4, y - 6, 1, 1, c); rect(x, y - 2, 1, 3, c); rect(x + 5, y - 2, 1, 3, c); line(x + 6, y - 5, x + 8, y - 8, c); rect(x + 8, y - 8, 2, 1, c); };
const tent = (x, y, s, c) => { poly([[x - s, y], [x, y - s * 1.3], [x + s, y]], (a) => shade(c, a < x ? 1.15 : .7)); rect(x - 1, y - s * .5, 1, s * .5, '#2a1a14'); };
const ROUTES = {
  sahara() { sky(['#3a3a70', '#c06a6a', '#ffb868'], 34); disc(196, 26, 8, '#fff0b8'); glow(196, 26, 40, '#ffc870', .7); land(36, 12, 30, 3, '#e8a868', '#b8744c'); land(44, 14, 40, 17, '#d08a54', '#6a3a30'); for (let i = 0; i < 6; i++) camel(60 + i * 14, 47 - fbm((60 + i * 14) / 40 + 17) * 8 + 4, '#2a1618'); for (const [x, h] of [[212, 18], [222, 14], [229, 19]]) palm(x, 48, h, '#1c2a1c'); rect(206, 48, 28, 2, '#5ab0b8'); land(56, 5, 20, 31, '#5a3028', '#2a1616'); },
  camino() { sky(['#4a7ab0', '#b8d0c8', '#ffe8b8'], 34); clouds(8, 4, 26, 4, '#ffffff', .7, 5); land(32, 10, 40, 3, '#7a9a8a', '#8aa888'); land(40, 12, 34, 14, '#6a9a4a', '#4a7a3c'); land(50, 8, 40, 22, '#d8b858', '#a8843c'); for (let x = 0; x < 212; x++) { const y = 47 + Math.sin(x / 26) * 4 - x * .035; for (let j = 0; j < 3; j++) put(x, y + j, '#f0dcb0'); } for (let i = 0; i < 14; i++) tree(rnd(i, 1) * 200, 38 + rnd(i, 2) * 4, 4 + rnd(i, 3) * 3, '#2e5a34'); block(206, 18, 24, 24, '#d8c4a0'); for (const x of [204, 227]) { block(x, 10, 6, 32, '#e8d8b8'); lathe(x + 3, 3, 7, t => 3.4 * t, '#a07a5a'); } rect(215, 32, 6, 10, '#4a3020'); disc(218, 24, 2, '#6a8ab0'); person(70, 48); person(76, 48); person(120, 44); },
  nile() { sky(['#3a5a90', '#e0a888', '#ffe0a0'], 30); land(30, 6, 30, 3, '#d8a870', '#c08a5c', 36); pyramid(196, 32, 18, 19, '#f0c080', '#8a5a48'); pyramid(218, 33, 14, 14, '#e0ac70', '#7a5040'); for (let i = 0; i < 18; i++) palm(rnd(i, 1) * 236, 35, 8 + rnd(i, 2) * 7, '#1e3a28'); rect(0, 33, 240, 3, '#3a7a48'); water(36, '#2a6a88', .35, { spark: '#fff0c0' }); for (const [x, y, s] of [[40, 44, 7], [104, 41, 5], [156, 48, 8]]) boat(x, y, s, '#3a2418', '#fff4dc'); },
  basecamp() { sky(['#1a2a5a', '#5a7ab0', '#e8d0c8'], 40); stars(20, 14); for (const [x, h, w] of [[20, 26, 30], [60, 30, 34], [104, 32, 32], [146, 34, 34], [230, 40, 40]]) peak(x, 48, h, w, w, { lit: '#a8a4b0', dark: '#4e5e88', snow: .85 }); peak(190, 52, 48, 42, 40, { lit: '#9a90a0', dark: '#3e4e80', snow: .7, white: '#fff0dc' }); land(48, 6, 30, 9, '#d8e4ee', '#8aa0bc'); for (const [x, c] of [[196, '#f0a030'], [208, '#d84a3a'], [219, '#f0c840'], [230, '#3a7ad0']]) tent(x, 49, 5, c); const fl = ['#3a6ad0', '#f4f4f0', '#e03a3a', '#3a9a4a', '#f0c030']; for (let i = 0; i < 26; i++) rect(4 + i * 3, 30 + Math.sin(i / 25 * 3.14) * 6, 2, 2, fl[i % 5]); for (let i = 0; i < 4; i++) person(100 + i * 9, 49 - (i % 2)); },
  silkroad() { sky(['#2a3060', '#9a5a7a', '#f4a868'], 36); stars(20, 14); land(34, 14, 26, 3, '#8a5a68', '#a86a60'); land(42, 8, 34, 14, '#c88a5c', '#7a4a3c'); block(6, 22, 34, 22, '#a87450'); for (const x of [4, 20, 36]) block(x, 16, 7, 28, '#b8845c'); poly([[1, 16], [7, 11], [14, 16]], '#4a6a5a'); poly([[33, 16], [39, 11], [46, 16]], '#4a6a5a'); rect(21, 34, 5, 10, '#2a1614'); for (let i = 0; i < 6; i++) { camel(74 + i * 15, 46, '#2a161c'); rect(74 + i * 15, 38, 6, 2, ['#c83a3a', '#3a6ad0', '#e0a830'][i % 3]); } const m = '#4aa0a8'; block(196, 26, 34, 18, '#d8b888'); lathe(213, 12, 14, t => t < .1 ? .7 : Math.sin(Math.min(1.8, t * 2.1)) * 8, m); for (const x of [194, 232]) { lathe(x, 12, 32, () => 2, '#e0c498'); lathe(x, 7, 6, t => t * 2.6, m); } for (const x of [200, 210, 220]) rect(x, 33, 5, 11, '#3a2420'); land(56, 5, 24, 30, '#5a3430', '#2a1616'); },
  inca() { sky(['#4a7aa0', '#a8c8c8', '#ffe4b0'], 36); for (const [x, h, w] of [[20, 34, 20], [62, 40, 22], [112, 36, 20], [160, 42, 22], [214, 46, 22]]) peak(x, 56, h, w, w, { lit: '#5a9a64', dark: '#2a5a48', curve: .8, light: 1 }); clouds(34, 5, 18, 7, '#ffffff', .7, 6); land(48, 8, 26, 9, '#3a7a4a', '#1e4a34'); for (let x = 0; x < 206; x++) { const y = 49 + Math.sin(x / 15) * 3.5 - x * .05; put(x, y, x % 3 ? '#c8c0ac' : '#8a8474'); put(x, y + 1, x % 3 ? '#a89f8c' : '#6a6458'); } for (const x of [204, 220]) block(x, 20, 6, 24, '#c0b8a4', { tex: .14 }); block(202, 16, 26, 5, '#d0c8b4', { tex: .14 }); glow(215, 32, 20, '#fff0b0', .9); for (let i = 0; i < 12; i++) tree(rnd(i, 1) * 236, 58, 5 + rnd(i, 2) * 5, '#1e4a34'); person(70, 45); person(78, 46); },
  amazon() { sky(['#2a5a6a', '#8ab8a0', '#f4dc98'], 28); glow(180, 20, 40, '#fff0b0', .7); land(24, 7, 14, 3, '#3a7a5a', '#2a5a44', 36); land(29, 9, 10, 12, '#1e5a3c', '#123a28', 37); for (let i = 0; i < 34; i++) tree(rnd(i, 1) * 240, 37, 5 + rnd(i, 2) * 7, i % 3 ? '#1e5a38' : '#2e6e3c'); water(36, '#3a4a34', .35, { ripple: 1.3, spark: '#ffe8a8' }); for (const x of [60, 150]) { poly([[x - 10, 46], [x + 10, 46], [x + 7, 48], [x - 7, 48]], '#4a2c18'); person(x, 46, '#2a1614'); line(x + 3, 38, x + 6, 50, '#5a3820'); } for (const [x, y] of [[96, 12], [104, 15], [110, 11]]) { line(x - 3, y - 1, x, y, '#e03a3a'); line(x, y, x + 3, y - 1, '#3a6ae0'); } for (let i = 0; i < 9; i++) { const x = i * 29; tree(x, 62, 9 + rnd(i, 8) * 5, '#0a2418'); } },
};

const done = new Map();
const isDone = (id, dim) => done.has(id + (dim ? '-dim' : ''));
function paint(id, dim) {
  const key = id + (dim ? '-dim' : '');
  if (!done.has(key)) {
    if (ROUTES[id]) { B.begin(240, 56, 11 + id.length); ROUTES[id](); } else { B.begin(160, 90, 3 + PLACES.findIndex(p => p.id === id)); SCENES[id]?.(); }
    done.set(key, B.finish(false));
    if (dim) done.set(key, B.finish(true));
  }
  return key;
}
// The route lights up from the left as you walk it
export function route(id, share) {
  if (!ROUTES[id]) return '';
  const a = paint(id, true), b = paint(id, false);
  return `<div class="route" style="--p:${(share * 100).toFixed(1)}%"><img src="${done.get(a)}" alt="" draggable="false"><img class="lit" src="${done.get(b)}" alt="" draggable="false"><i></i></div>`;
}
// Thumbnails further down the list are painted when the browser is idle
export function lazyView(id, dim) {
  return isDone(id, dim) ? view(id, { dim }) : `<span class="view wait" data-view="${id}" data-dim="${dim ? 1 : ''}"></span>`;
}
export function paintWaiting() {
  const el = document.querySelector('[data-view]');
  if (!el) return;
  el.outerHTML = view(el.dataset.view, { dim: !!el.dataset.dim });
  setTimeout(paintWaiting, 16);
}
// A painted view as an <img>. Places you cannot reach yet stay in the dark.
export function view(id, { dim = false, label = '', cls = '' } = {}) {
  const key = paint(id, dim);
  return `<img class="view ${cls}" src="${done.get(key)}" width="160" height="90" alt="${label}" draggable="false">`;
}
