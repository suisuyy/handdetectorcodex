export const GestureKey = Object.freeze({
  open: "open",
  fist: "fist",
  grasp: "grasp",
  victory: "victory",
  thumbsUp: "thumbsUp",
  thumbsDown: "thumbsDown",
  pointingUp: "pointingUp",
  iLoveYou: "iLoveYou",
  ok: "ok",
  unknown: "unknown",
});

export const GESTURE_CHIPS = Object.freeze([
  { key: GestureKey.fist, label: "Fist" },
  { key: GestureKey.grasp, label: "Grasp" },
  { key: GestureKey.open, label: "Open" },
  { key: GestureKey.victory, label: "V" },
  { key: GestureKey.thumbsUp, label: "Thumbs Up" },
  { key: GestureKey.ok, label: "OK" },
  { key: GestureKey.pointingUp, label: "Point" },
  { key: GestureKey.iLoveYou, label: "ILY" },
  { key: GestureKey.thumbsDown, label: "Thumbs Down" },
]);

export function normalizeLibraryGestureName(name) {
  if (!name) return GestureKey.unknown;
  switch (name) {
    case "Open_Palm":
      return GestureKey.open;
    case "Closed_Fist":
      return GestureKey.fist;
    case "Victory":
      return GestureKey.victory;
    case "Thumb_Up":
      return GestureKey.thumbsUp;
    case "Thumb_Down":
      return GestureKey.thumbsDown;
    case "Pointing_Up":
      return GestureKey.pointingUp;
    case "ILoveYou":
      return GestureKey.iLoveYou;
    default:
      return GestureKey.unknown;
  }
}

export function displayGestureLabel(key) {
  const chip = GESTURE_CHIPS.find((c) => c.key === key);
  return chip ? chip.label : "Unknown";
}
