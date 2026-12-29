// The World screen: globe, the place you are at, the weekly trek and the passport.
import { PLACES, PLACE_KINDS, PLACE_REWARD, TASK_TEXT } from './data.js';
import * as E from './engine.js';
import { icon, coin } from './art.js';
import { view, lazyView, route } from './places.js';
import { esc, n, statName, shortDate, plural } from './ui.js';

const taskText = t => (t.k.startsWith('stat:') ? `Earn ${t.n} ${statName(t.k.slice(5))} points` : TASK_TEXT[t.k](t.n));
export const kindTag = p => `<span class="tag" style="color:${PLACE_KINDS[p.kind].color}">${PLACE_KINDS[p.kind].name}</span>`;
export const reward = p => PLACE_REWARD.gold + PLACE_REWARD.step * PLACES.indexOf(p);

// done, here (trial running), next (first one still closed) or locked
export function placeStates(s) {
  const nx = E.nextPlace(s), out = {};
  for (const p of PLACES) out[p.id] = s.world.done[p.id] ? 'done' : s.world.at === p.id ? 'here' : p === nx ? 'next' : 'locked';
  return out;
}
// The place to show on cards: where you are, else where you are heading, else the last one
export const nowPlace = s => E.placeOf(s.world.at) || E.nextPlace(s) || PLACES[PLACES.length - 1];

function tasks(s) {
  return `<ul class="tasks" role="list">${E.trial(s).map(t => `<li class="${t.done ? 'ok' : ''}">
    <span class="tick">${icon('check')}</span>
    <div><span>${taskText(t)}</span><div class="bar thin"><i style="width:${(t.have / t.n) * 100}%"></i></div></div>
    <b class="num">${n(t.have)}/${n(t.n)}</b></li>`).join('')}</ul>`;
}

function hereCard(s) {
  const p = nowPlace(s);
  const st = placeStates(s)[p.id];
  const i = PLACES.indexOf(p) + 1;
  if (st === 'here') return `<section class="win place">
      <div class="scene-box">${view(p.id, { label: p.name })}</div>
      <p class="kicker">Stop ${i} of ${PLACES.length}</p>
      <h2>${esc(p.name)}</h2>
      <p class="where">${esc(p.where)} ${kindTag(p)}</p>
      <p class="fact">${esc(p.fact)}</p>
      <h3>Your quests here</h3>
      ${tasks(s)}
      <p class="note">Finish all three to stamp your passport and earn ${coin(16)} ${n(reward(p))} Gold. Counting started when you arrived.</p>
    </section>`;
  if (st === 'done') return `<section class="win place good">
      <div class="scene-box">${view(p.id, { label: p.name })}</div>
      <h2>You have seen it all</h2>
      <p class="fact">All ${PLACES.length} stops are stamped, from Stonehenge to Atlantis. New treks still start every Monday.</p>
    </section>`;
  const L = E.levelInfo(s.xp);
  const away = p.level - L.level;
  return `<section class="win place">
      <div class="scene-box">${view(p.id, { dim: true, label: `${p.name}, still in the dark` })}<span class="lock-tag">${icon('lock')}Opens at level ${p.level}</span></div>
      <p class="kicker">Next stop</p>
      <h2>${esc(p.name)}</h2>
      <p class="where">${esc(p.where)} ${kindTag(p)}</p>
      <p class="fact">You are level ${L.level}. ${away === 1 ? `Earn ${n(L.need - L.into)} more XP and the road opens.` : `${away} more levels and the road opens.`} Quests, focus and time offline all bring it closer.</p>
    </section>`;
}

export function trekCard(s) {
  const r = E.trekOf(s);
  if (!r) return '';
  const share = E.trekShare(s), km = E.trekKm(s), days = E.trekDaysLeft();
  return `<section class="win trek ${s.trek.won ? 'good' : ''}">
      <div class="scene-box">${route(r.id, share)}</div>
      <div class="win-h">${icon('map')}<h2>${esc(r.name)}</h2><span class="tag ${s.trek.won ? 'green' : 'amber'}">${s.trek.won ? 'Finished' : `${plural(days, 'day')} left`}</span></div>
      <p class="trek-km"><b class="num">${n(km)}</b> of ${n(r.km)} km</p>
      <p class="note">${esc(r.about)} ${s.trek.won
        ? `You made it and earned ${n(s.trek.gold)} Gold. The next trek starts on Monday.`
        : 'Everything you do this week moves you along the route. Clearing about 70% of your quests gets you to the end.'}</p>
      ${s.trophies.length ? `<p class="note">Treks finished so far: <b style="color:var(--gold)">${s.trophies.length}</b></p>` : ''}
    </section>`;
}

