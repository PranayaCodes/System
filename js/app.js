// Boot, routing, actions and feedback.
import * as E from './engine.js';
import * as Store from './store.js';
import * as V from './views.js';
import * as Cloud from './cloud.js';
import { PACKS, RANKS, DUNGEON_PRESETS, RARITY, PLACES, PLACE_KINDS, TREKS, UNPLUG, MENU_IDEAS, MENU_DEFAULTS, EXPEDITION_PRESETS, RINGS, EXPLORE, PEOPLE, REACH } from './data.js';
import { toast, celebrate, floatText, burst, motes, esc } from './fx.js';
import { play, buzz, unlockAudio, setSound } from './sound.js';
import { hills, cloud, badge, item } from './art.js';
import { mountGlobe, zoomBy, flyTo } from './globe.js';
import { paintWaiting } from './places.js';
import { mountMap } from './fogmap.js';
import { nowPlace, placeStates } from './world.js';
import { between, bearing, camp, setCamp, forgetCamp, locate, readGpx } from './route.js';
import { mountHearth } from './hearth.js';
import { social, shareText } from './social.js';
import { plural, dur } from './ui.js';

let s = null;
const ui = { preset: '50', draft: null, exp: '30', expAct: '', bar: null, spent: 0, urge: null, spot: null, fresh: null, moves: 5, person: null, sheet: '', net: { mode: 'none' } };
// Website with Google sign-in: 'boot' while checking, 'signin' for the sign-in screen
let mode = 'game';
let account = null;                    // the signed-in Google player
const authUi = { busy: false, error: '', retry: false };
const freshOb = () => ({ step: 0, name: '', why: '', wake: '06:30', sleep: '22:30', chrono: 'morning', picks: [], anchors: {}, base: null, menu: [...MENU_DEFAULTS] });
let ob = freshOb();
const $ = id => document.getElementById(id);
const ROUTES = V.TABS.map(t => t.id);
const route = () => (ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today');

// ---------- rendering ----------
// The sky follows the real time of day
function setSky() {
  const h = new Date().getHours();
  document.body.dataset.sky = h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
}
function buildScene() {
  const sc = document.getElementById('scene');
  if (sc) sc.innerHTML = `<div class="stars"></div><div class="beams"></div><div class="sun"></div>${cloud()}<div class="mist"></div>${hills()}`;
}

function render() {
  if (mode !== 'game') {
    document.body.classList.add('ob');
    $('main').innerHTML = mode === 'signin' ? V.signIn(authUi) : V.booting();
    globe();
    return;
  }
  document.body.classList.toggle('calm', !s.settings.fx);
  document.documentElement.style.setProperty('--rank', E.rankOf(s).color);
  if (!s.onboarded) {
    document.body.classList.add('ob');
    $('main').innerHTML = V.onboarding(ob);
    globe();
    return;
  }
  document.body.classList.remove('ob');
  const r = route();
  document.body.dataset.route = r;
  ui.net = { ...friends.net, mode: !Cloud.enabled() ? 'none' : account ? 'on' : 'guest', google: V.googleBtn(authUi.busy) };
  $('hud').innerHTML = V.hud(s);
  $('side').innerHTML = V.side(r, s, ui);
  $('tabs').innerHTML = V.tabs(r, s, ui);
  $('main').innerHTML = V[r](s, ui);
  ui.just = null;
  globe();
  if (r === 'world') setTimeout(paintWaiting, 60);
  const fire = $('hearth');
  if (fire) mountHearth(fire, s.people.map(p => ({ id: p.id, drift: E.drift(p) })), { calm: still(), blaze: !!s.hang });
  const fog = $('fog');
  if (fog && s.onboarded) { mountMap(fog, s.spots, { fresh: ui.fresh, calm: still() }); ui.fresh = null; }
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (s && !s.settings.fx);
function globe() {
  const cv = $('globe');
  if (!cv) return;
  if (mode === 'game' && s.onboarded) mountGlobe(cv, { states: placeStates(s), focus: nowPlace(s).id, calm: still(), onPick: showPlace });
  else mountGlobe(cv, { states: Object.fromEntries(PLACES.map(p => [p.id, 'done'])), spin: true, road: false, calm: still() });
}
function showPlace(id) { flyTo(id); openSheet(V.placeSheet(s, id)); }

// Minutes spent in The System itself today, kept on this device only
const SPENT = 'the-system/spent';
function countSpent() {
  if (document.hidden || mode !== 'game') return;
  ui.spent++;
  if (ui.spent % 10 && ui.spent > 1) return;
  try { localStorage.setItem(SPENT, `${E.today()}:${ui.spent}`); } catch { /* private mode */ }
}
function loadSpent() {
  try { const [k, v] = (localStorage.getItem(SPENT) || '').split(':'); ui.spent = k === E.today() ? +v || 0 : 0; } catch { ui.spent = 0; }
}

const LEVEL_LINES = [
  'Your consistency is turning into strength.',
  'Small actions, repeated, become who you are.',
  'The System has recorded your effort.',
  'Every quest was a vote for the person you are becoming.',
  'Keep going. The hard part is showing up, and you did.',
];
const MILESTONE_LINES = {
  3: 'Three days in a row. The spark is lit.',
  7: 'One full week. You earned a Streak Shield.',
  14: 'Two weeks strong. This is becoming part of you.',
  21: 'Day 21. The next three weeks are the messy middle. That is normal, and it means it is working.',
  30: 'A full month. Most people never get here.',
  45: 'Halfway through the hardest stretch is behind you.',
  66: 'Day 66: about the time a habit becomes automatic.',
  100: 'One hundred days. Few people ever reach this.',
  180: 'Half a year of showing up.',
  365: 'A whole year. You are not the same Player who started.',
};

// ---------- feedback for engine events ----------
function feedback(events, from) {
  const here = nowPlace(s).id;
  const art = () => V.postcard(here);
  const gains = e => [...(e.xp ? [`+${e.xp} XP`] : []), ...(e.gold ? [`+${e.gold} Gold`] : []), ...(e.stat ? [`${e.stat} +${e.pts}`] : []), ...(e.km ? [`${e.km.toLocaleString()} km along the trek`] : [])];
  for (const e of events) {
    switch (e.type) {
      case 'move': {
        const m = E.moveOf(e.kind);
        play('quest'); buzz();
        toast({ title: e.best ? `Personal best: ${m.name.toLowerCase()}` : `${m.name} saved`, tone: e.best ? 'gold' : 'good', ic: e.best ? 'crown' : 'sprout', ms: e.best ? 4500 : 3200, lines: e.xp ? [...gains(e), ...(e.social ? ['SOC +1'] : [])] : [e.late ? 'Added to your log. Only today and yesterday earn XP.' : `In your log. ${EXPLORE.dailyMin} minutes a day earn XP: rest counts too.`] });
        break;
      }
      case 'week-goal': play('level'); celebrate({ kind: 'week', kicker: 'Weekly goal reached', title: `${e.min} min`, text: `${e.goal === 'people' ? 'Two hours with the people in your life, phones away.' : e.goal === 'active' ? 'You reached the amount of movement the WHO recommends for a week.' : 'Two hours in nature this week. People who reach that amount more often report good health.'} +${e.bonus + e.gold} Gold${e.xp ? `, +${e.xp} XP` : ''}.`, color: '#4FE0A0', bg: '#10302A', button: 'Continue', art: item(e.goal === 'active' ? 'shoe' : 'tree', 150) }); break;
      case 'spot': { const x = E.spotOf(s, e.id); play(e.first ? 'loot' : 'quest'); buzz(); toast({ title: e.first ? `${x.name} is on your map` : `Back at ${x.name}`, tone: 'good', ic: 'pin', lines: gains(e), ms: 3500 }); break; }
      case 'side': play('loot'); buzz(); toast({ title: 'Side quest finished', tone: 'rare', ic: 'compass', lines: gains({ ...e, gold: e.gold + e.bonus }), ms: 3500 }); break;
      case 'side-swap': toast({ title: 'Side quest swapped', tone: 'sys', ic: 'swap', ms: 1800 }); break;
      case 'person': toast({ title: `${E.personOf(s, e.id)?.name} is in your circle`, tone: 'good', ic: 'people' }); break;
      case 'reach': { const p = E.personOf(s, e.id), r = REACH.find(x => x.id === e.how); play('quest'); buzz(); toast({ title: `${r.did}${e.how === 'met' ? '' : e.how === 'talked' ? ' with' : ' to'} ${p?.name}`, tone: 'good', ic: 'people', lines: gains(e) }); break; }
      case 'hang-start': play('start'); toast({ title: 'Phones away', tone: 'good', ic: 'flame', lines: ['Put this one in the middle too.'], ms: 3500 }); break;
      case 'hang-short': toast({ title: 'Hangout ended', tone: 'sys', ic: 'flame', lines: [`Hangouts count from ${PEOPLE.hangMinMin} minutes.`] }); break;
      case 'hang': play('bell'); celebrate({ kind: 'hang', kicker: 'Time well spent', title: dur(e.min), text: `With ${e.who}. ${gains(e).join(', ') || 'You reached the daily XP limit, but the evening was still yours'}.${e.report === 'away' ? '' : ' Thanks for being honest about the phones.'}`, color: '#F2955A', bg: '#3A1E10', button: 'Continue', art: item('camp', 120) }); break;
      case 'five-start': play('start'); toast({ title: 'Five days of connection', tone: 'rare', ic: 'heart', lines: ['One small act a day.'], ms: 3000 }); break;
      case 'act': play('quest'); buzz(); toast({ title: `Day ${e.n} of 5`, tone: 'good', ic: 'heart', lines: gains(e) }); break;
      case 'five-done': play('level'); celebrate({ kind: 'challenge', kicker: 'Five days of connection', title: 'Finished', text: `Five small acts, and at least one person had a better day because of each. ${gains({ ...e, gold: (e.gold || 0) + e.bonus }).join(', ')}.`, color: '#B79AF0', bg: '#1E1830', button: 'Continue', art: item('VIT', 120) }); break;
      case 'cheer': play('quest'); buzz(); toast({ title: 'Cheer sent', tone: 'good', ic: 'heart', lines: gains(e) }); break;
      case 'team-won': play('level'); celebrate({ kind: 'trek', kicker: 'Team quest finished', title: E.teamQuestOf(e.quest).name, text: `You did it together. ${gains({ ...e, gold: (e.gold || 0) + e.bonus }).join(', ')}.`, color: '#E8B84A', bg: '#2A2010', button: 'Continue', art: item(E.teamQuestOf(e.quest).art, 120) }); break;
      case 'live-start': play('start'); toast({ title: `${E.moveOf(e.kind).name} started`, tone: 'good', ic: 'play', lines: ['Put the phone away and go.'] }); break;
      case 'removed': toast({ title: 'Removed', tone: 'sys', ic: 'trash', ms: 1800 }); break;
      case 'quest': {
        play(e.kind === 'full' ? 'quest' : 'min'); buzz();
        floatText(from, `+${e.xp} XP`);
        if (from) { const r = from.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, null, e.kind === 'full' ? 18 : 8); }
        toast({ title: e.kind === 'full' ? 'Quest complete' : 'Tiny version done', tone: 'good', lines: [...gains(e), ...(e.bonus ? [`+${e.bonus} comeback bonus`] : []), ...(e.capped ? ['Daily soft cap: recovery is part of training'] : [])] });
        break;
      }
      case 'loot': play('loot'); toast({ title: `${RARITY[e.rarity]?.name || 'Common'} loot: ${e.name}`, tone: { common: 'sys', rare: 'sys', epic: 'rare', legendary: 'gold' }[e.rarity] || 'rare', ic: 'spark', lines: [`+${e.gold} Gold`], ms: e.rarity === 'legendary' ? 4500 : 2600 }); if (e.rarity === 'legendary') burst(innerWidth / 2, innerHeight / 3, null, 50); break;
      case 'trek-new': { const r = trekBy(e.id); toast({ title: e.first ? `This week's trek: ${r.name}` : `New trek: ${r.name}`, tone: 'gold', ic: 'map', lines: [`${r.km.toLocaleString()} km. Everything you do moves you along.`], ms: 4500 }); break; }
      case 'trek-over': toast({ title: `${trekBy(e.id).name}: you made it ${e.km.toLocaleString()} km`, tone: 'sys', ic: 'map', lines: ['The week is over. A new trek starts today.'], ms: 4500 }); break;
      case 'trek-won': play('level'); celebrate({ kind: 'trek', kicker: 'Trek finished', title: `${trekBy(e.id).km.toLocaleString()} km`, text: `${trekBy(e.id).name}: done. +${e.gold} Gold. The next trek starts on Monday.`, color: '#E8B84A', bg: '#2A2010', button: 'Continue', art: V.trekArt(e.id) }); break;
      case 'place-open': { const p = E.placeOf(e.id); play('level'); celebrate({ kind: 'place', kicker: e.first ? 'Your journey begins' : 'New place unlocked', title: p.name, text: `${p.fact} Three quests wait for you here.`, color: PLACE_KINDS[p.kind].color, bg: '#141E2A', button: 'Go there', art: V.postcard(p.id) }); break; }
      case 'place-done': {
        const p = E.placeOf(e.id), nx = e.next && E.placeOf(e.next);
        play('level');
        celebrate({ kind: 'place', kicker: 'Passport stamped', title: p.name, text: `+${e.gold} Gold. ${!nx ? 'That was the last stop. You have seen the whole world.' : e.open ? `The road to ${nx.name} is open. You are on your way.` : `Next stop: ${nx.name}, at level ${nx.level}.`}`, color: PLACE_KINDS[p.kind].color, bg: '#141E2A', button: 'Continue', art: V.postcard(p.id) });
        break;
      }
      case 'urge-surfed': play('quest'); buzz(); toast({ title: e.outcome === 'work' ? 'You chose to start' : 'You chose real life', tone: 'good', ic: 'sprout', lines: e.xp ? gains(e) : ['Still counts, even past the daily XP limit.'], ms: 3200 }); break;
      case 'urge-gave': toast({ title: 'Logged, no penalty', tone: 'sys', ic: 'hand', lines: ['Set a timer before you open the app. Noticing the urge is already progress.'], ms: 4500 }); break;
      case 'exp-start': play('start'); toast({ title: 'Expedition started', tone: 'good', ic: 'map', lines: [`See you in ${e.min} minutes. Put the phone away.`], ms: 4000 }); break;
      case 'exp-short': toast({ title: 'Expedition ended', tone: 'sys', ic: 'map', lines: ['Too short to count this time.'] }); break;
      case 'exp-done': play('bell'); celebrate({ kind: 'exp', kicker: e.full ? 'Expedition complete' : 'Back from the expedition', title: `${e.min} min`, text: `${e.act ? `${e.act}. ` : ''}${gains(e).join(', ') || 'You reached the daily XP limit, but the time was still yours'}.${e.report === 'down' ? '' : ' Thanks for being honest.'}`, color: '#4FE0A0', bg: '#10302A', button: 'Continue', art: art() }); break;
      case 'bounty': play('quest'); buzz(); floatText(from, `+${e.xp} XP`); toast({ title: 'Bounty done', tone: 'good', ic: 'sun', lines: gains(e) }); break;
      case 'chest-ready': play('loot'); toast({ title: 'Your daily chest is ready', tone: 'gold', ic: 'spark', lines: ['Open it on the Unplug screen.'], ms: 3500 }); break;
      case 'chest': play('loot'); celebrate({ kind: 'chest', kicker: `${RARITY[e.rarity].name} chest`, title: `+${e.gold} Gold`, text: e.shield ? 'And a streak shield. It protects your streak on one missed day.' : 'Earned away from the screen.', color: RARITY[e.rarity].color, bg: '#2A2010', button: 'Take it', art: item('chestOpen', 150) }); break;
      case 'screen-saved': toast({ title: 'Screen time saved', tone: e.under ? 'good' : 'sys', ic: 'phone', lines: [...(e.first ? gains(e) : []), e.under ? 'Under your goal.' : 'Over your goal. Today is a new day.'], ms: 3200 }); break;
      case 'challenge-start': play('start'); toast({ title: `${e.len}-day challenge started`, tone: 'rare', ic: 'flame', lines: ['Check in here every day.'], ms: 3500 }); break;
      case 'challenge-day': play(e.kept ? 'quest' : 'min'); toast({ title: e.kept ? `${plural(e.n, 'day')} kept` : 'Slip logged', tone: e.kept ? 'good' : 'sys', ic: 'flame', lines: e.kept ? [] : ['One day is one day. Pick it up again now.'] }); break;
      case 'challenge-lost': toast({ title: 'Challenge ended', tone: 'warn', ic: 'flame', lines: [`You kept ${e.kept} of ${e.len} days, and those days were real. Start again when you're ready.`], ms: 6000 }); break;
      case 'challenge-won': play('level'); celebrate({ kind: 'challenge', kicker: 'Challenge complete', title: `${e.len} days`, text: `You kept ${e.kept} of ${e.len}. +${e.xp} XP, +${e.gold} Gold. Decide now how you want to use your phone from here.`, color: '#B79AF0', bg: '#1E1830', button: 'Continue', art: art() }); break;
      case 'day-cleared': toast({ title: 'All daily quests cleared', tone: 'good', ic: 'flame', lines: [`Streak: ${e.streak} day${e.streak === 1 ? '' : 's'}`] }); break;
      case 'level': play('level'); celebrate({ kind: 'level', kicker: 'Level up', title: `Level ${e.level}`, text: LEVEL_LINES[e.level % LEVEL_LINES.length], art: art(), color: '#E8B84A', bg: '#2A2410' }); break;
      case 'exam-ready': toast({ title: `${e.rank}-rank exam unlocked`, tone: 'rare', ic: 'crown', lines: ['Start it from the Quests or Status screen.'], ms: 4000 }); break;
      case 'exam-start': toast({ title: `${e.rank}-rank exam started`, tone: 'rare', ic: 'crown', lines: ['Clear your daily quests to pass.'] }); break;
      case 'rank-up': { const r = RANKS.find(x => x.id === e.rank); play('level'); celebrate({ kind: 'rank', kicker: 'Rank up', title: `${e.rank}-Rank`, text: `You are now a ${r.name}. The road goes on.`, art: badge(e.rank, 150), color: r.color, bg: '#1E2A22', button: 'Continue' }); break; }
      case 'exam-failed': toast({ title: `${e.rank}-rank exam ended`, tone: 'warn', lines: ["Not this time. Start it again whenever you're ready."], ms: 4500 }); break;
      case 'milestone': play('level'); celebrate({ kind: 'streak', kicker: 'Streak milestone', title: `${e.days} days`, text: MILESTONE_LINES[e.days] || 'Keep going.', art: art(), color: '#F2955A', bg: '#3A1E10' }); break;
      case 'shield-earned': toast({ title: 'Streak Shield earned', tone: 'sys', ic: 'shield', lines: ['It protects your streak on one missed day.'] }); break;
      case 'shield-used': toast({ title: 'A Shield protected your streak', tone: 'sys', ic: 'shield', lines: [`You missed ${e.date}, but your streak is safe.`], ms: 4500 }); break;
      case 'wounded': toast({ title: 'Streak wounded', tone: 'warn', ic: 'flame', lines: [`One missed day doesn't erase ${e.streak} days of work. Clear today's quests to heal it.`], ms: 6000 }); break;
      case 'broken': toast({ title: `Streak ended at ${e.streak} days`, tone: 'warn', ic: 'flame', lines: [`Your best is ${e.best}. Total days completed stays. Start again today.`], ms: 6000 }); break;
      case 'penalty': play('penalty'); toast({ title: 'Penalty Quest', tone: 'danger', ic: 'lock', lines: [`${e.loss ? `-${e.loss} Gold. ` : ''}Clear it to unlock the shop.`], ms: 5000 }); break;
      case 'penalty-done': play('quest'); toast({ title: 'Balance restored', tone: 'good', lines: ['The shop is open again.', 'DIS +1'] }); break;
      case 'comeback': celebrate({ kind: 'comeback', kicker: 'Welcome back', title: 'Back on the trail', text: 'Your streak starts fresh, but your XP, stats and best streak are safe. No penalties piled up. Your first quest today gives bonus XP.', art: art(), color: '#4FE0A0', bg: '#123A2A', button: 'Continue' }); break;
      case 'dungeon-start': play('start'); break;
      case 'dungeon-clear': play('bell'); celebrate({ kind: 'dungeon', kicker: 'Dungeon cleared', title: `${e.min} min`, text: `+${e.xp} XP, +${e.gold} Gold, Focus +${e.pts}. Now take your break: stand up and look away from screens.`, art: art(), color: '#4FE0A0', bg: '#10302A', button: 'Start break' }); break;
      case 'dungeon-failed': play('penalty'); toast({ title: 'You left the dungeon', tone: 'warn', ic: 'door', lines: ['No XP this time. Try a shorter dungeon next.'] }); break;
      case 'rest-over': play('bell'); toast({ title: 'Break over', tone: 'sys', ic: 'dungeon', lines: ['Ready for another round?'] }); break;
      case 'review-saved': toast({ title: e.first ? 'Review saved' : 'Review updated', tone: 'good', ic: 'review', lines: e.first ? [`+${e.xp} XP`, 'SPR +1'] : [] }); break;
      case 'bought': play('loot'); toast({ title: `Reward unlocked: ${e.name}`, tone: 'gold', ic: 'coin', lines: [`-${e.price} Gold. Enjoy it, you earned it.`] }); break;
      case 'title': toast({ title: `Title earned: ${e.name}`, tone: 'rare', ic: 'crown', ms: 3500 }); break;
      case 'undo': toast({ title: 'Undone', tone: 'sys', ic: 'undo', ms: 1500 }); break;
      case 'rest-on': toast({ title: 'Rest day', tone: 'sys', ic: 'rest', lines: ["Today won't count against your streak."] }); break;
      case 'error': play('error'); toast({ title: e.text, tone: 'warn', ic: 'x' }); break;
      default: break;
    }
  }
}

const trekBy = id => TREKS.find(r => r.id === id);

function commit(events = [], from, days = []) {
  Store.save(s, [E.today(), ...days]);
  feedback(events, from);
  render();
}

// ---------- sheets ----------
function openSheet(html, onOpen) {
  const draft = ui.draft;  // the sheet about to open may be editing it
  closeSheet();
  ui.draft = draft;
  const root = $('sheet-root');
  root.innerHTML = `<div class="scrim" data-scrim><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const first = root.querySelector('input,select,textarea,button');
  first?.focus();
  onOpen?.(root);
}
function closeSheet() { $('sheet-root').innerHTML = ''; ui.draft = null; ui.sheet = ''; clearInterval(ui.urge?.timer); ui.urge = null; }
const redrawSheet = html => { const el = document.querySelector('#sheet-root .sheet'), y = el.scrollTop; el.innerHTML = html; el.scrollTop = y; };

// ---------- "I want to scroll" ----------
function openUrge() {
  closeSheet();
  ui.urge = { step: 'pause', left: UNPLUG.pauseSec, need: null, skip: 0, act: null };
  $('sheet-root').innerHTML = '<div class="urge" role="dialog" aria-modal="true" aria-label="Before you scroll"></div>';
  drawUrge();
  ui.urge.timer = setInterval(() => {
    const u = ui.urge;
    if (!u || u.step !== 'pause') return;
    u.left--;
    if (u.left <= 0) { clearInterval(u.timer); u.step = 'need'; drawUrge(); }
    else $('urge-left').textContent = u.left;
  }, 1000);
}
function drawUrge() {
  const el = document.querySelector('#sheet-root .urge');
  if (!el) return;
  el.innerHTML = V.urgeFlow(s, ui.urge);
  el.querySelector('.urge-body button, .urge-x')?.focus();
}
const urgeStep = o => { Object.assign(ui.urge, o); drawUrge(); };

// ---------- friends ----------
const friends = social({ s: () => (mode === 'game' ? s : null), uid: () => account?.uid || null, ui, commit, render: () => { if (mode === 'game') render(); }, openSheet, redrawSheet, closeSheet });

// ---------- actions ----------
const ACTIONS = {
  ...friends.actions,
  done: (el) => { ui.just = el.dataset.id; commit(E.complete(s, el.dataset.id, 'full'), el); },
  min: (el) => { ui.just = el.dataset.id; commit(E.complete(s, el.dataset.id, 'min'), el.closest('.quest')?.querySelector('.check') || el); },
  undo: (el) => commit(E.undo(s, el.dataset.id)),
  one: (el) => commit(E.setOne(s, el.dataset.id)),
  'penalty-done': () => commit(E.completePenalty(s)),
  'start-exam': () => commit(E.startExam(s)),
  'rest-on': () => commit(E.setRest(s, true)),
  'rest-off': () => commit(E.setRest(s, false)),
  'new-quest': () => { ui.draft = { stat: 'INT', tier: 'normal', slot: 'day', days: [0, 1, 2, 3, 4, 5, 6] }; openSheet(V.questSheet(ui.draft)); },
  'edit-quest': (el) => { const q = s.quests.find(x => x.id === el.dataset.id); if (!q) return; ui.draft = { ...q, days: [...q.days] }; openSheet(V.questSheet(ui.draft)); },
  'delete-quest': () => {
    const q = s.quests.find(x => x.id === ui.draft?.id);
    if (!q) return;
    q.active = false;
    closeSheet();
    commit([{ type: 'undo' }].filter(() => false));
    toast({ title: `Deleted "${q.name}"`, tone: 'sys', ic: 'trash' });
  },
  pick: (el) => {
    const g = el.dataset.group;
    ui.draft[g] = el.dataset.id;
    el.parentElement.querySelectorAll('.choice').forEach(c => c.setAttribute('aria-pressed', c === el));
  },
  'toggle-day': (el) => {
    const i = +el.dataset.id;
    const set = new Set(ui.draft.days);
    set.has(i) ? set.delete(i) : set.add(i);
    if (!set.size) return;
    ui.draft.days = [...set].sort();
    el.setAttribute('aria-pressed', set.has(i));
  },
  close: () => closeSheet(),
  preset: (el) => { ui.preset = el.dataset.id; render(); },
  enter: () => {
    const preset = DUNGEON_PRESETS.find(p => p.id === ui.preset);
    const link = $('dg-link')?.value || null;
    commit(E.dungeonStart(s, preset, link));
  },
  leave: () => {
    if (s.dungeon?.phase === 'focus') openSheet(V.leaveSheet(s));
    else commit(E.dungeonLeave(s));
  },
  'leave-reason': (el) => { closeSheet(); commit(E.dungeonLeave(s, el.dataset.id)); },
  'new-item': () => { ui.draft = {}; openSheet(V.itemSheet({})); },
  'edit-item': (el) => { const it = s.shop.find(x => x.id === el.dataset.id); if (!it) return; ui.draft = { ...it }; openSheet(V.itemSheet(it)); },
  'delete-item': () => { s.shop = s.shop.filter(x => x.id !== ui.draft?.id); closeSheet(); commit(); },
  buy: (el) => commit(E.buy(s, el.dataset.id)),
  'set-title': (el) => { s.title = el.dataset.id; commit(); },
  // world
  zoom: (el) => zoomBy(+el.dataset.id),
  'globe-here': (el) => flyTo(el.dataset.id),
  place: (el) => showPlace(el.dataset.id),
  'all-stops': () => { ui.allStops = true; render(); },
  // explore
  'log-move': () => openMove({}),
  mv: (el) => {
    const d = readMove(document.querySelector('[data-form="move"]')), { group, id } = el.dataset;
    if (group === 'type') { const m = E.moveOf(id); if (m.id !== d.type) Object.assign(d, { type: m.id, effort: m.effort, nature: d.nature || !!m.nature, quest: '' }); }
    else d[group] = group === 'quest' && d.quest === id ? '' : id;
    redrawSheet(V.moveSheet(s, d));
    document.querySelector(`#sheet-root [data-group="${group}"][data-id="${id}"]`)?.focus();
  },
  'live-pick': () => openSheet(V.livePickSheet()),
  'live-go': (el) => { closeSheet(); commit(E.liveStart(s, el.dataset.id)); window.scrollTo(0, 0); },
  'live-pause': () => commit(E.livePause(s)),
  'live-done': () => {
    if (!s.live) return;
    if (!s.live.paused) commit(E.livePause(s));
    openMove({ type: s.live.type, min: Math.max(1, Math.round(E.liveMs(s) / 60000)), timed: true });
  },
  'live-drop': (el) => {
    if (el.dataset.sure) return commit(E.liveDrop(s));
    el.dataset.sure = '1'; el.textContent = 'Tap again to throw it away';
  },
  'moves-more': () => { ui.moves += 10; render(); },
  'move-open': (el) => openSheet(V.moveCard(s, el.dataset.day, el.dataset.id)),
  'move-del': (el) => {
    if (!el.dataset.sure) { el.dataset.sure = '1'; el.lastChild.textContent = 'Tap again to delete'; return; }
    closeSheet(); commit(E.removeMove(s, el.dataset.day, el.dataset.id), null, [el.dataset.day]);
  },
  pin: (el) => { ui.spot = el.dataset.id; render(); document.querySelector(`.fpin[data-id="${el.dataset.id}"]`)?.focus({ preventScroll: true }); },
  visit: (el) => { ui.spot = el.dataset.id; ui.fresh = null; commit(E.visitSpot(s, el.dataset.id), el); },
  'spot-new': () => openSpot({}),
  'spot-edit': (el) => { const x = E.spotOf(s, el.dataset.id); if (x) openSpot({ ...x, ring: E.ringOf(x.km), was: { ring: E.ringOf(x.km), km: x.km } }); },
  'spot-del': (el) => {
    if (!el.dataset.sure) { el.dataset.sure = '1'; el.lastChild.textContent = 'Tap again to remove it'; return; }
    closeSheet(); commit(E.removeSpot(s, el.dataset.id));
  },
  sp: (el) => {
    const d = readSpot(), { group, id } = el.dataset;
    d[group] = group === 'kind' ? id : +id;
    d.msg = '';
    redrawSheet(V.spotSheet(d));
    document.querySelector(`#sheet-root [data-group="${group}"][data-id="${id}"]`)?.focus();
  },
  'sp-hand': () => { Object.assign(readSpot(), { gps: false, km: null }); redrawSheet(V.spotSheet(ui.draft)); },
  'sp-camp': () => findMe(p => { if (setCamp(p)) toast({ title: 'Camp set', tone: 'good', ic: 'pin', lines: ['Saved on this device only.'] }); }),
  'sp-here': () => findMe((p, d) => { const c = camp(); d.km = Math.max(.05, between(c, p)); d.dir = bearing(c, p); d.gps = true; }),
  'camp-forget': () => { forgetCamp(); render(); toast({ title: 'Camp location forgotten', tone: 'sys', ic: 'trash', lines: ['Your places stay on the map.'] }); },
  side: (el) => { const q = E.sideOf(el.dataset.id); if (q) openSheet(V.sideSheet(q)); },
  'side-swap': (el) => commit(E.swapSide(s, el.dataset.id)),
  'side-done': (el) => {
    const note = $('side-note').value, spot = !!el.dataset.spot;
    closeSheet();
    commit(E.doSide(s, el.dataset.id, note));
    if (spot) openSpot({ note: note.trim().slice(0, 140) });
  },
  // people
  person: (el) => { ui.person = el.dataset.id; render(); document.querySelector(`.hpin[data-id="${el.dataset.id}"]`)?.focus({ preventScroll: true }); },
  'person-new': () => { ui.draft = V.newPerson(s); openSheet(V.personSheet(ui.draft)); },
  'person-edit': (el) => { const p = E.personOf(s, el.dataset.id); if (p) { ui.draft = { ...p }; openSheet(V.personSheet(ui.draft)); } },
  'person-del': (el) => {
    if (!el.dataset.sure) { el.dataset.sure = '1'; el.lastChild.textContent = 'Tap again to remove them'; return; }
    closeSheet(); commit(E.removePerson(s, el.dataset.id));
  },
  ps: (el) => {
    const f = document.querySelector('[data-form="person"]'), d = ui.draft, { group, id } = el.dataset;
    Object.assign(d, { name: f.name.value, note: f.note.value, [group]: group === 'cloth' || group === 'every' ? +id : id });
    redrawSheet(V.personSheet(d));
    document.querySelector(`#sheet-root [data-group="${group}"][data-id="${id}"]`)?.focus();
  },
  reach: (el) => { ui.person = el.dataset.id; commit(E.logReach(s, el.dataset.id, el.dataset.how), el); },
  'reach-undo': (el) => commit(E.undoReach(s, el.dataset.id)),
  write: (el) => { const p = E.personOf(s, el.dataset.id), i = Math.floor(Math.random() * 10); if (p) { ui.draft = { id: p.id, i, text: V.opener(i) }; openSheet(V.writeSheet(p, ui.draft)); } },
  'wr-next': () => { const d = ui.draft; d.i++; d.text = V.opener(d.i); $('wr-text').value = d.text; },
  'wr-send': () => { const t = $('wr-text').value.trim(); if (t) { ui.person = ui.draft.id; closeSheet(); shareText(t, 'Message copied', 'Tap "Wrote" once it is sent'); } },
  'wr-copy': () => { const t = $('wr-text').value.trim(); if (t) { ui.person = ui.draft.id; closeSheet(); navigator.clipboard.writeText(t).then(() => toast({ title: 'Message copied', tone: 'good', ic: 'copy', lines: ['Tap "Wrote" once it is sent.'] }), () => toast({ title: "This browser doesn't allow copying here.", tone: 'warn', ic: 'x' })); } },
  'hang-new': () => { ui.draft = V.newHang(); openSheet(V.hangSheet(s, ui.draft)); },
  hg: (el) => { const d = ui.draft, id = el.dataset.id; d.ids = d.ids.includes(id) ? d.ids.filter(x => x !== id) : [...d.ids, id]; redrawSheet(V.hangSheet(s, d)); document.querySelector(`#sheet-root [data-act="hg"][data-id="${id}"]`)?.focus(); },
  'hg-n': (el) => { const d = ui.draft; d.others = Math.max(0, Math.min(30, d.others + +el.dataset.id)); redrawSheet(V.hangSheet(s, d)); document.querySelector(`#sheet-root [data-act="hg-n"][data-id="${el.dataset.id}"]`)?.focus(); },
  'hg-q': () => { ui.draft.q++; redrawSheet(V.hangSheet(s, ui.draft)); document.querySelector('#sheet-root [data-act="hg-q"]')?.focus(); },
  'hang-go': () => { const d = ui.draft; closeSheet(); if (route() !== 'people') location.hash = 'people'; commit(E.hangStart(s, d)); window.scrollTo(0, 0); },
  'hang-end': () => openSheet(V.hangEndSheet(s)),
  'hang-drop': () => { const min = E.hangMinutes(s); closeSheet(); E.hangDrop(s); commit([{ type: 'hang-short', min }]); },
  'five-start': () => commit(E.fiveStart(s)),
  act: (el) => commit(E.doAct(s, el.dataset.id), el),
  // unplug
  urge: () => openUrge(),
  'urge-need': (el) => urgeStep({ step: 'menu', need: el.dataset.id, skip: 0 }),
  'urge-more': () => urgeStep({ skip: ui.urge.skip + 1 }),
  'urge-act': (el) => urgeStep({ step: 'go', act: s.menu.find(m => m.id === el.dataset.id) }),
  'urge-back': () => urgeStep({ step: 'menu', act: null }),
  'urge-real': () => { const u = ui.urge; closeSheet(); commit(E.logUrge(s, u.need, 'real', u.act)); },
  'urge-exp': () => { const u = ui.urge; closeSheet(); location.hash = 'unplug'; commit([...E.logUrge(s, u.need, 'real', u.act), ...E.expStart(s, 15, u.act)]); },
  'urge-work': () => { const u = ui.urge; closeSheet(); location.hash = 'dungeon'; commit([...E.logUrge(s, u.need, 'work'), ...E.dungeonStart(s, { id: '10', focus: 10, rest: 3, name: 'Starter' }, null)]); },
  'urge-gave': () => { const u = ui.urge; closeSheet(); commit(E.logUrge(s, u.need, 'gave')); },
  'exp-preset': (el) => { ui.exp = el.dataset.id; ui.expAct = $('exp-act')?.value || ''; render(); },
  'exp-go': () => { const act = s.menu.find(m => m.id === $('exp-act').value) || null; commit(E.expStart(s, EXPEDITION_PRESETS.find(p => p.id === ui.exp).min, act || s.menu[Math.floor(Math.random() * s.menu.length)])); window.scrollTo(0, 0); },
  'exp-back': () => openSheet(V.reportSheet(s)),
  'exp-report': (el) => { closeSheet(); commit(E.expFinish(s, el.dataset.id)); },
  bounty: (el) => commit(E.doBounty(s, el.dataset.id), el),
  'bounty-undo': (el) => commit(E.undoBounty(s, el.dataset.id)),
  chest: () => commit(E.openChest(s)),
  'challenge-new': () => { ui.draft = { rule: 'one-app', len: 14, app: '' }; openSheet(V.challengeSheet(ui.draft)); },
  'challenge-pick': (el) => {
    ui.draft.app = $('ch-app')?.value || ui.draft.app;
    ui.draft[el.dataset.group] = el.dataset.group === 'len' ? +el.dataset.id : el.dataset.id;
    redrawSheet(V.challengeSheet(ui.draft));
  },
  'challenge-log': (el) => commit(E.logChallenge(s, el.dataset.id, !!el.dataset.kept)),
  'challenge-quit': (el) => {
    if (el.dataset.sure) return commit(E.quitChallenge(s));
    el.dataset.sure = '1'; el.textContent = 'Tap again to stop it';
  },
  screen: () => openSheet(V.screenSheet(s)),
  bar: (el) => {
    ui.bar = el.dataset.id;
    const box = el.closest('.chart'), open = box.querySelector('details').open;
    box.outerHTML = V.chartFor(route(), s, ui);
    if (open) document.querySelector('.chart details').open = true;
  },
  menu: () => openSheet(V.menuSheet(s)),
  'menu-toggle': (el) => {
    const m = MENU_IDEAS[+el.dataset.id], has = s.menu.some(x => x.name === m.name);
    if (has) s.menu = s.menu.filter(x => x.name !== m.name); else s.menu.push({ id: E.uid(), ...m });
    commit(); redrawSheet(V.menuSheet(s));
  },
  'menu-remove': (el) => { s.menu = s.menu.filter(x => x.id !== el.dataset.id); commit(); redrawSheet(V.menuSheet(s)); },
  'titles-jump': () => $('titles')?.scrollIntoView({ behavior: 'smooth' }),
  settings: () => openSheet(V.settingsSheet(s, Store.syncStatus(), accountInfo())),
  google: async () => {
    closeSheet();
    authUi.busy = true; authUi.error = '';
    if (mode === 'signin') render();
    try { await Cloud.signIn(); } catch (e) { authUi.error = Cloud.message(e); if (authUi.error && mode === 'game') toast({ title: authUi.error, tone: 'warn', ic: 'x', ms: 6000 }); }
    authUi.busy = false;
    if (mode === 'signin') render();
  },
  guest: () => {
    Store.chooseGuest(true);
    Store.scope(null);
    Store.useRemote(null);
    enterGame(Store.loadLocal() || E.newState());
  },
  'sign-out': async () => {
    closeSheet();
    await Store.settle(s);
    Store.chooseGuest(false);
    await Cloud.signOut();
    toast({ title: 'Signed out', tone: 'sys', ic: 'door', lines: ['Your progress is safe in your Google account.'] });
  },
  'retry-load': () => onAccount(account, true),
  export: async () => {
    const text = JSON.stringify(s);
    const area = $('data-area');
    try { await navigator.clipboard.writeText(text); toast({ title: 'Backup copied', tone: 'good', ic: 'copy', lines: ['Paste it somewhere safe, like a note.'] }); }
    catch { area.innerHTML = `<label class="field"><span>Copy this text and keep it somewhere safe</span><textarea id="bk-out" rows="5" readonly>${esc(text)}</textarea></label>`; $('bk-out').select(); }
  },
  import: () => {
    $('data-area').innerHTML = `<label class="field"><span>Paste your backup</span><textarea id="bk-in" rows="5"></textarea></label><button type="button" class="btn small primary" data-act="import-go">Restore</button>`;
    $('bk-in').focus();
  },
  'import-go': () => {
    try {
      const data = JSON.parse($('bk-in').value);
      if (!data || typeof data !== 'object' || !('xp' in data)) throw new Error('bad');
      const { share } = s; // friends belong to the account you are signed in to, not to the backup
      s = Store.migrate(data);
      s.share = share;
      Store.pushAll(s);
      closeSheet();
      commit();
      toast({ title: 'Backup restored', tone: 'good' });
    } catch { toast({ title: "That doesn't look like a System backup.", tone: 'warn', ic: 'x' }); }
  },
  reset: () => {
    $('data-area').innerHTML = `<p class="note">This erases all progress on this device. Type <b>RESET</b> to confirm.</p><input type="text" id="rs-in" aria-label="Type RESET"><button type="button" class="btn small danger" data-act="reset-go">Erase everything</button>`;
    $('rs-in').focus();
  },
  'reset-go': () => {
    if ($('rs-in').value.trim() !== 'RESET') return toast({ title: 'Type RESET to confirm', tone: 'warn', ic: 'x' });
    friends.forget(); friends.reset();
    s = E.newState();
    ob = freshOb();
    Store.pushAll(s);
    closeSheet();
    commit();
  },
  // onboarding
  'ob-next': () => { ob.step++; render(); window.scrollTo(0, 0); },
  'ob-back': () => { ob.step = Math.max(0, ob.step - 1); render(); },
  'ob-chrono': (el) => { ob.chrono = el.dataset.id; el.parentElement.querySelectorAll('.choice').forEach(c => c.setAttribute('aria-pressed', c === el)); },
  'ob-pick': (el) => {
    const id = el.dataset.id;
    if (ob.picks.includes(id)) ob.picks = ob.picks.filter(x => x !== id);
    else if (ob.picks.length < 5) ob.picks.push(id);
    else return toast({ title: 'Pick up to 5 for now', tone: 'warn', lines: ['You can add more once these feel easy.'] });
    play('click');
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  },
  'ob-menu': (el) => {
    const i = +el.dataset.id, f = document.querySelector('[data-form="ob-5"]');
    ob.base = readDur(f, 'ob');
    ob.menu = ob.menu.includes(i) ? ob.menu.filter(x => x !== i) : [...ob.menu, i];
    const y = window.scrollY; render(); window.scrollTo(0, y);
  },
  'ob-finish': (el) => {
    const t = E.today();
    s.player = { ...s.player, name: ob.name.trim() || 'Player', why: ob.why.trim(), wake: ob.wake, sleep: ob.sleep, chrono: ob.chrono, start: t };
    s.quests = ob.picks.map(id => {
      const [p, i] = id.split(':');
      const q = PACKS.find(x => x.id === p).quests[+i];
      return E.makeQuest({ ...q, anchor: ob.anchors[id] ?? q.anchor, created: t });
    });
    s.menu = ob.menu.map(i => ({ id: E.uid(), ...MENU_IDEAS[i] }));
    if (ob.base) { s.screen.base = ob.base; s.screen.goal = Math.max(30, ob.base > 90 ? ob.base - 60 : ob.base); }
    s.onboarded = true;
    s.lastProcessed = E.addDays(t, -1);
    const ev = [{ type: 'quest', name: 'Drink a glass of water', kind: 'full', xp: 50, gold: 25, stat: 'VIT', pts: 1 }];
    s.stats.VIT += 1;
    const g = E.grant(s, 50);
    location.hash = 'today';
    commit([...ev, ...g.filter(x => x.type !== 'grant'), ...E.rollover(s)], el);
  },
};

