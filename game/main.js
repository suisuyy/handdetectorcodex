import { attachDropdownMenu } from "../app/ui/dropdown.js";
import { createToastManager } from "../app/ui/toast.js";
import { FpsMeter } from "../app/ui/fps.js";
import { registerServiceWorker } from "../app/sw-register.js";
import { createRaidenGame } from "./raiden/game.js";
import { loadSpriteAtlas } from "./sprites.js";
import { createKeyboardInput } from "./input/keyboard.js";
import { createPointerInput } from "./input/pointer.js";
import { createHandActionMapper } from "./input/hand-actions.js";
import { createPostureBadge } from "./ui/posture-badge.js";
import { startCamera, stopCamera, isCameraSupported } from "../app/camera.js";
import { createGestureRecognizer } from "../app/gesture/recognizer.js";
import { parseHandResults } from "../app/gesture/hand-state.js";

const el = {
  canvas: document.getElementById("gameCanvas"),
  video: document.getElementById("video"),
  loading: document.getElementById("loading"),
  fps: document.getElementById("gameFps"),
  toastHost: document.getElementById("toastHost"),
  postureBadge: document.getElementById("postureBadge"),
  menuButton: document.getElementById("menuButton"),
  menuPanel: document.getElementById("menuPanel"),
  startButton: document.getElementById("startButton"),
  pauseButton: document.getElementById("pauseButton"),
  hardToggle: document.getElementById("hardToggle"),
  handToggle: document.getElementById("handToggle"),
  cameraToggle: document.getElementById("cameraToggle"),
  mirrorToggle: document.getElementById("mirrorToggle"),
  fpsToggle: document.getElementById("fpsToggle"),
};

const toast = createToastManager(el.toastHost);
registerServiceWorker({ toast });

const fps = new FpsMeter(el.fps);
const postureBadge = createPostureBadge(el.postureBadge);
const menu = attachDropdownMenu({ button: el.menuButton, panel: el.menuPanel });

const SETTINGS = Object.freeze({
  hard: "handdetectorcodex:game:hard",
  hand: "handdetectorcodex:game:hand",
  mirror: "handdetectorcodex:game:mirror",
  camera: "handdetectorcodex:game:camera",
  fps: "handdetectorcodex:game:fps",
});

function loadBool(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    return v === "1";
  } catch {
    return fallback;
  }
}

function saveBool(key, value) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
  } catch {}
}

let showFps = loadBool(SETTINGS.fps, true);
let hardMode = loadBool(SETTINGS.hard, false);
let handEnabled = loadBool(SETTINGS.hand, true);
let mirrorSelfie = loadBool(SETTINGS.mirror, true);
let showCamera = loadBool(SETTINGS.camera, false);

if (el.fpsToggle) el.fpsToggle.checked = showFps;
if (el.hardToggle) el.hardToggle.checked = hardMode;
if (el.handToggle) el.handToggle.checked = handEnabled;
if (el.mirrorToggle) el.mirrorToggle.checked = mirrorSelfie;
if (el.cameraToggle) el.cameraToggle.checked = showCamera;

fps.setVisible(showFps);

let facingMode = "user";
let recognizer = null;
let handStarting = null;
let handRunning = false;
const handActions = createHandActionMapper();

function setLoading(text, visible) {
  if (!el.loading) return;
  el.loading.textContent = text;
  el.loading.style.display = visible ? "block" : "none";
}

function applyCameraVisibility() {
  if (!el.video) return;
  el.video.classList.toggle("isVisible", showCamera);
}

applyCameraVisibility();

function getShouldMirror() {
  return mirrorSelfie && facingMode === "user";
}

function applyMirror() {
  if (!el.video) return;
  el.video.style.transform = getShouldMirror() ? "scaleX(-1)" : "none";
}

applyMirror();

setLoading("Loading sprites…", true);
let atlas = null;
try {
  atlas = await loadSpriteAtlas();
} catch (error) {
  toast.showError(error, { title: "Sprite load failed" });
}

if (!atlas || !el.canvas) {
  setLoading("Failed to start. Check console.", true);
  throw new Error("Game init failed");
}

const game = createRaidenGame({ canvas: el.canvas, atlas, difficulty: hardMode ? "hard" : "easy" });
const keyboard = createKeyboardInput();
const pointer = createPointerInput(el.canvas);

function syncDifficulty() {
  game.setDifficulty(hardMode ? "hard" : "easy");
}

syncDifficulty();

