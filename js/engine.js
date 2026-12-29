// Game rules. Every function changes the state in place and returns a list
// of events for the UI to celebrate. No DOM code here.
import {
  STATS, TIERS, RANKS, RULES, STREAK_STEPS, MILESTONES, PACKS, SHOP_DEFAULTS, TITLES, LOOT,
  UNPLUG, MENU_CATS, MENU_IDEAS, MENU_DEFAULTS, BOUNTIES, BOUNTY_GROUPS, EXP_REPORTS, CHALLENGE_LENGTHS, CHALLENGE_REWARD,
  CHALLENGE_TIPS, CHALLENGE_TIP_LATE, CHEST, PLACES, PLACE_REWARD, TREKS, TREK,
  EXPLORE, EFFORTS, MOVES, SPOT_KINDS, RINGS, SIDES, SIDE_GROUPS,
  PEOPLE, REACH, RHYTHMS, LAST_SEEN, CLOTHS, EMBLEMS, HANG_REPORTS, ACTS, ACT_KINDS, TEAM_QUESTS,
} from './data.js';

// ---------- dates (always local time, never UTC) ----------
const pad = n => String(n).padStart(2, '0');
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => keyOf(new Date());
export const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
export const weekday = k => parseKey(k).getDay();
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

// ---------- new game ----------
export function newState() {
  return {
    v: 1,
    updatedAt: 0,
    onboarded: false,
    player: { name: '', why: '', wake: '06:30', sleep: '22:30', chrono: 'morning', start: today() },
    settings: { sound: true, fx: true },
    xp: 0,
    gold: 0,
    stats: Object.fromEntries(STATS.map(s => [s.id, 0])),
    rank: 'E',
    exam: null,
    quests: [],
    days: {},
    streak: { cur: 0, best: 0, wounded: false, shields: 0, total: 0, broke: false },
    penalty: null,
    comeback: false,
    lastProcessed: null,
    titles: [],
    title: null,
    shop: SHOP_DEFAULTS.map(s => ({ id: uid(), ...s })),
    redeemed: [],
    dungeon: null,
    dungeonMinutes: 0,
    reviews: 0,
    // back to real life
    menu: MENU_DEFAULTS.map(i => ({ id: uid(), ...MENU_IDEAS[i] })),
    screen: { base: null, goal: 120 },   // phone minutes a day: where you started, where you want to be
    urges: { surfed: 0, gave: 0 },
    expedition: null,
    offlineMinutes: 0,
    bountyCount: 0,
    challenge: null,
    challengesDone: [],
    // the world journey
    world: { at: null, since: null, snap: {}, done: {} },
    trek: null,
    trophies: [],
    // explore: your own map, side quests, a running stopwatch
    spots: [],
    side: null,
    journal: [],
    sideCount: 0,
    live: null,
    goals: { week: null, active: false, nature: false, people: false, wonActive: 0, wonNature: 0, wonPeople: 0 },
    // people: your circle, hangouts, the 5 days, friends on the website
    people: [],
    hang: null,
    hangMinutes: 0,
    meets: [],
    reached: 0,
    five: null,
    fives: 0,
    actCount: 0,
    share: { on: false, code: '', active: true },
    team: { week: null, paid: [] },
    teamWins: 0,
  };
}

export function makeQuest(q) {
  return {
    id: uid(), name: q.name, stat: q.stat || 'INT', tier: q.tier || 'normal',
    min: q.min || '', anchor: q.anchor || '', slot: q.slot || 'day',
    keystone: !!q.keystone, days: q.days || [0, 1, 2, 3, 4, 5, 6],
    created: q.created || today(), active: true,
  };
}

export const packQuests = id => (PACKS.find(p => p.id === id)?.quests || []);

// ---------- levels and ranks ----------
export const needFor = L => Math.min(Math.round(30 * L ** 1.3 + 20), 1600);

export function levelInfo(xp) {
  let L = 1, left = xp;
  while (left >= needFor(L)) { left -= needFor(L); L++; }
  return { level: L, into: left, need: needFor(L) };
}

export const rankIndex = id => RANKS.findIndex(r => r.id === id);
export const rankOf = s => RANKS[rankIndex(s.rank)];
export const nextRank = s => RANKS[rankIndex(s.rank) + 1] || null;

// A rank exam can start once your level reaches the next rank's level
export function examReady(s) {
  const nx = nextRank(s);
  return !!nx && !s.exam && levelInfo(s.xp).level >= nx.level;
}

export function startExam(s) {
  const nx = nextRank(s);
  if (!nx || s.exam) return [];
  s.exam = { rank: nx.id, start: today(), len: nx.exam.len, need: nx.exam.need, cleared: 0, judged: 0 };
  return [{ type: 'exam-start', rank: nx.id }];
}

// ---------- days ----------
export function day(s, k) {
  if (!s.days[k]) s.days[k] = { done: {}, one: null, rest: false, xp: 0, dungeons: [], review: null, penaltyDone: false };
  return s.days[k];
}

export const scheduled = (s, k) =>
  s.quests.filter(q => q.active && q.created <= k && q.days.includes(weekday(k)));

export function isCleared(s, k) {
  const list = scheduled(s, k);
  const d = s.days[k];
  return list.length > 0 && !!d && list.every(q => d.done[q.id]);
}

// Streak shown to the player: finished days plus today if already cleared
export const liveStreak = s => s.streak.cur + (isCleared(s, today()) ? 1 : 0);

export function streakMult(n) {
  for (const [days, m] of STREAK_STEPS) if (n >= days) return m;
  return 1;
}

export function restLeft(s, k = today()) {
  let used = 0;
  for (let i = 0; i < 7; i++) if (s.days[addDays(k, -i)]?.rest) used++;
  return Math.max(0, RULES.restPerWeek - used);
}

export function setRest(s, on, k = today()) {
  const d = day(s, k);
  if (on && !d.rest && restLeft(s, k) <= 0) return [{ type: 'error', text: `You've used your ${RULES.restPerWeek} rest days for this week.` }];
  d.rest = on;
  return [{ type: on ? 'rest-on' : 'rest-off' }];
}

// ---------- rewards ----------
function addXp(s, k, raw) {
  const d = day(s, k);
  const before = d.xp;
  let xp = raw;
  if (before >= RULES.softCap) xp = Math.round(raw / 2);
  else if (before + raw > RULES.softCap) {
    const over = before + raw - RULES.softCap;
    xp = raw - over + Math.round(over / 2);
  }
  d.xp += xp;
  s.xp += xp;
  return { xp, capped: xp < raw };
}

function levelEvents(s, beforeXp) {
  const a = levelInfo(beforeXp).level, b = levelInfo(s.xp).level;
  const ev = [];
  if (b > a) {
    ev.push({ type: 'level', level: b });
    const nx = nextRank(s);
    if (nx && !s.exam && a < nx.level && b >= nx.level) ev.push({ type: 'exam-ready', rank: nx.id });
  }
  return ev;
}

export function questXp(s, q, kind, k = today()) {
  const base = TIERS[q.tier].xp;
  const raw = kind === 'min' && q.tier !== 'tiny' ? Math.max(1, Math.round(base * RULES.minShare)) : base;
  let m = streakMult(s.streak.cur);
  if (s.days[k]?.one === q.id) m *= 1.5;
  if (q.keystone) m *= 1.2;
  m = Math.min(m, RULES.multCap);
  return { raw, mult: m, xp: Math.round(raw * m) };
}

