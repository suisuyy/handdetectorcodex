export function isCameraSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

export async function startCamera(videoEl, { facingMode = "user" } = {}) {
  if (!isCameraSupported()) {
    throw new Error("Camera not supported in this browser.");
  }
  if (!videoEl) {
    throw new Error("startCamera: missing video element");
  }

  const constraints = {
    audio: false,
    video: {
      facingMode,
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
  };

  const stream = await navigator.mediaDevices.getUserMedia(constraints);
  videoEl.srcObject = stream;

  await videoEl.play();

  return { stream, facingMode };
}

export function stopCamera(videoEl) {
  if (!videoEl) return;
  const stream = videoEl.srcObject;
  if (stream && typeof stream.getTracks === "function") {
    for (const track of stream.getTracks()) track.stop();
  }
  videoEl.srcObject = null;
}

export function toggleFacingMode(current) {
  return current === "environment" ? "user" : "environment";
}