// ---------- forms ----------
// Hours and minutes from a pair of fields; null when both are empty
const readDur = (f, id) => { const h = f[id + 'h'].value, m = f[id + 'm'].value; return h === '' && m === '' ? null : Math.min(1440, (+h || 0) * 60 + (+m || 0)); };

// Copy what is typed into the draft before the sheet is drawn again
function readMove(f) {
  const d = ui.draft;
  if (f.mvh) { const h = f.mvh.value, m = f.mvm.value; d.min = h === '' && m === '' ? null : (+h || 0) * 60 + (+m || 0); }
  if (f.km) d.km = f.km.value;
  if (f.date) d.date = f.date.value;
  if (f.spot) d.spot = f.spot.value;
  d.nature = f.nature.checked; d.with = f.with.checked; d.note = f.note.value;
  return d;
}
function openMove(o) { const d = V.newMove(o); ui.draft = d; openSheet(V.moveSheet(s, d)); }
function readSpot() { const f = document.querySelector('[data-form="spot"]'), d = ui.draft; d.name = f.name.value; d.note = f.note.value; return d; }
function openSpot(o) { const d = V.newSpot(o); ui.draft = d; openSheet(V.spotSheet(d)); }
async function findMe(use) {
  const d = readSpot();
  const draw = () => { if (ui.draft === d) redrawSheet(V.spotSheet(d)); };
  Object.assign(d, { busy: true, msg: '' }); draw();
  try {
    const p = await locate();
    if (p.off > 1500) d.msg = "This device only knows roughly where you are, so pick a direction and distance instead.";
    else use(p, ui.draft === d ? readSpot() : d);
  } catch (e) { d.msg = e.message; }
  d.busy = false; draw();
}
async function openGpx(file) {
  if (!file) return;
  if (file.size > 30e6) return toast({ title: 'That file is too big to read here', tone: 'warn', ic: 'x' });
  try {
    const r = readGpx(await file.text());
    if (r.min < 1) throw new Error("That recording has no times in it, so its length isn't known. Type it in instead.");
    const k = r.start ? E.keyOf(new Date(r.start)) : E.today(), t = E.today();
    const kind = E.moveOf(r.type || 'walk');
    openMove({ type: kind.id, effort: kind.effort, nature: !!kind.nature, min: r.min, km: r.km, gain: r.gain, shape: r.shape, src: r.src, at: r.start, when: k >= t ? 'today' : k === E.addDays(t, -1) ? 'yesterday' : 'earlier', date: k < t ? k : '' });
  } catch (e) { toast({ title: e.message || "That file couldn't be read.", tone: 'warn', ic: 'x', ms: 5000 }); }
}

