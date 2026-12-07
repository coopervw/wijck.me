/**
 * Procedural contour lines: a few peaks, each ringed by wobbly closed curves.
 * Deterministic (seeded), so server and client render the same SVG.
 */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export function contours(width: number, height: number, seed = 7): string[] {
  const rand = rng(seed);
  const peaks = [
    { x: width * 0.72, y: height * 0.38, rings: 16, step: 34 },
    { x: width * 0.18, y: height * 0.82, rings: 11, step: 30 },
    { x: width * 0.45, y: height * 0.05, rings: 8, step: 28 },
  ];
  const paths: string[] = [];
  for (const peak of peaks) {
    const harmonics = Array.from({ length: 4 }, (_, i) => ({
      k: i + 2,
      a: 0.06 + rand() * 0.1,
      p: rand() * Math.PI * 2,
    }));
    for (let r = 1; r <= peak.rings; r++) {
      const base = r * peak.step;
      const pts: string[] = [];
      for (let i = 0; i <= 96; i++) {
        const t = (i / 96) * Math.PI * 2;
        let wobble = 1;
        for (const h of harmonics) wobble += h.a * Math.sin(h.k * t + h.p + r * 0.09);
        const x = peak.x + Math.cos(t) * base * wobble * 1.35;
        const y = peak.y + Math.sin(t) * base * wobble;
        pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      paths.push(`M${pts.join("L")}Z`);
    }
  }
  return paths;
}
