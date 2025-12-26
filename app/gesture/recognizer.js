const TASKS_VERSION = "0.10.21";
const LOCAL_VISION_BUNDLE_URL = new URL(
  "../../vendor/mediapipe/tasks-vision/vision_bundle.mjs",
  import.meta.url,
).href;
const LOCAL_WASM_BASE_URL = new URL(
  "../../vendor/mediapipe/tasks-vision/wasm",
  import.meta.url,
).href;

const CDN_VISION_BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}/vision_bundle.mjs`;
const CDN_WASM_BASE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}/wasm`;

async function loadVisionRuntime() {
  try {
    const vision = await import(LOCAL_VISION_BUNDLE_URL);
    const fileset = await vision.FilesetResolver.forVisionTasks(LOCAL_WASM_BASE_URL);
    return { vision, fileset, source: "local" };
  } catch (localError) {
    const vision = await import(CDN_VISION_BUNDLE_URL);
    const fileset = await vision.FilesetResolver.forVisionTasks(CDN_WASM_BASE_URL);
    return { vision, fileset, source: "cdn", localError };
  }
}

export async function createGestureRecognizer({
  modelUrl = "./assets/gesture_recognizer.task",
  numHands = 2,
} = {}) {
  const runtime = await loadVisionRuntime();
  const vision = runtime.vision;
  const fileset = runtime.fileset;

  const recognizer = await vision.GestureRecognizer.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: modelUrl },
    runningMode: "VIDEO",
    numHands,
  });

  return { recognizer, modelUrl, runtime: { source: runtime.source } };
}