const FORMS = {
  ...friends.forms,
  person: (f) => {
    const d = { ...ui.draft, name: f.name.value, note: f.note.value }, had = s.people.length;
    const ev = d.id ? E.editPerson(s, d.id, d) : E.addPerson(s, d);
    if (ev[0]?.type === 'error') return feedback(ev);
    ui.person = d.id || s.people[had].id;
    closeSheet();
    if (route() !== 'people') location.hash = 'people';
    commit(ev);
  },
  hang: (f) => {
    const pair = s.hang?.plan, o = { report: f.report.value, min: Math.round(+f.min.value) || 0, note: f.note.value };
    closeSheet();
    commit(E.hangFinish(s, o));
    if (pair) friends.clearPlan(pair);
  },
  move: (f) => {
    const d = readMove(f), t = E.today();
    if (!d.min) { toast({ title: 'How many minutes was it?', tone: 'warn', ic: 'x' }); return $('mv-m')?.focus(); }
    const k = d.when === 'today' ? t : d.when === 'yesterday' ? E.addDays(t, -1) : d.date || E.addDays(t, -2);
    const ev = E.logMove(s, { ...d, k, km: String(d.km).replace(',', '.') });
    if (ev[0]?.type === 'error') return feedback(ev);
    if (d.timed) E.liveDrop(s);
    const q = d.when === 'today' && d.quest && s.quests.find(x => x.id === d.quest);
    if (q) { ui.just = q.id; ev.push(...E.complete(s, q.id, 'full')); }
    closeSheet();
    commit(ev, null, [k]);
  },
  spot: (f) => {
    const d = readSpot();
    if (!d.gps && (d.dir == null || d.ring == null)) { d.msg = d.dir == null ? 'Pick a direction from home.' : 'Pick a rough distance.'; redrawSheet(V.spotSheet(d)); return document.querySelector(d.dir == null ? '.rose .choice' : '[data-group="ring"]')?.focus(); }
    const at = d.gps ? d.km : d.was?.ring === d.ring ? d.was.km : RINGS[d.ring].at;
    const m = { ...d, km: at }, had = s.spots.length;
    const ev = d.id ? E.editSpot(s, d.id, m) : E.addSpot(s, m);
    closeSheet();
    if (s.spots.length > had) { ui.spot = ui.fresh = s.spots[had].id; }
    if (route() !== 'explore') location.hash = 'explore';
    commit(ev);
    if (s.spots.length > had) $('fog')?.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
  },
  screen: (f) => {
    const min = readDur(f, 'sc'), goal = readDur(f, 'sg'), y = E.addDays(E.today(), -1);
    if (goal) s.screen.goal = goal;
    closeSheet();
    commit(min == null ? [] : E.logScreen(s, y, min), null, [y]);
    if (min == null) toast({ title: 'Goal saved', tone: 'good', ic: 'phone' });
  },
  challenge: (f) => { const d = ui.draft; const app = f.app?.value.trim() || ''; closeSheet(); commit(E.startChallenge(s, d.rule, d.len, app)); },
  menu: (f) => {
    const name = f.name.value.trim();
    if (!name) return;
    s.menu.push({ id: E.uid(), name, cat: f.cat.value });
    commit(); redrawSheet(V.menuSheet(s)); $('mn-name').focus();
  },
  'ob-1': (f) => { ob.name = f.name.value; ob.why = f.why.value; ob.step = 2; render(); window.scrollTo(0, 0); },
  'ob-2': (f) => { ob.wake = f.wake.value || ob.wake; ob.sleep = f.sleep.value || ob.sleep; ob.step = 3; render(); window.scrollTo(0, 0); },
  'ob-4': (f) => { ob.picks.forEach((id, i) => { ob.anchors[id] = f['a' + i].value.trim(); }); ob.step = 5; render(); window.scrollTo(0, 0); },
  'ob-5': (f) => { ob.base = readDur(f, 'ob'); ob.step = 6; render(); window.scrollTo(0, 0); },
  quest: (f) => {
    const d = ui.draft;
    const data = { name: f.name.value.trim(), min: f.min.value.trim(), anchor: f.anchor.value.trim(), keystone: f.keystone.checked, stat: d.stat, tier: d.tier, slot: d.slot, days: d.days };
    if (!data.name) return;
    if (d.id) Object.assign(s.quests.find(q => q.id === d.id), data);
    else s.quests.push(E.makeQuest(data));
    closeSheet();
    commit();
    toast({ title: d.id ? 'Quest saved' : 'Quest added', tone: 'good' });
  },
  item: (f) => {
    const d = ui.draft;
    const data = { name: f.name.value.trim(), price: Math.max(5, Math.round(+f.price.value || 0)), limit: Math.max(0, Math.round(+f.limit.value || 0)) };
    if (!data.name) return;
    if (d.id) Object.assign(s.shop.find(x => x.id === d.id), data);
    else s.shop.push({ id: E.uid(), ...data });
    closeSheet();
    commit();
  },
  review: (f) => {
    const answers = { good: f.good.value.trim(), bad: f.bad.value.trim(), next: f.next.value.trim() };
    if (!answers.good && !answers.bad && !answers.next) return toast({ title: 'Write at least one answer first', tone: 'warn', ic: 'x' });
    commit(E.saveReview(s, answers));
  },
  settings: (f) => {
    s.player.name = f.name.value.trim() || s.player.name;
    s.player.why = f.why.value.trim();
    s.player.wake = f.wake.value || s.player.wake;
    s.player.sleep = f.sleep.value || s.player.sleep;
    s.settings.sound = f.sound.checked;
    s.settings.fx = f.fx.checked;
    setSound(s.settings.sound);
    closeSheet();
    commit();
    toast({ title: 'Settings saved', tone: 'good' });
  },
};

