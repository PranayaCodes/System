// Sounds are synthesized with the Web Audio API: no audio files.
// Short, rising and major for success; soft and low for penalties.
let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }

// Must be called from a click or tap the first time (browser rule)
export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}

function tone(freq, at, dur, { type = 'sine', vol = 0.12, slide = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const SOUNDS = {
  quest: () => { tone(880, 0, 0.12, { type: 'triangle' }); tone(1318.5, 0.07, 0.22, { type: 'triangle', vol: 0.1 }); },
  min: () => { tone(660, 0, 0.14, { type: 'triangle', vol: 0.09 }); },
  level: () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.4, { type: 'triangle', vol: 0.11 }));
    tone(2093, 0.36, 0.6, { vol: 0.05 });
  },
  loot: () => { [1567.98, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, 0.16, { vol: 0.06 })); },
  penalty: () => { tone(220, 0, 0.35, { type: 'sine', vol: 0.1, slide: 0.8 }); },
  start: () => { tone(110, 0, 0.9, { type: 'sine', vol: 0.12, slide: 2 }); tone(220, 0.1, 0.8, { type: 'triangle', vol: 0.05, slide: 2 }); },
  bell: () => { tone(987.77, 0, 1.2, { vol: 0.12 }); tone(1479.98, 0, 1.0, { vol: 0.05 }); },
  click: () => { tone(1200, 0, 0.04, { type: 'square', vol: 0.03 }); },
  error: () => { tone(300, 0, 0.12, { type: 'square', vol: 0.04 }); tone(240, 0.1, 0.14, { type: 'square', vol: 0.04 }); },
};

export function play(name) {
  if (!enabled || !ctx) return;
  try { SOUNDS[name]?.(); } catch { /* ignore */ }
}

// Android only: iPhone browsers can't vibrate
export function buzz(ms = 15) {
  try { if (enabled && navigator.vibrate) navigator.vibrate(ms); } catch { /* ignore */ }
}
