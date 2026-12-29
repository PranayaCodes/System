// Saving. Two places:
// 1. localStorage on this device (always, works offline and on GitHub Pages).
// 2. claude.ai artifact database, private to the player, when the page runs as an
//    artifact with the db capability. That syncs phone and laptop.
import { newState } from './engine.js';

const KEY = 'the-system/v1';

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
  return out;
}

// ---------- remote (claude.ai db) ----------
let remote = null;          // { db, base }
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
    remote = { db, base: 'data/users/' + id };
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
    const snap = await withTimeout(remote.db.doc(remote.base + '/profile').get(), 10000);
    if (!snap.exists) {
      setStatus('synced');
      return snap.metadata?.fromCache ? null : { empty: true };
    }
    const profile = { ...snap.data() };
    const q = await withTimeout(remote.db.collection(remote.base + '/lists/days').get(), 10000);
    const days = {};
    for (const d of q.docs) { const v = d.data(); if (v?.key) { const { key, ...rest } = v; days[key] = rest; } }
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
  if (!remote) return;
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
        if (j[0] === 'profile') await remote.db.doc(remote.base + '/profile').set(JSON.parse(JSON.stringify(j[1])));
        else if (j[2]) await remote.db.doc(remote.base + '/lists/days/' + j[1]).set(JSON.parse(JSON.stringify({ key: j[1], ...j[2] })));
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
