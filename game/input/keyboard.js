export function createKeyboardInput() {
  const down = new Set();
  let lastBombPressed = false;
  let lastPausePressed = false;
  let lastStartPressed = false;

  const onKeyDown = (event) => {
    down.add(event.code);
  };
  const onKeyUp = (event) => {
    down.delete(event.code);
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  const read = () => {
    const left = down.has("ArrowLeft") || down.has("KeyA");
    const right = down.has("ArrowRight") || down.has("KeyD");
    const up = down.has("ArrowUp") || down.has("KeyW");
    const downKey = down.has("ArrowDown") || down.has("KeyS");

    const fire = down.has("Space");
    const bomb = down.has("KeyX");
    const pause = down.has("Escape") || down.has("KeyP");
    const start = down.has("Enter");
    const focus = down.has("ShiftLeft") || down.has("ShiftRight");

    const bombPressed = bomb && !lastBombPressed;
    lastBombPressed = bomb;

    const pausePressed = pause && !lastPausePressed;
    lastPausePressed = pause;

    const startPressed = start && !lastStartPressed;
    lastStartPressed = start;

    return {
      axis: {
        x: (right ? 1 : 0) - (left ? 1 : 0),
        y: (downKey ? 1 : 0) - (up ? 1 : 0),
      },
      fire,
      focus,
      bombPressed,
      pausePressed,
      startPressed,
    };
  };

  const destroy = () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    down.clear();
  };

  return { read, destroy };
}
