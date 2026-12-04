# Tarot v0.9.5 beta: the 3D table (the only Tarot front-end)

The owner (Zijun) is a designer, not an engineer. Explain changes in plain words and say how to check them.
Since v0.9.5 **the 2D layout is retired**: `tarot/index.html` is the three.js 3D table. `mystic-controller.js` and
`mystic-theme.css` no longer exist. Do not bring them back.

## 1. Files and what each does
| File | Job |
|---|---|
| `tarot/index.html` | The whole 3D page: scene, cards, UI, game flow, Light/Full graphics, reveal overlay, question window. three.js r128 from jsDelivr (pinned). |
| `tarot/oracle-bridge.js` | The ONLY place the page talks to `Backend` / `OracleAccess`. Exposes `window.TAROT3D_ORACLE`. |
| `tarot/tarot-voice.js` | Voice: unlock audio, welcome greeting, Major Arcana name clips, spoken final reading (English AI readings). Exposes `window.TarotVoice`. Ported from the old controller. |
| `tarot/table3d-access.css` | Plum skin for the existing Oracle-access window and the What's-new window. |
| `tarot/backend.js`, `config.js`, `tarot-data.js`, `oracle-access.js`, `whats-new.js`, `debug-menu.js` | Unchanged owner files. The page uses them as before. |
| `tarot/assets-lite/` | Optional 640 px card faces (1.1 MB instead of 2.3 MB). Not used unless the face path is changed (ask the owner). |

Script order in `index.html`: `config.js, tarot-data.js, backend.js, oracle-access.js, tarot-voice.js, oracle-bridge.js`, the page,
then `Backend.init()/OracleAccess.init()`, `whats-new.js`, `debug-menu.js`.

## 2. Game flow (same as the old app, in 3D)
1. Shuffle / click the deck. On the first draw `Backend.canStartReading()` must be true; if not, `OracleAccess.open()` shows the
   access window (first run, or "out of daily tokens").
2. Draw three cards (Past, Present, Future). Click a card to turn it. Major Arcana play their name voice; each card shows its
   meaning bubble with "Place it back".
3. **After the first card is turned, the question window opens:** pick one of the Backend categories, optional free text,
   **reading language** (from `Backend.getLanguages()`), "Skip: general reading" or "Ask the Oracle".
4. **When the third card is turned the Revelation opens automatically** (full-screen, centre): the three cards, a "weaving"
   state, `Backend.fireNarrator()`, then the reading appears word by word at `REVEAL_SPEED`. For English AI readings the voice
   plays first and the text starts about 2.5 s later (35 s cap), exactly like the old app. Click to skip the typing, click again
   to go back.
