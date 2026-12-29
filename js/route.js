// Places and recordings, worked out on this device.
// Your camp's coordinates stay in this browser's storage. The save (and your
// account, if you sign in) only holds each place's direction and distance.
const RAD = Math.PI / 180, CAMP = 'the-system/camp';

export function between(a, b) {
  const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); // km
}
export function bearing(a, b) {
  const d = (b.lon - a.lon) * RAD, p = a.lat * RAD, q = b.lat * RAD;
  return (Math.atan2(Math.sin(d) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(d)) / RAD + 360) % 360;
}

// ---------- location: website only ----------
export const canLocate = () => typeof window !== 'undefined' && !window.claude && 'geolocation' in navigator && window.isSecureContext;
export function camp() {
  try { const c = JSON.parse(localStorage.getItem(CAMP)); return Number.isFinite(c?.lat) && Number.isFinite(c?.lon) ? c : null; } catch { return null; }
}
export function setCamp(p) { try { localStorage.setItem(CAMP, JSON.stringify({ lat: p.lat, lon: p.lon })); return true; } catch { return false; } }
export function forgetCamp() { try { localStorage.removeItem(CAMP); } catch { /* private mode */ } }
export const locate = () => new Promise((yes, no) => navigator.geolocation.getCurrentPosition(
  p => yes({ lat: p.coords.latitude, lon: p.coords.longitude, off: p.coords.accuracy }),
  e => no(new Error(e.code === 1 ? 'Location is blocked. Allow it in your browser settings, or pick a direction and distance.' : "Couldn't find you. Pick a direction and distance instead.")),
  { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }));

// ---------- GPX files (Strava, Garmin and most running watches export them) ----------
const TYPES = [[/run|jog/i, 'run'], [/rid|cycl|bik/i, 'ride'], [/hik|trek/i, 'hike'], [/walk/i, 'walk'], [/swim/i, 'swim']];

export function readGpx(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error("That file couldn't be read. Export it again as GPX.");
  const tag = (el, n) => el.getElementsByTagNameNS('*', n);
  const segs = [...tag(doc, 'trkseg')].map(seg => [...tag(seg, 'trkpt')].map(p => ({
    lat: parseFloat(p.getAttribute('lat')), lon: parseFloat(p.getAttribute('lon')),
    ele: parseFloat(tag(p, 'ele')[0]?.textContent), t: Date.parse(tag(p, 'time')[0]?.textContent || ''),
  })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon))).filter(x => x.length > 1);
  if (!segs.length) throw new Error('There is no recorded route in that file.');
  const trk = tag(doc, 'trk')[0];
  const label = [...(trk?.children || [])].filter(c => ['type', 'name'].includes(c.localName)).map(c => c.textContent).join(' ');
  return { ...measure(segs), type: (TYPES.find(([r]) => r.test(label)) || [])[1] || null };
}

// Distance, time and a small drawing of the route. The drawing keeps the shape
// only: no coordinates, no scale and no place on Earth.
export function measure(segs) {
  let km = 0, ms = 0, gain = 0, low = null;
  const all = segs.flat();
  for (const seg of segs) {
    for (let i = 1; i < seg.length; i++) {
      const a = seg[i - 1], b = seg[i], d = between(a, b);
      km += d;
      const dt = b.t - a.t;
      // Standing still does not count as moving time
      if (dt > 0 && (d / (dt / 36e5) > 0.8 || dt < 1500)) ms += dt;
    }
    for (const p of seg) {
      if (!Number.isFinite(p.ele)) continue;
      if (low == null || p.ele < low) low = p.ele;
      else if (p.ele - low >= 3) { gain += p.ele - low; low = p.ele; } // small wobbles are GPS noise
    }
    low = null;
  }
  const start = all.find(p => Number.isFinite(p.t))?.t || null;
  return { km: Math.round(km * 100) / 100, min: Math.round(ms / 60000), gain: Math.round(gain), start, src: `${start || 0}-${all.length}-${Math.round(km * 1000)}`, shape: sketch(all) };
}

export function sketch(pts, n = 70) {
  const c = Math.cos(pts[0].lat * RAD), step = Math.max(1, (pts.length - 1) / (n - 1));
  const at = [];
  for (let i = 0; i < pts.length - 1; i += step) at.push(pts[Math.round(i)]);
  at.push(pts[pts.length - 1]);
  const xs = at.map(p => p.lon * c), ys = at.map(p => -p.lat);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, k = 92 / Math.max(w, h, 1e-9);
  return at.map((_, i) => `${Math.round((xs[i] - x0) * k + 4 + (92 - w * k) / 2)},${Math.round((ys[i] - y0) * k + 4 + (92 - h * k) / 2)}`).join(' ');
}
