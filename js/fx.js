// Visual feedback: toasts, the level-up overlay, pixel particle bursts and
// the drifting leaves and fireflies in the background. Everything respects "reduce motion".
import { icon, buddy, hero, badge } from './art.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm');
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- toasts ----------
export function toast({ title, lines = [], tone = 'sys', ic = 'check', ms = 2600 }) {
  const box = document.getElementById('toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = `toast t-${tone}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(ic)}<div><b>${esc(title)}</b>${lines.map(l => `<span>${esc(l)}</span>`).join('')}</div>`;
  box.prepend(el);
  while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, ms);
}

// ---------- floating +XP number from a button ----------
export function floatText(fromEl, text) {
  if (!fromEl || reduced()) return;
  const r = fromEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float';
  el.textContent = text;
  el.style.left = `${r.left + r.width / 2}px`;
  el.style.top = `${r.top}px`;
  document.body.append(el);
  setTimeout(() => el.remove(), 1000);
}

// ---------- particle burst ----------
const CONFETTI = ['#4FE0A0', '#2FA36E', '#E8B84A', '#F6DC8C', '#EADFC4'];
export function burst(x, y, color = null, count = 26) {
  if (reduced()) return;
  const cv = document.createElement('canvas');
  cv.className = 'burst';
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  document.body.append(cv);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const parts = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, life: 1, s: 5 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: color || CONFETTI[Math.floor(Math.random() * CONFETTI.length)], k: Math.random() < .5 ? 'leaf' : 'dot' };
  });
  let raf;
  const step = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of parts) {
      if (p.life <= 0) continue;
      alive++;
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.vx *= 0.98; p.r += p.vr; p.life -= 0.018;
      g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
      // square pixels, snapped to a 3px grid so they read as pixel art
      const q = Math.round(p.s / 3) * 3, px = Math.round(p.x / 3) * 3, py = Math.round(p.y / 3) * 3;
      g.fillStyle = '#050806'; g.fillRect(px - 2, py - 2, q + 4, q + 4);
      g.fillStyle = p.c; g.fillRect(px, py, q, q);
    }
    if (alive) raf = requestAnimationFrame(step); else cv.remove();
  };
  raf = requestAnimationFrame(step);
  setTimeout(() => { cancelAnimationFrame(raf); cv.remove(); }, 3000);
}

// ---------- big moments (level up, rank up, milestones) ----------
const queue = [];
let showing = false;

export function celebrate(c) {
  queue.push(c);
  if (!showing) next();
}

function next() {
  const c = queue.shift();
  if (!c) { showing = false; return; }
  showing = true;
  const el = document.createElement('div');
  el.className = `moment m-${c.kind}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', c.title);
  el.style.setProperty('--mc', c.color || '#FFC94A');
  if (c.bg) el.style.setProperty('--mbg', c.bg);
  const art = c.art ? c.art : c.kind === 'rank'
    ? `<div class="duo">${badge(c.rank, 96)}${hero(c.rank, { size: 150, mood: 'cheer' })}</div>`
    : `<div class="duo">${hero(c.rank, { size: 150, mood: 'cheer' })}${buddy(c.rank, { size: 104, mood: c.mood || 'cheer' })}</div>`;
  el.innerHTML = `<div class="rays"></div>
  <div class="m-body">
    <div class="m-art">${art}</div>
    <p class="m-kicker">${esc(c.kicker)}</p>
    <h2 class="m-title">${esc(c.title)}</h2>
    ${c.text ? `<p class="m-text">${esc(c.text)}</p>` : ''}
    <button class="btn primary" data-close>${esc(c.button || 'Continue')}</button>
  </div>`;
  document.body.append(el);
  const close = () => {
    el.classList.add('out');
    setTimeout(() => { el.remove(); next(); }, 250);
  };
  el.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target === el) close(); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  el.querySelector('[data-close]').focus();
  burst(innerWidth / 2, innerHeight * 0.36, null, 60);
}

// ---------- ambient: drifting leaves by day, fireflies at night ----------
export function motes() {
  const cv = document.getElementById('motes');
  if (!cv) return;
  const g = cv.getContext('2d');
  let w, h, pts;
  const night = () => document.body.dataset.sky === 'night';
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = Array.from({ length: Math.max(8, Math.round((w * h) / 70000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, s: Math.random() * 3 + 3,
      vx: Math.random() * .35 + .15, vy: Math.random() * .25 + .1, r: Math.random() * 6, t: Math.random() * 100,
      c: ['#1F4A2C', '#2F6B3C', '#264A36'][Math.floor(Math.random() * 3)], fly: Math.random() < .45,
    }));
  };
  const draw = () => {
    g.clearRect(0, 0, w, h);
    const nt = night();
    for (const p of pts) {
      if (!reduced()) {
        p.t += .02;
        if (nt || p.fly) { p.x += Math.sin(p.t) * .4; p.y += Math.cos(p.t * .7) * .3; }
        else { p.x += p.vx; p.y += p.vy + Math.sin(p.t) * .2; p.r += .01; }
        if (p.x > w + 10) p.x = -10; if (p.y > h + 10) p.y = -10; if (p.x < -10) p.x = w + 10; if (p.y < -10) p.y = h + 10;
      }
      const x = Math.round(p.x / 3) * 3, y = Math.round(p.y / 3) * 3;
      if (nt || p.fly) {
        // firefly: a square glow with a bright core
        g.globalAlpha = .3 + .3 * Math.sin(p.t * 3);
        g.fillStyle = '#C8F060'; g.fillRect(x - 3, y - 3, 9, 9);
        g.globalAlpha = .6 + .4 * Math.sin(p.t * 3);
        g.fillRect(x, y, 3, 3);
      } else {
        // falling leaf: a little stepped diamond
        g.globalAlpha = .8; g.fillStyle = p.c;
        const flip = Math.sin(p.r * 3) > 0;
        g.fillRect(x, y, 6, 3); g.fillRect(x + (flip ? 3 : -3), y + 3, 6, 3);
      }
      g.globalAlpha = 1;
    }
    if (!reduced()) requestAnimationFrame(draw);
  };
  resize();
  addEventListener('resize', () => { resize(); if (reduced()) draw(); });
  draw();
}
