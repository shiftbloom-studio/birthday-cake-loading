import { defineConfig } from "tsup";

const shared = {
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  // Code used by several entries goes into a shared chunk. Without this every entry bundles its
  // own React context, and `/upgrade` and `/devtools` never see the provider from the main entry.
  splitting: true,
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