5. Afterwards the dock shows **Read it again**, **Copy**, **New reading**.
6. Header: version tag (opens What's new), Oracle pill, Graphics Light/Full, Sound, and the debug button when enabled.

## 3. Rules so updates never break functions (the contract)
- Do not rename, move or change the shape of: `tarot-data.js` (`window.masterTarotDatabase`, DO NOT MODIFY), `config.js` keys,
  `assets/<0-21>.webp`, `assets/sfx/*`, `assets/voices/welcome.ogg`, `assets/voices/major/<0-21>.ogg`, the Workers
  (`owner-proxy/`, `gradium-tts-proxy/`), keys, quotas, voice ids. `docs/voice.md` and `docs/SECURITY-keys.md` still rule them.
- Backend functions used through the bridge: `getCategories, getMode, setMode, getTokens, maskedKey, isValidKeyFormat, verifyKey,
  saveOwnKey, canStartReading, sanitizeQuestion, getLanguages, getLanguage, setLanguage, fireNarrator, on('change')`.
  `fireNarrator(cards, question)` must keep returning `{ text, source: 'ai'|'local'|'mock', note? }`.
- Cards sent to Backend are `{...masterTarotDatabase entry, isReversed}` in Past, Present, Future order.
- `window.Controller` (defined in `index.html`) is the contract for `debug-menu.js`: `init, onAccessChosen, typewriterDialogue,
  drawNext, reset, setForcedNext, isBusy, isComplete, isAsking, isRevelationOpen, debugDismissRevelation, debugAnswerQuestion,
  cardsDrawn`. Keep these names and behaviours. The page also defines CSS variables the debug menu expects (`--header-height`,
  `--slate-border`, `--cyan-neon`, ...) and an element `#header-controls`.
- The What's-new button is `#version-tag`; `whats-new.js` attaches to it.
- Minor Arcana have no art on purpose; the page draws classic suit symbols. Do not add art for them.

Agent rules:
1. Model / prompt / language / proxy / token change: edit `config.js` / `backend.js` as usual. The page follows through the bridge.
2. A Backend function renamed: edit `oracle-bridge.js` only. A voice change: edit `tarot-voice.js` only.
3. Scene or UI task: edit `index.html` only. Do not change Backend for a visual task.
4. One change at a time; after each run section 5. If it fails twice, stop and report.
5. Language list or new UI language: it comes from `Backend.getLanguages()`; do not hard-code languages in the page.
6. Never commit a real API key. `OWNER_API_KEY` stays empty in the repo.

## 4. Graphics: Light (default) / Full
Header pill, remembered in `localStorage` key `tt_gfx`. Light: pixel ratio 1, no real-time shadows (the candle shadow costs 6
extra renders per frame), cheap soft shadows under cards, 80 dust motes, about 30 fps cap. Full: pixel ratio up to 2, real candle
shadows, 220 motes, uncapped. Code: `GFX` and `applyGfx()` near the bottom of `index.html`. Never make Full the default; gate any new
heavy effect behind `GFX.light`. Measured only in headless software rendering, not on a real GPU.

## 5. Checks (serve with `python -m http.server`, open `/tarot/`)
- No console errors. `node --check` on edited `.js`.
- Fresh browser: the access window opens; choose basic readings. Draw 3 cards; after the first turn the question window opens
  with categories and the language list; choose one; turn the other two; the Revelation opens by itself and types the text;
  click to skip, click to go back; Read it again / Copy / New reading work.
- With a real key or the house Oracle on the live site: an English AI reading speaks (voice) and the text follows ~2.5 s later.
- Language change in the question window is remembered (`Backend.getLanguage()`).
- Graphics pill toggles and remembers. Pearl Draw button grows colour on hover. Gold buttons are pale radial gold.
- Phone portrait/landscape and desktop: nothing clipped; the three header pills fit.
- Debug: `localStorage.tarot_debug='1'`, then Ctrl+Shift+T; "Start auto-run" completes readings and resets.
- `room.html` and the main `index.html` (classic/room) still load tarot in their frame without new console errors.
- Hooks for tests: `window.__tarot` (drawCard, reveal, cont, newReading, askQuestion, finishAsk, finalSynthesis, rereadRevelation, onRevClick, deck, drawn, cards, screenOf, GFX).

## 6. What's new and README (owner's words)
- What's new: Tarot **v0.9.5 beta** "3D tarot table" (already in `tarot/whats-new.js`) and one line in the site entry
  (`data/whats-new.js`). No technical or provider names in What's new text.
- README says: three.js is first used for the tarot card game, for training and future expansion ("I love game making, let's see
  what I can do"); the repo may reach maximum heavy usage, and by then a **new repo** will be created and linked through a
  **redirector**; the whole GitHub is the training ground toward indie game dev.

## 7. Repo size notes (audit 2026-12-03)
1. `.git` ~859 MB and `post/` ~852 MB (42 VP9 `.webm`, ~25 MB each). GitHub Pages recommends under 1 GB; this is the trigger for
   the new repo + redirector plan. Re-encode or host videos elsewhere.
2. Card faces 2.3 MB; the 3D table never shows them wider than ~640 px (`assets-lite/`, 1.1 MB).
3. House keys are injected at deploy time and are readable in the published file: keep referrer restrictions and quota caps.

## 8. Known gaps
- Not tested on real phones or a real GPU; only headless Chromium with software rendering.
- Spoken reading is English AI readings only (as before).
- The old "Card Reveal Status" list is not shown; the three table slots and card markers show it instead.
