# Tarot v0.9.5 beta: 3D table, handover for the next AI agent

The owner (Zijun) is a designer, not an engineer. Explain changes in plain words and say how to check them.
This file covers the **whole Tarot platform** (`tarot/`), not only the new 3D page.

## 1. What this update is
- **Tarot v0.9.5 beta: "3D table".** A candlelit three.js reading table at `tarot/table3d.html`. It sits NEXT TO the existing
  app (`tarot/index.html`) and replaces nothing.
- Same cards, art, sounds and voices; new scene, animations, UI, and mobile + desktop layout.
- First time three.js is used for a game in this repo. It is a training project and a base for future games.

## 2. Apply the update (in this order)
1. `git pull`, then create a branch (never work on `main`, see `AGENTS.md`).
2. Copy into the repo, keeping paths: `tarot/table3d.html`, `tarot/oracle-bridge.js`, `tarot/table3d-access.css`,
   `docs/tarot3d.md` (this file). `tarot/assets-lite/` is optional (see section 7).
3. Apply the text/version changes: `git apply tarot-v095.patch`. It does exactly this:
   - `tarot/whats-new.js`: new top entry **0.9.5** "3D tarot table" (plain words, no provider names).
   - `tarot/index.html`: version tag `v0.9.4 beta` -> `v0.9.5 beta`, plus a "3D table" link beside the Oracle badge.
   - `data/whats-new.js`: one new line in the current site entry (2.2.1) and its end date set to Dec 3. If the owner wants a
     new site version instead, ask them (rule in `AGENTS.md`); a new version needs the previous screenshot in `version/`.
   - `AGENTS.md`: one table row pointing to this file.
   - `README.md`: "Training ground for indie game development" section (see section 6).
   If `git apply` fails, do the same edits by hand; they are small.
4. Run the checks in section 5. Update `docs/HANDOVER.md` (what changed, how tested, what is left).
5. Merge to `main` only when the owner says so.

## 2b. Copy for "What's new" (already in the patch; keep this wording)
Tarot v0.9.5 beta, Dec 3, 2026, "3D tarot table":
- New: draw and turn three cards on a candlelit 3D table. After the third card, choose who reads it: house Oracle, your own key, or a basic reading.
- Visual: softer plum colours, gold buttons, a pearl Draw button that glows on hover; Minor Arcana show classic suit symbols.
- Upgrades: smoother shuffle/draw/flip animation, gentle text fade-in; layout tuned for phone and desktop.
- Graphics: Light (default) or Full switch.
Rule: no technical or provider names in What's new (say "your own key", not the company's API name).

## 3. Files in this update (all new, nothing existing is edited except via the patch)
- `tarot/table3d.html`: whole 3D page (scene, cards, UI). three.js r128 from jsDelivr, pinned.
- `tarot/oracle-bridge.js`: the ONLY file that talks to `window.Backend`. Sets `window.TAROT3D_ORACLE`.
- `tarot/table3d-access.css`: plum skin for the existing `#access-modal` (copied `.access-*` rules).
- `tarot/assets-lite/`: optional 640 px card faces (1.1 MB vs 2.3 MB).

## 3b. Graphics: Light (default) / Full
A header pill "Graphics: Light | Full" (saved in `localStorage` key `tt_gfx`). It exists because the scene used a lot of GPU.
- **Light (default):** pixel ratio 1, no real-time shadows (the candle shadow costs 6 extra renders per frame), cheap soft blob
  shadows under cards, 80 dust motes, drawing capped at about 30 frames per second.
- **Full:** pixel ratio up to 2, real candle shadows, 220 motes, uncapped frame rate.
- Code: `GFX` object and `applyGfx()` near the bottom of `table3d.html`; blob shadows are updated in `frame()`.
- Do not make Full the default. If you add heavy effects later, gate them behind `GFX.light` too.
- Measured only in headless software rendering (relative cost), not on a real GPU. Ask the owner how it feels on their machine.

## 4. Rules so updates never break functions (the contract)
The 3D page reuses these files. **Do not rename, move or change the shape of anything below** without updating the bridge:
- `tarot/config.js`, `tarot-data.js` (`window.masterTarotDatabase`, 78 cards: id, name, category, elemental_suit, upright, reversed;
  DO NOT MODIFY the data), `backend.js`, `oracle-access.js`, `whats-new.js`.
