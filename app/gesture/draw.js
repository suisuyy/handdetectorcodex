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
  const w = video.videoWidth || 0;
  const h = video.videoHeight || 0;
  if (!w || !h) return;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}

export function clearCanvas(canvas) {
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

export function drawHands(canvas, landmarksList) {
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!Array.isArray(landmarksList)) return;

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
      ctx.moveTo(pa.x * canvas.width, pa.y * canvas.height);
      ctx.lineTo(pb.x * canvas.width, pb.y * canvas.height);
      ctx.stroke();
    }
    for (const p of landmarks) {
      ctx.beginPath();
      ctx.arc(p.x * canvas.width, p.y * canvas.height, ctx.lineWidth, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

