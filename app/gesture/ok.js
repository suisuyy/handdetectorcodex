function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z || 0) - (b.z || 0);
  return Math.hypot(dx, dy, dz);
}

function isExtended({ wrist, tip, pip }) {
  const wristToTip = dist(wrist, tip);
  const wristToPip = dist(wrist, pip);
  return wristToTip > wristToPip * 1.08;
}

export function detectOkSign(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) return false;

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const indexPip = landmarks[6];

  const middleTip = landmarks[12];
  const middlePip = landmarks[10];
  const ringTip = landmarks[16];
  const ringPip = landmarks[14];
  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];

  const palmScale = dist(wrist, landmarks[9]) || dist(wrist, landmarks[5]) || 0.25;
  const thumbIndexClose = dist(thumbTip, indexTip) < palmScale * 0.22;

  const indexBent = dist(wrist, indexTip) < dist(wrist, indexPip) * 1.02;

  const middleExtended = isExtended({ wrist, tip: middleTip, pip: middlePip });
  const ringExtended = isExtended({ wrist, tip: ringTip, pip: ringPip });
  const pinkyExtended = isExtended({ wrist, tip: pinkyTip, pip: pinkyPip });

  return (
    thumbIndexClose && indexBent && middleExtended && ringExtended && pinkyExtended
  );
}