- `tarot/assets/<0-21>.webp` (Major Arcana art), `assets/sfx/card-place|card-flip|reveal.mp3`, `assets/voices/major/<0-21>.ogg`.
- Minor Arcana have no art on purpose. The 3D page draws classic suit symbols itself (canvas). Do not add art for them.
- Backend functions called by the bridge: `getCategories, getMode, setMode, getTokens, maskedKey, isValidKeyFormat, verifyKey,
  saveOwnKey, sanitizeQuestion, fireNarrator, on('change')`, and `OracleAccess.open()`.
- `Backend.fireNarrator(cards, question)` must keep returning `{ text, source: 'ai'|'local'|'mock', note? }`.
  Cards are `{...masterTarotDatabase entry, isReversed}` in Past, Present, Future order.
- Workers (`owner-proxy/`, `gradium-tts-proxy/`), keys, quotas and voice ids belong to the existing app. Do not touch them for a
  3D task; `docs/voice.md` and `docs/SECURITY-keys.md` still rule them. Never commit a real API key.

Agent rules:
1. API / model / prompt / language / proxy change: edit `config.js` / `backend.js` as usual. The 3D page follows through the bridge.
2. Renamed a Backend function: edit `oracle-bridge.js` only.
3. Scene or UI task: edit `table3d.html` only. Do not change Backend for a visual task.
4. Change one thing at a time; after any change run section 5. If it fails twice, stop and report.
5. Adding a new Backend feature (e.g. spoken reading): add it in `backend.js`, expose it in the bridge, then call it from the page.

## 5. Checks (serve with `python -m http.server`, open `tarot/table3d.html` and `tarot/index.html`)
- No new console errors on either page; `node --check` on edited `.js`.
- `Backend.setMode('local')`: pill reads "Basic readings". Draw 3 cards, turn each, press "Read the cards": a reading shows.
- `Backend.setMode(null)` then "Read the cards": the Oracle chooser opens and the reading continues after a choice.
- Graphics pill toggles Light/Full, remembers the choice after reload, and Light is the default on a fresh browser.
- Pearl "Draw a card" button: colour grows from the cursor on hover. Gold buttons use a radial gradient (pale centre, darker ring).
- Phone (portrait and landscape) and desktop: no clipped cards, third card not hidden behind the reading panel.
- Old app `tarot/index.html` still plays voices and sounds exactly as before.
- Debug hooks for tests: `window.__tarot` (drawCard, reveal, cont, newReading, readCards, openOracle, deck, drawn, cards, screenOf).
- The Oracle chooser tag "Live site only" means the option needs the real site's Backend and keys. It does not mean local data.

## 6. GitHub site text the owner asked for
- What's new (Tarot v0.9.5 beta and site entry): "3D environment for tarot card game" (already in the patch).
- `README.md` must say (in the owner's spirit): three.js is first used for the tarot card game, for training and future
  expansion ("I love game making, let's see what I can do"); the repo may reach maximum heavy usage, and by then a **new repo**
  will be created and linked through a **redirector**; the whole GitHub is the training ground toward indie game dev.
  The patch already adds this. If the owner changes the wording, keep their words.

## 7. Repo size notes (audit of 2026-12-03)
1. `.git` ~859 MB and `post/` ~852 MB (42 VP9 `.webm`, ~25 MB each). GitHub Pages recommends under 1 GB, so it is near the
   limit. Re-encode or host videos off-repo and keep thumbnails. This is the trigger for the new repo + redirector plan.
2. Tarot art: 22 faces at 2.3 MB. The 3D table never shows them wider than ~640 px; `assets-lite/` is the same set (1.1 MB).
   To use it, change the face path in `table3d.html` from `assets/<id>.webp` to `assets-lite/<id>.webp`. Ask the owner first.
3. `OWNER_API_KEY` in `config.js` is empty in the snapshot; the house keys are injected at deploy time and are readable in the
   published file, so keep referrer restrictions and quota caps.

## 8. Known gaps (not built)
- Reading language picker and spoken (voice) reading in the 3D page. The Backend default language is used.
- The question is asked once at the start (text plus one of three focus lenses), not after the first card.
- Not tested on real phones; only headless Chromium (software GL) at desktop and phone sizes.
