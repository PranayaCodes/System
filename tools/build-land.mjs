// Makes js/land.js, the land mask for the globe, from Natural Earth 1:50m land
// (public domain) through the world-atlas package. The result is committed, so
// you only run this to change the resolution. It takes a few minutes:
//   cd "$(mktemp -d)" && npm i world-atlas topojson-client d3-geo
//   cp /path/to/system/tools/build-land.mjs . && node build-land.mjs /path/to/system/js/land.js
import fs from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';

const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
const STEP = 1.5, W = 360 / STEP, H = 180 / STEP;
const bits = new Uint8Array(Math.ceil((W * H) / 8));
for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
  if (!geoContains(land, [-180 + (c + 0.5) * STEP, 90 - (r + 0.5) * STEP])) continue;
  const i = r * W + c;
  bits[i >> 3] |= 1 << (i & 7);
}
fs.writeFileSync(process.argv[2] || 'land.js', `// Land mask for the globe: ${W} x ${H} cells of ${STEP} degrees, row 0 at the north pole.
// Made by tools/build-land.mjs from Natural Earth 1:50m land (public domain) via world-atlas.
export const LAND = { step: ${STEP}, w: ${W}, h: ${H}, bits: '${Buffer.from(bits).toString('base64')}' };
`);
