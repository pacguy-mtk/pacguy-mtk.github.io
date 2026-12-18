# room.html handoff (v2.2: layered picture room)

Read this first if you are an AI agent (or a human) editing `room.html`. Related: `AGENTS.md`, `docs/tarot.md`, `docs/history.md`.

Version naming used by the owner: **v2.1 = tarot implemented, v2.2 = this layered room** (a good update, the owner's favourite so far).

## What this is
`room.html` shows a rendered picture of the desk (made in ComfyUI, 2688 x 1512, v2.3 art) split into depth layers. Moving the mouse (or a slow automatic sway on touch screens)
shifts the layers by different amounts, which gives a 3D feel. three.js (r160, import map in the page head) is only a fast layer compositor and effect renderer.
Nothing is lit or shadowed in real time, so it is light on the GPU.

The styles are in `css/room.css`, the gallery list in `data/gallery.js`. Everything outside the module script (HTML, CSS, drawers, gallery, radio/OST, Systems, Lumie chat, tarot overlay, welcome card, dock, loader, fatal screen) is the
original UI layer. The scene talks to it only through `window.UI`: `open(id)`, `close()`, `onfocus(id)`, `onmusic(on)`, `onsay(mood)`, `onenter()`, `current`.
ids: gallery, radio, server, lumie, mug, phone, tarot.

The previous procedural room (built from code-made shapes with real-time lighting, "v3.0/v3.1" in older notes) no longer exists in the tree. It is in git history if ever needed.

## Files (`room-layers/`, canvas 2688 x 1512)
`mid.webp` and `depth.webp` are full canvas. Cut-outs are **cropped** to their visible pixels; `CFG.rect` in `room.html` holds `[x, y, w, h]` of each crop on the 2688 x 1512 canvas.
Rebuild everything from the ComfyUI exports with `python tools/build_room_layers.py <folder> --depth <depth.png>` (it prints the `CFG.rect` line to paste).
| File | Role | depth (0 far, 1 near) |
|---|---|---|
| `mid.webp` | midground: the clean scene with no loose objects. **The monitor, router, cushion, notebook, phone and tarot mat are part of it.** | per pixel, from depth.webp |
| `depth.webp` | grey depth map, white = near (1344 x 756, stretched over the canvas) | |
| `plant.webp` | RGBA cropped: hanging ivy, top left | .24 |
| `keyboard.webp` | RGBA cropped: keyboard (not clickable) | .50 |
| `radio.webp` | RGBA cropped: radio | .564 |
| `lumie.webp` | RGBA cropped: Lumie | .275 (the "still" plane, `focusDepth`) |
| `mug.webp` | RGBA cropped: mug (its steam is drawn in code, there is no steam image) | .33 |
| `lamp.webp` | RGBA cropped: lamp | .40 |
| `shadow-<name>.webp` | soft cast and contact shadows for keyboard, radio, lumie, mug, lamp (dark brown + alpha). Made by the build script from each cut-out's outline: light comes from the lamp (upper right), so they fall left and a little toward the viewer, like the shadows painted in the background. Each moves with its object. `CFG.shadowRect` holds their `[x, y, w, h]`; `?sh=0` hides them, `?sh=.5` halves them | same as the object |
| `welcome-bg.webp` | pre-blurred picture of the finished room for the welcome card | |
Draw order, back to front: mid, shadows, plant, keyboard, radio, rain/bokeh, bulbs/LEDs, Lumie, mug, steam wisps, lamp, then glows and dust.
Replace the images **together** (same canvas, same alignment). Never replace one alone. The monitor and the old `steam.webp` layers were removed in v2.3.

## How the depth effect works
- `mid` is a ShaderMaterial: each pixel samples the depth map and shifts the colour by `-(depth - focusDepth) * amplitude * mouse` (two sampling steps limit swimming at edges).
- Each cut-out is a rigid plane shifted by the same formula using its own depth. Rigid means no warping: this fixed the "flat and wobbly" look the radio and monitor had when they were part of the midground.
- Mug steam is 12 soft wisp sprites (6 in Light mode) at the mug's depth that rise, curl and fade. `CFG.steamAt` is the cup's mouth.
- Effects (fairy-light twinkle, rain drops, bokeh shimmer, lamp glow and light pool, server LEDs, radio glow while music plays, dust) are additive sprites, each tracked at a depth so they drift with the layer they belong to.
- Colours are untouched: linear output, no tone mapping, textures with no colour space, so pixels look exactly like the artwork.
- Hit testing converts the pointer to image pixels and checks `CFG.hot`. Radio, Lumie and mug use their layer's alpha (read in the crop's own pixels), shifted by the layer's current offset. The monitor (gallery) is a plain rectangle in the midground.
- Every hotspot is a hollow ring that follows its layer. The gallery (monitor) ring is **green** (CSS class `.hs.green`) because a white ring disappears on the white screen. Do not use the class name `led` for rings: `.led` is already the Systems drawer's LED style.

## Tuning (`CFG` at the top of the module)
`parallax` (also `?px=90`), `focusDepth`, `depth`, `views` (camera target and zoom per section), `hot` (clickable regions, ring centre `c`),
`panes`, `bokeh`, `leds`, `lampGlow`, `lampPool`, `radioDial`, `steamAt`, `bubbleAt`, and `BULBS` (fairy-light positions, detected from the artwork).