export function complete(s, questId, kind = 'full', rnd = Math.random) {
  const k = today();
  const q = s.quests.find(x => x.id === questId);
  const d = day(s, k);
  if (!q || d.done[questId]) return [];
  const beforeXp = s.xp;
  const wasCleared = isCleared(s, k);
  const calc = questXp(s, q, kind, k);
  let bonus = 0;
  if (s.comeback) { bonus = RULES.comebackXp; s.comeback = false; }
  const got = addXp(s, k, calc.xp + bonus);
  let gold = Math.round(got.xp * RULES.goldPerXp);
  let loot = null;
  if (rnd() < (kind === 'full' ? RULES.lootFull : RULES.lootMin)) {
    let roll = rnd() * 100;
    const l = LOOT.find(x => (roll -= x.weight) < 0) || LOOT[0];
    loot = { name: l.name, rarity: l.rarity, gold: l.min + Math.floor(rnd() * (l.max - l.min + 1)) };
    gold += loot.gold;
  }
  const pts = kind === 'full' ? Math.max(1, Math.round(TIERS[q.tier].xp / 10)) : 1;
  s.gold += gold;
  s.stats[q.stat] += pts;
  d.done[questId] = { kind, xp: got.xp, gold, pts, stat: q.stat, at: Date.now() };
  const ev = [{ type: 'quest', name: q.name, kind, xp: got.xp, gold, stat: q.stat, pts, mult: calc.mult, bonus, capped: got.capped }];
  if (loot) ev.push({ type: 'loot', ...loot });
  ev.push(...walkTrek(s, got.xp, ev[0]));
  if (!wasCleared && isCleared(s, k)) ev.push({ type: 'day-cleared', streak: liveStreak(s) });
  return [...ev, ...levelEvents(s, beforeXp), ...checkTitles(s)];
}

export function undo(s, questId) {
  const d = s.days[today()];
  const r = d?.done[questId];
  if (!r) return [];
  s.xp = Math.max(0, s.xp - r.xp);
  d.xp = Math.max(0, d.xp - r.xp);
  s.gold = Math.max(0, s.gold - r.gold);
  s.stats[r.stat] = Math.max(0, s.stats[r.stat] - r.pts);
  unwalkTrek(s, r.xp);
  delete d.done[questId];
  return [{ type: 'undo' }];
}

export function setOne(s, questId) {
  const d = day(s, today());
  if (d.one && d.done[d.one]) return [{ type: 'error', text: "Today's ONE Thing is already done." }];
  d.one = d.one === questId ? null : questId;
  return [{ type: 'one' }];
}

// One-off XP (first quest during setup)
export function grant(s, xp, k = today()) {
  const beforeXp = s.xp;
  const got = addXp(s, k, xp);
  s.gold += Math.round(got.xp * RULES.goldPerXp);
  const ev = [{ type: 'grant', xp: got.xp }];
  return [...ev, ...walkTrek(s, got.xp, ev[0]), ...levelEvents(s, beforeXp), ...checkTitles(s)];
}

// ---------- penalty ----------
export function completePenalty(s) {
  if (!s.penalty) return [];
  s.penalty = null;
  day(s, today()).penaltyDone = true;
  s.stats.DIS += 1;
  return [{ type: 'penalty-done' }];
}

// ---------- day rollover: judge every finished day once ----------
export function rollover(s) {
  const t = today();
  if (!s.onboarded) return [];
  if (!s.lastProcessed) { s.lastProcessed = addDays(t, -1); return ensureTrek(s); }
  const ev = [];
  let missRun = 0;
  let lastMiss = null;
  for (let k = addDays(s.lastProcessed, 1); k < t; k = addDays(k, 1)) {
    const d = s.days[k];
    const list = scheduled(s, k);
    if (d?.rest || list.length === 0) { s.lastProcessed = k; continue; }
    const cleared = isCleared(s, k);
    // Grace: the day you started never counts against you
    if (!cleared && k === s.player.start) { s.lastProcessed = k; continue; }
    judgeExam(s, cleared, ev);
    if (cleared) {
      missRun = 0;
      if (s.streak.broke) { s.streak.broke = false; unlock(s, 'comeback', ev); }
      s.streak.cur++;
      s.streak.total++;
      s.streak.wounded = false;
      s.streak.best = Math.max(s.streak.best, s.streak.cur);
      s.stats.DIS += 1;
      if (s.streak.cur % 7 === 0 && s.streak.shields < RULES.shieldMax) {
        s.streak.shields++;
        ev.push({ type: 'shield-earned', shields: s.streak.shields });
      }
      if (MILESTONES.includes(s.streak.cur)) ev.push({ type: 'milestone', days: s.streak.cur });
    } else {
      missRun++;
      const missed = list.filter(q => !d?.done[q.id]).length;
      if (s.streak.shields > 0) {
        s.streak.shields--;
        ev.push({ type: 'shield-used', date: k });
      } else if (!s.streak.wounded && s.streak.cur > 0) {
        s.streak.wounded = true;
        lastMiss = { date: k, missed };
        ev.push({ type: 'wounded', date: k, streak: s.streak.cur });
      } else {
        if (s.streak.cur > 0) {
          ev.push({ type: 'broken', date: k, streak: s.streak.cur, best: s.streak.best });
          s.streak.broke = true;
        }
        s.streak.cur = 0;
        s.streak.wounded = false;
        lastMiss = { date: k, missed };
      }
    }
    s.lastProcessed = k;
  }
  // Long absence: welcome back instead of piling up penalties
  if (missRun >= 3) {
    s.penalty = null;
    s.comeback = true;
    // The welcome-back message replaces the streak warnings
    for (let i = ev.length - 1; i >= 0; i--) if (ev[i].type === 'wounded' || ev[i].type === 'broken') ev.splice(i, 1);
    ev.push({ type: 'comeback', days: missRun });
  } else if (lastMiss && lastMiss.date === addDays(t, -1) && !s.penalty) {
    const loss = Math.min(s.gold, Math.min(RULES.missGoldMax, lastMiss.missed * RULES.missGold));
    s.gold -= loss;
    s.penalty = { date: t, missed: lastMiss.missed, loss };
    ev.push({ type: 'penalty', loss, missed: lastMiss.missed });
  }
  return [...ev, ...ensureTrek(s), ...checkChallenge(s), ...checkTitles(s)];
}

function judgeExam(s, cleared, ev) {
  const x = s.exam;
  if (!x) return;
  x.judged++;
  if (cleared) x.cleared++;
  if (x.cleared >= x.need) {
    s.rank = x.rank;
    s.exam = null;
    ev.push({ type: 'rank-up', rank: x.rank });
    unlock(s, 'rank-' + x.rank, ev);
  } else if (x.judged - x.cleared > x.len - x.need) {
    ev.push({ type: 'exam-failed', rank: x.rank });
    s.exam = null;
  }
}

// Only one clock runs at a time
const BUSY = {
  dungeon: 'Finish your dungeon first.',
  expedition: 'You are on an offline expedition. Finish it first.',
  live: 'Your activity clock is running. Finish it first.',
  hang: 'Your hangout is still on. Finish it first.',
};
function busy(s, self) {
  const k = Object.keys(BUSY).find(x => x !== self && s[x]);
  return k ? [{ type: 'error', text: BUSY[k] }] : null;
}

// ---------- dungeon (focus timer) ----------
export function dungeonStart(s, preset, link) {
  const no = busy(s, 'dungeon');
  if (no) return no;
  const now = Date.now();
  s.dungeon = { phase: 'focus', focus: preset.focus, rest: preset.rest, start: now, ends: now + preset.focus * 60000, link: link || null };
  return [{ type: 'dungeon-start' }];
}

export function dungeonTick(s, now = Date.now()) {
  const g = s.dungeon;
  if (!g) return [];
  if (g.phase === 'focus' && now >= g.ends) return dungeonClear(s, g.ends);
  if (g.phase === 'rest' && now >= g.ends) { s.dungeon = null; return [{ type: 'rest-over' }]; }
  return [];
}

