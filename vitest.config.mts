import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirror the "app/*" path alias from tsconfig.json.
    alias: [{ find: /^app\//, replacement: `${path.resolve(import.meta.dirname, "app")}/` }],
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
