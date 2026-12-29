// Screens as HTML strings. Events are wired in app.js through data-act attributes.
import { STATS, TIERS, SLOTS, RANKS, PACKS, TITLES, DUNGEON_PRESETS, REVIEW_PROMPTS, ANCHORS, RULES, ALLIES, RARITY, BOSSES, BOND_STEPS, RAID } from './data.js';
import * as E from './engine.js';
import { icon, gadget, tabIcon, buddy, hero, heroFace, clearing, item, badge, coin, flower, plot, cave, radar, awning, ally, bossArt, STAT_COLOR } from './art.js';
import { esc } from './fx.js';

const statName = id => STATS.find(s => s.id === id)?.name || id;
const fmtDate = k => E.parseKey(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = k => E.parseKey(k).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const n = v => Number(v || 0).toLocaleString();
const buddyName = s => s.player.buddy || 'Onyx';

export const TABS = [
  { id: 'today', name: 'Quests' },
  { id: 'dungeon', name: 'Dungeon' },
  { id: 'party', name: 'Party' },
  { id: 'status', name: 'Status' },
  { id: 'shop', name: 'Shop' },
  { id: 'review', name: 'Review' },
];

function xpBar(s) {
  const L = E.levelInfo(s.xp);
  const pct = Math.min(100, (L.into / L.need) * 100);
  const left = L.need - L.into;
  return `<div class="xp">
    <div class="xp-top"><span class="lvl">Level <b>${L.level}</b></span><span>${left <= 60 ? `Only <b>${left}</b> XP to level ${L.level + 1}` : `<b>${n(L.into)}</b> / ${n(L.need)} XP`}</span></div>
    <div class="bar" role="progressbar" aria-label="XP to next level" aria-valuemin="0" aria-valuemax="${L.need}" aria-valuenow="${L.into}"><i style="width:${pct}%"></i></div>
  </div>`;
}

function streakChip(s) {
  const st = E.liveStreak(s);
  const w = s.streak.wounded && !E.isCleared(s, E.today());
  return `<span class="chip fire ${w ? 'wounded' : ''}" title="${w ? 'Streak hurt: clear today to heal it' : 'Day streak'}">${icon('flame')}<span>${st}</span><span class="sr">day streak${w ? ', hurt' : ''}</span></span>`;
}
const goldChip = s => `<span class="chip gold" title="Gold">${coin(20)}<span>${n(s.gold)}</span><span class="sr">Gold</span></span>`;
const titleName = s => TITLES.find(t => t.id === s.title)?.name || 'No title yet';

// What the buddy says, and how it feels about today
export function mood(s) {
  const k = E.today();
  const d = s.days[k] || { done: {}, rest: false };
  const list = E.scheduled(s, k);
  const left = list.filter(q => !d.done[q.id]).length;
  const h = new Date().getHours();
  const name = esc(s.player.name || 'friend');
  if (s.penalty) return { mood: 'worried', line: `Quests were missed yesterday. Clear the <b>penalty quest</b> to reopen the shop.` };
  if (s.comeback) return { mood: 'cheer', line: `You're back, ${name}. Nothing was lost. Your first quest today earns bonus XP.` };
  if (d.rest) return { mood: 'sleep', line: `Rest day. Recovery is part of the training.` };
  if (list.length && !left) return { mood: 'cheer', line: `All quests cleared. The day is yours.` };
  if (s.streak.wounded) return { mood: 'worried', line: `Your streak is wounded. Clear every quest today to heal it.` };
  if (!list.length) return { mood: 'happy', line: `No quests yet, ${name}. Add one small habit to begin.` };
  if (left === list.length) {
    if (h < 12) return { mood: 'happy', line: `Morning, ${name}. Start with the easiest quest and build from there.` };
    if (h >= 19) return { mood: 'worried', line: `The day is almost over. A 2-minute version still keeps your streak.` };
    return { mood: 'happy', line: `Ready, ${name}. One quest at a time.` };
  }
  if (h >= 20) return { mood: 'happy', line: `<b>${left} left.</b> Tiny versions count. Finish, then rest.` };
  return { mood: 'happy', line: `Good progress. <b>${left} quest${left > 1 ? 's' : ''} remain${left > 1 ? '' : 's'}.</b>` };
}

export function hud(s) {
  const rank = E.rankOf(s);
  return `<div class="hud">
    <a class="avatar" href="#status" aria-label="Open status">${heroFace(s.rank)}</a>
    <div>
      <div class="hud-name"><b>${esc(s.player.name || 'Player')}</b><span>${esc(titleName(s))}</span></div>
      ${xpBar(s)}
    </div>
    <div class="hud-side">${goldChip(s)}${streakChip(s)}<span class="sr">Rank ${rank.id}</span></div>
  </div>`;
}

export function tabs(route, s) {
  return `<div class="tabs">${TABS.map(t => tabLink(t, route, s)).join('')}</div>`;
}
function tabLink(t, route, s) {
  const dot = (t.id === 'today' && s.penalty) || (t.id === 'status' && E.examReady(s)) || (t.id === 'party' && s.party.length < E.partySlots(s) && Object.keys(s.allies).length > s.party.length);
  return `<a class="tab" href="#${t.id}" ${route === t.id ? 'aria-current="page"' : ''}>${tabIcon(t.id, s.rank)}<span>${t.name}</span>${dot ? '<i class="badge-dot" aria-label="needs attention"></i>' : ''}</a>`;
}

function heroCard(s, big) {
  const rank = E.rankOf(s);
  const nx = E.nextRank(s);
  const m = mood(s);
  return `<section class="win hero">
      <div class="scene-box">${clearing(s.rank, { mood: m.mood === 'cheer' ? 'cheer' : 'idle', buddyMood: m.mood === 'happy' ? 'idle' : m.mood, ally: s.party[0] || null })}</div>
      <div class="hero-name">${esc(s.player.name || 'Player')}</div>
      ${big ? `<button class="title-btn" data-act="titles-jump">${esc(titleName(s))}</button>` : ''}
      <div class="rankline">${badge(s.rank, 50)}<div class="rank-text"><b>${rank.id}-Rank ${rank.name}</b><span class="muted">${big ? (nx ? `Next rank at level ${nx.level}` : 'Highest rank') : `with ${esc(buddyName(s))}`}</span></div></div>
      ${xpBar(s)}
      ${big ? `<p class="note">${n(s.xp)} XP earned in total</p>${s.player.why ? `<p class="note">Working toward: <b style="color:var(--ink)">${esc(s.player.why)}</b></p>` : ''}<div class="row"><button class="btn small" data-act="settings">${icon('gear')}Settings</button></div>`
      : `<div class="row" style="justify-content:center;gap:18px">${goldChip(s)}${streakChip(s)}<span class="chip shield" title="Streak shields">${icon('shield')}<span>${s.streak.shields}</span><span class="sr">streak shields</span></span></div>`}
    </section>`;
}

export function side(route, s) {
  return `<div class="side">${heroCard(s, false)}<nav aria-label="Main">${TABS.map(t => tabLink(t, route, s)).join('')}</nav></div>`;
}

// ---------- Today (quests) ----------
const TIER_TAG = q => `<span class="tag t-${q.tier}">${TIERS[q.tier].name}</span>`;

function questRow(s, q, d, just) {
  const r = d.done[q.id];
  const one = d.one === q.id;
  const x = E.questXp(s, q, 'full');
  const xm = E.questXp(s, q, 'min');
  const mult = x.mult > 1 ? `<span class="tag gold">×${x.mult.toFixed(2).replace(/\.?0+$/, '')}</span>` : '';
  let foot = '';
  if (r?.kind === 'min') foot = `<p class="q-min">${item('pouch', 20)}Done with the 2-minute version. Streak kept.</p>`;
  else if (!r && q.min && q.tier !== 'tiny') foot = `<button class="min-btn" data-act="min" data-id="${q.id}" aria-label="Do the 2-minute version: ${esc(q.min)} (+${xm.xp} XP)">${item('pouch', 22)}<span>Too much today? ${esc(q.min)}</span><b>+${xm.xp}</b></button>`;
  return `<li class="win quest ${r ? 'done' : ''} ${one ? 'one' : ''} ${just === q.id ? 'just' : ''}">
    <div class="q">
      <span class="stat-dot" style="--sc:${STAT_COLOR[q.stat]}" title="${statName(q.stat)}">${gadget(q.stat)}</span>
      <div class="q-main">
        <div class="q-title">
          <button class="q-name" data-act="edit-quest" data-id="${q.id}" aria-label="Edit ${esc(q.name)}">${esc(q.name)}</button>
          <button class="icon-btn star ${one ? 'on' : ''}" data-act="one" data-id="${q.id}" aria-pressed="${one}" aria-label="${one ? 'Remove ONE Thing' : 'Make this today\'s ONE Thing (1.5× XP)'}">${icon('star')}</button>
        </div>
        <p class="q-meta">${TIER_TAG(q)}<span class="xp-tag">+${r ? r.xp : x.xp} XP</span>${r ? '' : mult}${q.keystone ? '<span class="tag keystone">Keystone</span>' : ''}${one ? '<span class="tag gold">ONE Thing</span>' : ''}</p>
        ${q.anchor ? `<p class="q-anchor">${esc(q.anchor)}</p>` : ''}
        ${foot}
      </div>
      <button class="check" data-act="${r ? 'undo' : 'done'}" data-id="${q.id}" aria-label="${r ? 'Undo ' : 'Complete '}${esc(q.name)}">${plot(r ? r.kind : null)}</button>
    </div>
  </li>`;
}

const SLOT_IC = { morning: 'sun', day: 'map', evening: 'rest' };

export function today(s, ui = {}) {
  const k = E.today();
  const d = s.days[k] || { done: {}, one: null, rest: false };
  const list = E.scheduled(s, k);
  const done = list.filter(q => d.done[q.id]).length;
  const nx = E.nextRank(s);
  const m = mood(s);
  const banners = [];

  if (s.penalty) banners.push(`<section class="win danger banner" aria-label="Penalty quest">
    <div class="win-h">${icon('lock')}<h3>Penalty quest</h3></div>
    <p>You missed ${s.penalty.missed} quest${s.penalty.missed > 1 ? 's' : ''} yesterday${s.penalty.loss ? ` and dropped ${s.penalty.loss} Gold` : ''}. Do 15 focused minutes on something you skipped. The shop opens again when you're done.</p>
    <div class="row"><button class="btn danger" data-act="penalty-done">${icon('check')}Penalty quest done</button></div>
  </section>`);

  if (s.exam) {
    const x = s.exam;
    banners.push(`<section class="win rare banner"><div class="win-h">${icon('crown')}<h3>${x.rank}-rank exam</h3></div>
      <p>Clear all daily quests on ${x.need} of ${x.len} days. So far: ${x.cleared} cleared of ${x.judged} days.</p>
      <div class="bar lav" style="margin-top:10px"><i style="width:${(x.cleared / x.need) * 100}%"></i></div></section>`);
  } else if (E.examReady(s)) {
    banners.push(`<section class="win rare banner"><div class="win-h">${icon('crown')}<h3>${nx.id}-rank exam unlocked</h3></div>
      <p>Clear all your daily quests on ${nx.exam.need} of the next ${nx.exam.len} days to become a ${nx.name}.</p>
      <div class="row"><button class="btn primary" data-act="start-exam">Begin the exam</button></div></section>`);
  }

  if (d.rest) banners.push(`<section class="win banner"><div class="win-h">${icon('rest')}<h3>Rest day</h3></div>
    <p>Today won't count against your streak. Quests you do still earn XP.</p>
    <div class="row"><button class="btn small" data-act="rest-off">End rest day</button></div></section>`);

  const slots = SLOTS.map(sl => {
    const qs = list.filter(q => q.slot === sl.id).sort((a, b) => (d.one === b.id) - (d.one === a.id) || b.keystone - a.keystone);
    if (!qs.length) return '';
    return `<h2 class="slot-h">${icon(SLOT_IC[sl.id])}${sl.name}</h2><ul class="qlist" role="list">${qs.map(q => questRow(s, q, d, ui.just)).join('')}</ul>`;
  }).join('');

  return `<header class="page-h">
      <div class="dialog"><span class="portrait">${buddy(s.rank, { size: 60, mood: m.mood, label: buddyName(s) })}</span><div><span class="who">${esc(buddyName(s))}</span><p>${m.line}</p></div></div>
      <div class="row"><div><p class="date">${fmtDate(k)}</p><h1>${list.length && done === list.length ? 'All quests cleared' : 'Daily quests'}</h1></div>${flower(done, list.length)}</div>
    </header>
    ${banners.join('')}
    ${raidStrip(s, ui.just)}
    ${list.length ? slots + (!d.one ? `<p class="page-note">Tap the star on your most important quest. Today's ONE Thing earns 1.5× XP.</p>` : '')
      : `<section class="win empty">${hero(s.rank, { size: 96 })}<h2>No quests for today</h2><p class="muted">Add a habit you want to build. Start small: a 2-minute version always counts.</p><button class="btn primary" data-act="new-quest">${icon('plus')}Add a quest</button></section>`}
    <div class="actions">
      <button class="btn" data-act="new-quest">${icon('plus')}Add quest</button>
      ${d.rest ? '' : `<button class="btn" data-act="rest-on" ${E.restLeft(s) ? '' : 'disabled'}>${icon('rest')}Rest day (${E.restLeft(s)} left)</button>`}
    </div>`;
}

// ---------- Dungeon ----------
export const clock = ms => {
  const t = Math.ceil(ms / 1000), m = Math.floor(t / 60), sec = t % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
};

export function dungeon(s, ui = {}) {
  const g = s.dungeon;
  const k = E.today();
  const runs = s.days[k]?.dungeons || [];
  const mins = runs.filter(r => r.ok).reduce((a, r) => a + r.min, 0);
  const fails = runs.filter(r => !r.ok).length;
  if (g) {
    const total = (g.ends - g.start) || 1;
    const left = Math.max(0, g.ends - Date.now());
    const prog = g.phase === 'focus' ? 1 - left / total : 1;
    const link = g.link ? s.quests.find(q => q.id === g.link) : null;
    const focus = g.phase === 'focus';
    return `<header class="page-h"><p class="date">${focus ? `${g.focus}-minute dungeon` : 'Break time'}</p><h1>${focus ? 'Exploring the temple' : 'Dungeon cleared'}</h1></header>
    <section class="dungeon">
      <div class="win temple-box"><div class="inner" id="gate-live">${cave(prog, focus ? 'focus' : 'rest', s.rank)}</div></div>
      <div class="timer"><b class="num" id="gate-time">${clock(left)}</b><span>${focus ? 'The glyphs light up as you focus' : 'Break left'}</span></div>
      ${link ? `<p class="page-note">Clearing this dungeon also completes <b>${esc(link.name)}</b>.</p>` : ''}
      <p class="page-note" style="max-width:40ch">${focus ? 'Phone in another room. One task only. Leaving early means no XP for this run.' : 'Stand up, drink water, look out a window. Skip the phone so the break really recharges you.'}</p>
      <button class="btn ${focus ? 'danger' : 'good'}" data-act="leave">${icon(focus ? 'door' : 'check')}${focus ? 'Leave dungeon' : 'End break'}</button>
    </section>`;
  }
  const pick = DUNGEON_PRESETS.find(p => p.id === ui.preset) || DUNGEON_PRESETS[1];
  const open = E.scheduled(s, k).filter(q => !s.days[k]?.done[q.id]);
  return `<header class="page-h"><p class="date">Focus timer</p><h1>Enter a dungeon</h1></header>
  <section class="dungeon">
    <div class="win temple-box"><div class="inner">${cave(0, 'idle', s.rank)}</div></div>
    <div class="timer"><b class="num">${pick.focus}:00</b><span>then a ${pick.rest}-minute break</span></div>
    <div class="presets" role="group" aria-label="Dungeon length">
      ${DUNGEON_PRESETS.map(p => `<button class="preset" data-act="preset" data-id="${p.id}" aria-pressed="${p.id === pick.id}"><b>${p.focus}</b><span>${p.name}</span></button>`).join('')}
    </div>
    <div class="win" style="width:100%;display:grid;gap:14px">
      <label class="field"><span>Link a quest (optional)</span>
        <select id="dg-link"><option value="">No quest: just focus</option>${open.map(q => `<option value="${q.id}">${esc(q.name)}</option>`).join('')}</select>
        <small>Clearing the dungeon also completes that quest.</small>
      </label>
      <button class="btn primary wide" data-act="enter">${icon('dungeon')}Enter the temple</button>
    </div>
    <div class="figures three" style="width:100%">
      <div class="fig"><b class="num">${mins}</b><span>minutes focused today</span></div>
      <div class="fig"><b class="num">${runs.filter(r => r.ok).length}</b><span>dungeons cleared</span></div>
      <div class="fig"><b class="num">${fails}</b><span>runs left early</span></div>
    </div>
    <p class="page-note">Each focused minute earns about 1 XP, plus 20% for finishing. Up to ${RULES.dungeonDailyMax} minutes a day count.</p>
  </section>`;
}

// ---------- Status ----------
export function status(s) {
  const L = E.levelInfo(s.xp);
  const k = E.today();
  const end = E.addDays(k, 6 - E.weekday(k));
  const cells = Array.from({ length: 112 }, (_, i) => {
    const dk = E.addDays(end, i - 111);
    if (dk > k) return '<i class="future"></i>';
    const st = dk < s.player.start ? 'none' : E.dayStatus(s, dk);
    return `<i class="${st} ${dk === k ? 'today' : ''}" title="${shortDate(dk)}: ${{ clear: 'all cleared', part: 'some done', rest: 'rest day', none: 'not explored' }[st]}"></i>`;
  }).join('');
  const nx = E.nextRank(s);
  return `${heroCard(s, true)}
    ${E.examReady(s) ? `<section class="win rare banner"><div class="win-h">${icon('crown')}<h3>${nx.id}-rank exam unlocked</h3></div><p>Clear all daily quests on ${nx.exam.need} of the next ${nx.exam.len} days.</p><div class="row"><button class="btn primary" data-act="start-exam">Begin the exam</button></div></section>` : ''}

    <section class="win">
      <div class="win-h"><h2>Stats</h2></div>
      <div class="stats">
        ${radar(s.stats)}
        <div class="stat-list">${STATS.map(st => `<div class="stat-row"><span class="stat-dot" style="--sc:${STAT_COLOR[st.id]}">${gadget(st.id)}</span><div><b>${st.name}</b><span>${st.about}</span></div><span class="num">${s.stats[st.id]}</span></div>`).join('')}</div>
      </div>
    </section>

    <section class="win">
      <div class="win-h">${icon('flame')}<h2>Consistency</h2></div>
      <div class="figures">
        <div class="fig"><b class="num" style="color:var(--ember-d)">${E.liveStreak(s)}</b><span>day streak${s.streak.wounded ? ' (hurt: clear today to heal it)' : ''}</span></div>
        <div class="fig"><b class="num">${Math.max(s.streak.best, E.liveStreak(s))}</b><span>best streak</span></div>
        <div class="fig"><b class="num">${s.streak.total + (E.isCleared(s, k) ? 1 : 0)}</b><span>days fully cleared</span></div>
        <div class="fig"><b class="num" style="color:var(--river-d)">${s.streak.shields}</b><span>streak shields (1 for every 7 days)</span></div>
      </div>
      <h3 style="margin:18px 0 4px">Expedition map</h3>
      <p class="note" style="margin-bottom:10px">Every fully cleared day lights up a tile. Last 16 weeks.</p>
      <div class="garden" role="img" aria-label="Map of the last 16 weeks">${cells}</div>
      <div class="key"><span><i style="background:var(--jade)"></i>All cleared</span><span><i style="background:#1F6B48"></i>Some done</span><span><i style="background:#2C4A66"></i>Rest day</span><span><i style="background:#1A2620;box-shadow:inset 0 0 0 1px var(--edge)"></i>Not explored</span></div>
    </section>

    <section class="win" id="titles">
      <div class="win-h">${icon('crown')}<h2>Titles</h2><span class="tag purple">${s.titles.length} of ${TITLES.length}</span></div>
      <p class="note" style="margin-bottom:12px">Tap an earned title to show it under your name.</p>
      <div class="titles">${TITLES.map(t => {
        const got = s.titles.includes(t.id);
        return `<button class="title-card ${got ? '' : 'locked'} ${s.title === t.id ? 'active' : ''}" ${got ? `data-act="set-title" data-id="${t.id}"` : 'disabled'}><b>${got ? esc(t.name) : 'Locked'}</b><span>${esc(t.about)}</span></button>`;
      }).join('')}</div>
    </section>

    <section class="win">
      <div class="win-h">${icon('map')}<h2>Explorer ranks</h2></div>
      <div class="stat-list">${RANKS.map(r => `<div class="stat-row" style="opacity:${E.rankIndex(r.id) <= E.rankIndex(s.rank) ? 1 : .6}">${badge(r.id, 40)}<div><b>${r.id}-Rank ${r.name}</b><span>${r.exam ? `From level ${r.level}, then pass a ${r.exam.len}-day exam` : 'Where every explorer starts'}</span></div><span>${r.id === s.rank ? '<span class="tag green">Now</span>' : ''}</span></div>`).join('')}</div>
      <p class="note" style="margin-top:10px">Level ${L.level} now. Your gear upgrades with each rank. XP and stats are never taken away.</p>
    </section>`;
}

// ---------- Party: weekly raid and allies ----------
const allyOf = id => ALLIES.find(a => a.id === id);
const pct = v => `${Math.round(v * 100)}%`;
function perkText(a, bond) {
  const v = E.perkValue(a, bond);
  switch (a.perk.kind) {
    case 'stat': return `+${pct(v)} XP on ${a.perk.stats.map(statName).join(' and ')} quests`;
    case 'gold': return `+${pct(v)} Gold from quests`;
    case 'shield': return `Holds ${v} extra streak shield (${RULES.shieldMax + v} in total)`;
    case 'all': return `+${pct(v)} XP on every quest`;
    default: return '';
  }
}
function unlockText(a) {
  const u = a.unlock;
  switch (u.type) {
    case 'quests': return `Complete ${u.n} quests`;
    case 'reviews': return `Write ${u.n} evening reviews`;
    case 'streak': return `Reach a ${u.n}-day streak`;
    case 'dungeonMin': return `Spend ${u.n} minutes in the dungeon`;
    case 'cleared': return `Fully clear ${u.n} days`;
    case 'rank': return `Reach ${u.rank}-rank (${RANKS.find(r => r.id === u.rank).name})`;
    case 'level': return `Reach level ${u.n}`;
    default: return '';
  }
}
function bondBar(bond) {
  const L = E.bondLevel(bond);
  const lo = BOND_STEPS[L - 1], hi = BOND_STEPS[L];
  const fill = hi ? ((bond - lo) / (hi - lo)) * 100 : 100;
  return `<div class="bond"><span>Bond ${L}</span><div class="bar lav"><i style="width:${fill}%"></i></div><span class="muted">${hi ? `${bond}/${hi}` : 'Max'}</span></div>`;
}
const rarityTag = a => `<span class="tag rarity" style="--rc:${RARITY[a.rarity].color}">${RARITY[a.rarity].name}</span>`;

export function raidStrip(s, just) {
  const b = E.bossOf(s);
  if (!b) return '';
  const r = s.raid;
  const left = E.raidLeft(s);
  return `<a class="win raid-strip ${r.won ? 'good' : ''} ${just && !r.won ? 'hit' : ''}" href="#party" style="--bc:${b.color}">
    ${bossArt(b.id, { size: 56, beaten: r.won, label: b.name })}
    <div><b>${r.won ? `${esc(b.name)} defeated` : `Raid: ${esc(b.name)}`}</b>
      <div class="hp"><i style="width:${(left / r.hp) * 100}%"></i></div>
      <span class="muted">${r.won ? 'Chest claimed. A new boss arrives on Monday.' : `${n(left)} HP left. Your XP is your damage.`}</span></div>
  </a>`;
}

export function party(s, ui = {}) {
  const b = E.bossOf(s);
  const r = s.raid;
  const days = E.raidDaysLeft();
  const slots = E.partySlots(s);
  const owned = ALLIES.filter(a => s.allies[a.id]);
  const left = E.raidLeft(s);
  const raid = b ? `<section class="win raid ${r.won ? 'good' : 'danger'}" style="--bc:${b.color}">
      <div class="win-h">${icon('crown')}<h2>Weekly raid</h2><span class="tag ${r.won ? 'green' : 'amber'}">${r.won ? 'Cleared' : `${days} day${days === 1 ? '' : 's'} left`}</span></div>
      <div class="raid-stage ${ui.hit ? 'hit' : ''}">${bossArt(b.id, { size: 190, beaten: r.won, label: b.name })}</div>
      <h3 class="boss-name">${esc(b.name)}</h3>
      <p class="boss-kind">${esc(b.kind)}</p>
      <div class="hp big" role="img" aria-label="${n(left)} of ${n(r.hp)} HP left"><i style="width:${(left / r.hp) * 100}%"></i><span>${n(left)} / ${n(r.hp)} HP</span></div>
      <p class="note">${r.won
        ? `Defeated. You earned ${n(r.reward?.gold || 0)} Gold${r.reward?.party.length ? ` and ${r.reward.party.map(id => allyOf(id)?.name).join(' and ')} gained ${RAID.bond} bond` : ''}. A new boss arrives on Monday.`
        : `${esc(b.about)} Every XP you earn this week deals one point of damage. Clearing about 70% of your quests is enough to win.`}</p>
      ${s.trophies.length ? `<p class="note">Bosses defeated so far: <b style="color:var(--gold)">${s.trophies.length}</b></p>` : ''}
    </section>` : '';

  const members = Array.from({ length: slots }, (_, i) => {
    const a = allyOf(s.party[i]);
    if (!a) return `<div class="member empty"><span class="slot-art">${icon('plus')}</span><div><b>Empty slot</b><span class="muted">${owned.length > s.party.length ? 'Pick an ally below.' : 'Unlock an ally to fill it.'}</span></div></div>`;
    const mine = s.allies[a.id];
    return `<div class="member" style="--rc:${RARITY[a.rarity].color}">${ally(a.id, { size: 72, label: a.name })}
      <div><b>${esc(a.name)} <span class="role">${esc(a.role)}</span></b><span class="perk">${perkText(a, mine.bond)}</span>${bondBar(mine.bond)}</div>
      <button class="btn small leave" data-act="party-leave" data-id="${a.id}" aria-label="Remove ${esc(a.name)} from your party" title="Remove from party">${icon('x')}</button></div>`;
  }).join('');

  const roster = ALLIES.map(a => {
    const mine = s.allies[a.id];
    const inParty = s.party.includes(a.id);
    if (!mine) {
      const p = E.allyProgress(s, a);
      return `<div class="ally-card locked" style="--rc:${RARITY[a.rarity].color}">
        ${ally(a.id, { size: 76, locked: true })}
        <b>${esc(a.name)}</b><span class="role">${esc(a.role)}</span>${rarityTag(a)}
        <span class="how">${icon('lock')}${unlockText(a)}</span>
        <div class="bar"><i style="width:${Math.min(100, (p.have / p.need) * 100)}%"></i></div>
        <span class="muted small">${a.unlock.type === 'rank' ? `You are ${s.rank}-rank now` : `${n(Math.min(p.have, p.need))} / ${n(p.need)}`}</span>
      </div>`;
    }
    return `<div class="ally-card ${inParty ? 'active' : ''}" style="--rc:${RARITY[a.rarity].color}">
      ${ally(a.id, { size: 76, label: a.name })}
      <b>${esc(a.name)}</b><span class="role">${esc(a.role)}</span>${rarityTag(a)}
      <p class="about">${esc(a.about)}</p>
      <span class="perk">${perkText(a, mine.bond)}</span>
      ${inParty ? '<span class="tag green">In your party</span>' : `<button class="btn small ${s.party.length < slots ? 'good' : ''}" data-act="party-join" data-id="${a.id}">${s.party.length < slots ? 'Add to party' : 'Swap in'}</button>`}
    </div>`;
  }).join('');

  return `<header class="page-h"><p class="date">Allies and raids</p><h1>Party</h1></header>
    ${raid}
    <section class="win">
      <div class="win-h">${icon('shield')}<h2>Your party</h2><span class="tag">${s.party.length} of ${slots}</span></div>
      <div class="members">${members}</div>
      <p class="note">Allies in your party give their perk and grow their bond with every quest you clear. Higher bond makes the perk stronger.${slots < 2 ? ' A second slot opens at B-rank.' : ''}</p>
    </section>
    <section class="win">
      <div class="win-h">${icon('star')}<h2>Allies</h2><span class="tag purple">${owned.length} of ${ALLIES.length}</span></div>
      <div class="roster">${roster}</div>
    </section>`;
}

// ---------- Shop ----------
export function shop(s) {
  const locked = !!s.penalty;
  return `<header class="page-h"><p class="date">Real-life rewards</p><h1>Shop</h1></header>
  <section class="win shop-card">
    ${awning()}
    <div class="wallet">${coin(64)}<div><b class="num">${n(s.gold)}</b><p class="muted">Gold to spend. You earn half your XP as Gold.</p></div></div>
  </section>
  ${locked ? `<section class="win danger banner"><div class="win-h">${icon('lock')}<h3>Shop closed for now</h3></div><p>Finish your penalty quest on the Quests screen and the shop opens again.</p></section>` : ''}
  <ul class="items" role="list">
    ${s.shop.map(it => {
      const used = E.boughtThisWeek(s, it.id);
      const short = it.price - s.gold;
      const full = it.limit && used >= it.limit;
      return `<li class="win item-card"><div class="row">${item('chest', 34)}
        <div class="grow"><p class="item-name">${esc(it.name)}</p><p class="row" style="gap:8px;margin-top:2px"><span class="price">${coin(18)}${n(it.price)}</span>${it.limit ? `<span class="tag amber">${used} of ${it.limit} this week</span>` : ''}</p></div>
        <button class="icon-btn" data-act="edit-item" data-id="${it.id}" aria-label="Edit ${esc(it.name)}">${icon('edit')}</button>
        <button class="btn small ${short <= 0 && !locked && !full ? 'primary' : ''}" data-act="buy" data-id="${it.id}" ${locked || full || short > 0 ? 'disabled' : ''}>${short > 0 ? `Need ${n(short)}` : full ? 'Limit reached' : 'Redeem'}</button>
      </div></li>`;
    }).join('')}
  </ul>
  <div class="actions"><button class="btn" data-act="new-item">${icon('plus')}Add a reward</button></div>
  <p class="page-note">Price rewards by how hard they are to earn. A good day earns about 100 Gold. Rewards that are easy to overdo, like scrolling or gaming, get a weekly limit.</p>
  ${s.redeemed.length ? `<section class="win"><div class="win-h"><h3>Recently redeemed</h3></div><ul class="log">${s.redeemed.slice(0, 10).map(r => `<li><span>${esc(r.name)}</span><span>${new Date(r.at).toLocaleDateString()} <span class="price">${coin(16)}${n(r.price)}</span></span></li>`).join('')}</ul></section>` : ''}`;
}

// ---------- Review ----------
export function review(s) {
  const k = E.today();
  const d = s.days[k] || { done: {}, dungeons: [], xp: 0 };
  const list = E.scheduled(s, k);
  const done = list.filter(q => d.done[q.id]).length;
  const mins = (d.dungeons || []).filter(r => r.ok).reduce((a, r) => a + r.min, 0);
  const rv = d.review || {};
  const past = Object.keys(s.days).filter(x => x < k && s.days[x].review).sort().reverse().slice(0, 14);
  return `<header class="page-h"><p class="date">${fmtDate(k)}</p><h1>Evening review</h1></header>
  <section class="win sunny">
    <div class="win-h"><h2>Today</h2></div>
    <div class="figures three">
      <div class="fig"><b class="num" style="color:var(--leaf-d)">+${d.xp || 0}</b><span>XP earned</span></div>
      <div class="fig"><b class="num">${done}/${list.length}</b><span>quests done</span></div>
      <div class="fig"><b class="num">${mins}</b><span>focus minutes</span></div>
    </div>
    <p class="note" style="margin-top:12px;color:var(--ink)">${done === list.length && list.length ? 'Every quest cleared today. That is how strength is built.' : done ? `You showed up today: ${done} quest${done > 1 ? 's' : ''} done. Tomorrow is a fresh start.` : 'A slow day still teaches you something. Write down what got in the way.'}</p>
  </section>
  <form class="win" data-form="review">
    <div class="win-h">${icon('review')}<h2>Three questions</h2>${d.review ? '<span class="tag green">Saved</span>' : '<span class="tag gold">+10 XP</span>'}</div>
    <div style="display:grid;gap:14px">
      ${REVIEW_PROMPTS.map(p => `<label class="field"><span>${p.q}</span><textarea id="rv-${p.id}" name="${p.id}" rows="3">${esc(rv[p.id] || '')}</textarea></label>`).join('')}
      <button class="btn primary" type="submit">${d.review ? 'Update review' : 'Save review'}</button>
    </div>
  </form>
  ${past.length ? `<section class="win"><div class="win-h"><h3>Past reviews</h3></div>${past.map(x => {
    const r = s.days[x].review;
    return `<details class="past"><summary>${shortDate(x)}</summary>${REVIEW_PROMPTS.map(p => r[p.id] ? `<p><b>${p.q}</b> ${esc(r[p.id])}</p>` : '').join('')}</details>`;
  }).join('')}</section>` : ''}`;
}

// ---------- Onboarding ----------
export function onboarding(ob) {
  const steps = 5;
  const bar = `<div class="ob-progress" aria-label="Step ${ob.step} of ${steps}">${Array.from({ length: steps }, (_, i) => `<i class="${i < ob.step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (ob.step === 0) return `<section class="ob-step ob-intro">
      <div class="duo">${hero('E', { size: 170, label: 'A hooded ranger' })}${buddy('E', { size: 120, label: 'A black panther' })}</div>
      <h1>A new System has chosen you</h1>
      <p class="lead">Your real habits become quests. Clear them to earn XP and Gold, build seven stats and rise from <b>Wanderer</b> to <b>Legend</b>.</p>
      <button class="btn primary" data-act="ob-next" style="min-width:240px">Begin</button>
    </section>`;
  if (ob.step === 1) return `<form class="ob-step" data-form="ob-1">${bar}
      <h1>Who are you?</h1>
      <div class="win ob-card">
        <label class="field"><span>Your name</span><input type="text" id="ob-name" name="name" maxlength="24" required value="${esc(ob.name)}" autocomplete="nickname"></label>
        <label class="field"><span>Name your panther</span><input type="text" id="ob-buddy" name="buddy" maxlength="16" value="${esc(ob.buddy)}" placeholder="Onyx"><small>Your companion. It tracks your progress and tells you what to do.</small></label>
        <label class="field"><span>What are you working toward right now?</span><textarea id="ob-why" name="why" maxlength="140" rows="3" placeholder="For example: finish my ML project and get fit before summer">${esc(ob.why)}</textarea><small>Your why. I'll remind you of it when motivation is low.</small></label>
      </div>
      <div class="sticky-go"><button class="btn primary" type="submit">Next</button></div>
    </form>`;
  if (ob.step === 2) return `<form class="ob-step" data-form="ob-2">${bar}
      <h1>Your body clock</h1>
      <div class="win ob-card">
        <div class="row" style="flex-wrap:nowrap">
          <label class="field"><span>I usually wake at</span><input type="time" id="ob-wake" name="wake" value="${ob.wake}"></label>
          <label class="field"><span>I go to sleep at</span><input type="time" id="ob-sleep" name="sleep" value="${ob.sleep}"></label>
        </div>
        <div class="field"><span>When do you focus best?</span>
          <div class="choices" role="group">${[['morning', 'Morning'], ['afternoon', 'Afternoon'], ['night', 'Night']].map(([v, l]) => `<button type="button" class="choice" data-act="ob-chrono" data-id="${v}" aria-pressed="${ob.chrono === v}">${l}</button>`).join('')}</div>
          <small>Plan your longest dungeons for that time. Aim for at least 7 hours between sleep and wake.</small>
        </div>
      </div>
      <div class="sticky-go"><button class="btn" type="button" data-act="ob-back">Back</button><button class="btn primary" type="submit">Next</button></div>
    </form>`;
  if (ob.step === 3) return `<section class="ob-step">${bar}
      <h1>Pick your first quests</h1>
      <p class="lead">Choose 3 to 5. Small beats big at the start. You can change them any time.</p>
      ${PACKS.map(p => `<div class="pack"><h3>${p.name}</h3>${p.quests.map((q, i) => {
        const id = p.id + ':' + i;
        const on = ob.picks.includes(id);
        return `<button class="pick" data-act="ob-pick" data-id="${id}" aria-pressed="${on}"><span class="stat-dot" style="--sc:${STAT_COLOR[q.stat]}">${gadget(q.stat)}</span><span><b>${esc(q.name)}</b><span>${statName(q.stat)}. Tiny version: ${esc(q.min)}</span></span><span class="tick">${icon('check')}</span></button>`;
      }).join('')}</div>`).join('')}
      <div class="sticky-go"><button class="btn" data-act="ob-back">Back</button><button class="btn primary" data-act="ob-next" ${ob.picks.length >= 1 ? '' : 'disabled'}>Next (${ob.picks.length} of 5)</button></div>
    </section>`;
  if (ob.step === 4) {
    const qs = ob.picks.map(id => { const [p, i] = id.split(':'); return { id, ...PACKS.find(x => x.id === p).quests[+i] }; });
    return `<form class="ob-step" data-form="ob-4">${bar}
      <h1>When will you do them?</h1>
      <p class="lead">Habits stick when they follow something you already do. Finish each sentence.</p>
      <datalist id="anchors">${ANCHORS.map(a => `<option value="${a}">`).join('')}</datalist>
      <div class="win ob-card">${qs.map((q, i) => `<label class="field"><span>${esc(q.name)}</span><input type="text" id="ob-a${i}" name="a${i}" list="anchors" value="${esc(ob.anchors[q.id] ?? q.anchor)}" placeholder="After I…"></label>`).join('')}</div>
      <div class="sticky-go"><button class="btn" type="button" data-act="ob-back">Back</button><button class="btn primary" type="submit">Next</button></div>
    </form>`;
  }
  return `<section class="ob-step ob-intro">${bar}
      <div class="duo">${hero('E', { size: 150 })}${buddy('E', { size: 104 })}</div>
      <h1>Your first quest</h1>
      <p class="lead">Drink a glass of water. Do it right now, then tap the button.</p>
      <button class="btn primary" data-act="ob-finish" style="min-width:240px">${icon('check')}Done, I drank it</button>
    </section>`;
}

// ---------- Sheets ----------
export function questSheet(q) {
  const isNew = !q.id;
  const days = q.days || [0, 1, 2, 3, 4, 5, 6];
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `<form data-form="quest" data-id="${q.id || ''}">
    <div class="sheet-h"><h2>${isNew ? 'New quest' : 'Edit quest'}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>
    <label class="field"><span>Quest</span><input type="text" id="qe-name" name="name" required maxlength="60" value="${esc(q.name || '')}" placeholder="For example: Run 3 km"><small>Be specific. "Run 3 km" works better than "exercise".</small></label>
    <div class="field"><span>Stat it grows</span><div class="choices" role="group">${STATS.filter(s => s.id !== 'DIS').map(s => `<button type="button" class="choice" data-act="pick" data-group="stat" data-id="${s.id}" aria-pressed="${(q.stat || 'INT') === s.id}">${gadget(s.id, 22)}${s.name}</button>`).join('')}</div></div>
    <div class="field"><span>Difficulty</span><div class="choices" role="group">${Object.entries(TIERS).map(([id, t]) => `<button type="button" class="choice" data-act="pick" data-group="tier" data-id="${id}" aria-pressed="${(q.tier || 'normal') === id}">${t.name} <span class="muted">${t.xp} XP</span></button>`).join('')}</div></div>
    <label class="field"><span>Tiny version</span><input type="text" id="qe-min" name="min" maxlength="80" value="${esc(q.min || '')}" placeholder="For example: Put on running shoes"><small>A 2-minute version for hard days. It keeps your streak alive.</small></label>
    <label class="field"><span>When</span><input type="text" id="qe-anchor" name="anchor" list="anchors-q" maxlength="60" value="${esc(q.anchor || '')}" placeholder="After I…"><datalist id="anchors-q">${ANCHORS.map(a => `<option value="${a}">`).join('')}</datalist><small>Tie it to something you already do every day.</small></label>
    <div class="field"><span>Time of day</span><div class="choices" role="group">${SLOTS.map(sl => `<button type="button" class="choice" data-act="pick" data-group="slot" data-id="${sl.id}" aria-pressed="${(q.slot || 'day') === sl.id}">${sl.name}</button>`).join('')}</div></div>
    <div class="field"><span>Days</span><div class="choices" role="group">${names.map((nm, i) => `<button type="button" class="choice" data-act="toggle-day" data-id="${i}" aria-pressed="${days.includes(i)}">${nm}</button>`).join('')}</div></div>
    <label class="check-line"><input type="checkbox" id="qe-key" name="keystone" ${q.keystone ? 'checked' : ''}><span><b>Keystone habit</b><br><span class="muted">A habit that makes other good habits easier, like exercise or sleep. Earns 1.2× XP.</span></span></label>
    <div class="row">
      ${isNew ? '' : '<button type="button" class="btn small danger" data-act="delete-quest">Delete</button>'}
      <span class="grow"></span>
      <button type="button" class="btn small" data-act="close">Cancel</button>
      <button type="submit" class="btn small primary">${isNew ? 'Add quest' : 'Save'}</button>
    </div>
  </form>`;
}

export function itemSheet(it) {
  const isNew = !it.id;
  return `<form data-form="item" data-id="${it.id || ''}">
    <div class="sheet-h"><h2>${isNew ? 'New reward' : 'Edit reward'}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>
    <label class="field"><span>Reward</span><input type="text" id="ie-name" name="name" required maxlength="60" value="${esc(it.name || '')}" placeholder="For example: Pizza night"></label>
    <label class="field"><span>Price in Gold</span><input type="number" id="ie-price" name="price" min="5" max="100000" step="5" required value="${it.price || 100}"><small>Small treat 30 to 80. Medium 150 to 400. Big 1,000 to 3,000.</small></label>
    <label class="field"><span>Weekly limit (0 for none)</span><input type="number" id="ie-limit" name="limit" min="0" max="21" value="${it.limit || 0}"><small>Use a limit for rewards that are easy to overdo.</small></label>
    <div class="row">
      ${isNew ? '' : '<button type="button" class="btn small danger" data-act="delete-item">Delete</button>'}
      <span class="grow"></span>
      <button type="button" class="btn small" data-act="close">Cancel</button>
      <button type="submit" class="btn small primary">${isNew ? 'Add reward' : 'Save'}</button>
    </div>
  </form>`;
}

export function leaveSheet(s) {
  return `<div class="stack">
    <div class="sheet-h"><h2>Leave the dungeon?</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>
    <div class="dialog"><span class="portrait">${buddy(s.rank, { size: 60, mood: 'worried' })}</span><div><span class="who">${esc(buddyName(s))}</span><p>Leave now and this run earns no XP. What pulled you out? Knowing helps next time.</p></div></div>
    <div class="choices" role="group">${['Phone', 'Got tired', 'Interrupted', 'Lost interest', 'Other'].map(r => `<button type="button" class="choice" data-act="leave-reason" data-id="${r}">${r}</button>`).join('')}</div>
    <button class="btn primary" data-act="close">Stay and keep going</button>
  </div>`;
}

// ---------- sign-in (website with Google) ----------
// Google's own "G" mark, as its sign-in button guidelines ask
const GOOGLE_G = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
const googleBtn = (busy = false) => `<button type="button" class="gsi" data-act="google" ${busy ? 'disabled' : ''}>${GOOGLE_G}<span>${busy ? 'Opening Google…' : 'Continue with Google'}</span></button>`;

export function signIn(a = {}) {
  return `<section class="ob-step ob-intro signin">
      <div class="duo">${hero('S', { size: 170, label: 'A hooded ranger in legend gear' })}${buddy('S', { size: 120, label: 'A black panther' })}</div>
      <h1>The System</h1>
      <p class="lead">Turn your real habits into quests. Sign in to keep your progress safe and pick it up on any device.</p>
      ${a.error ? `<p class="auth-error" role="alert">${esc(a.error)}</p>` : ''}
      ${a.retry ? '<button type="button" class="btn primary" data-act="retry-load" style="min-width:260px">Try again</button>' : ''}
      ${googleBtn(a.busy)}
      <button type="button" class="link-btn" data-act="guest">Try it without an account</button>
      <p class="fine">Without an account, your progress stays on this device only.</p>
    </section>`;
}
export const booting = () => '<div class="boot"><p>The System is waking up…</p></div>';

function accountBlock(acct, sync) {
  const where = acct.kind === 'google' ? 'Google account' : 'claude.ai account';
  const syncText = { local: 'Saved on this device.', syncing: `Syncing to your ${where}…`, synced: `Synced to your ${where}. Open it on any device.`, offline: `Couldn't reach your ${where}. Saved on this device and will try again.` }[sync] || '';
  if (acct.kind === 'google') return `<p class="note">Signed in with Google as <b style="color:var(--bone)">${esc(acct.name || acct.email)}</b>${acct.name && acct.email ? ` (${esc(acct.email)})` : ''}.</p>
      <p class="note">${syncText}</p>
      <div class="row"><button type="button" class="btn small" data-act="sign-out">${icon('door')}Sign out</button></div>`;
  if (acct.kind === 'guest') return `<p class="note">You're playing without an account, so your progress is saved on this device only. Sign in to keep it safe and use it everywhere. Your progress comes with you.</p>${googleBtn()}`;
  return `<p class="note">${syncText}</p>`;
}

export function settingsSheet(s, sync, acct = { kind: 'local' }) {
  return `<form data-form="settings">
    <div class="sheet-h"><h2>Settings</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>
    <div class="row" style="flex-wrap:nowrap">
      <label class="field"><span>Your name</span><input type="text" id="st-name" name="name" maxlength="24" value="${esc(s.player.name)}"></label>
      <label class="field"><span>Panther's name</span><input type="text" id="st-buddy" name="buddy" maxlength="16" value="${esc(buddyName(s))}"></label>
    </div>
    <label class="field"><span>Working toward</span><input type="text" id="st-why" name="why" maxlength="140" value="${esc(s.player.why)}"></label>
    <div class="row" style="flex-wrap:nowrap">
      <label class="field"><span>Wake</span><input type="time" id="st-wake" name="wake" value="${s.player.wake}"></label>
      <label class="field"><span>Sleep</span><input type="time" id="st-sleep" name="sleep" value="${s.player.sleep}"></label>
    </div>
    <label class="check-line"><input type="checkbox" id="st-sound" name="sound" ${s.settings.sound ? 'checked' : ''}><span><b>Sounds</b><br><span class="muted">Short chiptune sounds for quests, level-ups and dungeons.</span></span></label>
    <label class="check-line"><input type="checkbox" id="st-fx" name="fx" ${s.settings.fx ? 'checked' : ''}><span><b>Animations</b><br><span class="muted">Turn off for a calmer, still screen.</span></span></label>
    <button type="submit" class="btn primary">Save settings</button>
    <hr>
    <div class="stack" style="gap:10px">
      <h3>${acct.kind === 'google' || acct.kind === 'guest' ? 'Account' : 'Your data'}</h3>
      ${accountBlock(acct, sync)}
      <div class="row">
        <button type="button" class="btn small" data-act="export">${icon('copy')}Copy backup</button>
        <button type="button" class="btn small" data-act="import">Restore backup</button>
        <button type="button" class="btn small danger" data-act="reset">Start over</button>
      </div>
      <div id="data-area"></div>
    </div>
  </form>`;
}