// ---------- wiring ----------
function wire() {
  document.addEventListener('click', e => {
    unlockAudio();
    if (e.target.matches('[data-scrim]')) return closeSheet();
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACTIONS[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'mv-file') openGpx(e.target.files[0]); });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    FORMS[f.dataset.form]?.(f);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('sheet-root').innerHTML) closeSheet();
    const bar = (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.chart .col');
    if (bar) { e.preventDefault(); const id = bar.dataset.id; ACTIONS.bar(bar); document.querySelector(`.chart [data-id="${id}"]`)?.focus(); }
  });
  // Hovering a column reads it out, like a tooltip
  document.addEventListener('pointerover', e => { const c = e.pointerType === 'mouse' && e.target.closest('.chart .col'); if (c && ui.bar !== c.dataset.id) ACTIONS.bar(c); });
  addEventListener('hashchange', () => { if (mode === 'game' && s?.onboarded) { shortcut(); render(); if (route() === 'people') friends.refresh(); $('main').focus({ preventScroll: true }); window.scrollTo(0, 0); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; tick(true); if (route() === 'people') friends.refresh(); });
}

// Home-screen shortcuts: straight to the pause, or straight to the log
function shortcut() {
  if (location.hash === '#urge') { history.replaceState(null, '', '#unplug'); openUrge(); }
  if (location.hash === '#log') { history.replaceState(null, '', '#explore'); openMove({}); }
  if (invite()) friends.refresh(true);
}
// An invite link (#join-CODE) waits here until the player is signed in and ready to answer
function invite() {
  const m = /^#join-([\w-]{8,9})$/i.exec(location.hash);
  if (!m) return false;
  history.replaceState(null, '', '#people');
  if (Cloud.enabled()) friends.invited(m[1]);
  else toast({ title: 'Friends are not switched on here', tone: 'sys', ic: 'people', lines: ['Open the link on the website your friend uses.'], ms: 5000 });
  return true;
}

