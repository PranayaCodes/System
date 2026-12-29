// The People screen: your circle around the fire, phone-free hangouts, five
// days of connection, and friends on the website. No feed and no counts to compare.
import { PEOPLE, REACH, RHYTHMS, LAST_SEEN, CLOTHS, EMBLEMS, OPENERS, QUESTIONS, HANG_REPORTS, ACT_KINDS, CHEERS, TEAM_QUESTS, PLAN_IDEAS, PLACES, TITLES } from './data.js';
import * as E from './engine.js';
import { icon, item, gadget, badge, banner } from './art.js';
import { NAMED } from './hearth.js';
import { showCode } from './friends.js';
import { esc, n, clock, dur, plural, shortDate } from './ui.js';

const sheetHead = t => `<div class="sheet-h"><h2>${t}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div>`;
const cap = t => t.replace(/^./, c => c.toUpperCase());
const flag = (p, size = 36) => banner(p.cloth, p.emblem, size);

export function ago(p) {
  const d = E.sinceDays(p);
  if (d == null) return 'a while ago';
  if (d === 0) return 'today';
  if (d === 1) return 'yesterday';
  const t = d < 14 ? `${d} days ago` : d < 60 ? `${Math.round(d / 7)} weeks ago` : `${Math.round(d / 30)} months ago`;
  return p.rough ? `about ${t}` : t;
}
const lastLine = p => (E.sinceDays(p) == null ? 'Not in touch yet since you added them' : `${p.by && !p.rough ? REACH.find(r => r.id === p.by)?.did || 'Last in touch' : 'Last in touch'} ${ago(p)}`);

// ---------- a hangout in progress ----------
export function hangCard(s) {
  const g = s.hang;
  if (!g) return '';
  return `<section class="win good exp on hang">
      <div class="win-h">${icon('flame')}<h2>Together now</h2></div>
      <p class="exp-act">With ${esc(E.hangWho(s))}</p>
      <div class="timer"><b class="num" id="hang-time" role="timer">${clock(E.hangMs(s))}</b></div>
      <p class="note">Every phone in the middle of the table, face down. This one too: the clock keeps going with the screen off.</p>
      <button class="btn primary wide" data-act="hang-end">${icon('check')}We're done</button>
    </section>`;
}

// ---------- your circle ----------
function personCard(s, p) {
  const rec = E.reachToday(s, p.id), rank = rec ? REACH.findIndex(r => r.id === rec.how) : -1;
  return `<div class="person">
      ${flag(p, 54)}
      <div><b>${esc(p.name)}</b><span>${lastLine(p)}.${p.mins >= 30 ? ` ${dur(p.mins)} together with the phones away.` : ''}</span>
        ${p.note ? `<p><span>Ask about:</span> ${esc(p.note)}</p>` : ''}</div>
      <button class="icon-btn" data-act="person-edit" data-id="${p.id}" aria-label="Edit ${esc(p.name)}">${icon('edit')}</button>
      ${rec ? `<div class="said">${icon('check')}<span>${REACH[rank].did} today</span>${rec.hang ? '' : `<button class="link-btn inline" data-act="reach-undo" data-id="${p.id}">Undo</button>`}</div>` : ''}
      <div class="reach">${REACH.map((r, i) => (i > rank ? `<button class="btn small ${r.id === 'met' ? 'good' : ''}" data-act="reach" data-id="${p.id}" data-how="${r.id}" aria-label="${r.did}${r.id === 'wrote' ? ' to' : r.id === 'talked' ? ' with' : ''} ${esc(p.name)} today">${r.name}</button>` : '')).join('')}</div>
      ${rec ? '' : `<button class="btn small wide" data-act="write" data-id="${p.id}">${icon('chat')}Help me write to ${esc(p.name)}</button>`}
    </div>`;
}
const nudge = s => {
  const due = s.people.filter(p => E.isDue(p) && !E.reachToday(s, p.id)).sort((a, b) => E.drift(b) - E.drift(a));
  return due[0] || null;
};
function circleCard(s, ui) {
  const l = s.people, pick = E.personOf(s, ui.person) || nudge(s) || l[l.length - 1];
  return `<section class="win hearth">
      <div class="win-h">${icon('people')}<h2>Your circle</h2>${l.length ? `<span class="tag gold">${plural(l.length, 'person', 'people')}</span>` : ''}</div>
      <div class="hearth-box" id="hearth"><canvas aria-hidden="true"></canvas>
        ${l.map(p => `<button class="hpin ${p === pick ? 'on' : ''}" data-act="person" data-pin="${p.id}" data-id="${p.id}" aria-pressed="${p === pick}" aria-label="${esc(p.name)}, last in touch ${ago(p)}">${flag(p)}${l.length <= NAMED ? `<i>${esc(p.name)}</i>` : ''}</button>`).join('')}
      </div>
      ${pick ? personCard(s, pick) : '<p class="lead">A fire with nobody around it yet. Who do you want to keep close? Family, old friends, the people you keep meaning to call.</p>'}
      ${l.length < PEOPLE.max ? `<button class="btn ${l.length ? '' : 'primary'} wide" data-act="person-new">${icon('plus')}${l.length ? 'Add someone' : 'Add the first person'}</button>` : ''}
      <p class="note">${l.length ? 'People you were in touch with lately stand by the fire. The longer it has been, the further out they are.' : `Up to ${PEOPLE.max} people. It stays small on purpose.`} Only you can see this.</p>
    </section>`;
}

