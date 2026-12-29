// The Unplug screen: everything that swaps scrolling for real life.
import { UNPLUG, MENU_CATS, MENU_IDEAS, URGE_NEEDS, EXPEDITION_PRESETS, EXP_REPORTS, CHALLENGE_RULES, CHALLENGE_LENGTHS, CHALLENGE_REWARD, RARITY } from './data.js';
import * as E from './engine.js';
import { icon, item, gadget, coin, STAT_COLOR } from './art.js';
import { esc, n, clock, dur, plural, shortDate, statName } from './ui.js';

const catName = id => MENU_CATS.find(c => c.id === id)?.name || '';
const sheetHead = t => `<div class="sheet-h"><h2>${t}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>`;

// ---------- "I want to scroll" ----------
function urgeCard(s) {
  const c = E.urgesToday(s);
  return `<section class="win sunny urge-card">
      <h2>About to scroll?</h2>
      <p>Press this instead of opening the app. You get ten seconds to breathe, then you choose what happens next.</p>
      <button class="btn primary wide big" data-act="urge">${icon('hand')}I want to scroll</button>
      <p class="note">${c ? `You chose real life <b>${c === 1 ? 'once' : `${c} times`}</b> today.` : 'Each time you choose real life earns XP.'}${s.urges.surfed ? ` ${n(s.urges.surfed)} in total.` : ''}</p>
    </section>`;
}

// Picks from your own menu, best match first, then anything else
export function suggestions(s, need, skip = 0) {
  const cats = URGE_NEEDS.find(x => x.id === need)?.cats || [];
  const fit = s.menu.filter(m => cats.includes(m.cat)), rest = s.menu.filter(m => !cats.includes(m.cat));
  const all = [...fit, ...rest];
  if (all.length <= 3) return all;
  return Array.from({ length: 3 }, (_, i) => all[(skip * 3 + i) % all.length]);
}

export function urgeFlow(s, u) {
  const close = `<button type="button" class="icon-btn urge-x" data-act="close" aria-label="Close">${icon('x')}</button>`;
  if (u.step === 'pause') return `${close}<div class="urge-body">
      <div class="breath" aria-hidden="true"><i></i><i></i><i></i><b class="num" id="urge-left">${u.left}</b></div>
      <h2>Breathe</h2>
      <p class="lead">In through the nose, slowly out. The app will still be there in ten seconds. Then you decide.</p>
      <p class="sr" role="status">Ten second pause</p>
    </div>`;
  if (u.step === 'need') return `${close}<div class="urge-body">
      <h2>What do you really need?</h2>
      <p class="lead">Be honest. Nobody sees this but you.</p>
      <div class="needs">${URGE_NEEDS.map(x => `<button class="btn" data-act="urge-need" data-id="${x.id}">${x.name}</button>`).join('')}</div>
    </div>`;
  const need = URGE_NEEDS.find(x => x.id === u.need) || URGE_NEEDS[0];
  if (u.step === 'go') return `${close}<div class="urge-body">
      <span class="stat-dot" style="--sc:${STAT_COLOR[E.catStat(u.act.cat)]}">${gadget(E.catStat(u.act.cat))}</span>
      <h2>${esc(u.act.name)}</h2>
      <p class="lead">Put the phone down and go. Do you want to make it an expedition?</p>
      <div class="needs one">
        <button class="btn primary" data-act="urge-real">${icon('check')}I'm doing it now</button>
        <button class="btn good" data-act="urge-exp">${icon('map')}Go offline for 15 minutes</button>
      </div>
      <button class="link-btn" data-act="urge-back">Pick something else</button>
    </div>`;
  const list = suggestions(s, u.need, u.skip || 0);
  return `${close}<div class="urge-body">
      <h2>${need.id === 'avoiding' ? 'Start for ten minutes' : 'Do this instead'}</h2>
      <p class="lead">${need.line}</p>
      <div class="needs one">
        ${need.id === 'avoiding' ? `<button class="btn primary" data-act="urge-work">${icon('dungeon')}Start a 10-minute dungeon</button>` : ''}
        ${list.map(m => `<button class="pick" data-act="urge-act" data-id="${m.id}"><span class="stat-dot" style="--sc:${STAT_COLOR[E.catStat(m.cat)]}">${gadget(E.catStat(m.cat))}</span><span><b>${esc(m.name)}</b><span>${catName(m.cat)}</span></span><span class="go">${icon('play')}</span></button>`).join('')}
      </div>
      <div class="row" style="justify-content:center">
        ${s.menu.length > 3 ? '<button class="link-btn" data-act="urge-more">Show me others</button>' : ''}
        <button class="link-btn" data-act="urge-gave">I'll scroll anyway</button>
      </div>
    </div>`;
}

