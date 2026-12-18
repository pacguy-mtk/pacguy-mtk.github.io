# Season update

The room starts in the classic scene. Tap or click the lamp to switch to the Xmas scene, then tap it again to return. The selected season is kept in `localStorage` as `zj_season_mode`.

The classic layers stay in `room-layers/`. The Xmas layers are the aligned WebP set in `room-layers/xmas/`. The source images and WebP copies are kept in `Downloads/github-xmas-theme` for future edits.

The loading screen uses `room-layers/xmas/cap_loading.webp`, fitted inside a bounded box so the supplied large transparent image stays above the progress bar.

The switch shows a short blue loading wipe and plays a small synthesized festive chime/whoosh after a user tap. No external audio file or service is required.
