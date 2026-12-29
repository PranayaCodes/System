// Boot, routing, actions and feedback.
import * as E from './engine.js';
import * as Store from './store.js';
import * as V from './views.js';
import * as Cloud from './cloud.js';
import { PACKS, RANKS, DUNGEON_PRESETS, TITLES, ALLIES, BOSSES, RARITY } from './data.js';
import { toast, celebrate, floatText, burst, motes, esc } from './fx.js';
import { play, buzz, unlockAudio, setSound } from './sound.js';
import { hills, cloud, ally, bossArt, hero } from './art.js';

let s = null;
const ui = { preset: '50', draft: null };
// Website with Google sign-in: 'boot' while checking, 'signin' for the sign-in screen
let mode = 'game';
let account = null;                    // the signed-in Google player
const authUi = { busy: false, error: '', retry: false };
let ob = { step: 0, name: '', buddy: '', why: '', wake: '06:30', sleep: '22:30', chrono: 'morning', picks: [], anchors: {} };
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
    return;
  }
  document.body.classList.toggle('calm', !s.settings.fx);
  document.documentElement.style.setProperty('--rank', E.rankOf(s).color);
  if (!s.onboarded) {
    document.body.classList.add('ob');
    $('main').innerHTML = V.onboarding(ob);
    return;
  }
  document.body.classList.remove('ob');
  const r = route();
  document.body.dataset.route = r;
  $('hud').innerHTML = V.hud(s);
  $('side').innerHTML = V.side(r, s);
  $('tabs').innerHTML = V.tabs(r, s);
  $('main').innerHTML = V[r](s, ui);
  ui.just = null;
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

const bossName = id => BOSSES.find(b => b.id === id)?.name || 'the boss';