// ---------- offline expeditions ----------
function expCard(s, ui) {
  const g = s.expedition;
  if (g) {
    const left = Math.max(0, g.ends - Date.now()), over = !left;
    return `<section class="win good exp on">
        <div class="win-h">${icon('map')}<h2>${over ? 'Welcome back' : 'You are offline'}</h2></div>
        ${g.act ? `<p class="exp-act">${esc(g.act)}</p>` : ''}
        <div class="timer"><b class="num" id="exp-time">${clock(left)}</b><span>${over ? `${g.min} minutes complete` : `of ${g.min} minutes`}</span></div>
        <p class="note">${over ? 'Tell me how it went to collect your reward.' : 'Lock the screen and put the phone away. The clock keeps running without it.'}</p>
        <button class="btn ${over ? 'primary' : ''} wide" data-act="exp-back">${icon('check')}I'm back</button>
      </section>`;
  }
  const pick = EXPEDITION_PRESETS.find(p => p.id === (ui.exp || '30')) || EXPEDITION_PRESETS[1];
  const today = E.offlineToday(s);
  return `<section class="win exp">
      <div class="win-h">${icon('map')}<h2>Offline expedition</h2>${today ? `<span class="tag green">${dur(today)} today</span>` : ''}</div>
      <p>Go and do something real while the phone stays away. Every minute offline earns XP.</p>
      <div class="presets" role="group" aria-label="Expedition length">
        ${EXPEDITION_PRESETS.map(p => `<button class="preset" data-act="exp-preset" data-id="${p.id}" aria-pressed="${p === pick}"><b>${p.min}</b><span>${p.name}</span></button>`).join('')}
      </div>
      <label class="field"><span>What will you do?</span>
        <select id="exp-act"><option value="">Surprise myself</option>${s.menu.map(m => `<option value="${m.id}" ${ui.expAct === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
      <button class="btn good wide" data-act="exp-go">${icon('map')}Go offline for ${pick.min} minutes</button>
    </section>`;
}
export function reportSheet(s) {
  const min = E.expMinutes(s);
  if (min < UNPLUG.expMinMin) return `<div class="stack">${sheetHead('Back already?')}
      <p>Expeditions count from ${UNPLUG.expMinMin} minutes. You've been out for ${plural(min, 'minute')}.</p>
      <button class="btn primary" data-act="close">Keep going</button>
      <button class="btn" data-act="exp-report" data-id="down">End it here</button></div>`;
  return `<div class="stack">${sheetHead('How did it go?')}
      <p>${plural(min, 'minute')} away. Answer honestly: this app can't see your phone, so it takes your word.</p>
      <div class="needs one">${EXP_REPORTS.map((r, i) => `<button class="btn ${i ? '' : 'primary'}" data-act="exp-report" data-id="${r.id}">${r.name}</button>`).join('')}</div>
    </div>`;
}

// ---------- bounties and chest ----------
function bounties(s) {
  const d = s.days[E.today()] || {};
  const c = E.chestInfo(s);
  return `<section class="win">
      <div class="win-h">${icon('sun')}<h2>Real-life bounties</h2><span class="tag">Daily</span></div>
      <ul class="bounties" role="list">${E.bountiesFor().map(b => {
        const r = d.bounties?.[b.id];
        return `<li class="${r ? 'ok' : ''}"><span class="stat-dot" style="--sc:${STAT_COLOR[b.stat]}" title="${statName(b.stat)}">${gadget(b.stat)}</span>
          <div><b>${b.name}</b><span class="xp-tag">+${r ? r.xp : b.xp} XP</span></div>
          <button class="btn small ${r ? '' : 'good'}" data-act="${r ? 'bounty-undo' : 'bounty'}" data-id="${b.id}" aria-label="${r ? 'Undo' : 'Done'}: ${b.name}">${r ? 'Undo' : 'Done'}</button></li>`;
      }).join('')}</ul>
      <div class="chest-row ${c.ready ? 'ready' : ''}">${item(c.opened ? 'chestOpen' : 'chest', 52)}
        <div><b>${c.opened ? `${RARITY[c.opened.rarity].name} chest: +${c.opened.gold} Gold${c.opened.shield ? ' and a shield' : ''}` : c.ready ? 'Your chest is ready' : 'Daily chest'}</b>
          <span class="muted">${c.opened ? 'A new chest waits tomorrow.' : c.ready ? 'You earned it by living.' : `${c.count} of ${c.need} real-life actions: bounties, expeditions, or a scroll you skipped.`}</span></div>
        ${c.ready ? '<button class="btn primary small" data-act="chest">Open</button>' : c.opened ? '' : `<span class="pips" aria-hidden="true">${Array.from({ length: c.need }, (_, i) => `<i class="${i < c.count ? 'on' : ''}"></i>`).join('')}</span>`}</div>
    </section>`;
}

// ---------- challenge ----------
const ruleText = c => { const r = CHALLENGE_RULES.find(x => x.id === c.rule); return c.rule === 'one-app' && c.app ? `No ${c.app}` : r?.name || ''; };
function challenge(s) {
  const x = E.challengeInfo(s), c = s.challenge;
  if (!x) {
    const last = s.challengesDone[s.challengesDone.length - 1];
    return `<section class="win rare">
        <div class="win-h">${icon('flame')}<h2>Unplug challenge</h2></div>
        <p>Pick one rule and keep it for 14 or 30 days. You can slip a couple of times and still win.</p>
        ${last ? `<p class="note">Last time: ${last.kept} of ${last.len} days kept${last.ok ? ', and you finished it.' : '. Those days still count.'}</p>` : ''}
        <button class="btn wide" data-act="challenge-new">${icon('flame')}Choose a challenge</button>
      </section>`;
  }
  const ask = (d, word) => `<div class="ask"><span>${word}</span><button class="btn small ${d.st === 'kept' ? 'good' : ''}" data-act="challenge-log" data-id="${d.k}" data-kept="1" aria-pressed="${d.st === 'kept'}">Kept it</button><button class="btn small ${d.st === 'slip' && c.log[d.k] === false ? 'danger' : ''}" data-act="challenge-log" data-id="${d.k}" data-kept="" aria-pressed="${c.log[d.k] === false}">Slipped</button></div>`;
  return `<section class="win rare challenge">
      <div class="win-h">${icon('flame')}<h2>${esc(ruleText(c))}</h2><span class="tag purple">Day ${x.dayNo} of ${c.len}</span></div>
      <p class="tip">${x.tip.replace(/^Day \d+\. /, '')}</p>
      <div class="tiles" role="img" aria-label="${x.kept} days kept, ${x.slips} slipped">${x.days.map(d => `<i class="${d.st} ${d.k === E.today() ? 'today' : ''}">${d.n}</i>`).join('')}</div>
      ${c.rule === 'limit' ? '<p class="note">Log your screen time each day and this fills itself in.</p>' : `${x.yesterday ? ask(x.yesterday, 'Yesterday') : ''}${x.today ? ask(x.today, 'Today') : ''}`}
      <p class="note">${x.kept} kept. ${x.spare > 0 ? `You can still slip ${x.spare === 1 ? 'once' : `${x.spare} times`} and win.` : 'No slips left, so stay close to your plan.'} <button class="link-btn inline" data-act="challenge-quit">Stop the challenge</button></p>
    </section>`;
}
export function challengeSheet(d) {
  const r = CHALLENGE_RULES.find(x => x.id === d.rule), L = CHALLENGE_LENGTHS.find(x => x.len === d.len);
  return `<form data-form="challenge">${sheetHead('Unplug challenge')}
      <div class="field"><span>Your rule</span><div class="rules" role="group">${CHALLENGE_RULES.map(x => `<button type="button" class="choice" data-act="challenge-pick" data-group="rule" data-id="${x.id}" aria-pressed="${x === r}"><b>${x.name}</b><span>${x.about}</span></button>`).join('')}</div></div>
      ${r.needsApp ? `<label class="field"><span>Which app?</span><input type="text" id="ch-app" name="app" maxlength="24" required value="${esc(d.app || '')}" placeholder="The one you open without thinking"></label>` : ''}
      <div class="field"><span>How long?</span><div class="rules" role="group">${CHALLENGE_LENGTHS.map(x => `<button type="button" class="choice" data-act="challenge-pick" data-group="len" data-id="${x.len}" aria-pressed="${x === L}"><b>${x.name}</b><span>${x.about}</span></button>`).join('')}</div></div>
      <p class="note">Keep ${L.need} of ${L.len} days to win. Each kept day pays ${CHALLENGE_REWARD.gold} Gold and ${CHALLENGE_REWARD.xp} XP at the end.</p>
      <button class="btn primary" type="submit">Start today</button>
    </form>`;
}

// ---------- screen time ----------
// Two weeks of daily screen time as columns, with the goal as a line
function chart(s, sel) {
  const data = E.screenSeries(s, 14), goal = s.screen.goal;
  const top = Math.ceil(Math.max(goal * 1.25, ...data.map(d => d.min || 0)) / 60) * 60;
  const step = top > 480 ? 180 : top > 240 ? 120 : 60;
  const W = 340, H = 150, L = 30, B = 20, T = 8, pw = W - L, ph = H - B - T;
  const y = v => T + ph - (v / top) * ph;
  const slot = pw / data.length, bw = Math.min(16, slot - 6);
  const pick = data.find(d => d.k === sel && d.min != null) || [...data].reverse().find(d => d.min != null);
  const ticks = []; for (let v = 0; v <= top; v += step) ticks.push(v);
  return `<div class="chart">
      <p class="readout" aria-live="polite">${pick ? `<b>${dur(pick.min)}</b> on ${shortDate(pick.k)}${pick.min <= goal ? ', under your goal' : `, ${dur(pick.min - goal)} over your goal`}` : ''}</p>
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Screen time for the last 14 days. Goal ${dur(goal)}.">
        ${ticks.map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v / 60}h</text>`).join('')}
        ${data.map((d, i) => {
          const x = L + i * slot + (slot - bw) / 2;
          if (d.min == null) return `<rect x="${x + bw / 2 - 1.5}" y="${y(0) - 4}" width="3" height="3" class="none"/>`;
          const h = Math.max(2, y(0) - y(d.min)), r = Math.min(4, h);
          return `<g class="col ${d === pick ? 'on' : ''}" data-act="bar" data-id="${d.k}" tabindex="0" role="button" aria-label="${shortDate(d.k)}: ${dur(d.min)}"><rect x="${L + i * slot}" y="${T}" width="${slot}" height="${ph}" class="hit"/><path d="M${x} ${y(0)}V${y(0) - h + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z"/></g>`;
        }).join('')}
        <line x1="${L}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal"/><text x="${W}" y="${y(goal) - 5}" text-anchor="end" class="goal-t">Goal ${dur(goal)}</text>
        ${[0, 7, 13].map(i => `<text x="${L + i * slot + slot / 2}" y="${H - 4}" text-anchor="${i === 13 ? 'end' : i ? 'middle' : 'start'}" ${i === 13 ? `dx="${slot / 2}"` : i ? '' : `dx="${-slot / 2}"`}>${E.parseKey(data[i].k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</text>`).join('')}
      </svg>
      <details class="past"><summary>Show as a table</summary><table><tr><th>Day</th><th>Screen time</th></tr>${data.map(d => `<tr><td>${shortDate(d.k)}</td><td>${d.min == null ? 'Not logged' : dur(d.min)}</td></tr>`).join('')}<tr><td>Goal</td><td>${dur(goal)}</td></tr></table></details>
    </div>`;
}
function screenCard(s, ui) {
  const y = E.addDays(E.today(), -1);
  const st = E.screenStats(s), logged = s.days[y]?.screen;
  const any = E.screenSeries(s, 14).some(d => d.min != null);
  return `<section class="win">
      <div class="win-h">${icon('phone')}<h2>Screen time</h2></div>
      ${any ? `<div class="figures">
        <div class="fig"><b class="num">${st.avg == null ? 'None' : dur(st.avg)}</b><span>average a day, last 7 days</span></div>
        <div class="fig"><b class="num">${dur(st.won)}</b><span>won back since you started${s.screen.base ? ` at ${dur(s.screen.base)} a day` : ''}</span></div>
      </div>${chart(s, ui.bar)}` : `<p>Once a day, copy the number from your phone and see which way it goes.${s.screen.base ? ` You started at about ${dur(s.screen.base)} a day.` : ''}</p>`}
      <button class="btn ${logged == null ? 'primary' : ''} wide" data-act="screen">${icon('edit')}${logged == null ? `Log yesterday (+${UNPLUG.checkinXp} XP)` : `Change yesterday (${dur(logged)})`}</button>
    </section>`;
}
export const durFields = (id, min) => `<div class="hm"><label><input type="number" id="${id}-h" name="${id}h" min="0" max="24" inputmode="numeric" value="${min == null ? '' : Math.floor(min / 60)}" placeholder="0"><span>hours</span></label><label><input type="number" id="${id}-m" name="${id}m" min="0" max="59" inputmode="numeric" value="${min == null ? '' : min % 60}" placeholder="0"><span>minutes</span></label></div>`;
export const WHERE = 'On iPhone: Settings, Screen Time. On Android: Settings, Digital Wellbeing.';
export function screenSheet(s) {
  const y = E.addDays(E.today(), -1);
  return `<form data-form="screen">${sheetHead('Screen time')}
      <div class="field"><span>Yesterday, ${shortDate(y)}</span>${durFields('sc', s.days[y]?.screen ?? null)}<small>${WHERE} The XP is for checking in, whatever the number is.</small></div>
      <div class="field"><span>Daily goal</span>${durFields('sg', s.screen.goal)}<small>An hour less than usual is a strong first step. You don't have to quit your phone.</small></div>
      <button class="btn primary" type="submit">Save</button>
    </form>`;
}

// ---------- real-life menu ----------
function menuCard(s) {
  return `<section class="win">
      <div class="win-h">${icon('sprout')}<h2>My real-life menu</h2><span class="tag">${s.menu.length}</span></div>
      <p class="note" style="margin-bottom:10px">Things you like doing away from a screen. The scroll button picks from this list.</p>
      <div class="menu-list">${s.menu.map(m => `<span class="menu-chip">${gadget(E.catStat(m.cat), 20)}${esc(m.name)}</span>`).join('')}</div>
      <button class="btn wide" data-act="menu">${icon('edit')}Edit my menu</button>
    </section>`;
}
export function menuSheet(s) {
  const has = name => s.menu.some(m => m.name === name);
  const own = s.menu.filter(m => !MENU_IDEAS.some(i => i.name === m.name));
  return `<form data-form="menu">${sheetHead('My real-life menu')}
      ${own.length ? `<div class="field"><span>Your own</span><div class="choices">${own.map(m => `<button type="button" class="choice" data-act="menu-remove" data-id="${m.id}" aria-label="Remove ${esc(m.name)}">${esc(m.name)}${icon('x')}</button>`).join('')}</div></div>` : ''}
      <div class="field"><span>Add your own</span><div class="row nowrap"><input type="text" id="mn-name" name="name" maxlength="48" placeholder="For example: Play football"><select id="mn-cat" name="cat" aria-label="Kind">${MENU_CATS.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select><button class="btn small good" type="submit">Add</button></div></div>
      <div class="field"><span>Ideas</span>${ideaChoices(has, 'menu-toggle')}</div>
      <button type="button" class="btn primary" data-act="close">Done</button>
    </form>`;
}
export const ideaChoices = (has, act) => MENU_CATS.map(c => `<div class="idea-group"><h3>${c.name}</h3><div class="choices">${MENU_IDEAS.map((m, i) => (m.cat === c.id ? `<button type="button" class="choice plain" data-act="${act}" data-id="${i}" aria-pressed="${!!has(m.name, i)}">${m.name}</button>` : '')).join('')}</div></div>`).join('');

// ---------- the screen ----------
export function unplug(s, ui = {}) {
  const spent = Math.floor((ui.spent || 0) / 60);
  return `<header class="page-h"><p class="date">Real life first</p><h1>Unplug</h1></header>
    ${s.expedition ? expCard(s, ui) : ''}
    ${urgeCard(s)}
    ${bounties(s)}
    ${s.expedition ? '' : expCard(s, ui)}
    ${challenge(s)}
    ${screenCard(s, ui)}
    ${menuCard(s)}
    <p class="page-note">You have spent <b id="spent">${plural(spent, 'minute')}</b> in The System today. Aim for under ${UNPLUG.appGoalMin}. This app is a map, not the place.</p>`;
}

// Slim card for the Quests screen
export function realStrip(s) {
  const c = E.chestInfo(s), y = E.addDays(E.today(), -1);
  const g = s.expedition;
  return `<a class="win strip real ${c.ready || g ? 'sunny' : ''}" href="#unplug">${item(c.opened ? 'chestOpen' : 'chest', 48)}
    <div><b>${g ? 'You are on an expedition' : c.ready ? 'Your daily chest is ready' : 'Real life today'}</b>
      <span class="muted">${g ? 'Tap when you are back.' : c.ready ? 'Tap to open it.' : c.opened ? 'Chest opened. Everything from here is a bonus.' : `${c.count} of ${c.need} for the daily chest. Try: ${E.bountiesFor().find(b => !s.days[E.today()]?.bounties?.[b.id])?.name.replace(/^./, x => x.toLowerCase()) || 'an expedition'}.`}${s.screen.base != null && s.days[y]?.screen == null ? ' Yesterday\'s screen time is not logged yet.' : ''}</span></div>
  </a>`;
}
