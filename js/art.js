// Every picture in the app: pixel-art sprites drawn as SVG rectangles.
// A jungle expedition at night: a hooded ranger who gears up as you rank up,
// a black panther companion, treasure chests, torches and a temple dungeon.
import { STATS, RANKS } from './data.js';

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

// ---------- the ranger (you) ----------
// A hooded jungle ranger. Gear changes with rank: a bow at D, a blade at C,
// gold trim from B, armour from A, glowing eyes and an aura at S.
const RANGER = [
  '.......KKKK.......',
  '.....KKhhhhKK.....',
  '....KhhccccchK....',
  '...KhcccccccccK...',
  '...KccKKKKKKccK...',
  '..KccKddddddKccK..',
  '..KccKdSSSSdKccK..',
  '..KccKSeSSeSKccK..',
  '..KccKSSssSSKccK..',
  '..KCcKKSssSKKcCK..',
  '.KCcrrKKKKKKrrcCK.',
  '.KCrrrrrrrrrrrrCK.',
  'KCcKaaaarraaaaKcCK',
  'KCcKaAaarraaAaKcCK',
  'KCcKaAggggggAaKcCK',
  'KCCKaAaaaaaaAaKCCK',
  'KsCKKaaaaaaaaKKCsK',
  '.KCCKAAAAAAAAKCCK.',
  '.KCCKpppKKpppKCCK.',
  '..KCKpppKKpppKCK..',
  '..KKKpppKKpppKKK..',
  '....KpPpKKpPpK....',
  '....KbbbKKbbbK....',
  '...KbbbbKKbbbbK...',
  '...KKKKKKKKKKKK...',
];
const RANGER_CHEER = RANGER.map((r, y) => y === 16 ? 'KsCKKaaaaaaaaKKCCK' : r);
// raised arm holding a blade, drawn over the body for the cheer pose
const ARM_UP = ['..m.', '..m.', '..m.', '.ggg', '.KsK', '.KsK', '.KCK', '.KCK', '.KCK', '.KCK', '.KCK', '.KCK', '.KCK', '..KK'];
const BOW = ['...w', '..w.', '.w..', '.w..', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', 'w...', '.w..', '..w.'];
const HILT = ['..g', '.b.', '.b.', 'mmm'];
const RANGER_PAL = [
  { c: '#5A4630', C: '#3E2F20', h: '#6E5A40', a: '#6B4A2E', A: '#4A321E', g: '#8C7440', e: '#120C08' },
  { c: '#3E5A3A', C: '#2A3F28', h: '#557A4E', a: '#6B4A2E', A: '#4A321E', g: '#8C7440', e: '#120C08' },
  { c: '#33503A', C: '#22382A', h: '#4A6E50', a: '#5E4430', A: '#3E2C1E', g: '#A88C4A', e: '#120C08' },
  { c: '#2C4636', C: '#1C3024', h: '#C9A24A', a: '#5E4430', A: '#3E2C1E', g: '#C9A24A', e: '#120C08' },
  { c: '#24382C', C: '#16261C', h: '#E2B04A', a: '#6A6A74', A: '#44444E', g: '#E2B04A', e: '#120C08' },
  { c: '#1A2A22', C: '#0F1A14', h: '#F2C65A', a: '#585866', A: '#383844', g: '#F2C65A', e: '#3FE0A0' },
];
function rangerPal(rankId) {
  const i = rankI(rankId);
  return { ...RANGER_PAL[i], r: RANKS[i].color, s: '#C68A5A', S: '#9C643C', d: '#2A1D16', p: '#3A3A2E', P: '#2A2A20', b: '#2A1D12', w: '#9A6A38', m: '#C9D0D8', K: '#070A08' };
}
const AURA = ['..j..', '.jJj.', 'jJWJj', '.jJj.', '..j..'];
const auraPal = { j: '#1FA873', J: '#3FE0A0', W: '#D8FFF0' };
// the ranger at (ox, oy), with its gear
function rangerAt(rankId, mood, ox, oy) {
  const i = rankI(rankId);
  const pal = rangerPal(rankId);
  let out = '';
  if (i >= 1) out += px(BOW, pal, ox, oy + 1);
  if (i >= 2 && mood !== 'cheer') out += px(HILT, pal, ox + 14, oy);
  out += px(mood === 'cheer' ? RANGER_CHEER : RANGER, pal, ox, oy);
  if (mood === 'cheer') out += px(ARM_UP, pal, ox + 14, oy - 4);
  return out;
}
export function hero(rankId = 'E', { size = 96, mood = 'idle', label = 'Your ranger' } = {}) {
  const i = rankI(rankId);
  const extra = i >= 5 ? `<g class="twinkle">${px(AURA, auraPal, 0, 6)}${px(AURA, auraPal, 21, 14)}</g>` : '';
  return `<span class="hero-wrap ${mood}" style="width:${size}px;height:${Math.round(size * 30 / 26)}px">${svg(26, 30, `<g class="hop">${rangerAt(rankId, mood, 4, 4)}</g>${extra}`, 'hero', label)}</span>`;
}
// Hooded head and shoulders for the small avatar
export function heroFace(rankId = 'E') {
  return svg(18, 12, px(RANGER.slice(0, 12), rangerPal(rankId)), 'face');
}

// ---------- the panther companion ----------
const PANTHER = [
  '...KK......KK.....',
  '...KPK....KPK.....',
  '...KpPKKKKPpK.....',
  '..KppppppppppK....',
  '..KpyyppppyypK....',
  '..KppppppppppK....',
  '...KpppnnpppK.....',
  '....KpmmmmpK......',
  '...KKppppppKK.....',
  '..KpppppppppK.....',
  '..KpPppppppppK....',
  '.KppPpppppppppK...',
  '.KppPppppppppppK.t',
  '.KpppKpppKppppppKt',
  '.KpppKpppKppppppKt',
  '.KKKKKKKKKKKKKKKKt',
];
const PANTHER_MOOD = {
  idle: {},
  cheer: { 4: '..KpYYppppYYpK....', 7: '....KprrrrpK......' },
  sleep: { 4: '..KpKKppppKKpK....' },
  worried: { 4: '..KpooppppoopK....' },
};
const pantherPal = { p: '#262630', P: '#3E3E50', K: '#050507', y: '#C8F060', Y: '#E8FF9A', o: '#F2A33A', m: '#383844', n: '#5A4048', r: '#A8262F', t: '#30303C' };
const pantherRows = m => PANTHER.map((r, y) => PANTHER_MOOD[m]?.[y] || r);
export function buddy(rankId = 'E', { size = 80, mood = 'idle', label = 'Your panther companion' } = {}) {
  const m = { happy: 'idle', idle: 'idle', cheer: 'cheer', sleep: 'sleep', worried: 'worried' }[mood] || 'idle';
  const z = m === 'sleep' ? px(['KKK', '..K', '.K.', 'KKK'], { K: '#A8B5A0' }, 18, 0) : '';
  return `<span class="buddy-wrap ${m}" style="width:${size}px;height:${Math.round(size * 20 / 22)}px">${svg(22, 20, `<g class="hop">${px(pantherRows(m), pantherPal, 2, 3)}</g>${z}`, 'buddy', label)}</span>`;
}

// ---------- allies ----------
// Original companions in classic anime roles. They share one body and differ
// in hair, face, outfit colours and gear.
const ALLY_BODY = [
  '..KccccKssKccccK..',
  '.KCcccirrrricccCK.',
  'KCcccciirriiccccCK',
  'KCcKcciiiiiiccKcCK',
  'KCcKccggggggccKcCK',
  'KCcKccccccccccKcCK',
  'KzzKKccccccccKKzzK',
  '...KKCCCCCCCCKK...',
  '....KpppKKpppK....',
  '....KpppKKpppK....',
  '....KpPpKKpPpK....',
  '....KpPpKKpPpK....',
  '....KbbbKKbbbK....',
  '...KbbbbKKbbbbK...',
  '...KKKKKKKKKKKK...',
];
const ALLY_ART = {
  rook: {
    head: [
      '...K..K..K..K.....',
      '..KhKKhKKhKKhK....',
      '.KhhhhhhhhhhhhK...',
      '..KhhhhhhhhhhK....',
      '...KwwwwwwwwwK....',
      '...KhssssssssK....',
      '...KhsEssssEsK....',
      '....KsEssssEsK....',
      '....KssmmmmssK....',
      '.....KKssssKK.....',
    ],
    pal: { h: '#D9452E', w: '#F2F0E6', s: '#D9A066', E: '#E0A030', m: '#7A2A1A', c: '#3A3A44', C: '#26262E', i: '#E8E4D8', r: '#D9452E', g: '#8C7440', z: '#F2F0E6', p: '#2A3A5A', P: '#1E2A44', b: '#2A1D12' },
  },
  juno: {
    head: [
      '.....KKKKKK.......',
      '....KhhhhhhKK.....',
      '...KhhhHhhhhhK....',
      '...KhhhhhhhhhhK...',
      '...KhhKhhhhKhhhK..',
      '...KhssssssssKhK..',
      '...KhsEssssEsKhK..',
      '....KsEssssEsKhK..',
      '....KsssmmsssKK...',
      '.....KKssssKK.....',
    ],
    front: [[['KKKKK', 'KwRwK', 'KRRRK', 'KwRwK', 'KKKKK'], 12, 13]],
    pal: { h: '#E0782E', H: '#F2A860', s: '#E8B888', E: '#3A8A4A', m: '#B0483A', c: '#3E6A4A', C: '#2A4A34', i: '#F2F0E6', r: '#D93A3A', g: '#8C7440', z: '#E8B888', p: '#4A4A3A', P: '#36362A', b: '#3A2A1A', w: '#F2F0E6', R: '#D93A3A' },
  },
  kael: {
    head: [
      '......KKKKK.......',
      '....KKhhhhhKK.....',
      '...KhhhHHhhhhK....',
      '..KhhhhhhhhhhhK...',
      '..KhhhKhhhhKhhhKK.',
      '..KhhsssssssshKhK.',
      '..KhhsEssssEshKhK.',
      '..KhhsEssssEshKhhK',
      '...KhsssmmsssKKhhK',
      '....KKKssssKK..KhK',
    ],
    back: [[['g...', '.b..', '..b.', '.mmm'], 0, 1]],
    pal: { h: '#1E2438', H: '#3A4664', s: '#E0B48A', E: '#3FA0E0', m: '#9C643C', c: '#22283A', C: '#161A28', i: '#E8E4D8', r: '#3FA0E0', g: '#C9D0D8', z: '#E0B48A', p: '#1E2232', P: '#141724', b: '#0E0E14' },
    backPal: { g: '#E8B84A', b: '#3A2A3A', m: '#C9D0D8' },
  },
  mira: {
    head: [
      '.....KKKKKKK......',
      '....KhhhhhhhK.....',
      '...KhhHhhhhhhK....',
      '..KhhhhhhhhhhhK...',
      '..KhhhhhhhhhhhK...',
      '..KhKssssssssKhK..',
      '..KhKGEGssGEGKhK..',
      '..KhKGGGssGGGKhK..',
      '..KhKsssmmsssKhK..',
      '..KhhKKssssKKhhK..',
    ],
    back: [[['.o.', 'oOo', '.o.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.'], -1, 0]],
    pal: { h: '#C9CED8', H: '#F0F2F6', s: '#F0C8A0', E: '#7A5AC8', G: '#1A2238', m: '#A05A4A', c: '#4A3A78', C: '#33285A', i: '#E8E4D8', r: '#E8B84A', g: '#E8B84A', z: '#F0C8A0', p: '#33285A', P: '#251E44', b: '#2A1D12' },
    backPal: { o: '#4FE0A0', O: '#D8FFF0', w: '#7A5A34' },
  },
  vex: {
    head: [
      '......KKKKK.......',
      '....KKhhhhhKK.....',
      '...KhhhhhhhhhK....',
      '..KhhhhhhhhhhhK...',
      '..KhhKKKKKKKKhhK..',
      '..KhKddddddddKhK..',
      '..KhKdEssssEdKhK..',
      '..KhKmmmmmmmmKhK..',
      '..KhKmmmmmmmmKhK..',
      '..KhhKKmmmmKKhhK..',
    ],
    front: [[['.m..............m.', '.m..............m.', '.M..............M.'], 0, 17]],
    pal: { h: '#2A2238', d: '#140F1C', E: '#C98CFF', m: '#3A2E52', s: '#140F1C', c: '#2A2238', C: '#1A1426', i: '#3A2E52', r: '#8F6AD8', g: '#4A4058', z: '#3A2E52', p: '#1E1A2A', P: '#141020', b: '#0E0A14' },
    frontPal: { m: '#C9D0D8', M: '#8F6AD8' },
  },
  tetsu: {
    head: [
      '.....KKKKKKKK.....',
      '....KhhhhhhhhK....',
      '...KhHhhhhhhhhK...',
      '...KhhhhhhhhhhK...',
      '...KKKKKKKKKKKK...',
      '..KhhKssssssKhhK..',
      '..KhhKsEssEsKhhK..',
      '..KhhKsEssEsKhhK..',
      '..KhhKssmmssKhhK..',
      '...KhhKssssKhhK...',
    ],
    front: [[['KKKKKKK', 'KSSSSSK', 'KSrrrSK', 'KSrSrSK', 'KSrrrSK', 'KSSSSSK', '.KSSSK.', '..KSK..', '...K...'], -2, 11]],
    pal: { h: '#7A828E', H: '#B8C0CA', s: '#B07A50', E: '#2A1D12', m: '#6B4220', c: '#6E7682', C: '#4E5662', i: '#9AA2AE', r: '#C8423C', g: '#E8B84A', z: '#6E7682', p: '#4E5662', P: '#3A404A', b: '#2A2E34', S: '#9AA2AE' },
  },
  bram: {
    head: [
      '......KKKKK.......',
      '....KKsssssKK.....',
      '...KsssSsssssK....',
      '...KhsssssssshK...',
      '...KhhhssshhhhK...',
      '...KhsEssssEshK...',
      '...KhssssnssshK...',
      '...KhwwwwwwwwhK...',
      '....KwwwwwwwwK....',
      '.....KwwwwwwK.....',
    ],
    back: [[['.oo', 'oOo', '.oo', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o', '..o'], 15, -1]],
    pal: { h: '#D8D8D0', w: '#ECECE4', s: '#C08A60', S: '#A06A40', E: '#2A1D12', n: '#A06A40', c: '#6B4A2E', C: '#4A321E', i: '#E8DCC0', r: '#2FA36E', g: '#2FA36E', z: '#C08A60', p: '#4A321E', P: '#36240F', b: '#2A1D12' },
    backPal: { o: '#7A5A34', O: '#9A7A4A' },
  },
  sora: {
    head: [
      '..K....K...K......',
      '..KhK.KhK.KhKK....',
      '.KhhhKhhhKhhhhK...',
      '.KhhhhhhhhhhhhhK..',
      '..KhhhhhhhhhhhhK..',
      '..KhhsssssssshhK..',
      '..KhhsEssssEshhK..',
      '...KhsEssssEshK...',
      '....KssssmmssK....',
      '.....KKssssKK.....',
    ],
    back: [[['.m.', 'mMm', '.m.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.', '.o.'], 15, -3]],
    pal: { h: '#6F8FB8', H: '#A8C4E4', s: '#E8C09A', E: '#E8B84A', m: '#9C643C', c: '#E8E4D8', C: '#B8B4A8', i: '#22283A', r: '#D9452E', g: '#22283A', z: '#E8C09A', p: '#22283A', P: '#161A28', b: '#0E0E14' },
    backPal: { m: '#C9D0D8', M: '#FFFFFF', o: '#3A2A3A' },
  },
};
const SHADOW = new Proxy({}, { get: (_, k) => (k === 'K' ? '#060A08' : '#1E2E26') });
export function allyAt(id, ox, oy, locked = false) {
  const a = ALLY_ART[id];
  if (!a) return '';
  const pal = locked ? SHADOW : { K: '#070A08', ...a.pal };
  let out = '';
  for (const [rows, x, y] of a.back || []) out += px(rows, locked ? SHADOW : { K: '#070A08', ...a.backPal }, ox + x, oy + y);
  out += px([...a.head, ...ALLY_BODY], pal, ox, oy);
  for (const [rows, x, y] of a.front || []) out += px(rows, locked ? SHADOW : { K: '#070A08', ...a.pal, ...a.frontPal }, ox + x, oy + y);
  return out;
}
export function ally(id, { size = 96, locked = false, label = '' } = {}) {
  return `<span class="hero-wrap ally-wrap ${locked ? 'locked' : ''}" style="width:${size}px;height:${Math.round(size * 30 / 26)}px">${svg(26, 30, `<g class="hop">${allyAt(id, 4, 4, locked)}</g>`, 'hero', label || (locked ? 'A locked ally' : id))}</span>`;
}

// ---------- raid bosses (drawn as left halves, then mirrored) ----------
const mirror = half => half.map(r => r + [...r].reverse().join(''));
const BOSS_ART = {
  idol: { pal: { S: '#A2ADA4', s: '#7C887F', d: '#55605A', M: '#6FA84E', J: '#D8FFF0', j: '#4FE0A0' }, half: [
    '......KKKKKKKK', '.....KSSSSSSSS', '.....KSsssssss', '.....KSsMMMsss', '.....KSsKKssss',
    '.....KSsKjKKss', '.....KSsKJjjKs', '.....KSssKKKKs', '.....KSsKKKKKK', '.....KdsKjKjKj',
    '.....KKdKKKKKK', '.KKKKKKKKKKKKK', 'KSSSSKSSSSSSSS', 'KSsssKSsKsssss', 'KSsMsKSssKssKK',
    'KSsssKSssssKJj', 'KSsssKSssssKjj', 'KdsddKdsssssKK', 'KSSSSKKdssssss', 'KSsssKKddddddd',
    'KdddKK.KSsssK.', '.KKKK..KSsssK.', '.......KddddK.', '.......KKKKKK.'] },
  rotwood: { pal: { L: '#7FCB62', l: '#3F8A4A', g: '#2A5E34', B: '#B08A5A', b: '#8A6A44', d: '#5A4028', e: '#FF9A3C', E: '#FFE0A0', m: '#1A0E06', f: '#B79AF0', F: '#E2D4FF' }, half: [
    '.....KKKK..KKK', '...KKLLLLKKLLL', '..KLLLllllKLll', '.KLLllllllllll', '.KLlllglllllgl',
    'KLllllgggllll l'.replace(' ', ''), 'KlllgKKKKKKKKK', '.KKKKKBBBBBBBB', '.....KBbbbbbbb', 'KK...KBbKKKbbb',
    'KBK..KBKeEKbbb', 'KBBKKKBKeeKbbb', '.KBBBBBbKKbbbb', '..KKKKKBbbbbdd', '.....KBbbKKKKK',
    '.....KBbKmmmmm', '.....KBbbKmKmK', '.....KBfFbKKKK', '....KBffbbbbbb', '...KBbbdbbbbdb',
    '..KBbbdbbbbbbb', '.KBbdKKBbbbbbb', 'KBbdK.KBbdbbbb', 'KKKK..KKKKKKKK'] },
  mire: { pal: { c: '#E8B84A', C: '#FFE08A', r: '#E0503A', G: '#9CBF5A', g: '#6A8A3A', d: '#4A6428', e: '#FF6A4A', E: '#FFD0C0', m: '#2A1410', y: '#D8C890', Y: '#F2E8B8' }, half: [
    '.........K..K.', '........KcKKcK', '........KccccC', '........KcCcrc', '..KKKK..KKKKKK',
    '.KGGGGK.KGGGGG', 'KGeeEeGKGGGGGG', 'KGeKKeGGGGgggg', 'KGeeeeGGgggggg', '.KGGGGGgggdggg',
    'KGGggggggggggg', 'KGgggdgggggggg', 'KGgKKKKKKKKKKK', 'KGgggKmmmmmmmm', 'KGggggKKmmmmmm',
    'KGgggggggKKKKK', 'KGggyyyyyyyyyy', 'KggyyYYyyyyyyy', 'KggyYyyyyyyyyy', 'KgggyyyyyyyyyY',
    'KdGGKyyyyyyyyy', 'KGGGGKKyyyyyyy', 'KgKgKgKKKKKKKK', '.K.K.K........'] },
  moth: { pal: { W: '#A898C4', w: '#6E5E8C', d: '#463A5E', p: '#F2955A', P: '#FFD9A8', b: '#3A3046', B: '#62567A', e: '#FF5A4A' }, half: [
    '.KKK......K...', 'KWWWKK.....K..', 'KWwwwWKK....K.', 'KWwwwwwWKK.KKK', 'KWwppwwwwWKKbb',
    'KWwpPPpwwwKbeb', 'KWwpPPpwwwKbbb', 'KWwwppwwwwKBbb', 'KWwwwwwwwdKBbb', '.KWwwwwwddKBbb',
    '.KWwwwwdddKBbb', '..KKKKKKKKKBbb', '..KWWWWWWKKBbb', '.KWwwwwwwdKBbb', '.KWwwpPwwdKBbb',
    '.KWwwppwwdKBbb', '..KWwwwwdKKBbb', '...KWwwddK.KBb', '....KKddK..KBb', '......KK...KBb',
    '............KB', '.............K', '..............', '..............'] },
};
export function bossArt(id, { size = 160, beaten = false, label = '' } = {}) {
  const a = BOSS_ART[id];
  if (!a) return '';
  const rows = mirror(a.half);
  const w = rows[0].length, h = rows.length;
  return `<span class="boss-wrap ${beaten ? 'beaten' : ''}" style="width:${size}px;height:${Math.round(size * (h + 2) / (w + 2))}px">${svg(w + 2, h + 2, `<g class="boss-body">${px(rows, { K: '#070A08', ...a.pal }, 1, 1)}</g>`, 'boss', label || id)}</span>`;
}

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
  toucan: { w: 11, h: 8, pal: { b: '#26303A', w: '#FFFFFF', y: '#FFD23F', o: '#FF8A2A' }, rows: [
    '.KKKK......', 'KbbwbKKKKK.', 'KbyyyKooooK', 'KbyybKKKKK.', 'KbbbbK.....', '.KbbbK.....', '..KbbK.....', '...KK......'] },
};
export function item(name, size = 28, cls = '') {
  const it = ITEMS[name];
  if (!it) return '';
  const m = Math.max(it.w, it.h);
  return `<span class="item ${cls}" style="width:${size}px;height:${size}px">${svg(m, m, px(it.rows, it.pal, Math.floor((m - it.w) / 2), Math.floor((m - it.h) / 2)), name)}</span>`;
}
export const gadget = (id, size = 28) => item(id, size, 'gadget');
export const coin = (size = 20) => item('coin', size, 'coin');

// ---------- tab icons ----------
const TABS = {
  today: { w: 10, h: 10, pal: ITEMS.INT.pal, rows: ITEMS.INT.rows },
  dungeon: { w: 12, h: 11, pal: { S: '#8C9A90', s: '#66756C', d: '#070A08', g: '#3FA36E' }, rows: [
    '....KKKK....', '....KSsK....', '...KKKKKK...', '...KSsgsK...', '..KKKKKKKK..', '..KSsKKssK..',
    '.KKKKddKKKK.', '.KSgsddsssK.', 'KKKKKddKKKKK', 'KSsssddsgssK', 'KKKKKKKKKKKK'] },
  status: { w: 16, h: 13, pal: null, rows: null },
  party: { w: 12, h: 12, pal: { S: '#C9D0D8', g: '#E8B84A', b: '#9A6A3A' }, rows: [
    'KK........KK', 'KSK......KSK', '.KSK....KSK.', '..KSK..KSK..', '...KSKKSK...', '....KSSK....',
    '....KSSK....', '...KgKKgK...', '..KgK..KgK..', '.KbK....KbK.', 'KbK......KbK', 'KK........KK'] },
  shop: { w: 12, h: 10, pal: ITEMS.chest.pal, rows: ITEMS.chest.rows },
  review: { w: 10, h: 10, pal: { m: '#FFE08A', y: '#FFF6D0' }, rows: [
    '..KKKK....', '.KmmmmK...', 'KmmmKK....', 'KmmK...y..', 'KmmK..yyy.',
    'KmmK...y..', 'KmmK......', 'KmmmKK....', '.KmmmmK...', '..KKKK....'] },
};
export function tabIcon(id, rankId = 'E') {
  if (id === 'status') return `<span class="tab-ic">${heroFace(rankId)}</span>`;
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
};
export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter">${P[name] || ''}</svg>`;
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

// Night sky in stepped bands, with a moon
function nightSky(w, h, bands = ['#0E1822', '#122230', '#182C36', '#1F383C', '#26443F']) {
  const step = Math.ceil(h / bands.length);
  return bands.map((c, i) => `<rect x="0" y="${i * step}" width="${w}" height="${step + 1}" fill="${c}"/>`).join('');
}
function moon(x, y) {
  return px(['..MMM..', '.MMMMm.', 'MMMMMmm', 'MMMMMmm', 'MMMMmmm', '.MMmmm.', '..mmm..'], { M: '#EADFC4', m: '#BDB293' }, x, y)
;
}
function fireflies(list) {
  return `<g class="ff">${list.map(([x, y], i) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#C8F060" class="f${i % 3}"/>`).join('')}</g>`;
}
function torchGlow(cx, cy, r = 10) {
  // a stepped disc of warm light, brighter towards the middle
  let out = '';
  for (const [rr, op] of [[r, .05], [Math.round(r * .7), .07], [Math.round(r * .4), .1]]) {
    for (let dy = -rr; dy <= rr; dy++) {
      const half = Math.floor(Math.sqrt(rr * rr - dy * dy));
      out += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2 + 1}" height="1" fill="#F2A33A" fill-opacity="${op}"/>`;
    }
  }
  return out;
}

