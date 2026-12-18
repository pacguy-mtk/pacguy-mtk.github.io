# Handover

Updated 2026-12-18. Current work: Season update v2.4 on branch `codex/season-update` (not pushed).

## Season update
- Added the Xmas room layer set under `room-layers/xmas/`, with source WebP copies kept in `C:\Users\junio\Downloads\github-xmas-theme` beside the original files. Rebuilt the lamp from the owner's updated aligned layer.
- Added a lamp click/tap season switch between classic and Xmas scenes, a blue wipe/loading screen, and a synthesized festive chime/whoosh. New visitors default to Xmas; hover only glows and does not switch.
- Added the v2.4 What's New entry, short visitor copy, footer version cards, and `version/v2.3.webp` / `version/v2.4.webp` previews. The loading screen now uses the supplied cap character image, constrained to fit above the bar.
- Not done: browser verification and final commit. Do not push until the local room and classic-page checks pass.

Updated 2026-12-15. Current work: v2.3.2 smoother play and minor animations.

## Update v2.3.2 (2026-12-15)
- **Mobile & 60fps (`room.html`, `css/room.css`, `style.css`, `tarot/`):** Unlocked portrait phones with horizontal touch panning and inertia (`> 10px` pan vs. tap threshold), translucent full-height mobile drawers, `100dvh` + `safe-area-inset-*`, `>= 44px` touch hitboxes, `translate3d` cached ring/bubble positioning, removed missing `css/fa-subset.css` 404, and resized Tarot's mobile Oracle access modal + added a `✕ Close` button to Tarot's debug menu (now gated behind `?debug=1` or `localStorage.tarot_debug = '1'`).
- **Game HUD & Glow (`js/room/game-hud.js`, `room.html`, `css/room.css`):** Added diegetic inspect tags (`#label`), `#dockWrap` scroll arrows + edge fade, iOS-safe gyro parallax, synthesized Web Audio micro-SFX, soft 4-ring outer glow shader on cut-out objects (`Lumie`, `Radio`, `Mug`), and subtle feathered inner glow on midground hotspots (`Gallery`, `Systems`, `Contact`, `Tarot`).
- **Cross-Room Loop (`js/shared/world-state.js`, `room.html`, `index.html`, `script.js`, `tarot/index.html`):** Shared `zj_world_v1` `localStorage` state connecting daily Tarot aura/cards, Classic pet pats, and OST track index, plus smooth `.scene-veil` transitions.
- **Checks:** `node --check` passed on all `.js` files, all inline `<script>` blocks in `room.html`, `index.html`, and `tarot/index.html` passed syntax validation, `world-state.js` unit checks passed, and `git diff --check` clean. Visual mobile & desktop checks verified by owner during build.

## Previous handover notes (2026-12-04)
- Added `202612030636(1)_1_1.webm` as the newest gallery entry and next OST track. The source is 22,016,339 bytes; the web copy is 10,647,316 bytes (960×540, 2:15, with audio). Generated its room thumbnail.
- Moved the v2.2.1 What's New content into the v2.2 entry as a nested subsection and extended the v2.2 date through Dec 3.
- `node --check` passed for the edited data and room What's New scripts; `git diff --check` passed. `tools/make-thumbs.py` completed with 71 thumbnails. Inspected a representative source/output frame; image quality looked similar.
- Required local browser verification passed on Dec 5 using an elevated server bound to `0.0.0.0`: `room.html?mode=room` loaded with the gallery drawer and new OST item, and `index.html?mode=classic` loaded with the new item first. The server logged successful requests for the new media thumbnail and gallery data. The only observed request warning was the existing missing `css/fa-subset.css`; no new page errors were observed. Commit `e04e0cd` was pushed to `main` after rebasing onto the latest remote tip. The staging source was renamed to `(p)_202612030636(1)_1_1.webm` after publication.

## Changes
- Replaced the Tarot entry page with the 3D table release; added `tarot/tarot-voice.js` and updated the Oracle bridge/access styling. Retired the old 2D controller and theme files.
- Tarot What's New now describes v0.9.5 beta. Site What's New starts with v2.3, “Tarot 3D environment”; v2.2.1 remains under v2.2.
- Converted the supplied v2.2 screenshot to `version/v2.2.webp`, linked it in the What's New entry and footer, and updated the classic footer's current version to v2.3. Kept the source PNG.
- Simplified README and stale Tarot/site/ideas notes; clarified voice troubleshooting as historical. Kept all Markdown files that are linked by the project guides or useful beside their code. This release branch adds the Taste Profile and Execution Blueprint to `AGENTS.md`. Added media drop-folder instructions.

## Checks
- `node --check` passed for `data/whats-new.js`, `tarot/whats-new.js`, `tarot/oracle-bridge.js`, and `tarot/tarot-voice.js`; `git diff --check` passed.
- Local browser: Tarot 3D page, question categories and language list, three-card flow, automatic revelation, read-again/new-reading, Light/Full, What's New, and debug menu checked. The local house Oracle is not configured; it fell back to a basic reading without using a token. AI voice and clipboard copy were not exercised.
- Local `room.html?mode=room` and `index.html?mode=classic` loaded. No console errors observed; the local classic page showed browser autoplay warnings during automated preview.

## Media and release
- `update to post folder/202612030636(1)_1.webm` is 25,334,880 bytes (about 25.3 MB). The current push guide excludes videos/large media, so it is not part of this code push and remains unmarked in the staging folder.
- Root `AGENTS.md` requires a feature update to What's New in the same commit and a branch-based push. User authorized direct push to `main`; requested commit message: `fix tarot misc, etc`.
- Commit `f0d31a7` (`fix tarot misc, etc`) was pushed to `main` on 2026-12-04. GitHub Actions Build HTML with API Keys run #211 completed successfully. The live Tarot URL shows the 3D table and v0.9.5 beta; the live room shows v2.3 with v2.2.1 listed below v2.2. The classic footer shows Current ver: 2.3.
- The follow-up handover note is on `codex/tarot-v095-final`; its push records this deployment verification.

## Room art update (branch `room-v2.3-new-art`, not pushed)
- New 2688 x 1512 art: clean background with the monitor, plus cropped cut-outs plant, keyboard, radio, Lumie, mug, lamp. Monitor and steam layers removed; mug steam is now code-made wisps.
- `room.html` coordinates (CFG, bulbs, LEDs, panes, views, hotspots) were remapped to the new canvas; hit testing reads each crop's own alpha. `tools/build_room_layers.py` rebuilds the WebP files.
- Tested in headless Chromium (software GL): room loads, no script errors, rings and layers line up. Not tested on a phone or with a real GPU. Check the steam strength and the gallery zoom by eye.
- Not done: What's New entry (owner decides if this is a big update), fairy-light/LED positions were detected automatically and may need nudging.
