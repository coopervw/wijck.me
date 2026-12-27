import { readFileSync } from "node:fs";
import path from "node:path";
import { unpackEnclosure } from "app/projects/heroes/enclosure-mesh";
import { describe, expect, it } from "vitest";

const models = path.resolve(import.meta.dirname, "../public/models");

/** Every triangle corner in a CAD export, in order, as x, y, z. */
function stlCorners(name: string): number[] {
  const stl = readFileSync(path.join(models, `enclosure_${name}.stl`));
  const corners: number[] = [];
  for (let t = 0; t < stl.readUInt32LE(80); t++) {
    for (let i = 3; i < 12; i++) corners.push(stl.readFloatLE(84 + t * 50 + i * 4));
  }
  return corners;
}

describe("the packed enclosure", () => {
  const { positions, index, shell } = unpackEnclosure();
  const shellCorners = [...stlCorners("body"), ...stlCorners("lid")];
  const corners = [...shellCorners, ...stlCorners("antennas")];

  it("has every triangle of the CAD exports, in order, to a few microns", () => {
    expect(index.length * 3).toBe(corners.length);
    let worst = 0;
    index.forEach((point, i) => {
      for (let a = 0; a < 3; a++) {
        worst = Math.max(worst, Math.abs(positions[point * 3 + a] - corners[i * 3 + a]));
      }
    });
    expect(worst).toBeLessThan(0.002);
  });

  it("puts the shell's points first, for the framing", () => {
    const uses = [...index];
    const shellUses = uses.splice(0, shellCorners.length / 3);
    expect(Math.max(...new Set(shellUses))).toBe(shell - 1);
    expect(uses.every((point) => point >= shell)).toBe(true);
  });
});
