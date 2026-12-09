import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

describe("node version has a single source of truth", () => {
  const nodeVersionFile = Number.parseInt(read(".node-version").trim(), 10);
  const dockerArg = Number.parseInt(
    read("Dockerfile").match(/^ARG NODE_VERSION=(\d+)\s*$/m)?.[1] ?? "",
    10,
  );
  const enginesMin = Number.parseInt(
    (JSON.parse(read("package.json")).engines.node as string).match(/>=\s*(\d+)/)?.[1] ?? "",
    10,
  );

  it("agrees across .node-version, the Dockerfile ARG and package.json engines", () => {
    expect(nodeVersionFile).toBeGreaterThan(0);
    expect(dockerArg).toBe(nodeVersionFile);
    expect(enginesMin).toBe(nodeVersionFile);
  });

  it("uses the ARG in every Dockerfile FROM node line", () => {
    const froms = read("Dockerfile").match(/^FROM node:.*$/gm) ?? [];
    expect(froms.length).toBeGreaterThan(0);
    for (const line of froms) expect(line).toContain("$" + "{NODE_VERSION}");
  });
});

describe("CI workflow", () => {
  const ci = read(".github/workflows/ci.yml");

  it("reads the Node version from .node-version", () => {
    expect(ci).toMatch(/node-version-file:\s*\.node-version/);
    expect(ci).not.toMatch(/^\s*node-version:/m);
  });

  it("runs the pipeline through make ci", () => {
    expect(ci).toMatch(/run:\s*make ci\s*$/m);
  });
});
