---
"@shiftbloom-studio/birthday-cake-loading": patch
---

Inline props no longer cause render loops or reloads:

- `CakeProvider`: an inline `onChange` that sets state, or an inline `config`, no longer restarts signal detection on every render. `onChange` now runs when signals are detected or the config content changes, not when the function itself changes.
- `CakeUpgrade` and `CakeLazy`: an inline `loader` such as `() => import("./rich-gallery")` no longer reloads the component and flashes the fallback on every parent render. It is replaced only when the loader resolves to a different component.
- `CakeUpgrade`: an inline `strategy` object no longer restarts its timer or observer on every render.
