// Draws the app icons from the in-app globe: a pixel Earth with a gold map pin.
// Needs Playwright and the site running locally:
//   python3 -m http.server 8765 &   then   node tools/build-icons.mjs [http://localhost:8765]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:8765';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${base}/manifest.webmanifest`);
const icons = await page.evaluate(async () => {
  const { mountGlobe } = await import('/js/globe.js');
  document.body.innerHTML = '<canvas id="g" style="width:184px;height:184px;display:block"></canvas>';
  const globe = document.getElementById('g');
  mountGlobe(globe, { focus: 'giza', calm: true, road: false });
  await new Promise(r => setTimeout(r, 600));

  const PIN = ['..ooooo..', '.oYYYYYo.', 'oYYyyyYGo', 'oYyoooyGo', 'oYyoooyGo', 'oYyoooyGo', 'oYYyyyGGo', '.oYYYGGo.', '..oYGGo..', '..oYGGo..', '...oGo...', '....o....'];
  const INK = { o: '#120D06', Y: '#F6D67A', y: '#FFF2C4', G: '#C08A2C' };
  // The full icon at 512, the globe `scale` times its 184 pixel canvas
  const draw = (scale, unit) => {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const bg = x.createRadialGradient(256, 236, 40, 256, 256, 360);
    bg.addColorStop(0, '#14384A'); bg.addColorStop(.62, '#0A1712'); bg.addColorStop(1, '#070D0A');
    x.fillStyle = bg; x.fillRect(0, 0, 512, 512);
    const w = 184 * scale; x.drawImage(globe, 256 - w / 2, 256 - w / 2, w, w);
    const px = Math.round(256 - PIN[0].length * unit / 2), py = Math.round(262 - PIN.length * unit);
    PIN.forEach((row, j) => [...row].forEach((k, i) => { if (INK[k]) { x.fillStyle = INK[k]; x.fillRect(px + i * unit, py + j * unit, unit, unit); } }));
    return c;
  };
  const at = (c, n) => { if (n === 512) return c.toDataURL(); const o = document.createElement('canvas'); o.width = o.height = n; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n, n); return o.toDataURL(); };
  const full = draw(2.9, 18), safe = draw(2.3, 15);  // maskable icons keep to the middle 80%
  return { 'icon-512': at(full, 512), 'icon-192': at(full, 192), 'icon-180': at(full, 180), 'icon-maskable-512': at(safe, 512) };
});
for (const [name, url] of Object.entries(icons)) writeFileSync(new URL(`../icons/${name}.png`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'));
await browser.close();
console.log(Object.keys(icons).join(', '));
