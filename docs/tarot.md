# Tarot Divination

Since Tarot v0.9.5 beta, `/tarot/` opens the 3D candlelit table. The former flat-screen files (`mystic-controller.js` and `mystic-theme.css`) were retired; do not restore them.

## Current files

| File | Purpose |
|---|---|
| `tarot/index.html` | 3D scene, cards, reading flow, question and revelation windows, graphics control |
| `tarot/oracle-bridge.js` | Connects the page to the existing Backend and Oracle access window |
| `tarot/tarot-voice.js` | Opening greeting, Major Arcana clips and spoken English AI readings |
| `tarot/backend.js`, `tarot/config.js`, `tarot/oracle-access.js` | Shared reading, settings, and access logic |
| `tarot/tarot-data.js` | The 78 card definitions; do not change for a visual update |
| `tarot/whats-new.js`, `tarot/debug-menu.js` | Tarot release notes and developer tools |

## Before changing Tarot

- Read [`docs/tarot3d.md`](tarot3d.md) for the 3D flow, file contracts and checks.
- Read [`docs/voice.md`](voice.md) for voice playback and expiry notes.
- Read [`docs/SECURITY-keys.md`](SECURITY-keys.md) before handling keys. Never store a real key in the repo.
- Keep visual work in `tarot/index.html`. Change the bridge only when the Backend interface changes; change `tarot/tarot-voice.js` only for voice behavior.
