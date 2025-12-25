import { startCamera, stopCamera, toggleFacingMode, isCameraSupported } from "./camera.js";
import { syncCanvasToVideo, drawHands, clearCanvas } from "./gesture/draw.js";
import { createGestureRecognizer } from "./gesture/recognizer.js";
import { normalizeLibraryGestureName, GestureKey } from "./gesture/labels.js";
import { detectOkSign } from "./gesture/ok.js";
import { detectGrasp } from "./gesture/grasp.js";
import { attachDropdownMenu } from "./ui/dropdown.js";
import { createToastManager } from "./ui/toast.js";
import { FpsMeter } from "./ui/fps.js";
import { createStatusOverlay } from "./ui/overlay.js";
import { registerServiceWorker } from "./sw-register.js";

const el = {
  video: document.getElementById("video"),
  canvas: document.getElementById("canvas"),
  loading: document.getElementById("loading"),
  fps: document.getElementById("fps"),
  toastHost: document.getElementById("toastHost"),
  leftStatus: document.getElementById("leftStatus"),
  rightStatus: document.getElementById("rightStatus"),
  menuButton: document.getElementById("menuButton"),
  menuPanel: document.getElementById("menuPanel"),
  startStopButton: document.getElementById("startStopButton"),
  switchCameraButton: document.getElementById("switchCameraButton"),
  landmarksToggle: document.getElementById("landmarksToggle"),
  fpsToggle: document.getElementById("fpsToggle"),
  mirrorToggle: document.getElementById("mirrorToggle"),
};

const toast = createToastManager(el.toastHost);
registerServiceWorker({ toast });

const fps = new FpsMeter(el.fps);
const overlay = createStatusOverlay({ leftEl: el.leftStatus, rightEl: el.rightStatus });

const menu = attachDropdownMenu({ button: el.menuButton, panel: el.menuPanel });

let facingMode = "user";
let mirrorSelfie = true;
let showLandmarks = false;
let showFps = true;
let running = false;
let rafId = 0;
let recognizer = null;

const SHOW_FPS_KEY = "handdetectorcodex:showFps";

function setLoading(text, visible) {
  if (!el.loading) return;
  el.loading.textContent = text;
  el.loading.style.display = visible ? "block" : "none";
}

function setMirror() {
  const shouldMirror = getShouldMirror();
  const transform = shouldMirror ? "scaleX(-1)" : "none";
  if (el.video) el.video.style.transform = transform;
  if (el.canvas) el.canvas.style.transform = transform;
}

function getShouldMirror() {
  return mirrorSelfie && facingMode === "user";
}

function setStartStopLabel() {
  if (!el.startStopButton) return;
  el.startStopButton.textContent = running ? "Stop camera" : "Start camera";
}

function emptyHand() {
  return {
    present: false,
    gestureKey: GestureKey.unknown,
    score: NaN,
    ok: false,
    grasp: false,
    pos: null,
  };
}

function parseResults(results, { shouldMirror = false } = {}) {
  const state = { left: emptyHand(), right: emptyHand() };
  const handednesses = results?.handednesses || [];
  const gestures = results?.gestures || [];
  const landmarks = results?.landmarks || [];

  for (let i = 0; i < handednesses.length; i += 1) {
    const handLabel = handednesses[i]?.[0]?.categoryName;
    const side = handLabel === "Left" ? "left" : handLabel === "Right" ? "right" : null;
    if (!side) continue;

    const topGesture = gestures[i]?.[0];
    const gestureKey = normalizeLibraryGestureName(topGesture?.categoryName);
    const score = typeof topGesture?.score === "number" ? topGesture.score : NaN;
    const ok = detectOkSign(landmarks[i]);
    const likelyFist = gestureKey === GestureKey.fist && Number.isFinite(score) && score > 0.8;
    const grasp = !likelyFist && detectGrasp(landmarks[i]);
    const wrist = landmarks?.[i]?.[0];
    const x = typeof wrist?.x === "number" ? wrist.x : NaN;
    const y = typeof wrist?.y === "number" ? wrist.y : NaN;
    const pos =
      Number.isFinite(x) && Number.isFinite(y)
        ? { x: shouldMirror ? 1 - x : x, y }
        : null;

    state[side] = { present: true, gestureKey, score, ok, grasp, pos };
  }
  return state;
}