function dungeonClear(s, at) {
  const g = s.dungeon;
  const k = today();
  const d = day(s, k);
  const usedToday = d.dungeons.filter(x => x.ok).reduce((a, x) => a + x.min, 0);
  const counted = Math.max(0, Math.min(g.focus, RULES.dungeonDailyMax - usedToday));
  const beforeXp = s.xp;
  const got = addXp(s, k, Math.round(counted * RULES.dungeonBonus));
  const gold = Math.round(got.xp * RULES.goldPerXp);
  const pts = Math.max(counted ? 1 : 0, Math.round(counted / 15));
  s.gold += gold;
  s.stats.FOC += pts;
  s.dungeonMinutes += g.focus;
  d.dungeons.push({ min: g.focus, ok: true, at });
  const ev = [{ type: 'dungeon-clear', min: g.focus, xp: got.xp, gold, pts, counted }];
  ev.push(...levelEvents(s, beforeXp), ...walkTrek(s, got.xp, ev[0]));
  const link = g.link;
  s.dungeon = { phase: 'rest', rest: g.rest, start: at, ends: at + g.rest * 60000, link: null };
  // complete() reports its own level-ups, so each level is celebrated once
  if (link && s.quests.find(q => q.id === link) && !d.done[link]) ev.push(...complete(s, link, 'full'));
  return [...ev, ...checkTitles(s)];
}

export function dungeonLeave(s, reason) {
  const g = s.dungeon;
  if (!g) return [];
  if (g.phase === 'focus') {
    const min = Math.floor((Date.now() - g.start) / 60000);
    day(s, today()).dungeons.push({ min, ok: false, reason: reason || '', at: Date.now() });
    s.dungeon = null;
    return [{ type: 'dungeon-failed', min }];
  }
  s.dungeon = null;
  return [{ type: 'rest-over' }];
}

// ---------- review ----------
export function saveReview(s, answers) {
  const k = today();
  const d = day(s, k);
  const first = !d.review;
  d.review = { ...answers, at: Date.now() };
  if (!first) return [{ type: 'review-saved', first }];
  s.reviews++;
  const beforeXp = s.xp;
  const got = addXp(s, k, 10);
  s.gold += Math.round(got.xp * RULES.goldPerXp);
  s.stats.SPR += 1;
  const ev = [{ type: 'review-saved', first, xp: got.xp }];
  return [...ev, ...walkTrek(s, got.xp, ev[0]), ...levelEvents(s, beforeXp), ...checkTitles(s)];
}

// ---------- shop ----------
export function boughtThisWeek(s, itemId) {
  const since = Date.now() - 7 * 864e5;
  return s.redeemed.filter(r => r.item === itemId && r.at >= since).length;
}

export function buy(s, itemId) {
  const it = s.shop.find(x => x.id === itemId);
  if (!it) return [];
  if (s.penalty) return [{ type: 'error', text: 'Finish your penalty quest to open the shop again.' }];
  if (s.gold < it.price) return [{ type: 'error', text: `You need ${it.price - s.gold} more Gold.` }];
  if (it.limit && boughtThisWeek(s, itemId) >= it.limit) return [{ type: 'error', text: `Weekly limit reached (${it.limit} a week).` }];
  s.gold -= it.price;
  s.redeemed.unshift({ item: it.id, name: it.name, price: it.price, at: Date.now() });
  s.redeemed = s.redeemed.slice(0, 100);
  return [{ type: 'bought', name: it.name, price: it.price }];
}

// ---------- titles ----------
function unlock(s, id, ev) {
  if (s.titles.includes(id)) return;
  s.titles.push(id);
  if (!s.title) s.title = id;
  ev.push({ type: 'title', id, name: TITLES.find(t => t.id === id)?.name || id });
}

export function checkTitles(s) {
  const ev = [];
  const anyDone = Object.values(s.days).some(d => Object.keys(d.done).length);
  if (s.onboarded) unlock(s, 'awakened', ev);
  if (anyDone) unlock(s, 'first-step', ev);
  const st = Math.max(s.streak.best, liveStreak(s));
  [[3, 'spark'], [7, 'seven'], [14, 'fortnight'], [22, 'hard-part'], [30, 'iron-month'], [66, 'installed'], [100, 'centurion']]
    .forEach(([n, id]) => { if (st >= n) unlock(s, id, ev); });
  if (Object.values(s.days).some(d => d.dungeons.some(x => x.ok))) unlock(s, 'gate-diver', ev);
  if (s.dungeonMinutes >= 600) unlock(s, 'deep-diver', ev);
  if (s.reviews >= 7) unlock(s, 'reflector', ev);
  if (s.trophies.length >= 1) unlock(s, 'trekker', ev);
  if (s.trophies.length >= 8) unlock(s, 'long-hauler', ev);
  if (s.urges.surfed >= 10) unlock(s, 'surfer', ev);
  if (s.urges.surfed >= 50) unlock(s, 'wave-rider', ev);
  if (s.offlineMinutes > 0) unlock(s, 'offline', ev);
  if (s.offlineMinutes >= 600) unlock(s, 'trailblazer', ev);
  if (s.bountyCount >= 25) unlock(s, 'bounty-hunter', ev);
  if (s.challengesDone.some(c => c.ok)) unlock(s, 'unplugged', ev);
  if (s.challengesDone.some(c => c.ok && c.len >= 30)) unlock(s, 'declutterer', ev);
  if (s.goals.wonActive) unlock(s, 'moving', ev);
  if (s.goals.wonNature) unlock(s, 'green-hours', ev);
  if (s.spots.length >= 10) unlock(s, 'pathfinder', ev);
  if (s.spots.length >= 50) unlock(s, 'cartographer', ev);
  if (s.spots.some(x => x.km > 100)) unlock(s, 'far-horizon', ev);
  if (s.sideCount >= 10) unlock(s, 'side-quester', ev);
  if (moveTotals(s).km >= 42.2) unlock(s, 'marathoner', ev);
  if (s.hangMinutes > 0) unlock(s, 'fire-keeper', ev);
  if (s.hangMinutes >= 600) unlock(s, 'good-company', ev);
  if (s.fives) unlock(s, 'connector', ev);
  if (s.people.length >= 5 && s.people.every(p => p.last && !p.rough && !isDue(p))) unlock(s, 'full-circle', ev);
  if (s.teamWins) unlock(s, 'side-by-side', ev);
  const place = checkWorld(s);
  if (Object.keys(s.world.done).length >= 5) unlock(s, 'globetrotter', ev);
  if (s.world.done.everest) unlock(s, 'summit', ev);
  if (s.world.done.atlantis) unlock(s, 'atlantis', ev);
  return [...ev, ...place];
}

// ---------- history helpers for charts ----------
export function dayStatus(s, k) {
  const d = s.days[k];
  if (d?.rest) return 'rest';
  const list = scheduled(s, k);
  if (!list.length || !d) return 'none';
  const n = list.filter(q => d.done[q.id]).length;
  if (n === list.length) return 'clear';
  return n ? 'part' : 'none';
}

// ---------- weekly trek ----------
// Weeks start on Monday. Every XP you earn moves you along the route.
export const weekStart = k => addDays(k, -((weekday(k) + 6) % 7));
export const trekOf = s => TREKS.find(b => b.id === s.trek?.id) || null;
export const trekDaysLeft = (k = today()) => 7 - ((weekday(k) + 6) % 7);
export const trekShare = s => (s.trek ? Math.min(1, s.trek.xp / s.trek.goal) : 0);
export const trekKm = s => Math.round(trekShare(s) * (trekOf(s)?.km || 0));