// ---------- hangouts ----------
function hangoutCard(s) {
  if (s.hang) return '';
  const w = E.weekOf(s), left = PEOPLE.week - w.people;
  return `<section class="win">
      <div class="win-h">${icon('hand')}<h2>Phone-free hangout</h2></div>
      <div class="goal-row">${item('camp', 34)}<div>
        <div class="goal-top"><b>This week</b><span class="${left <= 0 ? 'met' : ''}">${left <= 0 ? icon('check') : ''}<b class="num">${n(w.people)}</b> of ${PEOPLE.week} min</span></div>
        <div class="bar amber" role="progressbar" aria-label="Phone-free minutes with people this week" aria-valuemin="0" aria-valuemax="${PEOPLE.week}" aria-valuenow="${Math.min(w.people, PEOPLE.week)}"><i style="width:${Math.min(100, w.people / PEOPLE.week * 100)}%"></i></div></div></div>
      <p>Everyone puts their phone in the middle of the table. Start the clock, then forget about it.</p>
      <button class="btn good wide gap" data-act="hang-new">${icon('flame')}Start a hangout</button>
    </section>`;
}
export const newHang = (o = {}) => ({ ids: [], others: 0, plan: '', q: Math.floor(Math.random() * QUESTIONS.length), ...o });
export function hangSheet(s, d) {
  return `<div class="stack">${sheetHead('Who are you with?')}
      ${s.people.length ? `<div class="who" role="group" aria-label="People from your circle">${s.people.map(p => `<button type="button" class="choice" data-act="hg" data-id="${p.id}" aria-pressed="${d.ids.includes(p.id)}">${flag(p, 27)}<span>${esc(p.name)}</span></button>`).join('')}</div>` : ''}
      <div class="field"><span>${s.people.length ? 'Anyone else?' : 'How many people?'}</span><div class="step"><button type="button" class="icon-btn" data-act="hg-n" data-id="-1" aria-label="One less" ${d.others ? '' : 'disabled'}>${icon('minus')}</button><b class="num" aria-live="polite">${d.others}</b><button type="button" class="icon-btn" data-act="hg-n" data-id="1" aria-label="One more">${icon('plus')}</button></div></div>
      <div class="ask-card"><span>Take one question with you</span><p>${QUESTIONS[d.q % QUESTIONS.length]}</p><button type="button" class="link-btn inline" data-act="hg-q">Another one</button></div>
      <button type="button" class="btn primary" data-act="hang-go" ${d.ids.length || d.others ? '' : 'disabled'}>${icon('flame')}Phones away, start</button>
    </div>`;
}
export function hangEndSheet(s) {
  const m = E.hangMinutes(s);
  if (m < PEOPLE.hangMinMin) return `<div class="stack">${sheetHead('Done already?')}
      <p>Hangouts count from ${PEOPLE.hangMinMin} minutes. You are at ${plural(m, 'minute')}.</p>
      <button class="btn primary" data-act="close">Keep going</button>
      <button class="btn" data-act="hang-drop">End it here</button></div>`;
  return `<form data-form="hang">${sheetHead('How was it?')}
      <p>${dur(m)} with ${esc(E.hangWho(s))}.</p>
      <div class="field"><span>And the phones?</span><div class="rules" role="group">${HANG_REPORTS.map((r, i) => `<label class="choice radio"><input type="radio" name="report" value="${r.id}" ${i ? '' : 'checked'}><b>${r.name}</b></label>`).join('')}</div><small>Your own word is enough. Nobody can check, and nobody will.</small></div>
      <label class="field"><span>What do you want to remember?</span><textarea id="hang-note" name="note" rows="2" maxlength="200" placeholder="Something someone said, or what you laughed about"></textarea><small>Optional. Only you can see it.</small></label>
      <details class="past"><summary>Forgot to stop the clock?</summary><label class="field"><span>It was really about</span><div class="hm"><label><input type="number" id="hang-min" name="min" min="1" max="${m}" inputmode="numeric" placeholder="${m}"><span>min</span></label></div></label></details>
      <button class="btn primary" type="submit">${icon('check')}Save</button>
    </form>`;
}

