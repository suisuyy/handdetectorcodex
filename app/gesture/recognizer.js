const TASKS_VERSION = "0.10.21";
const VISION_BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}/vision_bundle.mjs`;
const WASM_BASE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}/wasm`;

const FALLBACK_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";

async function canLoad(url) {
  try {
    const res = await fetch(url, { method: "HEAD", cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function createGestureRecognizer({
  modelUrl = "./assets/gesture_recognizer.task",
  numHands = 2,
} = {}) {
  const vision = await import(VISION_BUNDLE_URL);
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_BASE_URL);

  const chosenModelUrl = (await canLoad(modelUrl)) ? modelUrl : FALLBACK_MODEL_URL;

  const recognizer = await vision.GestureRecognizer.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: chosenModelUrl },
    runningMode: "VIDEO",
    numHands,
  });

  return { recognizer, modelUrl: chosenModelUrl };
}

