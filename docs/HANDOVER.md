# Handover for the next AI agent

Updated 2026-12-03. The owner is not an engineer: explain changes in plain words and say how to check them.

## Current task: Tarot v0.9.5 beta
- Added `tarot/table3d.html`, the Oracle bridge, access styling, and `docs/tarot3d.md` on local branch `codex/tarot-v095`.
- Linked the existing Tarot app to the 3D table, updated Tarot's release notes, and added the feature to the current site What's new entry. README now describes this as a game-making training project.
- Updated the table from the supplied v0.9.5 package with the Graphics Light/Full control; Light remains the default. Included the optional `tarot/assets-lite/` card images. The table still loads the existing `tarot/assets/` artwork.
- `node --check` passed for the Tarot and site What's new scripts; `git diff --check` passed.
- Served locally and checked in headless Chrome: the 3D page loaded, Light/Full toggled, a three-card basic reading displayed, and the Oracle chooser opened. The old Tarot page showed `v0.9.5 beta`; room and classic pages loaded. Browser logs showed existing missing-file errors (`css/fa-subset.css`, `/images/gallery`) plus a local-only missing `favicon.ico`; no Tarot feature errors appeared.
- `git fetch origin main` passed. The release is still local on `codex/tarot-v095`; commit the package update and complete the push to `main`.
- The Graphics Light/Full package update and `tarot/assets-lite/` are still uncommitted worktree changes.
- Before pushing this branch, serve locally and check `tarot/table3d.html`, `tarot/index.html`, `room.html?mode=room`, and `index.html?mode=classic`; then run `node --check` on the edited JS files. Push only after those checks pass.

## Video waiting for post
- `update to post folder/202612030636(1).webm` is the untouched original (28.8 MB). A lossless VP9 re-encode grew past 100 MB before it was stopped, so no under-20-MB lossless copy was made. Keep the name unmarked until the requested Git push succeeds.

## Status (v2.2.1 & Tarot v0.9.4)
- **What's new:** `whats-new.patch` has been applied and merged. A `v2.2 What's new` button sits beside the ZJ logo in `room.html`, showing updates from v2.2.1 down to v1.0.
- **Tarot TTS Voice (v0.9.4):** Voice synthesis is fully working and verified. The Cloudflare Worker `tarotgemini-tts-proxy` (`backbackbacktrowtow`) mirrors Lumie's logic, uses voice `RrBVfXatVwccQ1SY`, and has an active Gradium service key `TAROT_VAPI_KEY` (30-day window starting 28/11/2026). Client-side race timeouts, markdown syntax cleaning, and autoplay unlock fallbacks were resolved.
- **Human vibe coding & multi-agent learning:** Fixes were guided by human direction to use Lumie as the study model, working collaboratively across AI agent sessions.

## What changed in this update
- `room.html`: a `v2.2 What's new` button beside the ZJ logo (only `v2.2` on very narrow screens).
- `data/whats-new.js` (the text), `js/room/whats-new.js` (the window), styles at the end of `css/room.css`.
- `tarot/whats-new.js`: v0.9.4 live voice synthesis release note.
- `docs/voice.md`: comprehensive resolution and study case.
- `AGENTS.md`: big updates must be added to What's new.

## Test
Serve locally (`python -m http.server`), open `room.html?mode=room`:
- The button sits beside ZJ, with a dot until opened once.
- The window lists v2.2 down to v1.0; each older entry shows its screenshot.
- Close button, Escape and clicking outside all close it. Check desktop and a landscape phone.
- Gallery, radio and Lumie still work; no new console errors.

## For the owner to check
Dates and wording for v1.0 to v1.4 were estimated from the activity log and the screenshots in `version/`.

## Not done yet, in order
1. API keys (`docs/SECURITY-keys.md`). Owner has postponed it.
2. Split the room's JavaScript into `js/room/`, one part per commit (gallery, then radio, then chat), testing each.
   The key placeholder lines must stay in `room.html`, or `build.yml` must change in the same commit
   (it fails the deploy if a placeholder is missing).
3. Split `script.js` into `js/classic/` the same way, with the same rule for its placeholders.
4. Lumie's `search_site` tool checks `typeof BENTO_ITEMS`, but that variable is local to `initBento`,
   so gallery items are probably never searched. Using `window.GALLERY.items` there should fix it; test it.
5. Media size (`docs/gallery.md`). Later: host videos outside the repo.
6. `room.html` and `index.html` request `css/fa-subset.css`, which is not in the repo (already so before this update). Icons load from the
   CDN fallback after a 404. Either add the file or link the CDN directly.

## Decided against, for now
Moving `room-layers/`, `voice/`, `pet/`, `version/` into `assets/`: many paths to change for little benefit.
`post/` and `tarot/` stay where they are. The two READMEs inside `tarot/*-proxy/` stay beside their code
(changing anything in `gradium-tts-proxy/` triggers a Worker redeploy).