// ---------- five days of connection ----------
function fiveCard(s) {
  const f = s.five, kind = id => ACT_KINDS.find(k => k.id === id).name;
  const doneToday = !!s.days[E.today()]?.act;
  if (!f) return `<section class="win rare">
      <div class="win-h">${icon('heart')}<h2>Five-day connection</h2></div>
      <p>One small act a day for five days: say thank you, offer support, or ask for help. Missing a day is fine. You carry on where you were.</p>
      ${s.fives ? `<p class="note">Finished ${s.fives === 1 ? 'once' : `${s.fives} times`} so far.</p>` : ''}
      <button class="btn wide" data-act="five-start">${icon('heart')}${doneToday ? 'Start again' : 'Start the five days'}</button>
    </section>`;
  const at = f.log.length;
  return `<section class="win rare">
      <div class="win-h">${icon('heart')}<h2>Five-day connection</h2></div>
      <div class="days5" role="img" aria-label="${at} of 5 days done">${Array.from({ length: 5 }, (_, i) => `<i class="${i < at ? 'kept' : i === at && !doneToday ? 'today' : ''}">${i < at ? icon('check') : i + 1}</i>`).join('')}</div>
      ${doneToday ? `<p>Done for today. ${at < 5 ? `Day ${at + 1} waits until tomorrow.` : ''}</p>`
        : `<p class="note pick-one">Pick the one that fits your day.</p><ul class="bounties acts" role="list">${E.actsFor().map(a => `<li><div><span class="side-g">${kind(a.kind)}</span><b>${a.name}</b></div><button class="btn small good" data-act="act" data-id="${a.id}" aria-label="Done: ${a.name}">Done</button></li>`).join('')}</ul>`}
    </section>`;
}

function meetsCard(s) {
  if (!s.meets.length) return '';
  const l = s.meets.slice(0, 12);
  return `<section class="win"><div class="win-h">${icon('review')}<h2>Worth remembering</h2></div>
      <p class="meet-sum"><b class="num">${dur(s.hangMinutes)}</b> with people, phones away.</p>
      <ul class="meets" role="list">${l.map(m => `<li><b>${esc(cap(m.who))}</b><span>${shortDate(m.k)}, ${dur(m.min)}</span>${m.note ? `<p>${esc(m.note)}</p>` : ''}</li>`).join('')}</ul>
    </section>`;
}

