import { GESTURE_CHIPS, GestureKey, displayGestureLabel } from "../gesture/labels.js";

export function createStatusOverlay({ leftEl, rightEl }) {
  const left = createHandPanel(leftEl, "Left");
  const right = createHandPanel(rightEl, "Right");

  const update = ({ left: leftState, right: rightState }) => {
    left.update(leftState);
    right.update(rightState);
  };

  return { update };
}

function createHandPanel(container, sideLabel) {
  if (!container) {
    throw new Error(`createHandPanel: missing container for ${sideLabel}`);
  }

  const titleEl = document.createElement("div");
  titleEl.className = "handHeader__title";
  titleEl.textContent = `${sideLabel} hand`;

  const metaEl = document.createElement("div");
  metaEl.className = "handHeader__meta";
  metaEl.textContent = "No hand";

  const headerEl = document.createElement("div");
  headerEl.className = "handHeader";
  headerEl.append(titleEl, metaEl);

  const chipsEl = document.createElement("div");
  chipsEl.className = "chips";

  const chipEls = new Map();
  for (const chip of GESTURE_CHIPS) {
    const el = document.createElement("div");
    el.className = "chip";
    el.textContent = chip.label;
    el.dataset.key = chip.key;
    chipEls.set(chip.key, el);
    chipsEl.append(el);
  }

  container.replaceChildren(headerEl, chipsEl);

  const update = ({ present, gestureKey, score, ok, grasp, pos } = {}) => {
    if (!present) {
      metaEl.textContent = "No hand";
      for (const el of chipEls.values()) el.classList.remove("chip--active");
      return;
    }

    const posText = formatPosPercent(pos);
    const primary = grasp
      ? GestureKey.grasp
      : ok
        ? GestureKey.ok
        : gestureKey || GestureKey.unknown;
    const label = displayGestureLabel(primary);
    const pct = Number.isFinite(score) ? `${Math.round(score * 100)}%` : "";
    const base = pct ? `${label} · ${pct}` : label;
    const metaParts = [base];
    if (grasp && primary !== GestureKey.grasp) metaParts.push("Grasp");
    if (posText) metaParts.push(posText);
    metaEl.textContent = metaParts.join(" · ");

    for (const [key, el] of chipEls.entries()) {
      const active =
        (gestureKey && key === gestureKey && gestureKey !== GestureKey.unknown) ||
        (ok && key === GestureKey.ok) ||
        (grasp && key === GestureKey.grasp);
      el.classList.toggle("chip--active", active);
    }
  };

  return { update };
}

function formatPosPercent(pos) {
  const x = pos?.x;
  const y = pos?.y;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
  const px = Math.round(x * 100);
  const py = Math.round(y * 100);
  return `x${px} y${py}`;
}
