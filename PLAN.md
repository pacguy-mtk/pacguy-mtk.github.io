# ZiJun Hub Release Plan

This is the repo-local execution contract for the v2.3.2 mobile and interaction update. Execute one phase at a time and run the verification gate before reporting completion.

## Do-not-break invariants

- Preserve the existing room IDs and hooks, especially `#scene`, `#dock`, `#drawer`, `#tarotOverlay`, `window.UI`, `window.LumiePTT`, `window.__roomBooted`, and `CFG`.
- Preserve the classic hooks `#hub-pet-canvas`, `#welcomeOverlay`, `#tarotStage`, `#tarotFrame`, `window.openTarot`, and `window.toggleChat`.
- Preserve Tarot hooks `window.TAROT3D_ORACLE`, `window.TarotVoice`, `window.Controller`, and `window.__tarot`.
- Do not modify room artwork, hotspot coordinates, Tarot token logic, or existing `tarot_*` and `zj_*` storage keys.
- Use only zero-build vanilla web code suitable for static GitHub Pages. Never commit real API keys.

## Phase 1 — Mobile and smoothness

Keep room, classic, and Tarot pages usable in portrait. Use `100dvh`, safe-area insets, `overscroll-behavior`, and touch targets of at least 44px. Keep room touch panning separate from hotspot taps and drawer scrolling. Use cached `translate3d`/CSS variables for moving DOM overlays. Respect `prefers-reduced-motion`; do not force landscape or unmuted autoplay.

Verification: run `node --check` on edited JavaScript, serve with `python -m http.server`, and check `room.html?mode=room`, `index.html?mode=classic`, and `tarot/index.html` at `390x844`, `375x667`, and `1280x800`. Confirm no new console errors or 404s, no horizontal overflow, and all interactive targets measure at least 44x44px.

## Phase 2 — HUD and interaction feedback

Keep `#label` as the inspect tag and preserve all existing panel IDs. Hotspots and dock controls need immediate hover/tap feedback, accessible labels, and reduced-motion-safe transitions. Gyro permission must be requested only from a user gesture and must fall back cleanly. Keep synthesized UI sounds low-volume and user-gesture gated.

Verification: hover every room hotspot on desktop, tap every dock control and hotspot on a 390px-wide viewport, and confirm the drawer or overlay opens without console errors.

## Phase 3 — Shared state and retention

Use `zj_world_v1` as additive state only. Keep corrupt JSON safe, never delete existing keys, and persist Tarot completion, Classic pet pats, and radio track selection. Keep browser autoplay policy intact. Use same-origin `postMessage` and storage events for Tarot-to-room updates, and bypass scene transitions under reduced motion.

Verification: complete a Tarot reading, confirm the daily pip/aura/card reaction in the room, pat the Classic pet and confirm the count survives a room round trip, restore a radio track after reload, and reload with broken `zj_world_v1` without a console error.

## Release checklist

- `git diff --check` is clean.
- Edited JavaScript passes `node --check`.
- `docs/HANDOVER.md` records the change, tests, and remaining manual checks.
- Keep this branch separate from `main` until the owner approves the release.