const onResize = () => game.resize();
window.addEventListener("resize", onResize);
game.resize();

function isPermissionBlocked(error) {
  const name = error?.name;
  return name === "NotAllowedError" || name === "SecurityError";
}

async function ensureHandStarted({ autoStart = false } = {}) {
  if (!handEnabled) return;
  if (handRunning) return;
  if (handStarting) return handStarting;

  handStarting = (async () => {
    if (!isCameraSupported()) {
      toast.show({
        title: "Camera",
        message: "This browser does not support getUserMedia. Hand control disabled.",
        ttlMs: 10_000,
      });
      handEnabled = false;
      if (el.handToggle) el.handToggle.checked = false;
      saveBool(SETTINGS.hand, false);
      return;
    }

    applyMirror();
    setLoading("Starting camera…", true);
    await startCamera(el.video, { facingMode });

    if (!recognizer) {
      setLoading("Loading gesture model…", true);
      const res = await createGestureRecognizer({ numHands: 2 });
      recognizer = res.recognizer;
    }

    handRunning = true;
  })()
    .catch((error) => {
      if (autoStart && isPermissionBlocked(error)) {
        toast.show({
          title: "Hand control",
          message: "Camera permission needed. Enable camera access then try again.",
          ttlMs: 10_000,
        });
        return;
      }
      toast.showError(error, { title: "Hand control failed" });
    })
    .finally(() => {
      handStarting = null;
      setLoading("", false);
    });

  return handStarting;
}

function stopHand() {
  handRunning = false;
  stopCamera(el.video);
  game.setHandState(null);
}

await ensureHandStarted({ autoStart: true });
window.addEventListener("pagehide", stopHand);

let rafId = 0;
function loop(now) {
  rafId = requestAnimationFrame(loop);
  fps.tick(now);
  const keys = keyboard.read();
  const p = pointer.read();

  let handState = null;
  let handAction = { fire: false, focus: false, bombPressed: false, okPressed: false };
  if (handEnabled && handRunning && recognizer && el.video?.readyState >= 2) {
    try {
      const results = recognizer.recognizeForVideo(el.video, now);
      handState = parseHandResults(results, { shouldMirror: getShouldMirror() });
      handAction = handActions.map(handState.right);
    } catch (error) {
      toast.showError(error, { title: "Detection error" });
      stopHand();
    }
  }

  if (handEnabled) game.setHandState(handState);
  else game.setHandState(null);

  const input = {
    axis: keys.axis,
    fire: keys.fire || (p.active && !handEnabled) || (handEnabled && handAction.fire),
    focus: keys.focus || (handEnabled && handAction.focus),
    bombPressed: keys.bombPressed || (handEnabled && handAction.bombPressed),
    pausePressed: keys.pausePressed || (handEnabled && handAction.okPressed),
    startPressed: keys.startPressed || p.pressed || (handEnabled && handAction.okPressed),
  };

  game.onPointerActivate(p);
  game.update(now, input);
  game.render();

  postureBadge.update(game.state.hand?.right, {
    actionHint: handEnabled ? "Open=Fire · Fist=Bomb · V=Focus · OK=Start/Pause" : "",
  });
  setLoading("", false);
}

rafId = requestAnimationFrame(loop);

el.startButton?.addEventListener("click", () => {
  game.start();
  menu.close();
});

el.pauseButton?.addEventListener("click", () => {
  game.togglePause();
  menu.close();
});

el.hardToggle?.addEventListener("change", (event) => {
  hardMode = !!event.target?.checked;
  saveBool(SETTINGS.hard, hardMode);
  syncDifficulty();
});

el.handToggle?.addEventListener("change", (event) => {
  handEnabled = !!event.target?.checked;
  saveBool(SETTINGS.hand, handEnabled);
  if (handEnabled) ensureHandStarted();
  else stopHand();
});

el.cameraToggle?.addEventListener("change", (event) => {
  showCamera = !!event.target?.checked;
  saveBool(SETTINGS.camera, showCamera);
  applyCameraVisibility();
});

el.mirrorToggle?.addEventListener("change", (event) => {
  mirrorSelfie = !!event.target?.checked;
  saveBool(SETTINGS.mirror, mirrorSelfie);
  applyMirror();
});

el.fpsToggle?.addEventListener("change", (event) => {
  showFps = !!event.target?.checked;
  saveBool(SETTINGS.fps, showFps);
  fps.setVisible(showFps);
});
