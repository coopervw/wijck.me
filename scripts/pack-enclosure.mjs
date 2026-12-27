// Packs the enclosure's CAD exports (public/models/*.stl) into the one small
// file the site draws from: app/projects/heroes/enclosure-mesh.json. Run it
// again after a new export, then redraw the stills (render-enclosure-stills.mjs):
//
//   node scripts/pack-enclosure.mjs
//
// STL repeats every corner of every triangle as 32-bit floats and doesn't
// compress well. Here each point is stored once, on a 16-bit grid over the
// model's longest side (about 0.002 mm), as differences from the point before
// it, and triangles count back from the newest point they've seen. The numbers
// are mostly small and repetitive, which is what Brotli is good at.
// tests/enclosure-mesh.test.ts checks the result against the STLs.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
// The shell first, so its points are the first `shell` of them.
const PARTS = ["body", "lid", "antennas"];

const parts = PARTS.map((name) => {
  const stl = readFileSync(new URL(`public/models/enclosure_${name}.stl`, root));
  const corners = [];
  for (let t = 0; t < stl.readUInt32LE(80); t++) {
    // 50 bytes a triangle: a normal, three corners, two spare bytes.
    for (let c = 1; c <= 3; c++) {
      corners.push([0, 1, 2].map((axis) => stl.readFloatLE(84 + t * 50 + c * 12 + axis * 4)));
    }
  }
  return corners;
});

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (const corner of parts.flat()) {
  for (let a = 0; a < 3; a++) {
    min[a] = Math.min(min[a], corner[a]);
    max[a] = Math.max(max[a], corner[a]);
  }
}
const step = Math.max(...max.map((m, a) => m - min[a])) / 65535;

const points = [];
const triangles = [];
let shell = 0;
parts.forEach((corners, part) => {
  const seen = new Map();
  for (const corner of corners) {
    const point = corner.map((v, a) => Math.round((v - min[a]) / step));
    const key = point.join();
    let index = seen.get(key);
    // How far back this corner is; 0 is a new point, the next one along.
    if (index === undefined) {
      index = points.push(point) - 1;
      seen.set(key, index);
      triangles.push(0);
    } else {
      triangles.push(points.length - index);
    }
  }
  if (PARTS[part] === "lid") shell = points.length;
});
if (points.length > 65535) throw new Error(`${points.length} points won't fit a 16-bit index`);

const deltas = [0, 1, 2].map((a) => points.map((p, i) => p[a] - (i ? points[i - 1][a] : 0)));
const out = new URL("app/projects/heroes/enclosure-mesh.json", root);
const json = `${JSON.stringify({ min, step, shell, points: deltas, triangles })}\n`;
writeFileSync(out, json);
console.log(
  `${points.length} points, ${triangles.length / 3} triangles, ${Math.round(json.length / 1024)} KB`,
);
