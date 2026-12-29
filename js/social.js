// Runs the friends part of the People screen: loads it, keeps your card up to
// date, and handles every friend button. Storage lives in friends.js.
import * as E from './engine.js';
import * as F from './friends.js';
import * as P from './people.js';
import { PEOPLE } from './data.js';
import { toast } from './fx.js';

const JOIN = 'the-system/join', EVERY = 60000;
const read = () => { try { return F.cleanCode(localStorage.getItem(JOIN)); } catch { return ''; } };
const keep = c => { try { if (c) localStorage.setItem(JOIN, c); else localStorage.removeItem(JOIN); } catch { /* private mode */ } };

export function shareText(text, okTitle, after) {
  const copy = () => navigator.clipboard.writeText(text).then(() => { toast({ title: okTitle, tone: 'good', ic: 'copy', lines: after ? [after] : [] }); }, () => toast({ title: "Couldn't copy it. Select the text and copy it yourself.", tone: 'warn', ic: 'x' }));
  if (!navigator.share) return copy();
  return navigator.share({ text }).then(() => after && toast({ title: after, tone: 'good', ic: 'chat' }), e => (e?.name === 'AbortError' ? null : copy()));
}

// `app` gives access to the running game: s(), uid(), commit, render, openSheet, redrawSheet, closeSheet, ui
export function social(app) {
  const net = { list: null, busy: false, error: '', join: read() };
  let at = 0, sent = '', open = null, turn = 0;
  const { ui } = app;
  const by = pair => (net.list || []).find(l => l.pair === pair);
  const live = () => !!app.uid() && app.s()?.share.on;

  const card = () => {
    const s = app.s();
    return { name: (s.player.name || 'Player').slice(0, 24), level: E.levelInfo(s.xp).level, rank: s.rank, place: s.world.at || '', title: s.title || '', active: s.share.active ? Math.round(E.weekOf(s).active) : null, week: E.weekStart(E.today()) };
  };
  async function sendCard() {
    const c = card(), key = JSON.stringify(c);
    if (key === sent) return;
    await F.putCard(app.uid(), c);
    sent = key;
  }
  const redraw = () => {
    app.render();
    if (open && ui.sheet === 'friend') { const l = by(open); if (l && l.state === 'on') app.redrawSheet(P.friendSheet(app.s(), l)); else app.closeSheet(); }
  };

  // Loads friends, then sends what changed on your side
  async function refresh(force = false) {
    if (!live() || net.busy || (!force && Date.now() - at < EVERY)) return;
    const uid = app.uid(), mine = turn;
    net.busy = true; net.error = ''; at = Date.now();
    app.render();
    try {
      const list = await F.load(uid);
      if (mine !== turn) return;
      net.list = list;
      await sendCard();
      for (const l of list) {
        const t = l.team;
        if (l.state !== 'on' || !t || t.me == null || t.week !== E.weekStart(E.today())) continue;
        const part = E.teamPart(app.s(), t.kind);
        if (part !== t.me) { await F.putPart(uid, l.pair, part); t.me = part; }
      }
    } catch (e) { if (mine === turn) net.error = F.reason(e); }
    if (mine !== turn) return;
    net.busy = false;
    redraw();
    offerJoin();
  }
  // One change at a time, then a fresh look at everything
  async function change(fn, ok) {
    if (net.busy) return false;
    const mine = turn;
    net.busy = true;
    let done = false;
    try { await fn(); done = true; } catch (e) { if (mine === turn) toast({ title: F.reason(e), tone: 'warn', ic: 'x', ms: 5000 }); }
    if (mine !== turn) return false;
    net.busy = false;
    if (done) ok?.();
    await refresh(true);
    return done;
  }
  function openFriend(pair) { const l = by(pair); if (!l || l.state !== 'on') return; open = pair; app.openSheet(P.friendSheet(app.s(), l)); ui.sheet = 'friend'; }
  function openAdd(d = {}) { ui.draft = { code: '', msg: '', ...d }; app.openSheet(P.addSheet(ui.draft)); }
  function offerJoin() {
    if (!net.join || !live() || net.error || document.querySelector('#sheet-root .sheet')) return;
    const code = net.join;
    net.join = ''; keep('');
    openAdd({ code });
  }
  const twice = (el, text) => { if (el.dataset.sure) return true; el.dataset.sure = '1'; el.lastChild.textContent = text; return false; };
  const link = () => `${location.origin}${location.pathname}#join-${app.s().share.code}`;
  const person = l => app.s().people.find(p => p.uid === l.uid);

  const actions = {
    'fr-on': async () => {
      const s = app.s(), uid = app.uid();
      if (!uid || net.busy) return;
      s.share.active = document.getElementById('fr-active')?.checked ?? s.share.active;
      const mine = turn;
      net.busy = true; net.error = ''; app.render();
      try {
        sent = '';
        await sendCard();
        if (!s.share.code) s.share.code = await F.freshCode(uid, card().name, '');
        if (mine !== turn) return;
        s.share.on = true;
      } catch (e) { if (mine === turn) net.error = e?.code === 'permission-denied' ? 'Friends are not set up on this website yet. The newest firestore.rules still have to be deployed (see docs/firebase-setup.md).' : F.reason(e); }
      net.busy = false;
      app.commit();
      refresh(true);
    },
    'fr-refresh': () => refresh(true),
    'fr-share': () => shareText(`Join me in The System. Open this link, then say hello: ${link()}\nMy invite code: ${F.showCode(app.s().share.code)}`, 'Invite copied', ''),
    'fr-add': () => openAdd(),
    'fr-set': () => app.openSheet(P.shareSheet(app.s(), card())),
    'fr-active': () => {
      const s = app.s();
      s.share.active = !s.share.active;
      app.commit();
      app.redrawSheet(P.shareSheet(s, card()));
      document.getElementById('fr-active')?.focus();
      sendCard().catch(e => toast({ title: F.reason(e), tone: 'warn', ic: 'x' }));
    },
    'fr-code': () => change(async () => { const s = app.s(); s.share.code = await F.freshCode(app.uid(), card().name, s.share.code); app.closeSheet(); app.commit(); }, () => toast({ title: 'New invite code', tone: 'good', ic: 'refresh', lines: ['The old one no longer works.'] })),
    'fr-off': async el => {
      if (!twice(el, 'Tap again to turn it off')) return;
      const s = app.s();
      if (net.busy) return;
      net.busy = true;
      try {
        await F.leave(app.uid(), s.share.code, await F.load(app.uid(), 200));
        Object.assign(s.share, { on: false, code: '' });
        net.list = null; sent = ''; at = 0;
        app.closeSheet();
        toast({ title: 'Friends turned off', tone: 'sys', ic: 'door', lines: ['Your card, code and friendships are deleted.'] });
      } catch (e) { toast({ title: F.reason(e), tone: 'warn', ic: 'x', ms: 5000 }); }
      net.busy = false;
      app.commit();
    },
    'fr-yes': el => {
      const l = by(el.dataset.id);
      if (!l) return;
      if (net.list.filter(x => x.state === 'on').length >= PEOPLE.friends) return toast({ title: `You can have up to ${PEOPLE.friends} friends here`, tone: 'warn', ic: 'people' });
      change(() => F.accept(l.pair), () => toast({ title: `You and ${l.name} are friends now`, tone: 'good', ic: 'people' }));
    },
    'fr-no': el => change(() => F.remove(el.dataset.id)),
    'fr-end': el => { if (twice(el, 'Tap again to remove them')) { app.closeSheet(); change(() => F.remove(el.dataset.id), () => toast({ title: 'Removed', tone: 'sys', ic: 'trash', ms: 1800 })); } },
    'fr-circle': el => { const l = by(el.dataset.id); if (l) { ui.draft = P.newPerson(app.s(), { name: l.name, uid: l.uid, seen: 'month' }); app.openSheet(P.personSheet(ui.draft)); } },
    friend: el => openFriend(el.dataset.id),
    cheer: el => {
      const { id, kind } = el.dataset;
      change(() => F.cheer(app.uid(), id, kind).catch(e => { throw e?.code === 'permission-denied' ? Object.assign(new Error('You sent one a little while ago. Try again later.'), { said: true }) : e; }), () => app.commit(E.logCheer(app.s(), id, kind), el));
    },
    'plan-new': el => { const l = by(el.dataset.id); if (l) { ui.draft = P.newPlan(l); app.openSheet(P.planSheet(ui.draft)); } },
    pl: el => { const d = readPlan(); d.what = el.dataset.id; app.redrawSheet(P.planSheet(d)); },
    'plan-yes': el => change(() => F.answer(el.dataset.id, true), () => toast({ title: "It's on", tone: 'good', ic: 'calendar', lines: ['You will find it on the Quests screen when the day is near.'] })),
    'plan-no': el => change(() => F.answer(el.dataset.id, false)),
    'plan-clear': el => change(() => F.clearPlan(el.dataset.id)),
    'plan-met': el => {
      const l = by(el.dataset.id), p = l && person(l);
      change(() => F.clearPlan(l.pair), () => {
        const ev = p ? E.logReach(app.s(), p.id, 'met').filter(e => e.type !== 'error') : [];
        if (ev.length) app.commit(ev); else toast({ title: 'Glad you met', tone: 'good', ic: 'people' });
      });
    },
    'plan-hang': el => { const l = by(el.dataset.id), p = l && person(l); if (l) { ui.draft = P.newHang(p ? { ids: [p.id], plan: l.pair } : { others: 1, plan: l.pair }); app.openSheet(P.hangSheet(app.s(), ui.draft)); } },
    'team-go': el => { const { id, kind } = el.dataset; change(() => F.startTeam(app.uid(), id, kind, E.weekStart(E.today()), E.teamPart(app.s(), kind)), () => toast({ title: 'Team quest started', tone: 'good', ic: 'people', lines: [`Waiting for ${by(id)?.name || 'your friend'} to join in.`] })); },
    'team-join': el => { const l = by(el.dataset.id); if (l?.team) change(() => F.putPart(app.uid(), l.pair, E.teamPart(app.s(), l.team.kind)), () => toast({ title: 'You joined the team quest', tone: 'good', ic: 'people' })); },
    'team-claim': el => { const l = by(el.dataset.id), s = app.s(); if (l && P.teamDone(s, l)) { app.closeSheet(); app.commit(E.teamWin(s, l.pair, l.team.kind)); } },
  };
  function readPlan() { const f = document.querySelector('[data-form="plan"]'), d = ui.draft; Object.assign(d, { what: f.what.value, date: f.date.value, time: f.time.value, where: f.where.value, msg: '' }); return d; }

  const forms = {
    friend: async f => {
      const d = ui.draft;
      if (d.busy) return;
      const draw = () => { if (ui.draft === d) app.redrawSheet(P.addSheet(d)); };
      Object.assign(d, { code: F.cleanCode(f.code.value), msg: '', busy: true }); draw();
      try {
        if ((net.list || []).filter(l => l.state === 'on' || l.mine).length >= PEOPLE.friends) throw Object.assign(new Error(`You can have up to ${PEOPLE.friends} friends here.`), { said: true });
        const r = await F.ask(app.uid(), card().name, d.code, net.list || []);
        if (ui.draft === d) app.closeSheet();
        toast({ title: r.on ? `You and ${r.name} are friends now` : `Request sent to ${r.name}`, tone: 'good', ic: 'people', lines: r.on ? [] : ['They need to say yes first.'], ms: 4000 });
        refresh(true);
      } catch (e) { d.busy = false; d.msg = F.reason(e); draw(); document.getElementById('fr-code')?.focus(); }
    },
    plan: async () => {
      const d = readPlan(), when = `${d.date}T${d.time}`;
      if (d.busy) return;
      const draw = () => { if (ui.draft === d) app.redrawSheet(P.planSheet(d)); };
      if (!d.what.trim()) return;
      if (!(new Date(when).getTime() > Date.now())) { d.msg = 'Pick a time that is still ahead.'; return draw(); }
      d.busy = true; draw();
      const ok = await change(() => F.suggest(app.uid(), d.pair, { what: d.what.trim(), where: d.where.trim(), when }), () => toast({ title: 'Plan sent', tone: 'good', ic: 'calendar', lines: [`Waiting for ${d.name} to answer.`] }));
      d.busy = false;
      if (ui.draft !== d) return;
      if (ok) openFriend(d.pair); else draw();
    },
  };

  return {
    net, actions, forms, refresh,
    // A different account, or none: forget what was loaded
    reset() { turn++; Object.assign(net, { list: null, busy: false, error: '' }); at = 0; sent = ''; open = null; },
    // Erasing the game also takes your card, code and friendships with it
    async forget() { const uid = app.uid(), code = app.s().share.code; if (live()) try { await F.leave(uid, code, await F.load(uid, 200)); } catch { /* offline: nothing more we can do */ } },
    clearPlan(pair) { if (live() && by(pair)?.plan) change(() => F.clearPlan(pair)); },
    invited(code) { const c = F.cleanCode(code); if (c.length === 8) { net.join = c; keep(c); } },
    dropInvite() { net.join = ''; keep(''); },
    offerJoin,
  };
}