// Goal = 70% of the XP your scheduled quests are worth from today to Sunday
export function trekGoal(s, from = today()) {
  const end = addDays(weekStart(from), 6);
  let total = 0;
  for (let k = from; k <= end; k = addDays(k, 1)) for (const q of scheduled(s, k)) total += TIERS[q.tier].xp;
  return Math.max(TREK.min, Math.round((total * TREK.share) / 10) * 10);
}

export function ensureTrek(s) {
  if (!s.onboarded) return [];
  const t = today();
  const w = weekStart(t);
  ensureSide(s, w);
  if (s.trek && s.trek.week === w && trekOf(s)) return [];
  const ev = [];
  const old = s.trek;
  if (old && !old.won && old.xp > 0 && trekOf(s) && old.week !== w) ev.push({ type: 'trek-over', id: old.id, km: trekKm(s), of: trekOf(s).km });
  const weeks = Math.round((parseKey(w) - parseKey('2024-01-01')) / (7 * 864e5));
  const next = TREKS[((weeks % TREKS.length) + TREKS.length) % TREKS.length];
  s.trek = { week: w, id: next.id, goal: trekGoal(s, t), xp: 0, won: false, gold: 0 };
  ev.push({ type: 'trek-new', id: next.id, first: !old });
  return ev;
}

function walkTrek(s, xp, src) {
  const r = s.trek;
  const route = trekOf(s);
  if (!r || !route || r.won || !xp || r.week !== weekStart(today())) return [];
  const before = trekKm(s);
  r.xp += xp;
  if (src) src.km = trekKm(s) - before;
  if (r.xp < r.goal) return [];
  r.won = true;
  r.gold = TREK.gold + TREK.goldPerRank * Math.max(0, rankIndex(s.rank));
  s.gold += r.gold;
  s.trophies.push({ trek: r.id, week: r.week });
  return [{ type: 'trek-won', id: r.id, gold: r.gold }];
}

// Undo walks you back, and takes the reward back too if that ends short of the goal
function unwalkTrek(s, xp) {
  const r = s.trek;
  if (!r || r.week !== weekStart(today())) return;
  r.xp = Math.max(0, r.xp - xp);
  if (r.won && r.xp < r.goal) {
    s.gold = Math.max(0, s.gold - r.gold);
    const i = s.trophies.findIndex(x => x.week === r.week);
    if (i >= 0) s.trophies.splice(i, 1);
    r.won = false;
    r.gold = 0;
  }
}

// ---------- the world journey ----------
export const placeOf = id => PLACES.find(p => p.id === id) || null;
export const placeOpen = (s, p) => levelInfo(s.xp).level >= p.level;
export const nextPlace = s => PLACES.find(p => !s.world.done[p.id]) || null;

// Lifetime totals that trials are measured with
export function counters(s) {
  let quests = 0;
  for (const d of Object.values(s.days)) quests += Object.keys(d.done).length;
  const c = {
    quests, cleared: s.streak.total + (isCleared(s, today()) ? 1 : 0), dungeon: s.dungeonMinutes, offline: s.offlineMinutes,
    urges: s.urges.surfed, bounties: s.bountyCount, reviews: s.reviews, spots: s.spots.length, sides: s.sideCount, ...moveTotals(s),
    hang: s.hangMinutes, reach: s.reached, acts: s.actCount,
  };
  for (const st of STATS) c['stat:' + st.id] = s.stats[st.id];
  return c;
}

export function trial(s) {
  const p = placeOf(s.world.at);
  if (!p) return [];
  const c = counters(s);
  return p.trial.map(t => {
    const have = t.k === 'streak' ? liveStreak(s) : c[t.k] - (s.world.snap[t.k] || 0);
    return { ...t, have: Math.max(0, Math.min(t.n, have)), done: have >= t.n };
  });
}

function arrive(s, p) {
  s.world.at = p.id;
  s.world.since = today();
  s.world.snap = counters(s);
  return { type: 'place-open', id: p.id, first: !Object.keys(s.world.done).length };
}

// Finish the current trial, then move on as soon as your level allows it
export function checkWorld(s) {
  if (!s.onboarded) return [];
  const w = s.world;
  if (w.at) {
    const tasks = trial(s);
    if (!tasks.length || !tasks.every(t => t.done)) return [];
    const p = placeOf(w.at);
    const gold = PLACE_REWARD.gold + PLACE_REWARD.step * PLACES.indexOf(p);
    w.done[p.id] = today();
    w.at = null;
    s.gold += gold;
    const nx = nextPlace(s);
    const open = nx && placeOpen(s, nx);
    if (open) arrive(s, nx);
    return [{ type: 'place-done', id: p.id, gold, next: nx?.id || null, open: !!open }];
  }
  const nx = nextPlace(s);
  return nx && placeOpen(s, nx) ? [arrive(s, nx)] : [];
}

// ---------- real life: shared reward ----------
// XP, Gold, stat, trek, chest and titles for anything done away from the screen
function realReward(s, xp, stat, pts, event) {
  const k = today();
  const beforeXp = s.xp;
  const got = xp ? addXp(s, k, xp) : { xp: 0, capped: false };
  const gold = Math.round(got.xp * RULES.goldPerXp);
  s.gold += gold;
  if (stat && pts) s.stats[stat] += pts;
  Object.assign(event, { xp: got.xp, gold, stat: pts ? stat : null, pts, capped: got.capped });
  return [event, ...walkTrek(s, got.xp, event), ...chestReady(s), ...levelEvents(s, beforeXp), ...checkTitles(s)];
}
export const catStat = cat => MENU_CATS.find(c => c.id === cat)?.stat || 'SPR';

// ---------- urges ----------
// outcome: 'real' (did something else), 'work' (started a short dungeon), 'gave' (scrolled, told honestly)
export function logUrge(s, need, outcome, act) {
  const d = day(s, today());
  d.urges = d.urges || [];
  const earned = d.urges.filter(u => u.outcome !== 'gave').length < UNPLUG.urgeDaily;
  d.urges.push({ at: Date.now(), need: need || '', outcome, act: act?.name || '' });
  if (outcome === 'gave') { s.urges.gave++; return [{ type: 'urge-gave' }]; }
  s.urges.surfed++;
  const stat = outcome === 'work' ? 'FOC' : catStat(act?.cat);
  return realReward(s, earned ? UNPLUG.urgeXp : 0, stat, earned ? 1 : 0, { type: 'urge-surfed', act: act?.name || '', outcome });
}
export const urgesToday = (s, k = today()) => (s.days[k]?.urges || []).filter(u => u.outcome !== 'gave').length;

// ---------- offline expeditions ----------
export function expStart(s, min, act, now = Date.now()) {
  const no = busy(s, 'expedition');
  if (no) return no;
  if (s.expedition) return [];
  s.expedition = { start: now, ends: now + min * 60000, min, act: act?.name || '', cat: act?.cat || '' };
  return [{ type: 'exp-start', min }];
}
export function expMinutes(s, now = Date.now()) {
  const g = s.expedition;
  return g ? Math.min(g.min, Math.max(0, Math.floor((now - g.start) / 60000))) : 0;
}
// Coming back early still counts: any time offline is good time
export function expFinish(s, reportId, now = Date.now()) {
  const g = s.expedition;
  if (!g) return [];
  const min = expMinutes(s, now);
  const full = now >= g.ends;
  s.expedition = null;
  if (min < UNPLUG.expMinMin) return [{ type: 'exp-short', min }];
  const rep = EXP_REPORTS.find(r => r.id === reportId) || EXP_REPORTS[0];
  const d = day(s, today());
  d.exps = d.exps || [];
  const used = d.exps.reduce((a, x) => a + x.min, 0);
  const counted = Math.max(0, Math.min(min, UNPLUG.expDailyMax - used));
  const real = Math.round(min * rep.share);
  d.exps.push({ min, full, report: rep.id, real, act: g.act, at: now });
  s.offlineMinutes += real;
  const xp = Math.round(counted * UNPLUG.expXpPerMin * (full ? 1 + UNPLUG.expBonus : 1) * rep.share);
  return realReward(s, xp, catStat(g.cat), counted ? Math.max(1, Math.round((counted * rep.share) / 15)) : 0, { type: 'exp-done', min, full, report: rep.id, act: g.act });
}
export const offlineToday = (s, k = today()) => (s.days[k]?.exps || []).reduce((a, x) => a + x.real, 0);

