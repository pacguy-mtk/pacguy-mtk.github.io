# Handover

Updated 2026-12-04. Current work: Tarot v0.9.5 beta and site v2.3.

## Current task (not published)
- Added `202612030636(1)_1_1.webm` as the newest gallery entry and next OST track. The source is 22,016,339 bytes; the web copy is 10,647,316 bytes (960×540, 2:15, with audio). Generated its room thumbnail.
- Moved the v2.2.1 What's New content into the v2.2 entry as a nested subsection and extended the v2.2 date through Dec 3.
- `node --check` passed for the edited data and room What's New scripts; `git diff --check` passed. `tools/make-thumbs.py` completed with 71 thumbnails. Inspected a representative source/output frame; image quality looked similar.
- Required local browser verification passed on Dec 5 using an elevated server bound to `0.0.0.0`: `room.html?mode=room` loaded with the gallery drawer and new OST item, and `index.html?mode=classic` loaded with the new item first. The server logged successful requests for the new media thumbnail and gallery data. The only observed request warning was the existing missing `css/fa-subset.css`; no new page errors were observed. Commit `e04e0cd` was pushed to `main` after rebasing onto the latest remote tip. The staging source was renamed to `(p)_202612030636(1)_1_1.webm` after publication.

## Changes
- Replaced the Tarot entry page with the 3D table release; added `tarot/tarot-voice.js` and updated the Oracle bridge/access styling. Retired the old 2D controller and theme files.
- Tarot What's New now describes v0.9.5 beta. Site What's New starts with v2.3, “Tarot 3D environment”; v2.2.1 remains under v2.2.
- Converted the supplied v2.2 screenshot to `version/v2.2.webp`, linked it in the What's New entry and footer, and updated the classic footer's current version to v2.3. Kept the source PNG.
- Simplified README and stale Tarot/site/ideas notes; clarified voice troubleshooting as historical. Kept all Markdown files that are linked by the project guides or useful beside their code. Root `AGENTS.md` remains unchanged. Added media drop-folder instructions.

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
