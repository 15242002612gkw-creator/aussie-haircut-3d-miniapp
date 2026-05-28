# AU Bilingual Haircut & 3D Style Communicator

Static Three.js prototype for an Australian bilingual haircut booking and barber communication mini app.

## Run locally

```bash
cd "/Users/guankaiwen/Documents/New project/aussie-haircut-3d-miniapp"
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Included

- English-first interface with one-click Simplified Chinese toggle.
- Full hairstyle library from the project brief, with Australian barbershop wording.
- Multi-tag filtering by length, style, shape, and gender.
- Interactive Three.js 3D hairstyle preview with touch/mouse rotation.
- Real-time controls for overall length, sides/taper height, top volume, layers, curls, and fringe.
- Copyable style scripts, general phrases, vocabulary, and emergency phrases.
- Reference-photo upload preview, 3D image download, barber-card download, and local booking summary.

The 3D looks are generated procedurally in Three.js so every listed hairstyle has its own adjustable model preset without external model files.