// Hero panel: the ranger and the panther in a moonlit jungle clearing
export function clearing(rankId, { mood = 'idle', buddyMood = 'idle', ally: allyId = null } = {}) {
  const W = 80, H = 48;
  let t = nightSky(W, H) + moon(58, 5);
  t += canopy(W, 16, 4, 2, '#132A22', 5, 3) + canopy(W, 24, 3, 2, '#0F211B', 9, 1);
  // broken stone pillar on the right
  t += `<rect x="64" y="14" width="8" height="28" fill="#45534B"/><rect x="64" y="14" width="1" height="28" fill="#070A08"/><rect x="71" y="14" width="1" height="28" fill="#070A08"/><rect x="65" y="14" width="2" height="28" fill="#5C6B62"/>`;
  t += px(['KKK.KKKK', 'SSSKSSSS'], { S: '#5C6B62', K: '#070A08' }, 64, 12);
  for (let y = 18; y < 42; y += 5) t += `<rect x="65" y="${y}" width="6" height="1" fill="#2E3A33"/>`;
  t += `<rect x="69" y="12" width="1" height="18" fill="#2F6B3C"/><rect x="68" y="16" width="1" height="1" fill="#4F9A35"/><rect x="70" y="21" width="1" height="1" fill="#4F9A35"/>`;
  // tree on the left with vines
  t += `<rect x="3" y="0" width="7" height="42" fill="#2A2016"/><rect x="3" y="0" width="1" height="42" fill="#070A08"/><rect x="9" y="0" width="1" height="42" fill="#070A08"/><rect x="5" y="0" width="1" height="42" fill="#3A2C1E"/>`;
  t += `<rect x="11" y="0" width="1" height="14" fill="#2F6B3C"/><rect x="14" y="0" width="1" height="9" fill="#2F6B3C"/><rect x="12" y="5" width="1" height="1" fill="#4F9A35"/><rect x="13" y="8" width="1" height="1" fill="#4F9A35"/>`;
  // torch on a post, with its warm light
  t += torchGlow(18, 27) + `<rect x="17" y="29" width="2" height="13" fill="#3A2A1A"/><rect x="17" y="29" width="2" height="1" fill="#070A08"/>`;
  t += `<g class="flicker">${px(['..F..', '.FfF.', 'FfYfF', '.fYf.', '.KKK.'], { F: '#F2A33A', f: '#F27A2A', Y: '#FFE08A', K: '#070A08' }, 16, 24)}</g>`;
  // ground, lit by the moon at the edge
  t += `<rect x="0" y="42" width="${W}" height="6" fill="#152A1C"/><rect x="0" y="42" width="${W}" height="1" fill="#2F5A3A"/>`;
  t += `<rect x="14" y="42" width="10" height="1" fill="#7A6A3A"/>`;
  t += px(['..LL...LLL.', '.LLgLLLLgL.', 'LLLLLgLLLLL'], { L: '#1F4A2C', g: '#2F6B3C' }, 0, 39) + px(['.LLL.', 'LLgLL'], { L: '#1F4A2C', g: '#2F6B3C' }, 74, 40);
  // the pair
  const [rx, px2] = allyId ? [22, 58] : [28, 47];
  t += `<g class="hop">${rangerAt(rankId, mood, rx, 17)}</g>`;
  if (allyId) t += `<g class="hop2">${allyAt(allyId, 40, 17)}</g>`;
  t += `<g class="hop2">${px(pantherRows(buddyMood === 'happy' ? 'idle' : buddyMood), pantherPal, px2, 26)}</g>`;
  t += `<rect x="0" y="35" width="${W}" height="4" fill="#BFD8CC" fill-opacity=".05"/>`;
  t += fireflies([[24, 20], [52, 14], [40, 9], [60, 30], [12, 33], [75, 25]]);
  return svg(W, H, t, 'clearing', 'Your ranger and panther in a moonlit jungle clearing');
}

