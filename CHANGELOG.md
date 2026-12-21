# @shiftbloom-studio/birthday-cake-loading

## 0.4.2

### Patch Changes

- 8085c10: Inline props no longer cause render loops or reloads:

  - `CakeProvider`: an inline `onChange` that sets state, or an inline `config`, no longer restarts signal detection on every render. `onChange` now runs when signals are detected or the config content changes, not when the function itself changes.
  - `CakeUpgrade` and `CakeLazy`: an inline `loader` such as `() => import("./rich-gallery")` no longer reloads the component and flashes the fallback on every parent render. It is replaced only when the loader resolves to a different component.
  - `CakeUpgrade`: an inline `strategy` object no longer restarts its timer or observer on every render.

- The package includes the type declarations for `/server` again. Without them, TypeScript projects that import `getServerCakeBootstrapFromHeaders` failed to build.

- `CakeUpgrade` from `/upgrade` and `CakeDevTools` from `/devtools` now work with the `CakeProvider` from the main entry. Each of these entries used to bundle its own React context, so upgrades never loaded and the panel always showed `base`.

- `CakeDevTools` no longer causes a hydration error in server-rendered apps.

## 0.4.1

### Patch Changes

- ae7714c: Relicensed under the MIT License (was AGPL-3.0-or-later).

## 0.4.0

### Minor Changes

- 43498f2: The package is now licensed under AGPL-3.0-or-later. Versions up to and including 0.3.3 remain available under the Apache License 2.0.

### Patch Changes

- 937cbfd: Reset `CakeUpgrade` and watchtower state during render instead of in an effect, which saves an extra commit when an upgrade becomes impossible or the watchtower is turned off.

## 0.3.3

### Patch Changes

- Align the repository metadata with the Apache-2.0 license and refresh the published package metadata.

## 0.3.2

### Patch Changes

- Switch npm publishing to GitHub Actions trusted publishing and refresh the package release metadata.

## 0.3.1

### Patch Changes

- Refresh repository dependencies and update the Next.js demo app to `next@16.2.1`.

  This release contains maintenance-only changes since 2026-01-16, including refreshed lockfiles
  and development dependency updates. No public API changes are included.

## 0.3.0

### Minor Changes

- Enhance type safety, testing infrastructure, and demo capabilities:

  - **Type Safety**: Add type assertions in upgrade.tsx to resolve TypeScript linting errors and improve type checking
  - **Testing**: Add comprehensive unit tests for Watchtower jank detection and browser compatibility signals, improve test mocks with jest.spyOn, add global PerformanceObserver and RAF mocks to test setup
  - **Demo Enhancements**: Add server snapshot component, interaction preview upgrades, rich metrics, ultra celebration effects, and visible gallery components to next-demo
  - **Code Quality**: Configure ESLint for underscore-prefixed parameters, fix z-index stacking issues with CSS variables, improve watchtower test maintainability
  - **CI/CD**: Add Semgrep security scanning, fix GitHub Actions permissions
  - **Dependencies**: Add TypeScript and related type definitions as dev dependencies
  - **Style**: Add demo warning comments and improve number formatting

## 0.2.8

### Patch Changes

- bc4dd37: Refactor core logic (signal-matrix, server), improve type safety (Window interface), and add comprehensive tests.

## 0.2.6

### Patch Changes

- e57c51b: Add the opt-in CakeWatchtower runtime jank guard with watch-key targeting and fallback swaps.

## 0.2.5

### Patch Changes

- Add the opt-in CakeWatchtower runtime jank guard with watch-key targeting and fallback swaps.

## 0.2.4

### Patch Changes

- a9131e1: Add an optional, config-gated Signal Matrix with coarse privacy-safe rules and override support for tier adjustments.

## 0.2.0

### Minor Changes

- Add `CakeUpgrade` (strategy-based progressive enhancement), SSR bootstrap helpers, DevTools overlay, stronger signal watching, improved exports, and expanded tests.
- Harden server header parsing (supports Next.js `headers()` objects, parses reduced-data + viewport height), make tier overrides resilient to storage errors, add repo lint config + CI checks, and ship a Vercel-ready Next.js demo.

### Patch Changes

- 0be4247: Update README with improved documentation, usage examples, and package name corrections.

## 0.1.2

### Patch Changes

- 0be4247: Update README with improved documentation, usage examples, and package name corrections.

## 0.1.1

### Patch Changes

- Update README with improved documentation, usage examples, and package name corrections.
