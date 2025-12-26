import { normalizeLibraryGestureName, GestureKey } from "./labels.js";
import { detectOkSign } from "./ok.js";
import { detectGrasp } from "./grasp.js";

export function emptyHand() {
  return {
    present: false,
    gestureKey: GestureKey.unknown,
    score: NaN,
    ok: false,
    grasp: false,
    pos: null,
  };
}

export function parseHandResults(results, { shouldMirror = false } = {}) {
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