// ---------- daily bounties ----------
const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// One from each group. Each group runs through all of its bounties before one repeats.
export function bountiesFor(k = today()) {
  const n = Math.round((parseKey(k) - parseKey('2024-01-01')) / 864e5);
  return BOUNTY_GROUPS.map(g => {
    const list = BOUNTIES.filter(b => b.group === g).sort((a, b) => hash(a.id) - hash(b.id));
    return list[((n % list.length) + list.length) % list.length];
  });
}
export function doBounty(s, id) {
  const b = bountiesFor().find(x => x.id === id);
  const d = day(s, today());
  d.bounties = d.bounties || {};
  if (!b || d.bounties[id]) return [];
  d.bounties[id] = { at: Date.now() };
  s.bountyCount++;
  const event = { type: 'bounty', name: b.name };
  const ev = realReward(s, b.xp, b.stat, 1, event);
  Object.assign(d.bounties[id], { xp: event.xp, gold: event.gold, stat: b.stat, pts: 1 });
  return ev;
}
export function undoBounty(s, id) {
  const d = s.days[today()];
  const r = d?.bounties?.[id];
  if (!r) return [];
  if (d.chest) return [{ type: 'error', text: "Today's chest is already open, so this one stays." }];
  s.xp = Math.max(0, s.xp - r.xp);
  d.xp = Math.max(0, d.xp - r.xp);
  s.gold = Math.max(0, s.gold - r.gold);
  s.stats[r.stat] = Math.max(0, s.stats[r.stat] - r.pts);
  s.bountyCount = Math.max(0, s.bountyCount - 1);
  unwalkTrek(s, r.xp);
  delete d.bounties[id];
  return [{ type: 'undo' }];
}

// ---------- daily chest ----------
// Opened by real-life actions: bounties, expeditions, activities, places, side quests, people, and one urge a day
export function realCount(s, k = today()) {
  const d = s.days[k] || {};
  return Object.keys(d.bounties || {}).length + (d.exps || []).length + (urgesToday(s, k) ? 1 : 0)
    + (d.moves || []).length + (d.spots || []).length + (d.sides || []).length
    + (d.hangs || []).length + (d.reach || []).filter(r => !r.hang).length + (d.act ? 1 : 0);
}
export function chestInfo(s, k = today()) {
  const count = realCount(s, k);
  const opened = s.days[k]?.chest || null;
  return { count: Math.min(count, UNPLUG.chestNeed), need: UNPLUG.chestNeed, ready: !opened && count >= UNPLUG.chestNeed, opened };
}
function chestReady(s) {
  const d = day(s, today());
  if (d.chestSeen || !chestInfo(s).ready) return [];
  d.chestSeen = true;
  return [{ type: 'chest-ready' }];
}
export function openChest(s, rnd = Math.random) {
  if (!chestInfo(s).ready) return [];
  let roll = rnd() * 100;
  const c = CHEST.find(x => (roll -= x.weight) < 0) || CHEST[0];
  const gold = c.min + Math.floor(rnd() * (c.max - c.min + 1));
  const shield = !!c.shield && s.streak.shields < RULES.shieldMax;
  s.gold += gold;
  if (shield) s.streak.shields++;
  day(s, today()).chest = { rarity: c.rarity, gold, shield };
  return [{ type: 'chest', rarity: c.rarity, gold, shield }];
}

// ---------- screen time ----------
// The number comes from the phone's own settings: a website cannot read it
export function logScreen(s, k, minutes) {
  const m = Math.max(0, Math.min(1440, Math.round(minutes)));
  day(s, k).screen = m;
  if (s.screen.base == null) s.screen.base = m;
  const c = s.challenge;
  if (c?.rule === 'limit' && k >= c.start) c.log[k] = m <= s.screen.goal;
  const t = day(s, today());
  const first = !t.checkin;
  t.checkin = true;
  // The check-in earns XP, never the number, so there is no reason to fudge it
  const event = { type: 'screen-saved', min: m, first, under: m <= s.screen.goal };
  return [...realReward(s, first ? UNPLUG.checkinXp : 0, 'DIS', first ? 1 : 0, event), ...checkChallenge(s)];
}
export function screenSeries(s, n = 14, end = addDays(today(), -1)) {
  return Array.from({ length: n }, (_, i) => { const k = addDays(end, i - n + 1); return { k, min: s.days[k]?.screen ?? null }; });
}
export function screenStats(s) {
  const logged = Object.values(s.days).map(d => d.screen).filter(v => v != null);
  const week = screenSeries(s, 7).map(x => x.min).filter(v => v != null);
  const base = s.screen.base;
  return {
    logged: logged.length,
    avg: week.length ? Math.round(week.reduce((a, b) => a + b, 0) / week.length) : null,
    // Hours won back: only days you logged, more on a bad day counts against it
    won: base == null ? 0 : Math.max(0, logged.reduce((a, m) => a + (base - m), 0)),
  };
}

// ---------- unplug challenge ----------
export function startChallenge(s, rule, len, app) {
  const L = CHALLENGE_LENGTHS.find(x => x.len === +len) || CHALLENGE_LENGTHS[0];
  s.challenge = { rule, app: app || '', len: L.len, need: L.need, start: today(), log: {} };
  return [{ type: 'challenge-start', len: L.len }];
}
// A day is open today and the day after; left blank after that, it counts as a slip
export function challengeInfo(s) {
  const c = s.challenge;
  if (!c) return null;
  const t = today(), y = addDays(t, -1);
  const days = Array.from({ length: c.len }, (_, i) => {
    const k = addDays(c.start, i);
    const st = k > t ? 'future' : c.log[k] === true ? 'kept' : c.log[k] === false || k < y ? 'slip' : 'open';
    return { k, n: i + 1, st };
  });
  const kept = days.filter(d => d.st === 'kept').length;
  const slips = days.filter(d => d.st === 'slip').length;
  const now = days.find(d => d.k === t);
  const dayNo = now ? now.n : c.len;
  return {
    days, kept, slips, spare: c.len - c.need - slips, dayNo,
    yesterday: days.find(d => d.k === y && d.st === 'open') || null,
    today: now || null,
    tip: CHALLENGE_TIPS[dayNo - 1] || CHALLENGE_TIP_LATE[dayNo % CHALLENGE_TIP_LATE.length],
    over: days.every(d => d.st === 'kept' || d.st === 'slip'),
  };
}
export function logChallenge(s, k, kept) {
  if (!s.challenge) return [];
  s.challenge.log[k] = !!kept;
  return [{ type: 'challenge-day', kept: !!kept, n: challengeInfo(s).kept }, ...checkChallenge(s)];
}
export function checkChallenge(s) {
  const c = s.challenge, x = challengeInfo(s);
  if (!x) return [];
  if (x.spare < 0) {
    s.challenge = null;
    s.challengesDone.push({ rule: c.rule, len: c.len, end: today(), kept: x.kept, ok: false });
    return [{ type: 'challenge-lost', kept: x.kept, len: c.len }];
  }
  if (!x.over) return [];
  s.challenge = null;
  s.challengesDone.push({ rule: c.rule, len: c.len, end: today(), kept: x.kept, ok: true });
  const beforeXp = s.xp;
  const got = addXp(s, today(), x.kept * CHALLENGE_REWARD.xp);
  const gold = x.kept * CHALLENGE_REWARD.gold;
  s.gold += gold;
  s.stats.DIS += Math.round(x.kept / 2);
  const event = { type: 'challenge-won', kept: x.kept, len: c.len, xp: got.xp, gold };
  return [event, ...walkTrek(s, got.xp, event), ...levelEvents(s, beforeXp), ...checkTitles(s)];
}
export function quitChallenge(s) { s.challenge = null; return []; }

