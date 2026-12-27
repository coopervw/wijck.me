import packed from "./enclosure-mesh.json";

/**
 * The enclosure's points and triangles, unpacked from enclosure-mesh.json
 * (made by scripts/pack-enclosure.mjs, which explains the format). In CAD's own
 * millimetres; the first `shell` points are the body and lid, the rest the
 * antennas.
 */
export function unpackEnclosure() {
  const { min, step, shell, points, triangles } = packed;
  const positions = new Float32Array(points[0].length * 3);
  points.forEach((deltas, axis) => {
    let at = 0;
    deltas.forEach((delta, i) => {
      at += delta;
      positions[i * 3 + axis] = min[axis] + at * step;
    });
  });

  // Each corner is how many points back it is; 0 is the next new one.
  const index = new Uint16Array(triangles.length);
  let seen = 0;
  triangles.forEach((back, i) => {
    index[i] = seen - back;
    if (back === 0) seen++;
  });
  return { positions, index, shell };
}
