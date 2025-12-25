import { startCamera, stopCamera, toggleFacingMode, isCameraSupported } from "./camera.js";
import { syncCanvasToVideo, drawHands, clearCanvas } from "./gesture/draw.js";
import { createGestureRecognizer } from "./gesture/recognizer.js";
import { normalizeLibraryGestureName, GestureKey } from "./gesture/labels.js";
import { detectOkSign } from "./gesture/ok.js";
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
let running = false;
let rafId = 0;
let recognizer = null;

function setLoading(text, visible) {
  if (!el.loading) return;
  el.loading.textContent = text;
  el.loading.style.display = visible ? "block" : "none";
}

function setMirror() {
  const shouldMirror = mirrorSelfie && facingMode === "user";
  const transform = shouldMirror ? "scaleX(-1)" : "none";
  if (el.video) el.video.style.transform = transform;
  if (el.canvas) el.canvas.style.transform = transform;
}

function setStartStopLabel() {
  if (!el.startStopButton) return;
  el.startStopButton.textContent = running ? "Stop camera" : "Start camera";
}

function emptyHand() {
  return { present: false, gestureKey: GestureKey.unknown, score: NaN, ok: false };
}

function parseResults(results) {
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

    state[side] = { present: true, gestureKey, score, ok };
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

async function start() {
  if (running) return;
  if (!isCameraSupported()) {
    toast.show({
      title: "Camera",
      message: "This browser does not support getUserMedia.",
      ttlMs: 10_000,
    });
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
    toast.showError(error, { title: "Start failed" });
    stop();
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
    const handState = parseResults(results);
    overlay.update(handState);

    if (showLandmarks) drawHands(el.canvas, results?.landmarks);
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

el.mirrorToggle?.addEventListener("change", (event) => {
  mirrorSelfie = !!event.target?.checked;
  setMirror();
});

setMirror();
setStartStopLabel();
setLoading("Ready · Open Menu → Start camera", true);

