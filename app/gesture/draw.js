const CONNECTIONS = Object.freeze([
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
]);

export function syncCanvasToVideo(canvas, video) {
  if (!canvas || !video) return;
  const rect = video.getBoundingClientRect?.();
  if (!rect) return;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (!w || !h) return;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}

export function clearCanvas(canvas) {
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

export function drawHands(canvas, landmarksList, { video } = {}) {
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!Array.isArray(landmarksList)) return;

  const videoW = video?.videoWidth || 0;
  const videoH = video?.videoHeight || 0;
  const useCoverMap = !!(videoW && videoH && canvas.width && canvas.height);

  const coverMap = useCoverMap
    ? createObjectFitCoverMap({
        inputW: videoW,
        inputH: videoH,
        outputW: canvas.width,
        outputH: canvas.height,
      })
    : null;

  ctx.save();
  ctx.lineWidth = Math.max(2, Math.min(canvas.width, canvas.height) / 240);
  ctx.strokeStyle = "rgba(110, 231, 255, 0.92)";
  ctx.fillStyle = "rgba(52, 211, 153, 0.95)";

  for (const landmarks of landmarksList) {
    if (!Array.isArray(landmarks) || landmarks.length < 21) continue;
    for (const [a, b] of CONNECTIONS) {
      const pa = landmarks[a];
      const pb = landmarks[b];
      ctx.beginPath();
      const aPoint = mapPoint(pa, canvas, coverMap);
      const bPoint = mapPoint(pb, canvas, coverMap);
      ctx.moveTo(aPoint.x, aPoint.y);
      ctx.lineTo(bPoint.x, bPoint.y);
      ctx.stroke();
    }
    for (const p of landmarks) {
      const point = mapPoint(p, canvas, coverMap);
      ctx.beginPath();
      ctx.arc(point.x, point.y, ctx.lineWidth, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function mapPoint(p, canvas, coverMap) {
  const x = typeof p?.x === "number" ? p.x : NaN;
  const y = typeof p?.y === "number" ? p.y : NaN;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { x: 0, y: 0 };

  if (!coverMap) {
    return { x: x * canvas.width, y: y * canvas.height };
  }

  const px = x * coverMap.inputW;
  const py = y * coverMap.inputH;
  return {
    x: px * coverMap.scale + coverMap.offsetX,
    y: py * coverMap.scale + coverMap.offsetY,
  };
}

function createObjectFitCoverMap({ inputW, inputH, outputW, outputH }) {
  const scale = Math.max(outputW / inputW, outputH / inputH);
  return Object.freeze({
    inputW,
    inputH,
    outputW,
    outputH,
    scale,
    offsetX: (outputW - inputW * scale) / 2,
    offsetY: (outputH - inputH * scale) / 2,
  });
}
