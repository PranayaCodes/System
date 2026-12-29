// The Explore screen: moving, nature, and the places you find in your own life.
import { EXPLORE, EFFORTS, MOVES, SPOT_KINDS, DIRS, RINGS, SIDE_GROUPS, DISTANCES } from './data.js';
import * as E from './engine.js';
import { icon, item, gadget, STAT_COLOR } from './art.js';
import { esc, n, clock, dur, plural, shortDate } from './ui.js';
import { columns } from './chart.js';
import { camp, canLocate } from './route.js';

const sheetHead = t => `<div class="sheet-h"><h2>${t}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>`;
const km = v => `${v >= 100 ? n(Math.round(v)) : (Math.round(v * 10) / 10).toLocaleString()} km`;
const km2 = v => `${v.toLocaleString(undefined, { maximumFractionDigits: 2 })} km`;
const pic = (art, color, size = 30) => `<span class="stat-dot" style="--sc:${color}">${item(art, size)}</span>`;
const cap = t => t.replace(/^./, c => c.toUpperCase());
const dayWord = k => (k === E.today() ? 'Today' : k === E.addDays(E.today(), -1) ? 'Yesterday' : shortDate(k));
export const moveArt = (id, size = 28) => item(E.moveOf(id).art, size);

// ---------- this week ----------
const weekBar = (name, art, have, goal, tone) => `<div class="goal-row">${item(art, 34)}<div>
    <div class="goal-top"><b>${name}</b><span class="${have >= goal ? 'met' : ''}">${have >= goal ? icon('check') : ''}<b class="num">${n(have)}</b> of ${goal} min</span></div>
    <div class="bar ${tone}" role="progressbar" aria-label="${name}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(have, goal)}"><i style="width:${Math.min(100, have / goal * 100)}%"></i></div></div></div>`;

function weekCard(s) {
  const w = E.weekOf(s);
  const left = EXPLORE.active - w.active;
  return `<section class="win week">
      <div class="win-h">${icon('sprout')}<h2>This week</h2></div>
      ${weekBar('Active', 'shoe', w.active, EXPLORE.active, '')}
      ${weekBar('In nature', 'tree', w.nature, EXPLORE.nature, 'leaf')}
      <div class="goal-row">${item('STR', 34)}<div class="goal-top"><b>Strength days</b><span class="${w.strength >= EXPLORE.strength ? 'met' : ''}">${w.strength >= EXPLORE.strength ? icon('check') : ''}<b class="num">${w.strength}</b> of ${EXPLORE.strength}</span></div></div>
      <p class="note">${!w.count ? 'Every walk counts, even five minutes. A new week starts on Monday.' : left > 0 ? `${left} active minutes to go. That is ${plural(Math.max(1, Math.ceil(left / 30)), 'half-hour walk')}, or half as long if it is hard work.` : 'You reached the amount of movement the WHO recommends for a week.'}</p>
      <div class="actions">
        <button class="btn primary" data-act="log-move">${icon('plus')}Log an activity</button>
        ${s.live ? '' : `<button class="btn good" data-act="live-pick">${icon('play')}Start the clock</button>`}
      </div>
    </section>`;
}

// ---------- running clock ----------
function liveCard(s) {
  const g = s.live;
  if (!g) return '';
  const m = E.moveOf(g.type);
  return `<section class="win good exp on">
      <div class="win-h">${icon('play')}<h2>${m.name}</h2><span class="tag green">${g.paused ? 'Paused' : 'Running'}</span></div>
      <div class="timer"><b class="num" id="live-time" role="timer">${clock(E.liveMs(s))}</b></div>
      <p class="note">Put the phone in your pocket. The clock keeps going with the screen off.</p>
      <div class="actions">
        <button class="btn" data-act="live-pause">${icon(g.paused ? 'play' : 'pause')}${g.paused ? 'Go on' : 'Pause'}</button>
        <button class="btn primary" data-act="live-done">${icon('check')}Finish</button>
      </div>
      <button class="link-btn" data-act="live-drop">Throw this one away</button>
    </section>`;
}
export const livePickSheet = () => `<div class="stack">${sheetHead('What are you doing?')}
    <div class="move-grid">${MOVES.map(m => `<button type="button" class="choice" data-act="live-go" data-id="${m.id}">${item(m.art, 30)}<span>${m.name}</span></button>`).join('')}</div>
    <p class="note">The clock starts when you tap. Finish it when you are back, and add the distance if you know it.</p></div>`;