export function world(s, ui = {}) {
  const st = placeStates(s);
  // Visited, current and the next few; the rest waits behind a button
  const cut = PLACES.findIndex(p => st[p.id] !== 'done') + 7;
  const shown = ui.allStops || !st[PLACES[cut]?.id] || PLACES.length - cut < 4 ? PLACES : PLACES.slice(0, cut);
  const done = Object.keys(s.world.done).length;
  const here = nowPlace(s);
  return `<header class="page-h"><p class="date">${done ? `${plural(done, 'place')} visited, ${PLACES.length - done} to go` : 'Your journey begins'}</p><h1>World</h1></header>
    <section class="globe-box">
      <canvas id="globe" tabindex="0" role="img" aria-label="Globe with ${PLACES.length} places. You are ${st[here.id] === 'here' ? 'at' : 'heading to'} ${esc(here.name)}. Use the arrow keys to turn it. Every place is also listed below."></canvas>
      <div class="globe-foot">
        <div class="key">${Object.values(PLACE_KINDS).map(k => `<span><i style="background:${k.color}"></i>${k.name}</span>`).join('')}</div>
        <div class="globe-zoom"><button class="icon-btn" data-act="zoom" data-id="1.5" aria-label="Zoom in">${icon('plus')}</button><button class="icon-btn" data-act="zoom" data-id="0.667" aria-label="Zoom out">${icon('minus')}</button><button class="icon-btn" data-act="globe-here" data-id="${here.id}" aria-label="Back to ${esc(here.name)}">${icon('pin')}</button></div>
      </div>
    </section>
    ${hereCard(s)}
    ${trekCard(s)}
    <section class="win">
      <div class="win-h">${icon('star')}<h2>Passport</h2><span class="tag gold">${done} of ${PLACES.length}</span></div>
      <p class="note" style="margin-bottom:12px">Places open in order as you level up. Tap one to look closer.</p>
      <div class="passport">${shown.map(p => {
        const x = st[p.id];
        const sub = { done: 'Visited', here: 'You are here', next: E.placeOpen(s, p) ? 'Next stop' : `Next, level ${p.level}`, locked: `Level ${p.level}` }[x];
        return `<button class="stop ${x}" data-act="place" data-id="${p.id}" style="--kc:${PLACE_KINDS[p.kind].color}">
          <span class="pic">${lazyView(p.id, x === 'locked' || x === 'next')}${x === 'done' ? `<span class="stamp">${icon('check')}</span>` : ''}</span>
          <b>${esc(p.name)}</b><span class="sub">${sub}</span></button>`;
      }).join('')}</div>
      ${shown.length < PLACES.length ? `<button class="btn wide" data-act="all-stops">Show all ${PLACES.length} places</button>` : ''}
    </section>`;
}

export function placeSheet(s, id) {
  const p = E.placeOf(id);
  const st = placeStates(s)[id];
  const seen = st === 'done' || st === 'here';
  return `<div class="stack place">
    <div class="scene-box">${view(p.id, { dim: !seen, label: p.name })}${seen ? '' : `<span class="lock-tag">${icon('lock')}Opens at level ${p.level}</span>`}</div>
    <div class="sheet-h"><h2>${esc(p.name)}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>
    <p class="where">${esc(p.where)} ${kindTag(p)}</p>
    <p class="fact">${esc(p.fact)}</p>
    ${st === 'done' ? `<p class="note">You finished this stop on ${shortDate(s.world.done[id])}.</p>` : ''}
    ${st === 'here' ? `<h3>Your quests here</h3>${tasks(s)}` : ''}
    ${st === 'next' || st === 'locked' ? `<h3>Quests waiting here</h3><ul class="tasks waiting" role="list">${p.trial.map(t => `<li><span class="tick"></span><div><span>${taskText(t)}</span></div></li>`).join('')}</ul>` : ''}
    <button class="btn" data-act="close">Close</button>
  </div>`;
}

// Slim card for the Quests screen
export function journeyStrip(s) {
  const p = nowPlace(s), st = placeStates(s)[p.id], r = E.trekOf(s);
  const list = st === 'here' ? E.trial(s) : [];
  const ok = list.filter(t => t.done).length;
  const next = list.find(t => !t.done);
  const L = E.levelInfo(s.xp);
  return `<a class="win strip journey" href="#world">
    ${view(p.id, { dim: st !== 'here' && st !== 'done', label: '' })}
    <div><b>${esc(p.name)}</b>
      <span class="muted">${st === 'here' ? `${ok} of ${list.length} done${next ? `. Next: ${taskText(next).replace(/^./, c => c.toLowerCase())} (${n(next.have)}/${n(next.n)})` : ''}` : st === 'done' ? 'Every stop is stamped' : `Opens at level ${p.level}. You are level ${L.level}.`}</span>
      ${r ? `<span class="trek-line">${icon('map')}<span class="bar thin"><i style="width:${E.trekShare(s) * 100}%"></i></span><span class="num">${s.trek.won ? 'Trek done' : `${n(E.trekKm(s))} / ${n(r.km)} km`}</span></span>` : ''}</div>
  </a>`;
}

export const postcard = (id, cap = '') => `<figure class="postcard">${view(id, { label: E.placeOf(id)?.name || '' })}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
export const trekArt = id => `<div class="postcard wide">${route(id, 1)}</div>`;