// ---------- explore: activities ----------
export const moveOf = id => MOVES.find(m => m.id === id) || MOVES[0];
export const effortOf = id => EFFORTS.find(e => e.id === id) || EFFORTS[1];
// Minutes toward the weekly goal: hard ones count double, quiet sitting does not count
export const activeOf = a => (moveOf(a.type).still ? 0 : a.min * effortOf(a.effort).count);
const num = (v, max) => { const x = Number(v); return Number.isFinite(x) && x > 0 ? Math.min(max, x) : 0; };

export function moveList(s) {
  const out = [];
  for (const [k, d] of Object.entries(s.days)) for (const a of d.moves || []) out.push({ ...a, k });
  return out.sort((a, b) => (a.k === b.k ? b.at - a.at : a.k < b.k ? 1 : -1));
}
export function moveTotals(s) {
  let active = 0, nature = 0, km = 0;
  for (const d of Object.values(s.days)) for (const a of d.moves || []) { active += activeOf(a); if (a.nature) nature += a.min; km += a.km || 0; }
  return { active: Math.round(active), nature, km: Math.round(km * 10) / 10 };
}
export function weekOf(s, w = weekStart(today())) {
  const r = { active: 0, nature: 0, strength: 0, km: 0, count: 0, people: 0, quests: 0 };
  for (let i = 0; i < 7; i++) {
    const d = s.days[addDays(w, i)], list = d?.moves || [];
    r.people += (d?.hangs || []).reduce((a, h) => a + h.real, 0);
    r.quests += Object.keys(d?.done || {}).length;
    for (const a of list) { r.active += activeOf(a); if (a.nature) r.nature += a.min; r.km += a.km || 0; r.count++; }
    if (list.some(a => moveOf(a.type).strength)) r.strength++;
  }
  r.active = Math.round(r.active);
  return r;
}
export const weekSeries = (s, n = 8) => { const w = weekStart(today()); return Array.from({ length: n }, (_, i) => { const k = addDays(w, (i - n + 1) * 7); return { k, ...weekOf(s, k) }; }); };

// Longest distance and time for each kind of activity
export function bests(s) {
  const out = {};
  for (const a of moveList(s)) {
    const b = out[a.type] = out[a.type] || { km: 0, min: 0, n: 0 };
    b.km = Math.max(b.km, a.km || 0); b.min = Math.max(b.min, a.min); b.n++;
  }
  return out;
}

export function logMove(s, m) {
  const t = today(), k = m.k && m.k <= t ? m.k : t;
  const kind = moveOf(m.type), effort = effortOf(m.effort);
  const min = Math.round(num(m.min, 1440)), km = kind.dist ? Math.round(num(m.km, 1000) * 100) / 100 : 0;
  if (!min) return [{ type: 'error', text: 'How many minutes was it?' }];
  if (m.src && moveList(s).some(a => a.src === m.src)) return [{ type: 'error', text: 'This recording is already in your log.' }];
  const old = bests(s)[kind.id];
  const best = !!old && (kind.dist ? km > old.km && old.km > 0 : min > old.min);
  const pays = k >= addDays(t, -EXPLORE.lateDays);
  const d = day(s, k);
  d.moves = d.moves || [];
  const used = d.moves.reduce((a, x) => a + (x.counted || 0), 0);
  const counted = pays ? Math.max(0, Math.min(min, EXPLORE.dailyMin - used)) : 0;
  const xp = pays ? Math.round(counted * effort.xp) + (m.with ? EXPLORE.withXp : 0) + (best ? EXPLORE.bestXp : 0) : 0;
  const a = { id: uid(), type: kind.id, min, km, effort: effort.id, nature: !!m.nature, with: !!m.with, note: (m.note || '').slice(0, 140), at: m.at || Date.now(), counted };
  if (m.spot) a.spot = m.spot;
  if (m.src) Object.assign(a, { src: m.src, shape: m.shape || '', gain: m.gain || 0 });
  d.moves.push(a);
  if (a.with && pays) s.stats.SOC += 1;
  const event = { type: 'move', kind: kind.id, min, movedKm: km, best, late: !pays, social: a.with && pays };
  const ev = realReward(s, xp, kind.stat, counted ? Math.max(1, Math.round(counted / 15)) : 0, event);
  Object.assign(a, { paid: pays ? t : '', xp: event.xp, gold: event.gold, pts: event.pts });
  if (m.spot) ev.push(...visitSpot(s, m.spot, true));
  return [...ev, ...checkGoals(s)];
}

// Take one out again. XP goes back too, unless it already opened today's chest.
export function removeMove(s, k, id) {
  const d = s.days[k], i = (d?.moves || []).findIndex(a => a.id === id);
  if (i < 0) return [];
  const a = d.moves[i];
  if (k === today() && d.chest && a.paid) return [{ type: 'error', text: "Today's chest is already open, so this one stays until tomorrow." }];
  d.moves.splice(i, 1);
  takeBack(s, a, moveOf(a.type).stat);
  if (a.with && a.paid) s.stats.SOC = Math.max(0, s.stats.SOC - 1);
  return [{ type: 'removed' }];
}
function takeBack(s, r, stat) {
  if (!r.paid) return;
  s.xp = Math.max(0, s.xp - (r.xp || 0));
  s.gold = Math.max(0, s.gold - (r.gold || 0));
  if (stat) s.stats[stat] = Math.max(0, s.stats[stat] - (r.pts || 0));
  const p = s.days[r.paid];
  if (p) p.xp = Math.max(0, p.xp - (r.xp || 0));
  if (s.trek && weekStart(r.paid) === s.trek.week) unwalkTrek(s, r.xp || 0);
}

// The weekly goals pay once a week each
const GOALS = [['active', EXPLORE.active, 'wonActive', 'STR'], ['nature', EXPLORE.nature, 'wonNature', 'VIT'], ['people', PEOPLE.week, 'wonPeople', 'SOC']];
function checkGoals(s) {
  const w = weekStart(today()), g = s.goals;
  if (g.week !== w) Object.assign(g, { week: w, active: false, nature: false, people: false });
  const r = weekOf(s, w), ev = [];
  for (const [id, min, won, stat] of GOALS) {
    if (g[id] || r[id] < min) continue;
    g[id] = true;
    g[won]++;
    s.gold += EXPLORE.weekGold;
    const e = { type: 'week-goal', goal: id, min, bonus: EXPLORE.weekGold };
    ev.push(...realReward(s, EXPLORE.weekXp, stat, 1, e));
  }
  return ev;
}

// ---------- explore: activity clock ----------
// Runs on timestamps, so it stays right with the screen off
export function liveStart(s, type, now = Date.now()) {
  const no = busy(s, 'live');
  if (no) return no;
  if (s.live) return [];
  s.live = { type: moveOf(type).id, start: now, off: 0, paused: null };
  return [{ type: 'live-start', kind: s.live.type }];
}
export const liveMs = (s, now = Date.now()) => (s.live ? Math.max(0, (s.live.paused || now) - s.live.start - s.live.off) : 0);
export function livePause(s, now = Date.now()) {
  const g = s.live;
  if (!g) return [];
  if (g.paused) { g.off += now - g.paused; g.paused = null; } else g.paused = now;
  return [];
}
export function liveDrop(s) { s.live = null; return []; }