// ---------- your own map ----------
const dirName = d => DIRS[Math.round(d / 45) % 8];
export const whereText = x => (x.km < .15 ? 'right by camp' : `${x.gps ? km2(x.km) : `about ${km(x.km)}`} ${dirName(x.dir).toLowerCase()} of camp`);

function spotCard(s, x) {
  const k = E.spotKind(x.kind), today = (s.days[E.today()]?.spots || []).some(r => r.id === x.id);
  return `<div class="spot-card">${pic(k.art, k.color)}
      <div><b>${esc(x.name)}</b><span>${cap(whereText(x))}. ${x.n === 1 ? `Found ${dayWord(x.first).toLowerCase()}` : `${x.n} visits`}.</span>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div>
      <div class="row">${today ? '<span class="tag green">Here today</span>' : `<button class="btn small good" data-act="visit" data-id="${x.id}">${icon('pin')}I'm here again</button>`}<button class="icon-btn" data-act="spot-edit" data-id="${x.id}" aria-label="Edit ${esc(x.name)}">${icon('edit')}</button></div>
    </div>`;
}
function mapCard(s, ui) {
  const pick = E.spotOf(s, ui.spot) || s.spots[s.spots.length - 1];
  const far = s.spots.length ? Math.max(...s.spots.map(x => x.km)) : 0;
  return `<section class="win atlas">
      <div class="win-h">${icon('map')}<h2>Your map</h2>${s.spots.length ? `<span class="tag gold">${plural(s.spots.length, 'place')}</span>` : ''}</div>
      <div class="fog-box" id="fog">
        <canvas aria-hidden="true"></canvas>
        <div class="ring-names" aria-hidden="true"></div>
        <span class="camp" title="Your camp">${item('camp', 34)}</span>
        ${s.spots.map(x => { const k = E.spotKind(x.kind); return `<button class="fpin ${x === pick ? 'on' : ''}" style="--kc:${k.color}" data-act="pin" data-pin="${x.id}" data-id="${x.id}" aria-label="${esc(x.name)}, ${whereText(x)}" aria-pressed="${x === pick}">${item(k.art, 22)}</button>`; }).join('')}
        <span class="north" aria-hidden="true">N</span>
      </div>
      ${pick ? spotCard(s, pick) : `<p class="lead">This is your camp, and everything around it is unknown. Add a place you go to and the fog lifts there.</p>`}
      <button class="btn ${s.spots.length ? '' : 'primary'} wide" data-act="spot-new">${icon('pin')}${s.spots.length ? 'Add a place' : 'Add your first place'}</button>
      <p class="note">Drawn from your own visits, so it is not a street map. North is up, and each ring is further than the last.${far > 20 ? ` Your furthest place is ${km(far)} away.` : ''}${camp() ? ' Where your camp is stays on this device. <button class="link-btn inline" data-act="camp-forget">Forget it</button>' : ''}</p>
    </section>`;
}

// ---------- side quests ----------
function sideCard(s) {
  const list = E.sidesFor(s), done = s.side?.done || {}, left = list.filter(q => !done[q.id]).length;
  const past = s.journal.slice(0, 12);
  return `<section class="win rare">
      <div class="win-h">${icon('compass')}<h2>Side quests</h2><span class="tag purple">${left ? 'This week' : 'All done'}</span></div>
      <ul class="bounties" role="list">${list.map(q => `<li class="${done[q.id] ? 'ok' : ''}"><span class="stat-dot" style="--sc:${STAT_COLOR[q.stat]}">${gadget(q.stat)}</span>
          <div><span class="side-g">${SIDE_GROUPS.find(g => g.id === q.group).name}</span><b>${q.name}</b>${done[q.id] ? '' : `<span class="xp-tag">+${EXPLORE.sideXp} XP, +${EXPLORE.sideGold} Gold</span>`}</div>
          ${done[q.id] ? `<span class="tick-done">${icon('check')}<span class="sr">Done</span></span>` : `<div class="side-b"><button class="btn small good" data-act="side" data-id="${q.id}" aria-label="Done: ${q.name}">Done</button>${s.side.swapped ? '' : `<button class="link-btn inline" data-act="side-swap" data-id="${q.id}" aria-label="Swap: ${q.name}">Swap</button>`}</div>`}</li>`).join('')}</ul>
      <p class="note">${s.side?.swapped ? 'New side quests arrive on Monday.' : 'You can swap one a week.'} Go by daylight, tell someone where you are, and skip anything that feels unsafe.</p>
      ${past.length ? `<details class="past"><summary>Your adventures (${n(s.sideCount)})</summary>${past.map(j => `<p><b>${shortDate(j.k)}.</b> ${esc(j.name)}.${j.note ? ` ${esc(j.note)}` : ''}</p>`).join('')}</details>` : ''}
    </section>`;
}
export function sideSheet(q) {
  return `<div class="stack">${sheetHead('Side quest done')}
      <p class="lead">${q.name}</p>
      <label class="field"><span>What do you want to remember?</span><textarea id="side-note" rows="3" maxlength="200" placeholder="Something you saw, heard or felt"></textarea><small>Optional. Kept in your adventures, and only you can see it.</small></label>
      <button class="btn primary" data-act="side-done" data-id="${q.id}">${icon('check')}Finish side quest</button>
      ${q.spot ? `<button class="btn" data-act="side-done" data-id="${q.id}" data-spot="1">${icon('pin')}Finish and put it on my map</button>` : ''}
    </div>`;
}

// ---------- log, bests and distance ----------
const sketch = (a, size) => (a.shape ? `<svg class="route-line" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Shape of the route"><polyline points="${esc(a.shape)}"/></svg>` : '');
const facts = a => [dur(a.min), a.km ? km2(a.km) : '', E.moveOf(a.type).still ? '' : E.effortOf(a.effort).name.toLowerCase()].filter(Boolean).join(', ');

function logCard(s, ui) {
  const all = E.moveList(s), show = all.slice(0, ui.moves || 5);
  if (!all.length) return `<section class="win"><div class="win-h">${icon('review')}<h2>Activity log</h2></div>
      <p>Walks, runs, rides, gym, sport, dance: whatever gets you moving goes here. Got a running watch or Strava? You can add a recording too.</p></section>`;
  const b = E.bests(s);
  const best = MOVES.filter(m => b[m.id]?.n > 1).map(m => `<div class="fig"><b class="num">${m.dist && b[m.id].km ? km2(b[m.id].km) : dur(b[m.id].min)}</b><span>longest of ${b[m.id].n} ${m.did}s</span></div>`);
  return `<section class="win">
      <div class="win-h">${icon('review')}<h2>Activity log</h2><span class="tag">${n(all.length)}</span></div>
      <ul class="moves" role="list">${show.map(a => {
        const m = E.moveOf(a.type);
        return `<li><button data-act="move-open" data-id="${a.id}" data-day="${a.k}">${a.shape ? sketch(a, 46) : pic(m.art, STAT_COLOR[m.stat])}
          <span><b>${m.name}</b><span>${dayWord(a.k)}: ${facts(a)}</span></span>${a.xp ? `<span class="xp-tag">+${a.xp} XP</span>` : ''}</button></li>`;
      }).join('')}</ul>
      ${all.length > show.length ? `<button class="btn wide" data-act="moves-more">Show ${Math.min(10, all.length - show.length)} more</button>` : ''}
      ${best.length ? `<h3 class="sub-h">Personal bests</h3><div class="figures">${best.join('')}</div>` : ''}
    </section>`;
}
export function moveCard(s, k, id) {
  const a = (s.days[k]?.moves || []).find(x => x.id === id);
  if (!a) return '';
  const m = E.moveOf(a.type), spot = a.spot && E.spotOf(s, a.spot);
  const rows = [['When', dayWord(k)], ['Time', dur(a.min)], a.km && ['Distance', km2(a.km)], a.km && m.id !== 'ride' && m.id !== 'swim' && ['Pace', `${clock(a.min / a.km * 60000)} per km`], a.km && m.id === 'ride' && ['Speed', `${(a.km / a.min * 60).toLocaleString(undefined, { maximumFractionDigits: 1 })} km/h`], a.gain && ['Climbed', `${n(a.gain)} m`],
    !m.still && ['Effort', E.effortOf(a.effort).name], ['Counts as', m.still ? 'Nature time' : `${plural(Math.round(E.activeOf(a)), 'active minute')}`], spot && ['Place', esc(spot.name)], a.with && ['With', 'Someone else'], a.xp && ['Earned', `${a.xp} XP`]].filter(Boolean);
  return `<div class="stack">${sheetHead(m.name)}
      ${a.shape ? `<div class="route-box">${sketch(a, 200)}</div>` : ''}
      ${a.note ? `<p class="lead">${esc(a.note)}</p>` : ''}
      <dl class="facts">${rows.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <button type="button" class="btn danger" data-act="move-del" data-id="${id}" data-day="${k}">${icon('trash')}Delete this activity</button>
    </div>`;
}

function distanceCard(s) {
  const t = E.moveTotals(s);
  if (!t.km) return '';
  const next = DISTANCES.find(d => d.km > t.km), last = [...DISTANCES].reverse().find(d => d.km <= t.km);
  return `<section class="win trek">
      <div class="win-h">${icon('flame')}<h2>Under your own power</h2></div>
      <p class="trek-km"><b class="num">${km(t.km)}</b> so far${last ? `. You have covered ${last.name}` : ''}.</p>
      ${next ? `<div class="bar thin amber" role="img" aria-label="${km(t.km)} of ${km(next.km)}"><i style="width:${Math.max(2, t.km / next.km * 100)}%"></i></div><p class="note">Next: ${next.name}, ${km(next.km)}.</p>` : ''}
    </section>`;
}

// ---------- eight weeks ----------
export function weekChart(s, sel) {
  const data = E.weekSeries(s, 8), goal = EXPLORE.active, top = Math.max(200, Math.ceil(Math.max(...data.map(d => d.active)) / 100) * 100);
  const step = top > 800 ? 400 : top > 400 ? 200 : top > 200 ? 100 : 50, ticks = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  const day = k => E.parseKey(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return columns({
    rows: data.map((d, i) => ({ k: d.k, v: d.active, name: i === 7 ? 'This week' : `Week of ${day(d.k)}`, read: `<b>${n(d.active)} min</b> ${i === 7 ? 'this week' : `in the week of ${day(d.k)}`}${d.active >= goal ? ', goal reached' : ''}` })),
    top, ticks, tick: v => v, goal, goalText: `Goal ${goal} min`, label: `Active minutes in each of the last 8 weeks. Goal ${goal}.`, sel, tone: 'leaf', max: 22,
    marks: [[0, day(data[0].k)], [3, day(data[3].k)], [7, 'This week']], head: ['Week', 'Active minutes'], cell: r => `${n(r.v)} min`,
  });
}
const chartCard = (s, ui) => (E.moveList(s).length > 1 ? `<section class="win"><div class="win-h">${icon('sprout')}<h2>Active minutes</h2></div>${weekChart(s, ui.bar)}
    <p class="note">Medium effort counts once, hard effort twice, as in the WHO guideline. Easy effort counts half: that part is our own rule.</p></section>` : '');

// ---------- the screen ----------
export function explore(s, ui = {}) {
  return `<header class="page-h"><p class="date">Out in the real world</p><h1>Explore</h1></header>
    ${liveCard(s)}
    ${weekCard(s)}
    ${mapCard(s, ui)}
    ${sideCard(s)}
    ${logCard(s, ui)}
    ${distanceCard(s)}
    ${chartCard(s, ui)}`;
}

// Slim card for the Quests screen
export function moveStrip(s) {
  const w = E.weekOf(s), pct = Math.min(100, w.active / EXPLORE.active * 100);
  return `<a class="win strip ${s.live ? 'sunny' : ''}" href="#explore">${item('boot', 48)}
    <div><b>${s.live ? `${E.moveOf(s.live.type).name} in progress` : w.active >= EXPLORE.active ? 'Weekly movement goal reached' : 'Move this week'}</b>
      ${s.live ? '<span class="muted">Tap to finish it.</span>' : `<span class="trek-line">${icon('sprout')}<span class="bar thin"><i style="width:${pct}%"></i></span><span class="num">${n(w.active)} of ${EXPLORE.active} min</span></span>`}</div>
  </a>`;
}

// ---------- sheet: log an activity ----------
export const newMove = (o = {}) => { const m = E.moveOf(o.type || 'walk'); return { type: m.id, when: 'today', date: '', min: null, km: '', effort: m.effort, nature: !!m.nature, with: false, spot: '', note: '', quest: '', src: null, ...o }; };
export function moveSheet(s, d) {
  const m = E.moveOf(d.type), t = E.today();
  const open = d.when === 'today' ? E.scheduled(s, t).filter(q => !s.days[t]?.done?.[q.id] && ['STR', 'VIT', m.stat].includes(q.stat)).slice(0, 5) : [];
  const pick = (group, id, on, body, cls = '') => `<button type="button" class="choice ${cls}" data-act="mv" data-group="${group}" data-id="${id}" aria-pressed="${on}">${body}</button>`;
  return `<form data-form="move">${sheetHead(d.src ? 'Add this recording' : 'Log an activity')}
      ${d.src ? `<div class="got">${sketch(d, 74)}<div><b class="num">${km2(d.km)}</b><span class="muted">${dur(d.min)} moving${d.gain ? `, ${n(d.gain)} m climbed` : ''}</span></div></div>` : ''}
      <div class="field"><span>What did you do?</span><div class="move-grid" role="group">${MOVES.map(x => pick('type', x.id, x === m, `${item(x.art, 28)}<span>${x.name}</span>`)).join('')}</div></div>
      <div class="field"><span>When?</span><div class="choices" role="group">${[['today', 'Today'], ['yesterday', 'Yesterday'], ['earlier', 'Earlier']].map(([id, name]) => pick('when', id, d.when === id, name)).join('')}</div>
        ${d.when === 'earlier' ? `<input type="date" id="mv-date" name="date" value="${d.date || E.addDays(t, -2)}" max="${t}" aria-label="Date"><small>Older activities go in your log but earn no XP.</small>` : ''}</div>
      ${d.src ? '' : `<div class="field two"><div class="field"><span>How long?</span><div class="hm"><label><input type="number" id="mv-h" name="mvh" min="0" max="23" inputmode="numeric" value="${d.min == null ? '' : Math.floor(d.min / 60)}" placeholder="0"><span>h</span></label><label><input type="number" id="mv-m" name="mvm" min="0" max="59" inputmode="numeric" value="${d.min == null ? '' : d.min % 60}" placeholder="0"><span>min</span></label></div></div>
        ${m.dist ? `<label class="field"><span>How far?</span><div class="hm"><label><input type="number" id="mv-km" name="km" min="0" max="1000" step="any" inputmode="decimal" value="${d.km}" placeholder="0"><span>km</span></label></div></label>` : ''}</div>`}
      ${m.still ? '' : `<div class="field"><span>How hard was it?</span><div class="efforts" role="group">${EFFORTS.map(x => pick('effort', x.id, x.id === d.effort, `<b>${x.name}</b><span>${x.about}</span>`)).join('')}</div></div>`}
      <div class="field"><label class="check-line"><input type="checkbox" id="mv-nature" name="nature" ${d.nature ? 'checked' : ''}><span><b>In nature</b><br><span class="muted">A park, a forest, a river, the hills. Counts toward your nature time.</span></span></label>
      <label class="check-line"><input type="checkbox" id="mv-with" name="with" ${d.with ? 'checked' : ''}><span><b>With someone</b><br><span class="muted">+${EXPLORE.withXp} XP and a Social point.</span></span></label></div>
      ${s.spots.length ? `<label class="field"><span>Where?</span><select id="mv-spot" name="spot"><option value="">Not on my map</option>${[...s.spots].reverse().map(x => `<option value="${x.id}" ${d.spot === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}
      ${open.length ? `<div class="field"><span>Also finish a quest?</span><div class="choices" role="group">${open.map(q => pick('quest', q.id, d.quest === q.id, `${gadget(q.stat, 20)}${esc(q.name)}`, 'plain')).join('')}</div></div>` : ''}
      <label class="field"><span>Note</span><input type="text" id="mv-note" name="note" maxlength="140" value="${esc(d.note)}" placeholder="Optional"></label>
      <button class="btn primary" type="submit">${icon('check')}Save activity</button>
      ${d.src || d.timed ? '' : `<div class="import"><p class="note">Have a recording from Strava, Garmin or another watch? Export it as a GPX file and add it here. It is read on this device, and only the shape of the route is kept.</p>
      <label class="btn small file-btn">${icon('file')}Choose a GPX file<input type="file" id="mv-file" accept=".gpx,application/gpx+xml" class="sr"></label></div>`}
    </form>`;
}

// ---------- sheet: add a place ----------
const GRID = [7, 0, 1, 6, null, 2, 5, 4, 3];
export const newSpot = (o = {}) => ({ id: null, name: '', kind: 'park', dir: null, ring: null, km: null, gps: false, note: '', msg: '', busy: false, ...o });
export function spotSheet(d) {
  const kind = E.spotKind(d.kind), home = camp();
  const gps = d.gps && d.km != null;
  return `<form data-form="spot">${sheetHead(d.id ? 'Edit this place' : 'Add a place')}
      <label class="field"><span>What is it called?</span><input type="text" id="sp-name" name="name" maxlength="48" required value="${esc(d.name)}" placeholder="A park, a café, a hill, a street"></label>
      <div class="field"><span>What kind of place?</span><div class="move-grid" role="group">${SPOT_KINDS.map(k => `<button type="button" class="choice" data-act="sp" data-group="kind" data-id="${k.id}" aria-pressed="${k === kind}">${item(k.art, 28)}<span>${k.name}</span></button>`).join('')}</div></div>
      ${gps ? `<div class="field"><span>Where is it?</span><p class="here">${icon('pin')}${cap(whereText({ km: d.km, dir: d.dir, gps: true }))} <button type="button" class="link-btn inline" data-act="sp-hand">Pick it by hand</button></p></div>`
        : canLocate() ? `<div class="field"><span>Use this phone's location?</span>
        ${home ? `<button type="button" class="btn small" data-act="sp-here" ${d.busy ? 'disabled' : ''}>${icon('pin')}${d.busy ? 'Finding you' : "I'm at this place now"}</button>`
          : `<button type="button" class="btn small" data-act="sp-camp" ${d.busy ? 'disabled' : ''}>${icon('pin')}${d.busy ? 'Finding you' : "I'm at home now: set my camp"}</button>`}
        <small>${home ? 'Your camp is set. Only the direction and distance from it are saved.' : 'Do this once at home. Your camp stays on this device and is never sent anywhere.'}</small></div>` : ''}
      ${d.msg ? `<p class="auth-error" role="alert">${esc(d.msg)}</p>` : ''}
      ${gps ? '' : `<div class="field"><span>Which way from home?</span><div class="rose" role="group" aria-label="Direction from home">${GRID.map(i => (i == null ? `<span>${item('camp', 34)}</span>` : `<button type="button" class="choice" data-act="sp" data-group="dir" data-id="${i * 45}" aria-pressed="${d.dir != null && Math.round(d.dir / 45) % 8 === i}">${DIRS[i]}</button>`)).join('')}</div></div>
      <div class="field"><span>How far, roughly?</span><div class="choices" role="group">${RINGS.map((r, i) => `<button type="button" class="choice" data-act="sp" data-group="ring" data-id="${i}" aria-pressed="${d.ring === i}">${r.name}</button>`).join('')}</div></div>`}
      <label class="field"><span>Note</span><input type="text" id="sp-note" name="note" maxlength="140" value="${esc(d.note)}" placeholder="Optional: what makes it worth going back?"></label>
      <button class="btn primary" type="submit">${icon('check')}${d.id ? 'Save changes' : 'Add to my map'}</button>
      ${d.id ? `<button type="button" class="btn danger" data-act="spot-del" data-id="${d.id}">${icon('trash')}Remove from my map</button>` : ''}
    </form>`;
}
