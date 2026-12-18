# Site notes

## Pages and modes
- `room.html` is the default interactive room. `?mode=room` and `?mode=classic` select a view; `index.html` is the classic page.
- Tarot lives in `tarot/` and opens from the classic page on request. Its current release is v0.9.5 beta. See [`tarot.md`](tarot.md) and [`tarot3d.md`](tarot3d.md).
- The room's What's New list is `data/whats-new.js`; version cards are in the footer of `index.html`. Current room/site entry: v2.4, Season update. The previous v2.3 screenshot is `version/v2.3.webp`; older releases follow it.

## Code and deployment
- Classic page behavior is mainly in `script.js`; room behavior is in `js/room/`. Gallery entries and OST playlist are in `data/gallery.js`.
- GitHub Pages publishes from `main`. Build-time secret placeholders are replaced by GitHub Actions; never commit real keys. See [`SECURITY-keys.md`](SECURITY-keys.md).
- Keep `post/` out of routine code work; it is large. For media intake, follow [`gallery.md`](gallery.md).

## Room and gallery
- Room scene artwork uses aligned depth layers in `room-layers/`; replace the set together. Read [`room.md`](room.md) before editing room visuals.
- The lamp is the season switch: it toggles `classic` and `xmas` in local storage, then reloads through the blue season loader. Xmas layers live in `room-layers/xmas/`; see [`season.md`](season.md).
- OST files are WebM clips in `post/`, registered in the `ost` array in `data/gallery.js`.
