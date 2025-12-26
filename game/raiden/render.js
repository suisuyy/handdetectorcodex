import { clamp } from "../math.js";
import { getWeaponLabel } from "./weapons.js";

export function renderGame(ctx, state, atlas, view) {
  const stage = state.stage;
  drawBackground(ctx, state, stage, view);

  drawPickups(ctx, state, atlas);
  drawEnemies(ctx, state, atlas);
  drawBullets(ctx, state);
  drawBeam(ctx, state, view);
  drawBomb(ctx, state, view);
  drawPlayer(ctx, state, atlas);
  drawHud(ctx, state, view);
}

function drawBackground(ctx, state, stage, view) {
  const { w, h } = view;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, stage.bgTop);
  grad.addColorStop(1, stage.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (stage.bgMode === "grid") drawGrid(ctx, state, stage, view);
  else drawClouds(ctx, state, stage, view);
}

function drawGrid(ctx, state, stage, view) {
  const { w, h } = view;
  const spacing = 34;
  const offset = (state.scrollY * 0.65) % spacing;
  ctx.strokeStyle = withAlpha(stage.accent, 0.14);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += spacing) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = -spacing; y <= h + spacing; y += spacing) {
    ctx.moveTo(0, y + offset + 0.5);
    ctx.lineTo(w, y + offset + 0.5);
  }
  ctx.stroke();
}

function drawClouds(ctx, state, stage, view) {
  const { w, h } = view;
  const t = state.scrollY * 0.03;
  ctx.fillStyle = withAlpha(stage.accent, 0.08);
  for (let i = 0; i < 8; i += 1) {
    const y = ((i * 120 + (t * 55) % (h + 220)) % (h + 220)) - 110;
    const x = (i * 90 + t * 30) % (w + 160) - 80;
    blob(ctx, x, y, 140, 56);
  }
}

function blob(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, y + h * 0.6, w * 0.22, h * 0.32, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.52, y + h * 0.45, w * 0.28, h * 0.38, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.72, y + h * 0.62, w * 0.24, h * 0.34, 0, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
}

function drawPlayer(ctx, state, atlas) {
  const p = state.player;
  const img = atlas.player;
  drawImageCentered(ctx, img, p.x, p.y, p.w, p.h);
}

function drawEnemies(ctx, state, atlas) {
  for (const e of state.enemies) {
    const key = e.type === "tank" ? "tank" : e.type === "boss" ? "boss" : "drone";
    const img = atlas[key];
    drawImageCentered(ctx, img, e.x, e.y, e.w, e.h);
    if (e.type === "boss") drawBossHp(ctx, e, state, viewForHud(state));
  }
}

function viewForHud(state) {
  return { w: state.viewW, h: state.viewH };
}

function drawBossHp(ctx, boss, state, view) {
  const w = view.w;
  const ratio = boss.hp / boss.maxHp;
  const pad = 14;
  const barW = Math.min(360, w - pad * 2);
  const x = (w - barW) / 2;
  const y = 112;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  roundRect(ctx, x, y, barW, 10, 6);
  ctx.fill();
  ctx.fillStyle = "#FB7185";
  roundRect(ctx, x, y, barW * clamp(ratio, 0, 1), 10, 6);
  ctx.fill();
}

function drawPickups(ctx, state, atlas) {
  for (const p of state.pickups) {
    const img = atlas.pickupP;
    drawImageCentered(ctx, img, p.x, p.y, p.w, p.h);
  }
}