// ---------- feedback for engine events ----------
function feedback(events, from) {
  const rank = E.rankOf(s);
  // Several allies at once (an old save, or a big day): one moment for all
  const joined = events.filter(e => e.type === 'ally');
  if (joined.length > 1) {
    events = events.filter(e => e.type !== 'ally');
    const list = joined.map(e => ALLIES.find(a => a.id === e.id));
    play('level');
    celebrate({ kind: 'ally', kicker: 'New allies', title: `${list.length} allies join you`, text: `${list.map(a => `${a.name} the ${a.role.toLowerCase()}`).join(', ')}. Pick who fights beside you on the Party screen.`, color: '#B79AF0', bg: '#1A1A2A', button: 'Meet them', art: `<div class="duo">${list.slice(0, 3).map(a => ally(a.id, { size: 104, label: a.name })).join('')}</div>` });
  }
  for (const e of events) {
    switch (e.type) {
      case 'quest': {
        play(e.kind === 'full' ? 'quest' : 'min'); buzz();
        floatText(from, `+${e.xp} XP`);
        if (from) { const r = from.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, null, e.kind === 'full' ? 18 : 8); }
        toast({ title: e.kind === 'full' ? 'Quest complete' : 'Tiny version done', tone: 'good', lines: [`+${e.xp} XP`, `+${e.gold} Gold`, `${e.stat} +${e.pts}`, ...(e.raid ? [`${e.raid} damage to ${bossName(s.raid?.boss)}`] : []), ...(e.bonus ? [`+${e.bonus} comeback bonus`] : []), ...(e.capped ? ['Daily soft cap: recovery is part of training'] : [])] });
        break;
      }
      case 'loot': play('loot'); toast({ title: `${RARITY[e.rarity]?.name || 'Common'} loot: ${e.name}`, tone: { common: 'sys', rare: 'sys', epic: 'rare', legendary: 'gold' }[e.rarity] || 'rare', ic: 'spark', lines: [`+${e.gold} Gold`], ms: e.rarity === 'legendary' ? 4500 : 2600 }); if (e.rarity === 'legendary') burst(innerWidth / 2, innerHeight / 3, null, 50); break;
      case 'ally': {
        const a = ALLIES.find(x => x.id === e.id);
        play('level');
        celebrate({ kind: 'ally', kicker: `${RARITY[a.rarity].name} ally`, title: `${a.name} joins you`, text: `${a.role}. ${a.about} ${e.joined ? 'Already in your party.' : 'Add them to your party from the Party screen.'}`, color: RARITY[a.rarity].color, bg: '#1A1A2A', button: 'Welcome', art: `<div class="duo">${hero(s.rank, { size: 130, mood: 'cheer' })}${ally(a.id, { size: 130, label: a.name })}</div>` });
        break;
      }
      case 'bond': { const a = ALLIES.find(x => x.id === e.id); toast({ title: `Bond with ${a.name}: level ${e.level}`, tone: 'rare', ic: 'star', lines: ['Their perk just got stronger.'] }); break; }
      case 'party': play(e.on ? 'quest' : 'min'); break;
      case 'raid-new': toast({ title: e.first ? `Raid boss: ${bossName(e.boss)}` : `A new raid boss appears: ${bossName(e.boss)}`, tone: 'danger', ic: 'crown', lines: [`${e.hp} HP. Every XP you earn this week is damage.`], ms: 4500 }); break;
      case 'raid-escaped': toast({ title: `${bossName(e.boss)} got away`, tone: 'warn', ic: 'crown', lines: [`It had ${e.left} HP left. No penalty, a new boss is here.`], ms: 4500 }); break;
      case 'raid-won': {
        const b = BOSSES.find(x => x.id === e.boss);
        const names = e.party.map(id => ALLIES.find(a => a.id === id)?.name).filter(Boolean);
        play('level');
        celebrate({ kind: 'raid', kicker: 'Raid cleared', title: `${b.name} falls`, text: `+${e.gold} Gold from the raid chest.${names.length ? ` ${names.join(' and ')} fought beside you.` : ''} A new boss arrives on Monday.`, color: b.color, bg: '#2A1616', button: 'Claim', art: `<div class="duo">${hero(s.rank, { size: 130, mood: 'cheer' })}${bossArt(b.id, { size: 150, beaten: true, label: b.name })}</div>` });
        break;
      }
      case 'day-cleared': toast({ title: 'All daily quests cleared', tone: 'good', ic: 'flame', lines: [`Streak: ${e.streak} day${e.streak === 1 ? '' : 's'}`] }); break;
      case 'level': play('level'); celebrate({ kind: 'level', kicker: 'Level up', title: `Level ${e.level}`, text: LEVEL_LINES[e.level % LEVEL_LINES.length], rank: s.rank, color: '#E8B84A', bg: '#2A2410' }); break;
      case 'exam-ready': toast({ title: `${e.rank}-rank exam unlocked`, tone: 'rare', ic: 'crown', lines: ['Start it from the Quests or Status screen.'], ms: 4000 }); break;
      case 'exam-start': toast({ title: `${e.rank}-rank exam started`, tone: 'rare', ic: 'crown', lines: ['Clear your daily quests to pass.'] }); break;
      case 'rank-up': { const r = RANKS.find(x => x.id === e.rank); play('level'); celebrate({ kind: 'rank', kicker: 'Rank up', title: `${e.rank}-Rank`, text: `You are now a ${r.name}. New gear unlocked.`, rank: e.rank, color: r.color, bg: '#1E2A22', button: 'Continue' }); break; }
      case 'exam-failed': toast({ title: `${e.rank}-rank exam ended`, tone: 'warn', lines: ["Not this time. Start it again whenever you're ready."], ms: 4500 }); break;
      case 'milestone': play('level'); celebrate({ kind: 'streak', kicker: 'Streak milestone', title: `${e.days} days`, text: MILESTONE_LINES[e.days] || 'Keep going.', rank: s.rank, color: '#F2955A', bg: '#3A1E10' }); break;
      case 'shield-earned': toast({ title: 'Streak Shield earned', tone: 'sys', ic: 'shield', lines: ['It protects your streak on one missed day.'] }); break;
      case 'shield-used': toast({ title: 'A Shield protected your streak', tone: 'sys', ic: 'shield', lines: [`You missed ${e.date}, but your streak is safe.`], ms: 4500 }); break;
      case 'wounded': toast({ title: 'Streak wounded', tone: 'warn', ic: 'flame', lines: [`One missed day doesn't erase ${e.streak} days of work. Clear today's quests to heal it.`], ms: 6000 }); break;
      case 'broken': toast({ title: `Streak ended at ${e.streak} days`, tone: 'warn', ic: 'flame', lines: [`Your best is ${e.best}. Total days completed stays. Start again today.`], ms: 6000 }); break;
      case 'penalty': play('penalty'); toast({ title: 'Penalty Quest', tone: 'danger', ic: 'lock', lines: [`${e.loss ? `-${e.loss} Gold. ` : ''}Clear it to unlock the shop.`], ms: 5000 }); break;
      case 'penalty-done': play('quest'); toast({ title: 'Balance restored', tone: 'good', lines: ['The shop is open again.', 'DIS +1'] }); break;
      case 'comeback': celebrate({ kind: 'comeback', kicker: 'Welcome back', title: 'Back on the trail', text: 'Your streak starts fresh, but your XP, stats and best streak are safe. No penalties piled up. Your first quest today gives bonus XP.', rank: s.rank, color: '#4FE0A0', bg: '#123A2A', button: 'Continue' }); break;
      case 'dungeon-start': play('start'); break;
      case 'dungeon-clear': play('bell'); celebrate({ kind: 'dungeon', kicker: 'Dungeon cleared', title: `${e.min} min`, text: `+${e.xp} XP, +${e.gold} Gold, Focus +${e.pts}. Now take your break: stand up and look away from screens.`, rank: s.rank, color: '#4FE0A0', bg: '#10302A', button: 'Start break' }); break;
      case 'dungeon-failed': play('penalty'); toast({ title: 'You left the dungeon', tone: 'warn', ic: 'door', lines: ['No XP this time. Try a shorter dungeon next.'] }); break;
      case 'rest-over': play('bell'); toast({ title: 'Break over', tone: 'sys', ic: 'dungeon', lines: ['Ready for another gate?'] }); break;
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

function commit(events = [], from) {
  Store.save(s, [E.today()]);
  feedback(events, from);
  render();
}

// ---------- sheets ----------
function openSheet(html, onOpen) {
  closeSheet();
  const root = $('sheet-root');
  root.innerHTML = `<div class="scrim" data-scrim><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const first = root.querySelector('input,select,textarea,button');
  first?.focus();
  onOpen?.(root);
}
function closeSheet() { $('sheet-root').innerHTML = ''; ui.draft = null; }

// ---------- actions ----------
const ACTIONS = {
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
  'party-join': (el) => {
    let ev = E.joinParty(s, el.dataset.id);
    // Party full: swap out the member who joined first
    if (ev[0]?.type === 'error' && s.party.length) { E.leaveParty(s, s.party[0]); ev = E.joinParty(s, el.dataset.id); }
    commit(ev);
  },
  'party-leave': (el) => commit(E.leaveParty(s, el.dataset.id)),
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
      s = Store.migrate(data);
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
    s = E.newState();
    ob = { step: 0, name: '', buddy: '', why: '', wake: '06:30', sleep: '22:30', chrono: 'morning', picks: [], anchors: {} };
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
  'ob-finish': (el) => {
    const t = E.today();
    s.player = { ...s.player, name: ob.name.trim() || 'Player', buddy: ob.buddy.trim() || 'Onyx', why: ob.why.trim(), wake: ob.wake, sleep: ob.sleep, chrono: ob.chrono, start: t };
    s.quests = ob.picks.map(id => {
      const [p, i] = id.split(':');
      const q = PACKS.find(x => x.id === p).quests[+i];
      return E.makeQuest({ ...q, anchor: ob.anchors[id] ?? q.anchor, created: t });
    });
    s.onboarded = true;
    s.lastProcessed = E.addDays(t, -1);
    const ev = [{ type: 'quest', name: 'Drink a glass of water', kind: 'full', xp: 50, gold: 25, stat: 'VIT', pts: 1 }];
    s.stats.VIT += 1;
    const g = E.grant(s, 50);
    location.hash = 'today';
    commit([...ev, ...g.filter(x => x.type !== 'grant')], el);
  },
};

// ---------- forms ----------
const FORMS = {
  'ob-1': (f) => { ob.name = f.name.value; ob.buddy = f.buddy.value; ob.why = f.why.value; ob.step = 2; render(); window.scrollTo(0, 0); },
  'ob-2': (f) => { ob.wake = f.wake.value || ob.wake; ob.sleep = f.sleep.value || ob.sleep; ob.step = 3; render(); window.scrollTo(0, 0); },
  'ob-4': (f) => { ob.picks.forEach((id, i) => { ob.anchors[id] = f['a' + i].value.trim(); }); ob.step = 5; render(); },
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
    s.player.buddy = f.buddy.value.trim() || 'Onyx';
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
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    FORMS[f.dataset.form]?.(f);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('sheet-root').innerHTML) closeSheet(); });
  addEventListener('hashchange', () => { if (mode === 'game' && s?.onboarded) { render(); $('main').focus({ preventScroll: true }); window.scrollTo(0, 0); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(true); });
}

let lastDay = null;
function tick(force) {
  if (!s?.onboarded) return;
  const t = E.today();
  if (force || t !== lastDay) {
    lastDay = t;
    const ev = E.rollover(s);
    if (ev.length) commit(ev);
  }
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
  // redraw the ticks only when another tick lights up
  const total = g.ends - g.start;
  const prog = g.phase === 'focus' ? 1 - left / total : left / total;
  const lit = Math.round(prog * 12);
  const wrap = $('gate-live');
  if (wrap && wrap.dataset.lit !== String(lit)) {
    wrap.dataset.lit = lit;
    render();
  }
}

// ---------- boot ----------
function start(hot = {}) {
  window.claude?.hot?.snapshot?.(() => ({ state: s }));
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
    Store.save(s, [E.today()]);
    render();
    setTimeout(() => feedback(ev), 400);
  } else render();
}

// Runs at start and whenever the Google account changes
async function onAccount(user, again = false) {
  const before = account?.uid || null;
  account = user;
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
