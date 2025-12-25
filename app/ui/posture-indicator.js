import { GestureKey, displayGestureLabel } from "../gesture/labels.js";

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

export function createPostureIndicator(container) {
  if (!container) throw new Error("createPostureIndicator: missing container");

  const leftRow = createRow("L");
  const rightRow = createRow("R");

  container.replaceChildren(leftRow.el, rightRow.el);

  const update = ({ left, right } = {}) => {
    updateRow(leftRow, left);
    updateRow(rightRow, right);
  };

  return { update };
}

function createRow(side) {
  const el = document.createElement("div");
  el.className = "postureRow";

  const sideEl = document.createElement("div");
  sideEl.className = "postureRow__side";
  sideEl.textContent = side;

  const iconEl = document.createElement("img");
  iconEl.className = "postureRow__icon";
  iconEl.alt = "";
  iconEl.decoding = "async";

  const textWrapEl = document.createElement("div");
  textWrapEl.className = "postureRow__textWrap";

  const textEl = document.createElement("div");
  textEl.className = "postureRow__text";

  const metaEl = document.createElement("div");
  metaEl.className = "postureRow__meta";

  textWrapEl.append(textEl, metaEl);
  el.append(sideEl, iconEl, textWrapEl);
  return { el, iconEl, textEl, metaEl, lastKey: null, lastLabel: "", lastMeta: "" };
}

function updateRow(row, state = {}) {
  const present = !!state.present;
  const key = present ? getPrimaryKey(state) : GestureKey.unknown;
  const label = present ? displayGestureLabel(key) : "No hand";
  const meta = present ? formatPosPercent(state.pos) : "";

  if (row.lastKey !== key) {
    row.iconEl.src = ICONS[key] || ICONS[GestureKey.unknown];
    row.lastKey = key;
  }

  if (row.lastLabel !== label) {
    row.textEl.textContent = label;
    row.lastLabel = label;
  }

  if (row.lastMeta !== meta) {
    row.metaEl.textContent = meta;
    row.lastMeta = meta;
  }
}

function getPrimaryKey({ gestureKey, ok, grasp } = {}) {
  if (grasp) return GestureKey.grasp;
  if (ok) return GestureKey.ok;
  return gestureKey || GestureKey.unknown;
}

function formatPosPercent(pos) {
  const x = pos?.x;
  const y = pos?.y;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
  const px = Math.round(x * 100);
  const py = Math.round(y * 100);
  return `x${px} y${py}`;
}
