# CLAUDE.md

## What this is

`@shiftbloom-studio/birthday-cake-loading` (BCL): a published npm library for capability-based progressive
enhancement in React / Next.js. It detects device and network signals, resolves a tier
(`base` / `lite` / `rich` / `ultra`) and gates features and layers accordingly. MIT licensed.

## Stack

TypeScript (strict), React >=18 as peer dependency, built with `tsup` (ESM + CJS + d.ts), tested with Jest
(jsdom, ts-jest, Testing Library), linted with ESLint flat config, releases via Changesets.
Node >=24 (`engines`); CI runs Node 24 and 26, release and demo jobs use Node 26.

## Layout

- `src/` library source. Entry points are exported in `package.json`: `.` (`index.ts`), `./server`
  (`server.ts`), `./upgrade` (`upgrade.tsx`), `./devtools` (`devtools.tsx`).
  - `signals.ts`, `signal-matrix.ts`, `tier.ts`, `features.ts`, `config.ts`: signal detection and tier/feature resolution
  - `context.tsx`, `layer.tsx`, `watchtower.tsx`, `runtime.ts`, `override.ts`: provider, layers, jank guard, DOM runtime
- `tests/` Jest tests (`*.test.ts(x)`), setup in `tests/setupTests.ts`
- `scripts/` `build.mjs` (runs tsup, then `ensure-use-client.mjs`)
- `examples/next-demo/` separate Next.js demo with its own `package.json` (also built for Cloudflare Workers via vinext)
- `docs/` recipes; `WIKI.md` is the architecture and API reference (the GitHub wiki is only a stub)
- `.changeset/` pending release notes

## Commands

```bash
npm ci                  # install
npm run lint            # eslint . --max-warnings=0
npm run typecheck       # tsc -p tsconfig.json --noEmit
npm test                # jest (CI uses npm run test:ci)
npm run build           # node scripts/build.mjs
npm run dev             # tsup --watch
npm run changeset       # add a changeset for user-facing changes
```

Demo: `cd examples/next-demo && npm install && npm run dev` (also `build:vinext`, `deploy`).
Release (`changeset version` / `changeset publish`) runs from `.github/workflows/release.yml`.

## Conventions

- Conventional Commits; squash merge; English for code, docs and PR text.
- Run lint, typecheck, test and build before opening a PR (this is what CI does).
- User-facing changes need a changeset.
- Keep the runtime tiny and tree-shakeable (`sideEffects: false`); no invasive fingerprinting, only coarse signals.

## Gotchas

- `scripts/build.mjs` is required: plain `tsup` skips the `"use client"` fix-up in `ensure-use-client.mjs`.
- CI installs with `npm ci --ignore-scripts`.
- TypeScript is aliased: `typescript` resolves to `@typescript/typescript6`, plus `@typescript/native` (TS 7).
- Keep README/WIKI in sync when changing public API or config defaults.