// ---------- friends ----------
const whenOf = v => new Date(v);
const isPast = pl => whenOf(pl.when).getTime() + 2 * 36e5 < Date.now();
export function whenText(v) {
  const d = whenOf(v), k = E.keyOf(d), t = E.today(), time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${k === t ? 'Today' : k === E.addDays(t, 1) ? 'Tomorrow' : shortDate(k)} at ${time}`;
}
const cheerOf = id => CHEERS.find(c => c.id === id);
const fresh = c => c && Date.now() - c.at < 3 * 864e5 && cheerOf(c.kind);
const placeName = id => PLACES.find(p => p.id === id)?.name;
const rankOk = r => (['E', 'D', 'C', 'B', 'A', 'S'].includes(r) ? r : 'E');
const teamNow = l => (l.team && l.team.week === E.weekStart(E.today()) && E.teamQuestOf(l.team.kind) ? l.team : null);
export const teamSum = (s, t) => (t.me == null ? 0 : Math.max(t.me, E.teamPart(s, t.kind))) + (t.them || 0);
export const teamDone = (s, l) => { const t = teamNow(l); return !!t && t.me != null && t.them != null && teamSum(s, t) >= E.teamQuestOf(t.kind).goal; };

// What needs an answer from you
export const waiting = list => (list || []).filter(l => (l.state === 'asked' && !l.mine) || (l.plan && !l.plan.mine && l.plan.state === 'asked' && !isPast(l.plan))).length;

function friendLine(s, l) {
  const c = l.card || {}, t = teamNow(l);
  const bits = [];
  if (l.plan && l.plan.state === 'asked' && !l.plan.mine && !isPast(l.plan)) bits.push(`<span class="hot">Wants to meet: ${esc(l.plan.what.toLowerCase())}</span>`);
  else if (fresh(l.cheer)) bits.push(`<span class="hot">Says: ${cheerOf(l.cheer.kind).name}</span>`);
  else if (t && teamDone(s, l) && !E.teamPaid(s, l.pair)) bits.push('<span class="hot">Team quest finished. Take your reward.</span>');
  else if (t) bits.push(`<span>${E.teamQuestOf(t.kind).name}: ${t.me == null ? 'waiting for you to join' : `${Math.min(100, Math.floor(teamSum(s, t) / E.teamQuestOf(t.kind).goal * 100))}%`}</span>`);
  if (!bits.length) bits.push(`<span>Level ${c.level || 1}${placeName(c.place) ? `, at ${esc(placeName(c.place))}` : ''}</span>`);
  return `<li><button data-act="friend" data-id="${l.pair}">${badge(rankOk(c.rank), 40)}<span><b>${esc(l.name)}</b>${bits.join('')}</span>${icon('play')}</button></li>`;
}
function friendsCard(s, net) {
  const head = extra => `<div class="win-h">${icon('share')}<h2>Friends in The System</h2>${extra || ''}</div>`;
  const invite = net.join ? `<p class="ask-in"><b>You have an invite.</b> ${net.mode === 'guest' ? 'Sign in to answer it.' : 'Turn on friends to answer it.'}</p>` : '';
  if (net.mode === 'none') return `<section class="win">${head()}
      <p>On the website version you can add friends with an invite code: cheer each other on, share a weekly team quest, and plan when to meet. It is not switched on here. Your circle, hangouts and the five days all work without it.</p></section>`;
  if (net.mode === 'guest') return `<section class="win">${head()}${invite}
      <p>Sign in to add friends with an invite code: cheer each other on, share a weekly team quest, and plan when to meet.</p>${net.google}</section>`;
  if (!s.share.on) return `<section class="win">${head()}${invite}
      <p>Add people you already know with an invite code. You can cheer each other on, share a weekly team quest, and plan when to meet.</p>
      <p class="note">Friends will see your name, level, rank, title and world stop, and your active minutes if you want. Never your notes, circle, screen time or location. There is no feed and no public profile.</p>
      <label class="check-line"><input type="checkbox" id="fr-active" ${s.share.active ? 'checked' : ''}><span><b>Show my active minutes this week</b></span></label>
      ${net.error ? `<p class="auth-error" role="alert">${esc(net.error)}</p>` : ''}
      <button class="btn primary wide" data-act="fr-on" ${net.busy ? 'disabled' : ''}>${icon('people')}${net.busy ? 'One moment' : 'Turn on friends'}</button></section>`;
  const list = net.list || [], asks = list.filter(l => l.state === 'asked' && !l.mine), out = list.filter(l => l.state === 'asked' && l.mine), on = list.filter(l => l.state === 'on');
  return `<section class="win">${head(`<button class="icon-btn ${net.busy ? 'spin' : ''}" data-act="fr-refresh" aria-label="Refresh" ${net.busy ? 'disabled' : ''}>${icon('refresh')}</button>`)}
      ${net.error ? `<p class="auth-error" role="alert">${esc(net.error)}</p>` : ''}
      ${asks.map(l => `<div class="ask-in"><p><b>${esc(l.name)}</b> has your invite code and wants to be friends.</p><div class="row"><button class="btn small good" data-act="fr-yes" data-id="${l.pair}">${icon('check')}Accept</button><button class="btn small" data-act="fr-no" data-id="${l.pair}">Decline</button></div></div>`).join('')}
      ${on.length ? `<ul class="friends" role="list">${on.map(l => friendLine(s, l)).join('')}</ul>` : net.list ? `<p class="lead">${asks.length ? '' : 'Nobody here yet. Send your code to someone you would like to see more often.'}</p>` : `<p class="note">${net.busy ? 'Looking for your friends' : ''}</p>`}
      ${out.map(l => `<p class="note out">Waiting for ${esc(l.name)} to say yes. <button class="link-btn inline" data-act="fr-no" data-id="${l.pair}">Take it back</button></p>`).join('')}
      <div class="code-box"><div><span>Your invite code</span><b class="num">${s.share.code ? showCode(s.share.code) : ''}</b></div><button class="btn small" data-act="fr-share">${icon('share')}Send it</button></div>
      <div class="actions"><button class="btn ${on.length ? '' : 'primary'}" data-act="fr-add">${icon('plus')}I have a code</button><button class="btn" data-act="fr-set">${icon('gear')}What friends see</button></div>
    </section>`;
}
export const addSheet = d => `<form data-form="friend">${sheetHead('Add a friend')}
      <label class="field"><span>Their invite code</span><input type="text" id="fr-code" name="code" class="code-in" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" required value="${esc(d.code ? showCode(d.code) : '')}" placeholder="ABCD-EFGH"><small>They see your name and have to say yes.</small></label>
      ${d.msg ? `<p class="auth-error" role="alert">${esc(d.msg)}</p>` : ''}
      <button class="btn primary" type="submit" ${d.busy ? 'disabled' : ''}>${icon('people')}${d.busy ? 'Looking' : 'Send request'}</button>
    </form>`;
export const shareSheet = (s, card) => `<div class="stack">${sheetHead('What friends see')}
      <dl class="facts">${[['Name', esc(card.name)], ['Level', card.level], ['Rank', card.rank], ['World stop', esc(placeName(card.place) || 'None yet')], ['Title', esc(TITLES.find(t => t.id === card.title)?.name || 'None yet')], ['Active minutes this week', card.active == null ? 'Hidden' : n(card.active)]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <p class="note">That is everything. Your notes, circle, map, screen time and location are never shared.</p>
      <label class="check-line"><input type="checkbox" id="fr-active" data-act="fr-active" ${s.share.active ? 'checked' : ''}><span><b>Show my active minutes this week</b></span></label>
      <hr>
      <button type="button" class="btn small" data-act="fr-code">${icon('refresh')}Get a new code</button>
      <p class="note">Your old code stops working. Friends you already have stay.</p>
      <button type="button" class="btn small danger" data-act="fr-off">${icon('door')}Turn off friends</button>
      <p class="note">Removes your card, your code and every friendship.</p>
    </div>`;

export function friendSheet(s, l) {
  const c = l.card || {}, t = teamNow(l), pl = l.plan, sent = E.cheeredToday(s, l.pair);
  const first = esc(l.name.split(' ')[0]);
  const plan = !pl || pl.state === 'no' ? `${pl ? `<p class="note">${pl.mine ? `${first} can't make it this time.` : 'You said this one does not work.'}</p>` : ''}<button type="button" class="btn good wide" data-act="plan-new" data-id="${l.pair}">${icon('calendar')}Plan to meet</button>`
    : `<div class="plan-box ${pl.state === 'yes' ? 'yes' : ''}"><b>${esc(pl.what)}</b><span>${esc(whenText(pl.when))}${pl.where ? `, ${esc(pl.where)}` : ''}</span>
        ${isPast(pl) ? `<p>Did you meet?</p><div class="row"><button type="button" class="btn small good" data-act="plan-met" data-id="${l.pair}">${icon('check')}We met</button><button type="button" class="btn small" data-act="plan-clear" data-id="${l.pair}">Not this time</button></div>`
          : pl.state === 'yes' ? `<p>It's on. See you there.</p><div class="row"><button type="button" class="btn small good" data-act="plan-hang" data-id="${l.pair}">${icon('flame')}Start the hangout</button><button type="button" class="link-btn inline" data-act="plan-clear" data-id="${l.pair}">Call it off</button></div>`
          : pl.mine ? `<p>Waiting for ${first} to answer.</p><button type="button" class="link-btn inline" data-act="plan-clear" data-id="${l.pair}">Take it back</button>`
          : `<div class="row"><button type="button" class="btn small good" data-act="plan-yes" data-id="${l.pair}">${icon('check')}I'm in</button><button type="button" class="btn small" data-act="plan-new" data-id="${l.pair}">Another time</button><button type="button" class="link-btn inline" data-act="plan-no" data-id="${l.pair}">Can't make it</button></div>`}</div>`;
  const q = t && E.teamQuestOf(t.kind), sum = t ? teamSum(s, t) : 0, me = t && t.me != null ? Math.max(t.me, E.teamPart(s, t.kind)) : 0;
  const team = !t ? `<p>Pick a goal for this week. What you both do adds up.</p><div class="rules">${TEAM_QUESTS.map(x => `<button type="button" class="choice team" data-act="team-go" data-id="${l.pair}" data-kind="${x.id}">${item(x.art, 28)}<span><b>${x.name}</b><span>${x.about}</span></span></button>`).join('')}</div>`
    : `<div class="team-box"><b>${q.name}</b>
        <div class="bar duo" role="progressbar" aria-label="${q.name}" aria-valuemin="0" aria-valuemax="${q.goal}" aria-valuenow="${Math.min(sum, q.goal)}"><i style="width:${Math.min(100, me / q.goal * 100)}%"></i><i class="b" style="width:${Math.min(100 - Math.min(100, me / q.goal * 100), (t.them || 0) / q.goal * 100)}%"></i></div>
        <div class="duo-key"><span><i></i>You ${t.me == null ? '' : n(me)}</span><span><i class="b"></i>${first} ${t.them == null ? 'not joined yet' : n(t.them)}</span><span class="num">${n(sum)} of ${q.goal}</span></div>
        ${t.me == null ? `<button type="button" class="btn good" data-act="team-join" data-id="${l.pair}">${icon('people')}Join in</button>` : E.teamPaid(s, l.pair) ? '<p class="note">Finished. The next one starts on Monday.</p>' : teamDone(s, l) ? `<button type="button" class="btn primary" data-act="team-claim" data-id="${l.pair}">${icon('crown')}Take your reward</button>` : `<p class="note">Your part is added whenever you open this screen. +${PEOPLE.teamXp} XP and +${PEOPLE.teamGold} Gold each.</p>`}</div>`;
  return `<div class="stack friend">${sheetHead(esc(l.name))}
      <div class="fr-top">${badge(rankOk(c.rank), 62)}<div><b>Level ${c.level || 1}</b><span>${[TITLES.find(x => x.id === c.title)?.name, placeName(c.place) && `at ${placeName(c.place)}`].filter(Boolean).map(esc).join(', ') || 'Just started'}</span>${c.active != null && c.week === E.weekStart(E.today()) ? `<span>${n(c.active)} active minutes this week</span>` : ''}</div></div>
      ${fresh(l.cheer) ? `<p class="says">${item(cheerOf(l.cheer.kind).ic, 26)}<span>${first} says: <b>${cheerOf(l.cheer.kind).name}</b></span></p>` : ''}
      <div class="field"><span>${sent ? `You sent: ${cheerOf(sent)?.name || 'a cheer'}` : 'Send a cheer'}</span>${sent ? '<small>One a day is enough. The next one can wait until tomorrow.</small>' : `<div class="cheers" role="group">${CHEERS.map(x => `<button type="button" class="choice" data-act="cheer" data-id="${l.pair}" data-kind="${x.id}">${item(x.ic, 26)}<span>${x.name}</span></button>`).join('')}</div>`}</div>
      <div class="field"><span>See each other</span>${plan}</div>
      <div class="field"><span>Team quest</span>${team}</div>
      <div class="row foot">${s.people.some(p => p.uid === l.uid) ? '' : s.people.length < PEOPLE.max ? `<button type="button" class="btn small" data-act="fr-circle" data-id="${l.pair}">${icon('plus')}Add to my circle</button>` : ''}<button type="button" class="link-btn inline" data-act="fr-end" data-id="${l.pair}">Remove ${first}</button></div>
    </div>`;
}
const pad = v => String(v).padStart(2, '0');
export function newPlan(l) { const d = new Date(Date.now() + 864e5); return { pair: l.pair, name: l.name, what: PLAN_IDEAS[0], date: `${E.keyOf(d)}`, time: `${pad(17)}:30`, where: '', msg: '' }; }
export function planSheet(d) {
  return `<form data-form="plan">${sheetHead(`Meet ${esc(d.name)}`)}
      <div class="field"><span>What do you want to do?</span><div class="choices" role="group">${PLAN_IDEAS.map(x => `<button type="button" class="choice plain" data-act="pl" data-id="${x}" aria-pressed="${d.what === x}">${x}</button>`).join('')}</div>
      <input type="text" id="pl-what" name="what" maxlength="60" required value="${esc(d.what)}" aria-label="Plan"></div>
      <div class="field two"><label class="field"><span>Day</span><input type="date" id="pl-date" name="date" required min="${E.today()}" value="${d.date}"></label><label class="field"><span>Time</span><input type="time" id="pl-time" name="time" required value="${d.time}"></label></div>
      <label class="field"><span>Where?</span><input type="text" id="pl-where" name="where" maxlength="60" value="${esc(d.where)}" placeholder="Optional"></label>
      ${d.msg ? `<p class="auth-error" role="alert">${esc(d.msg)}</p>` : ''}
      <button class="btn primary" type="submit" ${d.busy ? 'disabled' : ''}>${icon('calendar')}${d.busy ? 'Sending' : 'Send the plan'}</button>
      <p class="note">Only the two of you see it. ${esc(d.name)} can say yes, or suggest another time.</p>
    </form>`;
}

// ---------- sheets: a person ----------
export const newPerson = (s, o = {}) => ({ id: null, name: '', emblem: EMBLEMS[(s.people.length * 5) % EMBLEMS.length][0], cloth: s.people.length % CLOTHS.length, every: 14, seen: 'now', note: '', uid: '', ...o });
export function personSheet(d) {
  const pick = (g, id, on, body, cls = '', label = '') => `<button type="button" class="choice ${cls}" data-act="ps" data-group="${g}" data-id="${id}" aria-pressed="${on}" ${label ? `aria-label="${label}"` : ''}>${body}</button>`;
  return `<form data-form="person">${sheetHead(d.id ? 'Edit' : 'Add someone')}
      <div class="ps-top">${flag(d, 72)}<label class="field"><span>Name</span><input type="text" id="ps-name" name="name" maxlength="24" required value="${esc(d.name)}" placeholder="What you call them"></label></div>
      <div class="field"><span>Their emblem</span><div class="emblems" role="group">${EMBLEMS.map(([id, name]) => pick('emblem', id, d.emblem === id, item(id, 26), '', name)).join('')}</div></div>
      <div class="field"><span>Colour</span><div class="cloths" role="group">${CLOTHS.map((c, i) => pick('cloth', i, d.cloth === i, `<i style="background:${c[0]};box-shadow:inset 0 0 0 4px ${c[2]}"></i>`, '', `Colour ${i + 1}`)).join('')}</div></div>
      <div class="field"><span>How often would you like to be in touch?</span><div class="choices" role="group">${RHYTHMS.map(r => pick('every', r.days, d.every === r.days, r.name)).join('')}</div></div>
      ${d.id ? '' : `<div class="field"><span>When were you last in touch?</span><div class="choices" role="group">${LAST_SEEN.map(l => pick('seen', l.id, d.seen === l.id, l.name)).join('')}</div></div>`}
      <label class="field"><span>Ask about next time</span><input type="text" id="ps-note" name="note" maxlength="140" value="${esc(d.note)}" placeholder="Optional: her new job, his exam, the garden"></label>
      <button class="btn primary" type="submit">${icon('check')}${d.id ? 'Save changes' : 'Add to my circle'}</button>
      ${d.id ? `<button type="button" class="btn danger" data-act="person-del" data-id="${d.id}">${icon('trash')}Remove from my circle</button>` : ''}
    </form>`;
}
export function writeSheet(p, d) {
  return `<div class="stack">${sheetHead(`Write to ${esc(p.name)}`)}
      <p class="note">People tend to underestimate how much a message like this is appreciated, most of all when it comes out of the blue.</p>
      <label class="field"><span>Make it yours</span><textarea id="wr-text" rows="3" maxlength="400">${esc(d.text)}</textarea></label>
      <button type="button" class="link-btn inline" data-act="wr-next">Another idea</button>
      <button type="button" class="btn primary" data-act="wr-send" data-id="${p.id}">${icon('share')}Send it from my phone</button>
      <button type="button" class="btn" data-act="wr-copy" data-id="${p.id}">${icon('copy')}Copy it</button>
      <p class="note">It opens in your own messaging app. The System never sends anything for you.</p>
    </div>`;
}
export const opener = i => OPENERS[((i % OPENERS.length) + OPENERS.length) % OPENERS.length];

// ---------- the screen ----------
const plans = net => (net.list || []).filter(l => l.plan && l.plan.state === 'yes').sort((a, b) => a.plan.when.localeCompare(b.plan.when));
function planCard(l) {
  return `<button class="win good plan-row" data-act="friend" data-id="${l.pair}">${item('camp', 40)}<span><b>${isPast(l.plan) ? `Did you meet ${esc(l.name)}?` : esc(l.plan.what)}</b><span>${isPast(l.plan) ? esc(l.plan.what) : `${esc(whenText(l.plan.when))}${l.plan.where ? `, ${esc(l.plan.where)}` : ''}, with ${esc(l.name)}`}</span></span>${icon('play')}</button>`;
}
export function people(s, ui = {}) {
  const net = ui.net || { mode: 'none' };
  return `<header class="page-h"><p class="date">The ones who matter</p><h1>People</h1></header>
    ${hangCard(s)}
    ${plans(net).map(planCard).join('')}
    ${circleCard(s, ui)}
    ${hangoutCard(s)}
    ${fiveCard(s)}
    ${friendsCard(s, net)}
    ${meetsCard(s)}`;
}

// Slim card on Quests, only when there is something to say
export function peopleStrip(s, ui = {}) {
  const wrap = (art, title, sub) => `<a class="win strip ${s.hang ? 'sunny' : ''}" href="#people">${art}<div><b>${title}</b><span class="muted">${sub}</span></div></a>`;
  if (s.hang) return wrap(item('camp', 48), 'Together now', `With ${esc(E.hangWho(s))}. Tap to finish.`);
  const soon = plans(ui.net || {}).find(l => !isPast(l.plan) && whenOf(l.plan.when) - Date.now() < 2 * 864e5);
  if (soon) return wrap(item('camp', 48), esc(soon.plan.what), `${esc(whenText(soon.plan.when))}, with ${esc(soon.name)}`);
  const p = nudge(s);
  return p ? wrap(flag(p, 40), `Think of ${esc(p.name)}`, `${lastLine(p)}. A short call is enough.`) : '';
}