let lastDay = null;
function tick(force) {
  if (!s?.onboarded) return;
  countSpent();
  const t = E.today();
  if (force || t !== lastDay) {
    if (t !== lastDay) loadSpent();
    lastDay = t;
    const ev = E.rollover(s);
    if (ev.length) commit(ev);
  }
  if (s.expedition) {
    const left = s.expedition.ends - Date.now(), el = $('exp-time');
    if (el && left > 0) el.textContent = V.clock(left);
    else if (left <= 0 && !s.expedition.rung) { s.expedition.rung = true; play('bell'); commit([]); }
  }
  if (s.hang) { const el = $('hang-time'); if (el) el.textContent = V.clock(E.hangMs(s)); }
  if (s.live && !s.live.paused) { const el = $('live-time'); if (el) el.textContent = V.clock(E.liveMs(s)); }
  if (s.dungeon) {
    const ev = E.dungeonTick(s);
    if (ev.length) commit(ev);
    else if (route() === 'dungeon') updateGate();
  }
}

function updateGate() {
  const g = s.dungeon;
  const el = $('gate-time');
  if (!g || !el) return;
  const left = Math.max(0, g.ends - Date.now());
  el.textContent = V.clock(left);
  // the light climbs a little every second
  const total = g.ends - g.start;
  if (g.phase === 'focus') $('gate-live')?.style.setProperty('--p', `${((1 - left / total) * 100).toFixed(2)}%`);
}

