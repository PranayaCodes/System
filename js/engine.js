// Game rules. Every function changes the state in place and returns a list
// of events for the UI to celebrate. No DOM code here.
import {
  STATS, TIERS, RANKS, RULES, STREAK_STEPS, MILESTONES, PACKS, SHOP_DEFAULTS, TITLES, LOOT, ALLIES, BOND_STEPS, BOSSES, RAID,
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
    player: { name: '', buddy: 'Onyx', why: '', wake: '06:30', sleep: '22:30', chrono: 'morning', start: today() },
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
    allies: {},
    party: [],
    raid: null,
    trophies: [],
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
  m *= 1 + allyBoost(s, 'stat', q.stat) + allyBoost(s, 'all');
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
  let gold = Math.round(got.xp * RULES.goldPerXp * (1 + allyBoost(s, 'gold')));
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
  const bond = kind === 'full' ? 2 : 1;
  d.done[questId] = { kind, xp: got.xp, gold, pts, stat: q.stat, at: Date.now(), bond, party: [...s.party] };
  const ev = [{ type: 'quest', name: q.name, kind, xp: got.xp, gold, stat: q.stat, pts, mult: calc.mult, bonus, capped: got.capped }];
  if (loot) ev.push({ type: 'loot', ...loot });
  ev.push(...addBond(s, bond));
  ev.push(...hitRaid(s, got.xp, ev[0]));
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
  for (const id of r.party || []) if (s.allies[id]) s.allies[id].bond = Math.max(0, s.allies[id].bond - (r.bond || 0));
  unhitRaid(s, r.xp);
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
  return [...ev, ...hitRaid(s, got.xp, ev[0]), ...levelEvents(s, beforeXp), ...checkTitles(s)];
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
  if (!s.lastProcessed) { s.lastProcessed = addDays(t, -1); return ensureRaid(s); }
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
      if (s.streak.cur % 7 === 0 && s.streak.shields < shieldMax(s)) {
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
  return [...ev, ...ensureRaid(s), ...checkTitles(s)];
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

// ---------- dungeon (focus timer) ----------
export function dungeonStart(s, preset, link) {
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
  ev.push(...levelEvents(s, beforeXp), ...addBond(s, Math.round(counted / 15)), ...hitRaid(s, got.xp, ev[0]));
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
  return [...ev, ...hitRaid(s, got.xp, ev[0]), ...levelEvents(s, beforeXp), ...checkTitles(s)];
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
  if (s.trophies.length >= 1) unlock(s, 'raider', ev);
  if (s.trophies.length >= 8) unlock(s, 'warbringer', ev);
  const allyEv = checkAllies(s);
  if (ALLIES.every(a => s.allies[a.id])) unlock(s, 'full-party', allyEv);
  return [...ev, ...allyEv];
}

// ---------- allies ----------
export const bondLevel = pts => BOND_STEPS.filter(n => pts >= n).length;
export const partySlots = s => (rankIndex(s.rank) >= 3 ? 2 : 1);
export const shieldMax = s => RULES.shieldMax + allyBoost(s, 'shield');
export function perkValue(a, bond) {
  if (a.perk.kind === 'shield') return a.perk.n;
  return a.perk.base * (1 + 0.25 * (bondLevel(bond) - 1));
}
// Sum of the perks of party members that match a kind (and stat)
export function allyBoost(s, kind, stat) {
  let v = 0;
  for (const id of s.party || []) {
    const a = ALLIES.find(x => x.id === id);
    const mine = s.allies?.[id];
    if (!a || !mine || a.perk.kind !== kind) continue;
    if (kind === 'stat' && !a.perk.stats.includes(stat)) continue;
    v += perkValue(a, mine.bond);
  }
  return v;
}
export function allyProgress(s, a) {
  const u = a.unlock;
  switch (u.type) {
    case 'quests': return { have: Object.values(s.days).reduce((n, d) => n + Object.keys(d.done).length, 0), need: u.n };
    case 'reviews': return { have: s.reviews, need: u.n };
    case 'streak': return { have: Math.max(s.streak.best, liveStreak(s)), need: u.n };
    case 'dungeonMin': return { have: s.dungeonMinutes, need: u.n };
    case 'cleared': return { have: s.streak.total + (isCleared(s, today()) ? 1 : 0), need: u.n };
    case 'rank': return { have: Math.max(0, rankIndex(s.rank)), need: rankIndex(u.rank) };
    case 'level': return { have: levelInfo(s.xp).level, need: u.n };
    default: return { have: 0, need: 1 };
  }
}
export function checkAllies(s) {
  const ev = [];
  if (!s.onboarded) return ev;
  for (const a of ALLIES) {
    if (s.allies[a.id]) continue;
    const p = allyProgress(s, a);
    if (p.have < p.need) continue;
    s.allies[a.id] = { at: Date.now(), bond: 0 };
    // A new ally fills an empty party slot on their own
    if (s.party.length < partySlots(s)) s.party.push(a.id);
    ev.push({ type: 'ally', id: a.id, joined: s.party.includes(a.id) });
  }
  return ev;
}
function addBond(s, pts) {
  const ev = [];
  if (!pts) return ev;
  for (const id of s.party) {
    const mine = s.allies[id];
    if (!mine) continue;
    const before = bondLevel(mine.bond);
    mine.bond += pts;
    const after = bondLevel(mine.bond);
    if (after > before) ev.push({ type: 'bond', id, level: after });
  }
  return ev;
}
export function joinParty(s, id) {
  if (!s.allies[id] || s.party.includes(id)) return [];
  if (s.party.length >= partySlots(s)) return [{ type: 'error', text: `Your party is full. Remove someone first.` }];
  s.party.push(id);
  return [{ type: 'party', id, on: true }];
}
export function leaveParty(s, id) {
  if (!s.party.includes(id)) return [];
  s.party = s.party.filter(x => x !== id);
  return [{ type: 'party', id, on: false }];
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

// ---------- weekly raid ----------
// Weeks start on Monday
export const weekStart = k => addDays(k, -((weekday(k) + 6) % 7));
export const bossOf = s => BOSSES.find(b => b.id === s.raid?.boss) || null;
export const raidLeft = s => (s.raid ? Math.max(0, s.raid.hp - s.raid.dmg) : 0);
export const raidDaysLeft = (k = today()) => 7 - ((weekday(k) + 6) % 7);

// HP = 70% of the XP your scheduled quests are worth from today to Sunday
export function raidHp(s, from = today()) {
  const end = addDays(weekStart(from), 6);
  let total = 0;
  for (let k = from; k <= end; k = addDays(k, 1)) for (const q of scheduled(s, k)) total += TIERS[q.tier].xp;
  return Math.max(RAID.minHp, Math.round((total * RAID.share) / 10) * 10);
}

export function ensureRaid(s) {
  if (!s.onboarded) return [];
  const t = today();
  const w = weekStart(t);
  if (s.raid && s.raid.week === w) return [];
  const ev = [];
  const old = s.raid;
  if (old && !old.won && old.dmg > 0) ev.push({ type: 'raid-escaped', boss: old.boss, left: old.hp - old.dmg });
  const weeks = Math.round((parseKey(w) - parseKey('2024-01-01')) / (7 * 864e5));
  const boss = BOSSES[((weeks % BOSSES.length) + BOSSES.length) % BOSSES.length];
  s.raid = { week: w, boss: boss.id, hp: raidHp(s, t), dmg: 0, won: false, reward: null };
  ev.push({ type: 'raid-new', boss: boss.id, hp: s.raid.hp, first: !old });
  return ev;
}

// Every XP point you earn this week is one point of damage
function hitRaid(s, xp, src) {
  const r = s.raid;
  if (!r || r.won || !xp || r.week !== weekStart(today())) return [];
  r.dmg += xp;
  if (src) src.raid = xp;
  if (r.dmg < r.hp) return [];
  r.won = true;
  const gold = RAID.gold + RAID.goldPerRank * Math.max(0, rankIndex(s.rank));
  s.gold += gold;
  const party = [...s.party];
  r.reward = { gold, bond: RAID.bond, party };
  s.trophies.push({ boss: r.boss, week: r.week });
  return [{ type: 'raid-won', boss: r.boss, gold, party }, ...addBond(s, RAID.bond)];
}

// Undo takes the damage back, and the reward too if the boss gets back up
function unhitRaid(s, xp) {
  const r = s.raid;
  if (!r || r.week !== weekStart(today())) return;
  r.dmg = Math.max(0, r.dmg - xp);
  if (r.won && r.dmg < r.hp && r.reward) {
    s.gold = Math.max(0, s.gold - r.reward.gold);
    for (const id of r.reward.party) if (s.allies[id]) s.allies[id].bond = Math.max(0, s.allies[id].bond - r.reward.bond);
    const i = s.trophies.findIndex(x => x.week === r.week && x.boss === r.boss);
    if (i >= 0) s.trophies.splice(i, 1);
    r.won = false;
    r.reward = null;
  }
}
