function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function isCurled({ wrist, tip, pip }) {
  const wristToTip = dist(wrist, tip);
  const wristToPip = dist(wrist, pip);
  return wristToTip < wristToPip * 1.02;
}

function safePalmScale(landmarks) {
  const wrist = landmarks[0];
  return dist(wrist, landmarks[9]) || dist(wrist, landmarks[5]) || 0.25;
}

export function detectGrasp(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) return false;

  const wrist = landmarks[0];
  const palmScale = safePalmScale(landmarks);

  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const indexPip = landmarks[6];
  const middleTip = landmarks[12];
  const middlePip = landmarks[10];
  const ringTip = landmarks[16];
  const ringPip = landmarks[14];
  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];

  const pinchDist = Math.min(dist(thumbTip, indexTip), dist(thumbTip, middleTip));
  const pinchRatio = pinchDist / palmScale;
  const pinchTight = pinchRatio < 0.42;
  const pinchLoose = pinchRatio < 0.62;
  if (!pinchLoose) return false;

  const indexCurled = isCurled({ wrist, tip: indexTip, pip: indexPip });
  const middleCurled = isCurled({ wrist, tip: middleTip, pip: middlePip });
  const ringCurled = isCurled({ wrist, tip: ringTip, pip: ringPip });
  const pinkyCurled = isCurled({ wrist, tip: pinkyTip, pip: pinkyPip });

  const curledCount =
    Number(indexCurled) +
    Number(middleCurled) +
    Number(ringCurled) +
    Number(pinkyCurled);

  if (pinchTight) return true;
  return curledCount >= 1;
}