// ---------- explore: your own map ----------
export const spotKind = id => SPOT_KINDS.find(k => k.id === id) || SPOT_KINDS[0];
export const spotOf = (s, id) => s.spots.find(x => x.id === id) || null;
export const ringOf = km => RINGS.findIndex(r => km <= r.max);

export function addSpot(s, m) {
  const name = (m.name || '').trim().slice(0, 48);
  if (!name) return [{ type: 'error', text: 'Give the place a name.' }];
  const same = s.spots.find(x => x.name.toLowerCase() === name.toLowerCase());
  if (same) return visitSpot(s, same.id);
  if (s.spots.length >= EXPLORE.maxSpots) return [{ type: 'error', text: `Your map holds ${EXPLORE.maxSpots} places. Remove one to add another.` }];
  const t = today(), d = day(s, t), ring = ringOf(m.km), kind = spotKind(m.kind);
  d.spots = d.spots || [];
  const full = d.spots.filter(x => x.first).length < EXPLORE.spotDaily;
  const spot = { id: uid(), name, kind: kind.id, km: Math.round(m.km * 100) / 100, dir: Math.round(m.dir), gps: !!m.gps, note: (m.note || '').trim().slice(0, 140), first: t, last: t, n: 1 };
  s.spots.push(spot);
  const rec = { id: spot.id, first: true };
  d.spots.push(rec);
  const event = { type: 'spot', id: spot.id, first: true };
  const ev = realReward(s, full ? EXPLORE.spotXp + ring * EXPLORE.ringXp : EXPLORE.visitXp, kind.stat, 1, event);
  Object.assign(rec, { paid: t, xp: event.xp, gold: event.gold, pts: event.pts });
  return ev;
}
// Going back counts once a day. `quiet` is a visit that came with an activity.
export function visitSpot(s, id, quiet = false) {
  const x = spotOf(s, id);
  if (!x) return [];
  const t = today(), d = day(s, t);
  d.spots = d.spots || [];
  if (d.spots.some(r => r.id === id)) return quiet ? [] : [{ type: 'error', text: `${x.name} is already in for today.` }];
  x.n++;
  x.last = t;
  const rec = { id, first: false };
  d.spots.push(rec);
  const event = { type: 'spot', id, first: false, n: x.n };
  const ev = realReward(s, EXPLORE.visitXp, spotKind(x.kind).stat, 0, event);
  Object.assign(rec, { paid: t, xp: event.xp, gold: event.gold, pts: 0 });
  return quiet ? ev.filter(e => e !== event) : ev;
}
export function editSpot(s, id, m) {
  const x = spotOf(s, id);
  if (!x) return [];
  Object.assign(x, { name: (m.name || '').trim().slice(0, 48) || x.name, kind: spotKind(m.kind).id, km: Math.round(m.km * 100) / 100, dir: Math.round(m.dir), gps: !!m.gps, note: (m.note || '').trim().slice(0, 140) });
  return [];
}
export function removeSpot(s, id) {
  const x = spotOf(s, id);
  if (!x) return [];
  const t = today(), d = s.days[t], rec = d?.spots?.find(r => r.id === id);
  if (rec && d.chest) return [{ type: 'error', text: "Today's chest is already open, so this one stays until tomorrow." }];
  s.spots = s.spots.filter(y => y !== x);
  if (rec) { d.spots = d.spots.filter(r => r !== rec); takeBack(s, rec, spotKind(x.kind).stat); }
  return [{ type: 'removed' }];
}

// ---------- explore: side quests ----------
function ensureSide(s, w) {
  if (s.side?.week === w) return;
  const n = Math.round((parseKey(w) - parseKey('2024-01-01')) / (7 * 864e5));
  s.side = { week: w, ids: SIDE_GROUPS.map(g => sideAt(g.id, n)), swapped: false, done: {} };
}
function sideAt(group, n) {
  const list = SIDES.filter(x => x.group === group).sort((a, b) => hash(a.id) - hash(b.id));
  return list[((n % list.length) + list.length) % list.length].id;
}
export const sideOf = id => SIDES.find(x => x.id === id) || null;
export const sidesFor = s => (s.side?.ids || []).map(sideOf).filter(Boolean);
// One swap a week, for a quest that does not fit your life
export function swapSide(s, id) {
  const i = s.side?.ids.indexOf(id) ?? -1;
  if (i < 0 || s.side.swapped || s.side.done[id]) return [];
  const list = SIDES.filter(x => x.group === sideOf(id).group).sort((a, b) => hash(a.id) - hash(b.id));
  s.side.ids[i] = list[(list.findIndex(x => x.id === id) + Math.floor(list.length / 2)) % list.length].id;
  s.side.swapped = true;
  return [{ type: 'side-swap' }];
}
export function doSide(s, id, note) {
  const q = sideOf(id), t = today();
  if (!q || !s.side?.ids.includes(id) || s.side.done[id]) return [];
  s.side.done[id] = t;
  s.sideCount++;
  s.journal.unshift({ k: t, name: q.name, note: (note || '').trim().slice(0, 200) });
  s.journal = s.journal.slice(0, 60);
  const d = day(s, t);
  d.sides = [...(d.sides || []), id];
  s.gold += EXPLORE.sideGold;
  return realReward(s, EXPLORE.sideXp, q.stat, 2, { type: 'side', name: q.name, spot: !!q.spot, bonus: EXPLORE.sideGold });
}

// ---------- people: your circle ----------
export const personOf = (s, id) => s.people.find(p => p.id === id) || null;
export const sinceDays = (p, t = today()) => (p.last ? Math.max(0, Math.round((parseKey(t) - parseKey(p.last)) / 864e5)) : null);
export const isDue = p => { const n = sinceDays(p); return n == null || n >= p.every; };
// 0 is right by the fire, 1 is as long as the rhythm you chose, 1.6 is the edge of the light
export const drift = p => { const n = sinceDays(p); return n == null ? 1.6 : Math.min(1.6, n / p.every); };
const reachRank = id => REACH.findIndex(r => r.id === id);
const cleanPerson = m => ({
  name: (m.name || '').trim().slice(0, 24),
  emblem: EMBLEMS.some(e => e[0] === m.emblem) ? m.emblem : EMBLEMS[0][0],
  cloth: Math.max(0, Math.min(CLOTHS.length - 1, Math.round(+m.cloth) || 0)),
  every: RHYTHMS.some(r => r.days === +m.every) ? +m.every : 14,
  note: (m.note || '').trim().slice(0, 140),
});
export function addPerson(s, m) {
  const x = cleanPerson(m);
  if (!x.name) return [{ type: 'error', text: 'Give them a name.' }];
  if (s.people.length >= PEOPLE.max) return [{ type: 'error', text: `Your circle holds ${PEOPLE.max} people. It stays small on purpose.` }];
  const seen = LAST_SEEN.find(l => l.id === m.seen);
  const p = { id: uid(), ...x, last: seen ? addDays(today(), -seen.ago) : null, rough: true, by: '', n: 0, mins: 0 };
  if (m.uid) p.uid = m.uid;
  s.people.push(p);
  return [{ type: 'person', id: p.id }];
}
export function editPerson(s, id, m) {
  const p = personOf(s, id), x = cleanPerson(m);
  if (p) Object.assign(p, { ...x, name: x.name || p.name });
  return [];
}
export function removePerson(s, id) { s.people = s.people.filter(p => p.id !== id); return [{ type: 'removed' }]; }