// ---------- the dungeon: a jungle temple at night ----------
export function cave(progress = 0, phase = 'idle', rankId = 'E') {
  const W = 96, H = 64;
  const stone = '#4E5C54', stoneL = '#66756C', stoneD = '#34403A', moss = '#2F6B3C', ink = '#070A08';
  const lights = 12;
  const lit = phase === 'rest' ? lights : Math.round(progress * lights);
  let t = nightSky(W, H) + moon(78, 4);
  t += canopy(W, 12, 4, 2, '#132A22', 3, 3) + canopy(W, 22, 3, 2, '#0F211B', 13, 2);
  const tiers = [[8, 46, 80, 12], [18, 36, 60, 10], [28, 27, 40, 9], [36, 19, 24, 8]];
  for (const [x, y, w, h] of tiers) {
    t += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${stone}"/><rect x="${x}" y="${y}" width="${w}" height="1" fill="${ink}"/><rect x="${x}" y="${y}" width="1" height="${h}" fill="${ink}"/><rect x="${x + w - 1}" y="${y}" width="1" height="${h}" fill="${ink}"/>`;
    t += `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="1" fill="${stoneL}"/>`;
    for (let r = 0; r < h; r += 4) for (let c = x + ((r / 4) % 2 ? 6 : 2); c < x + w - 2; c += 8) t += `<rect x="${c}" y="${y + r + 2}" width="1" height="3" fill="${stoneD}"/>`;
    for (let c = x + 3; c < x + w - 3; c += 7) t += `<rect x="${c}" y="${y + 1}" width="2" height="1" fill="${moss}"/>`;
  }
  // carved mask above the door
  t += px(['KKKKKKKK', 'KjKjjKjK', 'KKjjjjKK', '.KKKKKK.'], { K: ink, j: lit >= lights ? '#3FE0A0' : '#2A332E' }, 44, 21);
  // doorway
  t += `<rect x="40" y="36" width="16" height="22" fill="${ink}"/><rect x="42" y="38" width="12" height="20" fill="#020403"/>`;
  // glyph stones around the door light up as you focus
  const slots = [[37, 56], [37, 52], [37, 48], [37, 44], [37, 40], [41, 33], [46, 33], [51, 33], [57, 40], [57, 44], [57, 48], [57, 52]];
  slots.forEach(([x, y], n) => {
    const on = n < lit;
    t += `<rect x="${x}" y="${y}" width="3" height="3" fill="${ink}"/><rect x="${x + .5}" y="${y + .5}" width="2" height="2" fill="${on ? '#3FE0A0' : '#26302A'}" class="${on ? 'glyph on' : 'glyph'}"/>`;
  });
  // torches and their light
  t += torchGlow(28, 44) + torchGlow(64, 44);
  const torch = x => px(ITEMS.FOC.rows, ITEMS.FOC.pal, x, 42);
  t += `<g class="flicker">${torch(25)}${torch(61)}</g>`;
  t += vines(W, '#1F4A2C', '#2F6B3C', 23, 10).replace(/height="(\d+)"/g, (m, h) => `height="${Math.min(+h, 14)}"`);
  t += `<rect x="0" y="58" width="${W}" height="6" fill="#152A1C"/><rect x="0" y="58" width="${W}" height="1" fill="#2F5A3A"/>`;
  if (phase === 'focus') t += `<g class="peek"><rect x="45" y="47" width="2" height="1" fill="#F2A33A"/><rect x="50" y="47" width="2" height="1" fill="#F2A33A"/></g>` + px(pantherRows('idle'), pantherPal, 72, 42);
  else if (phase === 'rest') t += torchGlow(76, 54) + px(ITEMS.SOC.rows, ITEMS.SOC.pal, 71, 48) + rangerAt(rankId, 'cheer', 2, 33) + px(pantherRows('sleep'), pantherPal, 80, 42);
  else t += rangerAt(rankId, 'idle', 66, 33) + px(pantherRows('idle'), pantherPal, 79, 42);
  t += fireflies([[12, 30], [86, 18], [20, 50], [70, 28], [6, 14]]);
  return svg(W, H, t, `temple ${phase}`, `Jungle temple, ${Math.round(progress * 100)}% explored`);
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
  chk('ranger', RANGER); chk('ranger-cheer', RANGER_CHEER); chk('panther', PANTHER); chk('crest', CREST);
  chk('arm', ARM_UP); chk('bow', BOW); chk('hilt', HILT); chk('ally-body', ALLY_BODY);
  Object.entries(BOSS_ART).forEach(([k, a]) => { chk('boss ' + k, a.half); if (a.half.length !== 24 || a.half[0].length !== 14) bad.push(`boss ${k} size`); });
  Object.entries(ALLY_ART).forEach(([k, a]) => { chk('ally ' + k, a.head); if (a.head.length !== 10 || a.head[0].length !== 18) bad.push(`ally ${k} head size`); [...(a.back || []), ...(a.front || [])].forEach(([r]) => chk('gear ' + k, r)); });
  Object.entries(PANTHER_MOOD).forEach(([m, o]) => Object.entries(o).forEach(([y, r]) => { if (r.length !== PANTHER[0].length) bad.push(`panther ${m} row ${y}`); }));
  Object.entries(ITEMS).forEach(([k, v]) => { chk(k, v.rows); if (v.rows.length !== v.h || v.rows[0].length !== v.w) bad.push(`${k} size ${v.rows[0].length}x${v.rows.length} vs ${v.w}x${v.h}`); });
  Object.entries(TABS).forEach(([k, v]) => { if (v.rows) chk('tab ' + k, v.rows); });
  return bad;
}
