# Media drop folder

Read `../docs/gallery.md` before processing new files. This folder is staging only; its files are not published until copied into `post/` and registered in `data/gallery.js`.

## Process
- Treat names without the `(p)_` prefix as unprocessed. Inspect each file and ask the owner when its purpose or category is unclear.
- Decide whether it is a gallery item, OST track, or both; OST entries also go at the end of `ost` in `data/gallery.js`.
- Preserve the original. Compress videos for web delivery as described in `../docs/gallery.md`; do not promise lossless size reduction. Flag files over 25 MB for owner review.
- Add matching metadata and thumbnails, then check both room and classic gallery views.
- Do not commit videos or other large media unless the current task guide explicitly authorizes that media push.
- Add `(p)_` to the staged filename only after the corresponding published update is confirmed. Never bulk-stage this folder.