async function ensureRecognizer() {
  if (recognizer) return recognizer;
  setLoading("Loading gesture model…", true);
  try {
    const res = await createGestureRecognizer();
    recognizer = res.recognizer;
    return recognizer;
  } finally {
    setLoading("", false);
  }
}

function resetToIdle(message = "Ready · Open Menu → Start camera") {
  running = false;
  setStartStopLabel();
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  stopCamera(el.video);
  clearCanvas(el.canvas);
  overlay.update({ left: emptyHand(), right: emptyHand() });
  fps.setText("");
  setLoading(message, true);
}

function isPermissionBlocked(error) {
  const name = error?.name;
  return name === "NotAllowedError" || name === "SecurityError";
}

async function start({ autoStart = false } = {}) {
  if (running) return;
  if (!isCameraSupported()) {
    toast.show({
      title: "Camera",
      message: "This browser does not support getUserMedia.",
      ttlMs: 10_000,
    });
    resetToIdle("Camera not supported");
    return;
  }

  running = true;
  setStartStopLabel();
  menu.close();
  setLoading("Starting camera…", true);

  try {
    setMirror();
    await startCamera(el.video, { facingMode });
    await ensureRecognizer();
    setLoading("", false);
    loop();
  } catch (error) {
    if (autoStart && isPermissionBlocked(error)) {
      toast.show({
        title: "Camera",
        message: "Permission needed. Open Menu → Start camera.",
        ttlMs: 10_000,
      });
      resetToIdle();
      return;
    }
    toast.showError(error, { title: "Start failed" });
    resetToIdle("Ready · Open Menu → Start camera");
  }
}

function stop() {
  if (!running) return;
  running = false;
  setStartStopLabel();
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  stopCamera(el.video);
  clearCanvas(el.canvas);
  overlay.update({ left: emptyHand(), right: emptyHand() });
  fps.setText("");
  setLoading("Stopped", true);
  window.setTimeout(() => setLoading("", false), 500);
}

async function restartWithNewCamera() {
  const wasRunning = running;
  stop();
  if (wasRunning) await start();
}

function loop() {
  if (!running) return;
  rafId = requestAnimationFrame(loop);

  const now = performance.now();
  fps.tick(now);

  if (!el.video || el.video.readyState < 2) return;
  syncCanvasToVideo(el.canvas, el.video);

  try {
    const results = recognizer.recognizeForVideo(el.video, now);
    const shouldMirror = getShouldMirror();
    const handState = parseResults(results, { shouldMirror });
    overlay.update(handState);

    if (showLandmarks) drawHands(el.canvas, results?.landmarks, { video: el.video });
    else clearCanvas(el.canvas);
  } catch (error) {
    toast.showError(error, { title: "Detection error" });
    stop();
  }
}

el.startStopButton?.addEventListener("click", () => (running ? stop() : start()));
el.switchCameraButton?.addEventListener("click", async () => {
  facingMode = toggleFacingMode(facingMode);
  setMirror();
  await restartWithNewCamera();
  menu.close();
});

el.landmarksToggle?.addEventListener("change", (event) => {
  showLandmarks = !!event.target?.checked;
});

el.fpsToggle?.addEventListener("change", (event) => {
  showFps = !!event.target?.checked;
  fps.setVisible(showFps);
  try {
    localStorage.setItem(SHOW_FPS_KEY, showFps ? "1" : "0");
  } catch {}
});

el.mirrorToggle?.addEventListener("change", (event) => {
  mirrorSelfie = !!event.target?.checked;
  setMirror();
});

try {
  showFps = localStorage.getItem(SHOW_FPS_KEY) !== "0";
} catch {
  showFps = true;
}

if (el.fpsToggle) el.fpsToggle.checked = showFps;
fps.setVisible(showFps);

setMirror();
setStartStopLabel();
setLoading("Starting camera…", true);
start({ autoStart: true });
