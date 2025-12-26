# Overview

This repo is a small static web app with two pages:

- `index.html`: hand gesture detector (camera + posture indicator + FPS + error toast).
- `kawaii-raiden.html`: a 10-stage “Kawaii Raiden” vertical shooter with optional hand controls.

## Run

- Local server: `python3 -m http.server 8000`
  - Hand detector: `http://localhost:8000/index.html`
  - Game: `http://localhost:8000/kawaii-raiden.html`
- Tunnel script (requires `cloudflared`): `./run.sh`

## Game Controls

- Keyboard: Arrow keys / WASD move, `Space` fire, `X` bomb, `Shift` focus, `Esc`/`P` pause, `Enter` start/restart.
- Hand (when enabled): right wrist moves ship; `Open` = fire, `Fist` = bomb, `V` = focus, `OK` = start/pause, `Grasp` = pickup magnet.

## Build

Builds the static site to a folder (default: `/tmp/handdetectorcodex`):

- `python3 scripts/build.py --out /tmp/handdetectorcodex`

## Project Structure

```
.
├── .gitignore                 # Git ignore rules
├── index.html                 # Hand detector page
├── kawaii-raiden.html         # Kawaii Raiden game page
├── styles.css                 # Shared styles (UI + game HUD)
├── sw.js                      # Service worker (offline cache + refresh)
├── run.sh                     # Local server + tunnel helper
├── scripts/
│   └── build.py               # Copies static site to /tmp output folder
├── assets/
│   └── gesture_recognizer.task # MediaPipe gesture model (local)
├── vendor/
│   └── mediapipe/
│       ├── LICENSE-2.0.txt     # Apache-2.0 text for vendored runtime
│       └── tasks-vision/       # Vendored `@mediapipe/tasks-vision` runtime + wasm
│           ├── README.md
│           ├── vision_bundle.mjs
│           └── wasm/
│               ├── vision_wasm_internal.js
│               ├── vision_wasm_internal.wasm
│               ├── vision_wasm_nosimd_internal.js
│               └── vision_wasm_nosimd_internal.wasm
├── svgdraw/
│   └── postures/              # SVG posture icons used by UI badges
│       ├── fist.svg
│       ├── grasp.svg
│       ├── iLoveYou.svg
│       ├── ok.svg
│       ├── open.svg
│       ├── pointingUp.svg
│       ├── thumbsDown.svg
│       ├── thumbsUp.svg
│       ├── unknown.svg
│       └── victory.svg
├── app/                       # Hand detector + shared UI helpers
│   ├── main.js
│   ├── camera.js
│   ├── sw-register.js
│   ├── gesture/
│   │   ├── recognizer.js
│   │   ├── hand-state.js
│   │   ├── labels.js
│   │   ├── ok.js
│   │   ├── grasp.js
│   │   └── draw.js
│   └── ui/
│       ├── dropdown.js
│       ├── fps.js
│       ├── posture-indicator.js
│       └── toast.js
├── game/                      # Kawaii Raiden implementation
│   ├── main.js
│   ├── sprites.js             # `sprites` SVG strings + loader (no external images)
│   ├── math.js
│   ├── input/
│   │   ├── hand-actions.js
│   │   ├── keyboard.js
│   │   └── pointer.js
│   ├── raiden/
│   │   ├── game.js
│   │   ├── render.js
│   │   ├── stages.js          # 10 stage definitions
│   │   └── weapons.js         # Red/Blue/Purple weapon system
│   └── ui/
│       └── posture-badge.js
└── doc/
    ├── tasks_for_AI.md
    ├── updates.md
    ├── overview.md
    └── common_mistakes.md
```
