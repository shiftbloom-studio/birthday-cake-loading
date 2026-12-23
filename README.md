# 🎂 **Birthday-Cake Loading (BCL)**

**Capability-first progressive enhancement for React + Next.js.**

**Why BCL?**
- ⚡ **Fast time-to-content** with baseline-first rendering.
- 🧁 **True progressive enhancement** (upgrade only when the device can afford it).
- ♿ **Accessibility-first** with reduced-motion/data respect built in.
- 🌿 **Respects user preferences** (`Save-Data`, `prefers-reduced-*`).
- 🪶 **Tiny runtime** and tree-shakeable exports.
- ✅ **Next.js-ready** with a zero-config feel.

[![npm version](https://img.shields.io/npm/v/@shiftbloom-studio/birthday-cake-loading.svg)](https://www.npmjs.com/package/@shiftbloom-studio/birthday-cake-loading)
[![npm downloads](https://img.shields.io/npm/dm/@shiftbloom-studio/birthday-cake-loading.svg)](https://www.npmjs.com/package/@shiftbloom-studio/birthday-cake-loading)
[![license](https://img.shields.io/npm/l/@shiftbloom-studio/birthday-cake-loading.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/shiftbloom-studio/birthday-cake-loading?style=social)](https://github.com/shiftbloom-studio/birthday-cake-loading)
[![CI](https://img.shields.io/github/actions/workflow/status/shiftbloom-studio/birthday-cake-loading/ci.yml)](https://github.com/shiftbloom-studio/birthday-cake-loading/actions)

## ⚡ 30-second setup (existing project, no Provider/Layer)

**Before (`app/page.tsx`):**

```tsx
"use client";

import Hero from "./_components/hero";
import Gallery from "./_components/gallery";
import Footer from "./_components/footer";

export default function Page() {
  return (
    <main>
      <Hero />
      <Gallery />
      <Footer />
    </main>
  );
}
```

**After (`app/page.tsx`) with data attributes + runtime init:**

```tsx
"use client";

import { useEffect } from "react";
import { initCakeRuntime } from "@shiftbloom-studio/birthday-cake-loading";
import Hero from "./_components/hero";
import HeroLite from "./_components/hero-lite";
import Gallery from "./_components/gallery";
import GalleryLite from "./_components/gallery-lite";
import Footer from "./_components/footer";

export default function Page() {
  useEffect(() => initCakeRuntime(), []);

  return (
    <main>
      {/* Either without component-specific property */}
      <section data-cake-tier="rich+"><Hero /></section>
      <section data-cake-tier="lite-"><HeroLite /></section>

      {/* Or by using automatic component property */}
      <Gallery cakeTier="rich+" />
      <GalleryLite cakeTier="lite-" />

      <Footer />
    </main>
  );
}
```

`initCakeRuntime()` automatically injects default CSS for `[data-cake-tier]` and `[caketier]` selectors, so no extra classes or CSS are required.

This keeps existing component structure and removes the need for `CakeProvider` / `CakeLayer` in simple projects.

## 🚀 Quickstart

```bash
npm install @shiftbloom-studio/birthday-cake-loading
```

```tsx
"use client";

import {
  CakeProvider,
  CakeWatch,
  CakeLayer,
  CakeUpgrade,
  useCakeFeatures
} from "@shiftbloom-studio/birthday-cake-loading";

const MotionStatus = () => {
  const { motion } = useCakeFeatures();
  return <p>Motion: {String(motion)}</p>;
};

export default function Page() {
  return (
    <CakeProvider
      config={{ watchtower: { enabled: true, sensitivity: "medium", targets: ["hero", "gallery"] } }}
    >
      <CakeWatch />
      <main>
        {/* You can optionally tier whole bundles of content (CakeLayer) */}
        <CakeLayer minTier="rich" watchKey="hero" fallback={<div>Static hero</div>}>
          <div>Animated hero</div>
        </CakeLayer>

        {/* You can also modify tier-upgrade behaviour (e.g. Mobile User moves from slow 3G to 5G  */}
        <CakeUpgrade
          strategy="idle"
          minTier="rich"
          watchKey="gallery"
          loader={() => import("./rich-gallery")}
          fallback={<div>Static gallery</div>}
        />

        <MotionStatus />
      </main>
    </CakeProvider>
  );
}
```

## ✨ Key Features

| Feature | What you get | Why it matters |
| --- | --- | --- |
| Tiering (`base → ultra`) | Signal-driven capability buckets | Predictable, conservative upgrades |
| Feature flags | `motion`, `richImages`, `audio`, etc. | Easy gating without bespoke logic |
| SSR/Client Hints | `@shiftbloom-studio/birthday-cake-loading/server` helpers | Fast first paint, consistent tiering |
| `CakeLayer` + `CakeUpgrade` | Render/lazy-load by tier | Smooth progressive enhancement |
| Overrides + DevTools | Session override + in-app panel | QA and demos become trivial |

## 🆚 Comparison

| Approach | Bundle impact | Accessibility | Progressive enhancement | Server-first |
| --- | --- | --- | --- | --- |
| BCL | **Tiny** | **Built-in** | **Automatic** | **Yes** |
| Manual feature flags | Medium | Manual | Manual | Optional |
| Device sniffing | Medium | Inconsistent | Risky | Optional |
| “Everything on” | Large | Often skipped | None | No |

## 🧠 How tiering decides

```mermaid
flowchart TD
  A[Signals: data saver, memory, CPU, network, battery] --> B{Save-Data or very low memory?}
  B -- yes --> C[base]
  B -- no --> D{Low memory/cores or constrained network?}
  D -- yes --> E[lite]
  D -- no --> F{High memory + high cores?}
  F -- yes --> G[ultra]
  F -- no --> H[rich]
```
A low battery (at or below `tiering.lowBatteryLevel`, 0.2 by default) while not charging steps the tier down one step; set `lowBatteryLevel: false` to turn it off.

## 📡 Signal flow

```mermaid
flowchart LR
  Headers[Client Hints / Headers] --> Server[server helpers]
  Server --> Provider[CakeProvider bootstrap]
  Provider --> Tiering[Tier + Features]
  Tiering --> UI[Layered UI]
```

## 🧩 Optional Signal Matrix (privacy-safe tuning)

For known device/browser quirks (ex: animation issues on certain mobile setups), BCL can apply
an **optional, coarse signal matrix** that nudges tiers without invasive fingerprinting.

```tsx
<CakeProvider
  config={{
    advanced: {
      signalMatrix: true,
      signalMatrixRules: [
        {
          id: "custom-low-memory-mobile",
          when: { userAgentMobile: true, maxDeviceMemoryGB: 3 },
          adjust: { maxTier: "lite" }
        }
      ]
    }
  }}
>
  {children}
</CakeProvider>
```

The built-in matrix uses only **non-unique** signals (reduced motion/data, coarse
memory/CPU, mobile hint, and network class) and can be overridden by ID.

By default, BCL now enables the signal matrix with conservative defaults (offline, save-data + low bandwidth, reduced-motion + high contrast, and mobile low-memory/network protections). Most apps can ship with zero custom rules and only override for special cases.

BCL also publishes runtime state to `<html data-bcl-*>` (tier, readiness, motion, data-saving, connectivity, etc.), which makes CSS-only layering straightforward for existing projects without reworking component trees.

## 🔌 Server bootstrap (Next.js)

```ts
import { getServerCakeBootstrapFromHeaders } from "@shiftbloom-studio/birthday-cake-loading/server";

const bootstrap = getServerCakeBootstrapFromHeaders(await headers());
```

## 🛰️ CakeWatchtower (runtime jank guard)

`CakeWatch` is an opt-in component that listens for frame drops + long tasks. When jank is
detected, it can temporarily downgrade specific rich layers to their static fallbacks (no layout
flicker by default thanks to opacity swaps).

```tsx
import { CakeProvider, CakeWatch, CakeLayer } from "@shiftbloom-studio/birthday-cake-loading";

export default function App() {
  return (
    <CakeProvider config={{ watchtower: { enabled: true, sensitivity: "medium" } }}>
      <CakeWatch />
      <CakeLayer watchKey="particles" fallback={<div>Static background</div>}>
        <div>Particles + motion</div>
      </CakeLayer>
    </CakeProvider>
  );
}
```

```tsx
// app/layout.tsx
import { Suspense } from "react";
import { headers } from "next/headers";
import { CakeProvider } from "@shiftbloom-studio/birthday-cake-loading";
import { getServerCakeBootstrapFromHeaders } from "@shiftbloom-studio/birthday-cake-loading/server";

async function Cake({ children }: { children: React.ReactNode }) {
  const bootstrap = getServerCakeBootstrapFromHeaders(await headers());
  return <CakeProvider bootstrap={bootstrap}>{children}</CakeProvider>;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Next.js with Cache Components needs a Suspense boundary around headers() */}
        <Suspense>
          <Cake>{children}</Cake>
        </Suspense>
      </body>
    </html>
  );
}
```

## 🧪 Testing

Requires Node >=24 (CI runs 24 and 26).

```bash
npm test            # jest
npm run lint        # eslint, zero warnings allowed
npm run typecheck   # tsc --noEmit
npm run build       # tsup + "use client" banner fix-up
```

## 📜 License

MIT License. See [LICENSE](LICENSE).

Releases up to and including 0.3.3 were published under the Apache License 2.0 and stay available under those terms.


## Recipes
- [CakeWatch Quickstart](docs/recipe-cakewatch.md) - Minimal setup, jank tuning, and CakeLayer fallback guide.