// ---------- boot ----------
function start(hot = {}) {
  window.claude?.hot?.snapshot?.(() => ({ state: s }));
  invite();
  setSky();
  buildScene();
  wire();
  motes();
  setInterval(setSky, 60000);
  setInterval(tick, 1000);
  Store.watchStatus(() => {});
  registerWorker();
  if (Cloud.enabled()) {
    // Website with Google sign-in: wait to hear who is signed in
    mode = 'boot';
    render();
    Cloud.watch(user => onAccount(user), e => {
      authUi.error = Cloud.message(e);
      if (mode === 'boot') mode = 'signin';
      if (mode === 'signin') render();
    });
    return;
  }
  enterGame(Store.loadLocal() || (hot.state ? Store.migrate(hot.state) : E.newState()));
  Store.connect().then(r => { if (r) syncRemote(); });
}

function enterGame(state) {
  s = state;
  mode = 'game';
  setSound(s.settings.sound);
  if (s.onboarded) {
    const ev = E.rollover(s);
    lastDay = E.today();
    loadSpent();
    Store.save(s, [E.today()]);
    render();
    setTimeout(() => feedback(ev), 400);
    shortcut();
    friends.refresh();
  } else render();
}

// Runs at start and whenever the Google account changes
async function onAccount(user, again = false) {
  const before = account?.uid || null;
  account = user;
  if (before !== (user?.uid || null)) friends.reset();
  if (!user) {
    Store.useRemote(null);
    Store.scope(null);
    if (Store.guestChosen()) { if (before || mode !== 'game') enterGame(Store.loadLocal() || E.newState()); }
    else { s = null; mode = 'signin'; render(); }
    return;
  }
  if (!again && before === user.uid && mode === 'game') return;
  Store.chooseGuest(false);
  Store.scope(user.uid);
  Store.useRemote(Cloud.remoteFor(user.uid));
  const local = Store.loadLocal();
  if (local) {
    // Play straight away with this device's copy, then catch up with the account
    enterGame(local);
    syncRemote();
    return;
  }
  mode = 'boot';
  render();
  const got = await Store.pull();
  if (account?.uid !== user.uid) return;
  if (!got) {
    // Unknown (offline?): don't start a fresh game over a save we couldn't read
    authUi.error = "Couldn't load your save. Check your internet connection and try again.";
    authUi.retry = true;
    mode = 'signin';
    render();
    return;
  }
  authUi.error = ''; authUi.retry = false;
  if (got.state) { enterGame(got.state); return; }
  const guest = Store.loadGuest();
  if (guest?.onboarded) {
    // Progress made before signing in moves into the account
    enterGame(guest);
    Store.pushAll(s);
    Store.clearGuest();
    toast({ title: 'Progress saved to your account', tone: 'good', ic: 'check', lines: ['Sign in on any device to pick it up.'], ms: 4500 });
    return;
  }
  ob.name = ob.name || (user.name || '').split(' ')[0];
  enterGame(E.newState());
}

const accountInfo = () => (account ? { kind: 'google', name: account.name, email: account.email }
  : Cloud.enabled() ? { kind: 'guest' } : { kind: Store.remoteLabel() ? 'claude' : 'local' });

// Merge with the online save: the newer one wins
async function syncRemote() {
  const got = await Store.pull();
  if (!got) { setTimeout(() => { if (Store.remoteLabel()) syncRemote(); }, 30000); return; }
  if (got.empty) { if (s.onboarded) Store.pushAll(s); return; }
  const remote = got.state;
  if ((remote.updatedAt || 0) > (s.updatedAt || 0)) {
    s = remote;
    setSound(s.settings.sound);
    const ev = E.rollover(s);
    Store.save(s, [E.today()]);
    render();
    toast({ title: 'Progress synced', tone: 'sys', lines: ['Loaded your latest save from your account.'] });
    feedback(ev);
    friends.refresh();
  } else if ((s.updatedAt || 0) > (remote.updatedAt || 0)) {
    Store.pushAll(s);
  }
}

function registerWorker() {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch { /* sandboxed */ }
}

const hot = window.claude?.hot;
if (hot?.ready) hot.ready(d => start(d || {}));
else start(hot?.data ?? {});
