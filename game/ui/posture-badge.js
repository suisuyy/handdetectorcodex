import { GestureKey, displayGestureLabel } from "../../app/gesture/labels.js";

const ICONS = Object.freeze({
  [GestureKey.open]: "./svgdraw/postures/open.svg",
  [GestureKey.fist]: "./svgdraw/postures/fist.svg",
  [GestureKey.victory]: "./svgdraw/postures/victory.svg",
  [GestureKey.thumbsUp]: "./svgdraw/postures/thumbsUp.svg",
  [GestureKey.thumbsDown]: "./svgdraw/postures/thumbsDown.svg",
  [GestureKey.pointingUp]: "./svgdraw/postures/pointingUp.svg",
  [GestureKey.iLoveYou]: "./svgdraw/postures/iLoveYou.svg",
  [GestureKey.ok]: "./svgdraw/postures/ok.svg",
  [GestureKey.grasp]: "./svgdraw/postures/grasp.svg",
  [GestureKey.unknown]: "./svgdraw/postures/unknown.svg",
});

export function createPostureBadge(container) {
  if (!container) throw new Error("createPostureBadge: missing container");

  const icon = document.createElement("img");
  icon.className = "postureBadge__icon";
  icon.alt = "";
  icon.decoding = "async";

  const text = document.createElement("div");
  text.className = "postureBadge__text";

  const hint = document.createElement("div");
  hint.className = "postureBadge__hint";

  container.replaceChildren(icon, text, hint);

  let lastKey = null;

  const update = (hand = null, { actionHint = "" } = {}) => {
    const present = !!hand?.present;
    const key = present ? getPrimaryKey(hand) : GestureKey.unknown;
    const label = present ? displayGestureLabel(key) : "No hand";

    if (key !== lastKey) {
      icon.src = ICONS[key] || ICONS[GestureKey.unknown];
      container.classList.remove("isPulse");
      void container.offsetWidth;
      container.classList.add("isPulse");
      lastKey = key;
    }

    text.textContent = label;
    hint.textContent = actionHint || "";
  };

  return { update };
}

function getPrimaryKey({ gestureKey, ok, grasp } = {}) {
  if (grasp) return GestureKey.grasp;
  if (ok) return GestureKey.ok;
  return gestureKey || GestureKey.unknown;
}

