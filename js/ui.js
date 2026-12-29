// Small helpers shared by the screens.
import { STATS, TITLES } from './data.js';
import * as E from './engine.js';
import { esc } from './fx.js';

export { esc };
export const statName = id => STATS.find(s => s.id === id)?.name || id;
export const fmtDate = k => E.parseKey(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDate = k => E.parseKey(k).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
export const n = v => Number(v || 0).toLocaleString();
export const plural = (v, one, many = one + 's') => `${n(v)} ${v === 1 ? one : many}`;
export const titleName = s => TITLES.find(t => t.id === s.title)?.name || 'No title yet';
// 190 -> "3h 10m"
export const dur = m => { const v = Math.round(m), h = Math.floor(v / 60), r = v % 60; return h ? `${h}h${r ? ` ${r}m` : ''}` : `${r}m`; };
export const clock = ms => {
  const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};