## Performance and behaviour
Full / Light effects toggle (HUD pill, `localStorage.zj_fx2`, also `?lite`), automatic drop to Light if frames are slow, frame cap 60 (30 Light),
24 fps when idle or while the welcome card is up, nothing drawn when the tab is hidden, the tarot overlay is open, or a phone is held upright.

## Phones: landscape only
- Phones (`pointer: coarse` and the short screen side 600 px or less) in portrait get a blocking card: "Please turn your phone sideways",
  with a "Rotate automatically" button and a link to the classic site. There is no "continue in portrait" option.
- The page tries to lock landscape automatically on the first tap and on "Come in" (fullscreen + `screen.orientation.lock`). This works on **Android Chrome only**.
  iPhones cannot be locked by a web page, so they just see the card until they turn the phone.
- The lock only lasts while `room.html` is open (fullscreen ends on navigation, and `pagehide` unlocks). The classic site is unaffected.
- Tablets are not blocked: in portrait the picture is fitted to the screen width with dark bars.

## Welcome card (v2.2.1)
Cafe-style card (cream text on coffee brown, dashed inner border, steaming cup line-logo, serif Fraunces with Georgia fallback) on top of a **pre-blurred picture** of the room (`room-layers/welcome-bg.webp`, 10 KB).
Text: "Welcome," / "Have a good stay." / [speaker icon] Enter with music on / [muted speaker icon] Enter with music off / "This is ZiJun System, designed by ZiJun, built by AI." / "or visit the classic site here →". No ZJ logo in the card. Button ids `enterMusic` and `enterQuiet` are used by the UI script: keep them.
**Do not put `backdrop-filter` back on `#welcome`.** It blurred the live WebGL canvas, and Chromium browsers (Brave, Chrome) then drew a dark band across the page when the tab strip updated (hovering other tabs). It was also heavy on the GPU.
The other `backdrop-filter` users (HUD pills, dock, hint, drawer, tarot overlay) are small and have not shown the bug. If a dark band ever appears over one of them, replace its blur with a plain translucent background.

## Ko-fi card (v2.2.2)
Opened by the mug. Drawer subtitle: "Cozy enough?". The card is a cream "postcard" inside the dark drawer (markup in `#sec-mug`, styles `.kofi`): a smiling cup with a beating heart and rising steam (inline SVG),
the heading "Thanks for stopping by", four pastel dots, two short paragraphs (the site was dreamed up by a curious, cat-like indie dev, coded by AI, polished by a crew of AI agents: teamwork; "buy him a coffee"),
and a Ko-fi style button labelled **Buy Me a Coffee** (blue `#72a4f2`, white-haloed Ko-fi cup logo, link `https://ko-fi.com/zijunk`), then "No pressure. Your visit already means a lot."
The old Chinese bot-like text (the fortune-telling badge and the $1 donation line) is gone on purpose. The owner wants a warm, human voice: keep the copy short, no emoji piles.
Keyframes are `kfsteam` / `kfbeat` (self-contained, not shared with the welcome card). The logo is a hand-drawn approximation of the Ko-fi mark.

## HUD
The top-left brand is only the **ZJ logo** (no "ZiJun Room" or "Design / AI / Tools" text). Keep it that way.

## Known weak spots (be honest in your summary)
- `mid.webp` behind the removed objects was filled automatically (OpenCV Telea), so it is smeared there. A worst-case test (radio 15 px, lamp 8 px) looked clean, but a proper inpaint is better if the parallax strength is raised a lot.
- The window is still part of the midground. Rain and bokeh are overlays, not a separate "outside" layer.
- Zooming above about 2x is soft (layers are 2688 px wide). A 4224 x 2336 master of the artwork exists if a sharper version is wanted (cut-outs and depth would need redoing).
- Objects are rigid pictures. A flat image has no hidden sides, so the radio and monitor cannot show their sides turning. For real solidity, see the Blender note below.
- Effect and hotspot coordinates were read off the image by eye and simple detection. Nudge them in `CFG` if something sits slightly off.
- The lamp is clickable and switches between the classic room and the Xmas room. The switch persists in `localStorage` and uses the blue season loader before reloading the selected layer set.

## Blender note (also in README.md)
To reach the best visual quality with three.js (real 3D objects, correct lighting, soft shadows, reflections, solid-looking radio and monitor), the scene needs to be modelled and lit
in **Blender**, then exported (glTF with baked lighting and textures) and shown in three.js. Hand-written three.js shapes look basic. v2.2 uses a pre-rendered artwork to get the look without Blender.

## Test checklist after any change
1. Open `room.html`, `room.html?lite`, `room.html?px=100`.
2. Move the mouse slowly: desk front shifts most, Lumie least, the window slightly the other way, radio and monitor stay rigid, steam stays on the mug. No black edges.
3. Click each dock button, the green ring on the monitor, and each ring (radio: music starts/stops; Lumie: chat; tarot: overlay; Systems; Contact; Ko-fi).
4. Phone: portrait shows the blocking card, landscape works, the classic link in the card works, no console errors.
