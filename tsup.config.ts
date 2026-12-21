import { defineConfig } from "tsup";

const shared = {
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  treeshake: true,
  splitting: false,
  minify: true
} as const;

// One config for all entries: with two, the `clean` of the first one deleted the type
// declarations that the second one had already written.
export default defineConfig({
  ...shared,
  entry: {
    index: "src/index.ts",
    upgrade: "src/upgrade.tsx",
    devtools: "src/devtools.tsx",
    server: "src/server.ts"
  },
  clean: true
});