function drawBullets(ctx, state) {
  for (const b of state.playerBullets) {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const b of state.enemyBullets) {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBeam(ctx, state, view) {
  const beam = state.weapon.beam;
  if (!beam) return;

  const p = state.player;

  if (beam.kind === "laser") {
    const level = beam.level;
    const width = 10 + level * 3.5;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(110,231,255,0.9)";
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 22);
    ctx.lineTo(p.x, -20);
    ctx.stroke();
    ctx.strokeStyle = "rgba(167,243,208,0.65)";
    ctx.lineWidth = width * 0.55;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 22);
    ctx.lineTo(p.x, -20);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const noodle = state.plasma;
  if (!noodle) return;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(167,139,250,0.9)";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(noodle.from.x, noodle.from.y);
  ctx.quadraticCurveTo(noodle.ctrl.x, noodle.ctrl.y, noodle.to.x, noodle.to.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(251,113,133,0.55)";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(noodle.from.x, noodle.from.y);
  ctx.quadraticCurveTo(noodle.ctrl.x, noodle.ctrl.y, noodle.to.x, noodle.to.y);
  ctx.stroke();
  ctx.restore();
}

function drawBomb(ctx, state, view) {
  const bomb = state.bomb;
  if (!bomb?.active) return;
  const { w, h } = view;
  const r = bomb.radius;
  const grad = ctx.createRadialGradient(bomb.x, bomb.y, 0, bomb.x, bomb.y, r);
  grad.addColorStop(0, "rgba(251,191,36,0.92)");
  grad.addColorStop(0.55, "rgba(251,113,133,0.45)");
  grad.addColorStop(1, "rgba(251,113,133,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(bomb.x, bomb.y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(251,191,36,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bomb.x, bomb.y, r * 0.85, 0, Math.PI * 2);
  ctx.stroke();

  if (bomb.radius > Math.hypot(w, h)) bomb.active = false;
}

function drawHud(ctx, state, view) {
  const { w } = view;
  ctx.save();
  ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
  ctx.fillStyle = "rgba(255,255,255,0.86)";
  ctx.textBaseline = "top";
  ctx.fillText(`Score ${state.score}`, 14, 58);
  ctx.fillText(`Lives ${state.lives}  Bombs ${state.bombs}`, 14, 74);
  ctx.fillText(`Stage ${state.stage.id}/10 · ${state.stage.name}`, 14, 90);
  ctx.textAlign = "right";
  ctx.fillText(getWeaponLabel(state.weapon), w - 14, 58);
  ctx.restore();

  if (state.mode !== "playing") drawOverlayText(ctx, state, view);
}

function drawOverlayText(ctx, state, view) {
  const { w, h } = view;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 22px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  const title =
    state.mode === "title"
      ? "Kawaii Raiden"
      : state.mode === "paused"
        ? "Paused"
        : state.mode === "gameover"
          ? "Game Over"
          : state.mode === "victory"
            ? "All Stages Clear!"
            : "Ready";
  ctx.fillText(title, w / 2, h * 0.42);

  ctx.font = "14px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  const lines =
    state.mode === "title"
      ? [
          "Move: Arrow keys / WASD / touch-drag / right-hand wrist",
          "Fire: hold Space (or Open Palm in hand mode)",
          "Bomb: X (or Closed Fist) · Focus: Shift (or V)",
          "Pick up P to cycle weapons: Red / Blue / Purple noodle beam",
          "Press Enter or tap to start",
        ]
      : state.mode === "paused"
        ? ["Press Esc/P to resume"]
        : state.mode === "gameover"
          ? ["Press Enter or use Menu → Start / Restart"]
          : state.mode === "victory"
            ? ["You are officially a pastel ace ✨", "Press Enter to play again"]
            : [];

  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], w / 2, h * 0.52 + i * 22);
  }
  ctx.restore();
}

function drawImageCentered(ctx, img, x, y, w, h) {
  if (!img) return;
  ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function withAlpha(hex, alpha) {
  const h = String(hex || "#fff");
  if (!h.startsWith("#") || (h.length !== 7 && h.length !== 4)) return `rgba(255,255,255,${alpha})`;
  const rgb =
    h.length === 4
      ? [h[1] + h[1], h[2] + h[2], h[3] + h[3]]
      : [h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)];
  const [r, g, b] = rgb.map((v) => parseInt(v, 16));
  return `rgba(${r},${g},${b},${alpha})`;
}
