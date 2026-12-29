// Saving. Two places:
// 1. localStorage on this device (always, so the app works offline).
// 2. An online database, private to the player, which syncs phone and laptop:
//    the claude.ai database inside an artifact, or Firestore after "Continue
//    with Google" on the website (see cloud.js).
import { newState } from './engine.js';

const BASE = 'the-system/v1';
const GUEST = 'the-system/guest';
let KEY = BASE;

// Each Google account gets its own local copy; no account uses the plain key
export function scope(uid) { KEY = uid ? `${BASE}:${uid}` : BASE; }
export function loadGuest() {
  try { const raw = localStorage.getItem(BASE); return raw ? migrate(JSON.parse(raw)) : null; } catch { return null; }
}
export function clearGuest() { try { localStorage.removeItem(BASE); } catch { /* ignore */ } }
export const guestChosen = () => { try { return localStorage.getItem(GUEST) === '1'; } catch { return false; } };
export function chooseGuest(on) { try { on ? localStorage.setItem(GUEST, '1') : localStorage.removeItem(GUEST); } catch { /* ignore */ } }

export function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : null;
  } catch { return null; }
}

function saveLocal(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode or full */ }
}

// Fill in fields added in later versions so old saves keep loading
export function migrate(s) {
  const base = newState();
  const out = { ...base, ...s };
  out.player = { ...base.player, ...(s.player || {}) };
  out.settings = { ...base.settings, ...(s.settings || {}) };
  out.stats = { ...base.stats, ...(s.stats || {}) };
  out.streak = { ...base.streak, ...(s.streak || {}) };
  out.days = s.days || {};
  for (const k of ['screen', 'urges', 'world', 'goals', 'share', 'team']) out[k] = { ...base[k], ...(s[k] || {}) };
  // Allies and raid bosses gave way to the world journey and weekly treks
  for (const k of ['allies', 'party', 'raid']) delete out[k];
  const renamed = { raider: 'trekker', warbringer: 'long-hauler', 'full-party': null };
  const title = id => (id in renamed ? renamed[id] : id);
  out.titles = [...new Set(out.titles.map(title).filter(Boolean))];
  out.title = out.title && (title(out.title) || out.titles[0] || null);
  return out;
}

// ---------- remote database ----------
let remote = null;          // { db, profile, days, label }
let ready = false;          // true after a successful read: no writes before that
const dirtyDays = new Set();
let profileDirty = false;
let timer = null;
let chain = Promise.resolve();
let status = 'local';       // local | syncing | synced | offline
let onStatus = () => {};

export const syncStatus = () => status;
export function watchStatus(fn) { onStatus = fn; }
function setStatus(x) { status = x; onStatus(x); }

function withTimeout(p, ms) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}

export async function connect() {
  const c = window.claude;
  if (!c?.use) return null;
  try {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!db || !user) return null;
    const id = await user.id();
    if (!id) return null;
    const base = 'data/users/' + id;
    useRemote({ db, profile: base + '/profile', days: base + '/lists/days', label: 'claude.ai account' });
    return remote;
  } catch { return null; }
}

function splitState(s) {
  const { days, ...profile } = s;
  return { profile, days };
}

// Read the player's saved game from the database.
// Returns { state } when found, { empty: true } when confirmed empty, or null when unknown.
export async function pull() {
  if (!remote) return null;
  setStatus('syncing');
  try {
    const snap = await withTimeout(remote.db.doc(remote.profile).get(), 10000);
    if (!snap.exists) {
      if (snap.metadata?.fromCache) { setStatus('offline'); return null; }
      ready = true;
      setStatus('synced');
      return { empty: true };
    }
    const profile = { ...snap.data() };
    const q = await withTimeout(remote.db.collection(remote.days).get(), 10000);
    const days = {};
    for (const d of q.docs) { const v = d.data(); if (v?.key) { const { key, ...rest } = v; days[key] = rest; } }
    ready = true;
    setStatus('synced');
    return { state: migrate({ ...profile, days }) };
  } catch {
    setStatus('offline');
    return null;
  }
}

export function pushAll(s) {
  if (!remote) return;
  profileDirty = true;
  Object.keys(s.days).forEach(k => dirtyDays.add(k));
  flushSoon(s);
}

function flushSoon(s) {
  clearTimeout(timer);
  timer = setTimeout(() => flush(s), 800);
}

function flush(s) {
  // Until the saved game has been read, writing could overwrite it
  if (!remote || !ready) return;
  const { profile } = splitState(s);
  const jobs = [];
  if (profileDirty) { profileDirty = false; jobs.push(['profile', profile]); }
  for (const k of dirtyDays) jobs.push(['day', k, s.days[k]]);
  dirtyDays.clear();
  if (!jobs.length) return;
  setStatus('syncing');
  // One write at a time, in order
  chain = chain.then(async () => {
    try {
      for (const j of jobs) {
        if (j[0] === 'profile') await remote.db.doc(remote.profile).set(JSON.parse(JSON.stringify(j[1])));
        else if (j[2]) await remote.db.doc(remote.days + '/' + j[1]).set(JSON.parse(JSON.stringify({ key: j[1], ...j[2] })));
      }
      setStatus('synced');
    } catch {
      setStatus('offline');
      // keep the changes to try again next time
      jobs.forEach(j => j[0] === 'profile' ? (profileDirty = true) : dirtyDays.add(j[1]));
    }
  });
}

// Save after every change. `days` lists the dates that changed.
export function save(s, days = []) {
  s.updatedAt = Date.now();
  saveLocal(s);
  if (remote) {
    profileDirty = true;
    days.forEach(k => dirtyDays.add(k));
    flushSoon(s);
  }
}

export function wipeLocal() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

// Switch databases (sign-in, sign-out). Pending writes for the old one are dropped.
export function useRemote(r) {
  clearTimeout(timer);
  remote = r;
  ready = false;
  dirtyDays.clear();
  profileDirty = false;
  setStatus(r ? 'syncing' : 'local');
}
export const remoteLabel = () => remote?.label || null;

// Write everything that is waiting, then resolve (used before signing out)
export async function settle(s) {
  clearTimeout(timer);
  flush(s);
  await chain;
}
