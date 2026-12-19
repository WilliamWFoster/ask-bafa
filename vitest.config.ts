import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The snapshot keeps the site's "@/..." imports; they resolve into snapshot/ (see scripts/snapshot.mjs).
export default defineConfig({
  resolve: {
    alias: [{ find: /^@\/(.*)$/, replacement: fileURLToPath(new URL("./snapshot/$1", import.meta.url)) }],
  },
  // Some tests start a process, which is slow when every file runs at once.
  test: { testTimeout: 30_000 },
});
