// Serve the standalone build exactly as the Docker runner stage lays it out:
// .next/standalone/ plus public/ and .next/static/ copied in beside server.js.
//
//   pnpm build && pnpm start:standalone        (PORT defaults to 3000)
//
// `next start` ignores output: "standalone", so this is the closest local
// stand-in for the container, and what the smoke tests run against.
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const standalone = join(root, ".next", "standalone");

if (!existsSync(join(standalone, "server.js"))) {
  console.error("No standalone build found. Run `pnpm build` first.");
  process.exit(1);
}

cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), { recursive: true });

process.env.HOSTNAME ??= "127.0.0.1";
process.env.NODE_ENV = "production";
process.chdir(standalone);
await import(join(standalone, "server.js"));
