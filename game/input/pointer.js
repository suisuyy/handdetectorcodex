import { clamp } from "../math.js";

export function createPointerInput(canvas) {
  const state = { active: false, pressed: false, released: false, x: 0, y: 0 };

  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    state.x = clamp(x, 0, 1);
    state.y = clamp(y, 0, 1);
  };

  const onPointerDown = (event) => {
    state.active = true;
    state.pressed = true;
    canvas.setPointerCapture(event.pointerId);
    toLocal(event);
  };
  const onPointerMove = (event) => {
    if (!state.active) return;
    toLocal(event);
  };
  const onPointerUp = (event) => {
    state.active = false;
    state.released = true;
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch {}
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  const read = () => {
    const snapshot = { ...state };
    state.pressed = false;
    state.released = false;
    return snapshot;
  };

  const destroy = () => {
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
  };

  return { read, destroy };
}
