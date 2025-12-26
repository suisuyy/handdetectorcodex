import { GestureKey } from "../../app/gesture/labels.js";

export function createHandActionMapper() {
  let lastKey = GestureKey.unknown;

  const map = (hand) => {
    const present = !!hand?.present;
    const key = present ? getPrimaryKey(hand) : GestureKey.unknown;

    const fire = present && key === GestureKey.open;
    const focus = present && key === GestureKey.victory;
    const bombPressed = present && key === GestureKey.fist && lastKey !== GestureKey.fist;
    const okPressed = present && key === GestureKey.ok && lastKey !== GestureKey.ok;

    lastKey = key;
    return { key, fire, focus, bombPressed, okPressed };
  };

  return { map };
}

function getPrimaryKey({ gestureKey, ok, grasp } = {}) {
  if (grasp) return GestureKey.grasp;
  if (ok) return GestureKey.ok;
  return gestureKey || GestureKey.unknown;
}

