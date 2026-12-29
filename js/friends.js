// Friends on the website version: invite codes, cards, cheers, plans and team
// quests in Firestore. There is no feed and nothing public: every document is
// readable only by the two people it belongs to (see firestore.rules).
import { kit } from './cloud.js';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0, O, 1, I or L
export const pairOf = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);
export const cleanCode = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
export const showCode = c => `${c.slice(0, 4)}-${c.slice(4)}`;
function newCode() {
  const out = [];
  while (out.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && out.length < 8) out.push(LETTERS[b % 31]);
  return out.join('');
}

// Everything that comes from another player is checked before it reaches the screen
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const num = v => (Number.isFinite(v) ? Math.max(0, Math.min(100000, Math.round(v))) : 0);
const time = v => { try { return v?.toMillis?.() || 0; } catch { return 0; } };

const say = text => Object.assign(new Error(text), { said: true });
export const reason = e => (e?.said ? e.message : e?.code === 'permission-denied' ? 'That is no longer possible. Refresh to see what changed.' : "Couldn't reach your friends. Check your internet connection and try again.");
const wait = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

// ---------- your card and code ----------
export async function putCard(uid, card) {
  const { F, fs } = await kit();
  await wait(F.setDoc(F.doc(fs, `cards/${uid}`), { ...card, at: F.serverTimestamp() }));
}
export async function freshCode(uid, name, old) {
  const { F, fs } = await kit(), code = newCode();
  await wait(F.setDoc(F.doc(fs, `codes/${code}`), { uid, name }));
  if (old) await F.deleteDoc(F.doc(fs, `codes/${old}`)).catch(() => {});
  return code;
}

// ---------- asking, answering, ending ----------
export async function ask(uid, name, code, links) {
  if (code.length !== 8) throw say('A code has 8 letters and numbers.');
  const { F, fs } = await kit();
  const snap = await wait(F.getDoc(F.doc(fs, `codes/${code}`)));
  if (!snap.exists()) throw say("That code doesn't exist, or it was replaced. Ask your friend for their current one.");
  const them = snap.data();
  if (them.uid === uid) throw say('That is your own code. Send it to a friend instead.');
  const pair = pairOf(uid, them.uid), have = links.find(l => l.pair === pair);
  if (have?.state === 'on') throw say(`You and ${have.name} are already friends.`);
  if (have?.mine) throw say(`You already asked ${have.name}. They still need to say yes.`);
  if (have) { await accept(pair); return { name: have.name, on: true }; } // they had asked first
  await wait(F.setDoc(F.doc(fs, `links/${pair}`), { members: pair.split('_'), from: uid, state: 'asked', code, names: { [uid]: name, [them.uid]: them.name }, at: F.serverTimestamp() }));
  return { name: str(them.name, 24), on: false };
}
export async function accept(pair) {
  const { F, fs } = await kit();
  await wait(F.updateDoc(F.doc(fs, `links/${pair}`), { state: 'on' }));
}
export async function remove(pair) {
  const { F, fs } = await kit(), b = F.writeBatch(fs);
  for (const uid of pair.split('_')) b.delete(F.doc(fs, `links/${pair}/cheers/${uid}`));
  for (const x of ['plan', 'team']) b.delete(F.doc(fs, `links/${pair}/shared/${x}`));
  b.delete(F.doc(fs, `links/${pair}`));
  await wait(b.commit());
}
// Leaves nothing behind: card, code and every friendship
export async function leave(uid, code, links) {
  const { F, fs } = await kit();
  for (const l of links) await remove(l.pair);
  if (code) await F.deleteDoc(F.doc(fs, `codes/${code}`)).catch(() => {});
  await wait(F.deleteDoc(F.doc(fs, `cards/${uid}`)));
}

// ---------- reading ----------
export async function load(uid, max = 40) {
  const { F, fs } = await kit();
  const got = await wait(F.getDocs(F.query(F.collection(fs, 'links'), F.where('members', 'array-contains', uid), F.limit(max))));
  const links = got.docs.map(d => {
    const v = d.data(), them = (v.members || []).find(m => m !== uid) || '';
    return { pair: d.id, uid: them, name: str(v.names?.[them], 24) || 'A friend', mine: v.from === uid, state: v.state === 'on' ? 'on' : 'asked' };
  });
  const read = async path => { try { const s = await F.getDoc(F.doc(fs, path)); return s.exists() ? s.data() : null; } catch { return null; } };
  await wait(Promise.all(links.filter(l => l.state === 'on').map(async l => {
    const [card, from, plan, team] = await Promise.all([read(`cards/${l.uid}`), read(`links/${l.pair}/cheers/${l.uid}`), read(`links/${l.pair}/shared/plan`), read(`links/${l.pair}/shared/team`)]);
    if (card) { l.name = str(card.name, 24) || l.name; l.card = { level: num(card.level) || 1, rank: str(card.rank, 1), place: str(card.place, 24), title: str(card.title, 24), active: card.active == null ? null : num(card.active), week: str(card.week, 10), at: time(card.at) }; }
    if (from) l.cheer = { kind: str(from.kind, 12), at: time(from.at) };
    if (plan && !Number.isNaN(Date.parse(plan.when))) l.plan = { mine: plan.by === uid, what: str(plan.what, 60), where: str(plan.where, 60), when: plan.when, state: ['yes', 'no'].includes(plan.state) ? plan.state : 'asked' };
    if (team) l.team = { kind: str(team.kind, 12), week: str(team.week, 10), mine: team.by === uid, me: uid in (team.parts || {}) ? num(team.parts[uid]) : null, them: l.uid in (team.parts || {}) ? num(team.parts[l.uid]) : null };
  })), 20000);
  return links.sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- between two friends ----------
export async function cheer(uid, pair, kind) {
  const { F, fs } = await kit();
  await wait(F.setDoc(F.doc(fs, `links/${pair}/cheers/${uid}`), { kind, at: F.serverTimestamp() }));
}
export async function suggest(uid, pair, { what, where, when }) {
  const { F, fs } = await kit();
  await wait(F.setDoc(F.doc(fs, `links/${pair}/shared/plan`), { by: uid, what: what.slice(0, 60), where: where.slice(0, 60), when, state: 'asked', at: F.serverTimestamp() }));
}
export async function answer(pair, yes) {
  const { F, fs } = await kit();
  await wait(F.updateDoc(F.doc(fs, `links/${pair}/shared/plan`), { state: yes ? 'yes' : 'no' }));
}
export async function clearPlan(pair) {
  const { F, fs } = await kit();
  await wait(F.deleteDoc(F.doc(fs, `links/${pair}/shared/plan`)));
}
export async function startTeam(uid, pair, kind, week, part) {
  const { F, fs } = await kit();
  await wait(F.setDoc(F.doc(fs, `links/${pair}/shared/team`), { kind, week, by: uid, parts: { [uid]: num(part) }, at: F.serverTimestamp() }));
}
// Also used to join: a part only counts once you have written it yourself
export async function putPart(uid, pair, part) {
  const { F, fs } = await kit();
  await wait(F.updateDoc(F.doc(fs, `links/${pair}/shared/team`), { [`parts.${uid}`]: num(part) }));
}