export const reachToday = (s, id) => (s.days[today()]?.reach || []).find(r => r.p === id) || null;
// Once a day for each person. Meeting later on the same day still counts on top of a message.
export function logReach(s, id, how) {
  const p = personOf(s, id), kind = REACH.find(r => r.id === how);
  if (!p || !kind) return [];
  const old = reachToday(s, id);
  if (old && reachRank(old.how) >= reachRank(how)) return [{ type: 'error', text: `${p.name} is already in for today.` }];
  const list = day(s, today()).reach || [];
  const pays = (old ? old.xp > 0 : list.filter(r => r.xp > 0).length < PEOPLE.reachDaily);
  const xp = pays ? kind.xp - (old ? REACH[reachRank(old.how)].xp : 0) : 0;
  const rec = touch(s, p, how, false);
  const event = { type: 'reach', id, how };
  const ev = realReward(s, xp, 'SOC', xp && !old ? 1 : 0, event);
  Object.assign(rec, { paid: today(), xp: (rec.xp || 0) + event.xp, gold: (rec.gold || 0) + event.gold, pts: (rec.pts || 0) + event.pts });
  return ev;
}
function touch(s, p, how, hang) {
  const t = today(), d = day(s, t);
  d.reach = d.reach || [];
  let rec = d.reach.find(r => r.p === p.id);
  if (!rec) {
    rec = { p: p.id, how, prev: p.last, prevBy: p.by, rough: !!p.rough, hang };
    d.reach.push(rec);
    p.n++;
    s.reached++;
  } else if (reachRank(how) > reachRank(rec.how)) rec.how = how;
  Object.assign(p, { last: t, by: rec.how, rough: false });
  return rec;
}
export function undoReach(s, id) {
  const d = s.days[today()], rec = reachToday(s, id), p = personOf(s, id);
  if (!rec || rec.hang) return [];
  if (d.chest) return [{ type: 'error', text: "Today's chest is already open, so this one stays." }];
  d.reach = d.reach.filter(r => r !== rec);
  if (p) { Object.assign(p, { last: rec.prev, by: rec.prevBy, rough: rec.rough }); p.n = Math.max(0, p.n - 1); }
  s.reached = Math.max(0, s.reached - 1);
  takeBack(s, rec, 'SOC');
  return [{ type: 'undo' }];
}

// ---------- people: phone-free hangouts ----------
// Runs on timestamps, like the other clocks, so the phones can stay in the middle of the table
export function hangStart(s, { ids = [], others = 0, plan = '' } = {}, now = Date.now()) {
  const no = busy(s, 'hang');
  if (no) return no;
  if (s.hang) return [];
  const who = ids.filter(id => personOf(s, id)), more = Math.max(0, Math.min(30, Math.round(+others) || 0));
  if (!who.length && !more) return [{ type: 'error', text: 'Who are you with? Pick at least one person.' }];
  s.hang = { start: now, ids: who, others: more, plan };
  return [{ type: 'hang-start' }];
}
export const hangMs = (s, now = Date.now()) => (s.hang ? Math.max(0, now - s.hang.start) : 0);
export const hangMinutes = (s, now = Date.now()) => Math.min(PEOPLE.hangMax, Math.floor(hangMs(s, now) / 60000));
export function hangWho(s, g = s.hang) {
  const names = (g?.ids || []).map(id => personOf(s, id)?.name).filter(Boolean);
  if (g?.others) names.push(names.length ? `${g.others} more` : g.others === 1 ? 'one other person' : `${g.others} people`);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] || 'someone';
}
export function hangDrop(s) { s.hang = null; return []; }
// `min` can only be shorter than the clock, for when someone forgot to stop it
export function hangFinish(s, { report, min, note } = {}, now = Date.now()) {
  const g = s.hang;
  if (!g) return [];
  const ran = hangMinutes(s, now), used = min > 0 ? Math.min(ran, Math.round(min)) : ran;
  const who = hangWho(s, g);
  s.hang = null;
  if (used < PEOPLE.hangMinMin) return [{ type: 'hang-short', min: used }];
  const rep = HANG_REPORTS.find(r => r.id === report) || HANG_REPORTS[0], t = today(), d = day(s, t);
  d.hangs = d.hangs || [];
  const before = d.hangs.reduce((a, h) => a + h.min, 0);
  const counted = Math.max(0, Math.min(used, PEOPLE.hangDaily - before)), real = Math.round(used * rep.share);
  d.hangs.push({ min: used, real, n: g.ids.length + g.others, at: now });
  for (const p of g.ids.map(id => personOf(s, id)).filter(Boolean)) { touch(s, p, 'met', true).hang = true; p.mins += real; }
  s.hangMinutes += real;
  s.meets.unshift({ k: t, who: who.slice(0, 120), min: used, note: (note || '').trim().slice(0, 200) });
  s.meets = s.meets.slice(0, 60);
  const event = { type: 'hang', min: used, report: rep.id, who };
  const ev = realReward(s, Math.round(counted * PEOPLE.hangXp * rep.share), 'SOC', counted ? Math.max(1, Math.round(counted * rep.share / 15)) : 0, event);
  return [...ev, ...checkGoals(s)];
}

// ---------- people: five days of connection ----------
export function fiveStart(s) {
  if (s.five) return [];
  s.five = { start: today(), log: [] };
  return [{ type: 'five-start' }];
}
// One act of each kind a day, in an order that takes a while to repeat
export function actsFor(k = today()) {
  const n = Math.round((parseKey(k) - parseKey('2024-01-01')) / 864e5);
  return ACT_KINDS.map((g, i) => { const l = ACTS.filter(a => a.kind === g.id); return l[(((n + i * 2) % l.length) + l.length) % l.length]; });
}
export const actToday = s => s.five?.log.find(x => x.k === today()) || null;
export function doAct(s, id) {
  const a = ACTS.find(x => x.id === id);
  if (!a || !s.five) return [];
  if (actToday(s) || s.days[today()]?.act) return [{ type: 'error', text: 'One act a day is enough. The next one comes tomorrow.' }];
  s.five.log.push({ k: today(), act: id });
  s.actCount++;
  day(s, today()).act = id;
  const n = s.five.log.length;
  const ev = realReward(s, PEOPLE.actXp, 'SOC', 1, { type: 'act', name: a.name, n });
  if (n < 5) return ev;
  s.five = null;
  s.fives++;
  s.gold += PEOPLE.fiveGold;
  return [...ev, ...realReward(s, PEOPLE.fiveXp, 'SOC', 2, { type: 'five-done', bonus: PEOPLE.fiveGold })];
}

// ---------- friends: what cheers and team quests are worth ----------
export const cheeredToday = (s, pair) => s.days[today()]?.cheers?.[pair] || null;
export function logCheer(s, pair, kind) {
  const d = day(s, today());
  d.cheers = d.cheers || {};
  if (d.cheers[pair]) return [];
  const xp = Object.keys(d.cheers).length < PEOPLE.cheerDaily ? PEOPLE.cheerXp : 0;
  d.cheers[pair] = kind;
  return realReward(s, xp, 'SOC', 0, { type: 'cheer', kind });
}
export const teamQuestOf = id => TEAM_QUESTS.find(q => q.id === id) || null;
export const teamPart = (s, id, w = weekStart(today())) => Math.round(weekOf(s, w)[teamQuestOf(id)?.id] || 0);
const teamWeek = s => { const w = weekStart(today()); if (s.team.week !== w) s.team = { week: w, paid: [] }; return s.team; };
export const teamPaid = (s, pair) => teamWeek(s).paid.includes(pair);
// Paid once a week for each friend, for up to three friends
export function teamWin(s, pair, id) {
  const t = teamWeek(s), q = teamQuestOf(id);
  if (!q || t.paid.includes(pair)) return [];
  const pays = t.paid.length < PEOPLE.teamWeekly;
  t.paid.push(pair);
  s.teamWins++;
  if (pays) s.gold += PEOPLE.teamGold;
  return realReward(s, pays ? PEOPLE.teamXp : 0, 'SOC', 1, { type: 'team-won', quest: q.id, bonus: pays ? PEOPLE.teamGold : 0 });
}
