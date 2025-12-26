import { clamp, expSmoothingFactor, randRange } from "../math.js";
import { STAGES } from "./stages.js";
import { createWeaponState, pickupPower, updateWeaponFire } from "./weapons.js";
import { renderGame } from "./render.js";

export function createRaidenGame({ canvas, atlas, difficulty = "easy" }) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas 2D context not available");

  const state = createInitialState({ difficulty });
  let lastNow = performance.now();

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.viewW = w;
    state.viewH = h;
  };

  const setDifficulty = (next) => {
    state.difficulty = next === "hard" ? "hard" : "easy";
  };

  const togglePause = () => {
    if (state.mode === "playing") state.mode = "paused";
    else if (state.mode === "paused") state.mode = "playing";
  };

  const start = () => {
    resetState(state);
    state.mode = "playing";
  };

  const update = (now, input) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    const view = { w: state.viewW, h: state.viewH };
    state.scrollY += dt * (state.difficulty === "hard" ? 150 : 120);

    if (input.pausePressed) togglePause();
    if (state.mode === "title" && input.startPressed) start();
    if (state.mode === "gameover" && input.startPressed) start();
    if (state.mode === "victory" && input.startPressed) start();

    if (state.mode !== "playing") return;

    updateStage(state, dt, view);
    updatePlayer(state, dt, input, view);
    updateWeaponFire(state, dt, input);
    updateBeams(state, dt, view);
    updateBullets(state, dt, view);
    updateEnemies(state, dt, view);
    updatePickups(state, dt, view);
    updateBomb(state, dt, view);
    handleCollisions(state, view);

    if (state.lives <= 0) state.mode = "gameover";
  };

  const render = () => {
    const view = { w: state.viewW, h: state.viewH };
    renderGame(ctx, state, atlas, view);
  };

  const onPointerActivate = (pos01) => {
    state.pointerAim = pos01?.active ? { x: pos01.x, y: pos01.y } : null;
  };

  const setHandState = (handState) => {
    state.hand = handState;
  };

  return { resize, setDifficulty, togglePause, start, update, render, onPointerActivate, setHandState, state };
}

function createInitialState({ difficulty }) {
  const player = { x: 180, y: 520, w: 42, h: 42, invuln: 0 };
  return {
    mode: "title",
    difficulty,
    viewW: 360,
    viewH: 640,
    scrollY: 0,
    score: 0,
    lives: 3,
    bombs: 3,
    stageIndex: 0,
    stageTime: 0,
    stageSpawnerLast: [],
    stage: STAGES[0],
    player,
    weapon: createWeaponState(),
    playerBullets: [],
    enemyBullets: [],
    enemies: [],
    pickups: [],
    bomb: { active: false, x: 0, y: 0, radius: 0 },
    plasma: null,
    pointerAim: null,
    hand: null,
    lastBombAt: -Infinity,
  };
}

function resetState(state) {
  state.score = 0;
  state.lives = 3;
  state.bombs = 3;
  state.stageIndex = 0;
  state.stage = STAGES[0];
  state.stageTime = 0;
  state.stageSpawnerLast = [];
  state.playerBullets.length = 0;
  state.enemyBullets.length = 0;
  state.enemies.length = 0;
  state.pickups.length = 0;
  state.weapon = createWeaponState();
  state.bomb = { active: false, x: 0, y: 0, radius: 0 };
  state.plasma = null;
  state.lastBombAt = -Infinity;
}

function difficultyScale(state) {
  return state.difficulty === "hard" ? 1.25 : 1.0;
}

function updateStage(state, dt, view) {
  const stage = STAGES[state.stageIndex] || STAGES[0];
  state.stage = stage;
  state.stageTime += dt * 1000;
  const scale = difficultyScale(state);

  for (let i = 0; i < stage.spawners.length; i += 1) {
    const s = stage.spawners[i];
    if (state.stageTime < s.startMs || state.stageTime > s.endMs) continue;
    const every = s.everyMs / scale;
    const last = state.stageSpawnerLast[i] ?? -Infinity;
    if (state.stageTime - last < every) continue;
    state.stageSpawnerLast[i] = state.stageTime;
    spawnFromSpawner(state, s, view);
  }

  if (stage.bossAtMs != null && state.stageTime >= stage.bossAtMs && !state.enemies.some((e) => e.type === "boss")) {
    spawnBoss(state, stage, view);
  }

  const stageEnded = state.stageTime >= stage.durationMs;
  const hasBoss = stage.bossAtMs != null;
  const bossAlive = state.enemies.some((e) => e.type === "boss");
  if (hasBoss && stageEnded && !bossAlive && state.enemies.length === 0) nextStage(state);
  if (!hasBoss && stageEnded && state.enemies.length === 0) nextStage(state);
}

function nextStage(state) {
  if (state.stageIndex >= STAGES.length - 1) {
    state.mode = "victory";
    return;
  }
  state.stageIndex += 1;
  state.stageTime = 0;
  state.stageSpawnerLast = [];
  state.pickups.push({ x: state.viewW / 2, y: 120, vy: 90, w: 26, h: 26, kind: "P" });
}

function spawnFromSpawner(state, s, view) {
  const y = -40;
  if (s.kind === "tank") {
    const x = randRange(26, view.w - 26);
    state.enemies.push(makeTank({ x, y }, state, s));
    return;
  }
  if (s.pattern === "pair") {
    const baseX = randRange(60, view.w - 60);
    const dx = randRange(52, 92);
    state.enemies.push(makeDrone({ x: clamp(baseX - dx, 26, view.w - 26), y }, state, s));
    state.enemies.push(makeDrone({ x: clamp(baseX + dx, 26, view.w - 26), y: y - 24 }, state, s));
    return;
  }
  const x = randRange(26, view.w - 26);
  state.enemies.push(makeDrone({ x, y }, state, s));
}

function spawnBoss(state, stage, view) {
  const kind = stage.bossKind === "final" ? "final" : "midboss";
  const maxHp = kind === "final" ? 260 : 120;
  const hp = Math.round(maxHp * difficultyScale(state));
  state.enemies.push({
    id: cryptoId(),
    type: "boss",
    kind,
    x: view.w / 2,
    y: 110,
    w: kind === "final" ? 140 : 120,
    h: kind === "final" ? 110 : 96,
    vx: 90,
    vy: 0,
    t: 0,
    hp,
    maxHp: hp,
    shoot: 0.8,
  });
}

function makeDrone(pos, state, spawner) {
  const scale = difficultyScale(state);
  const baseHp = spawner.pattern === "ring" ? 6 : 4;
  const hp = Math.round(baseHp * scale);
  return {
    id: cryptoId(),
    type: "drone",
    x: pos.x,
    y: pos.y,
    w: 34,
    h: 34,
    vx: 0,
    vy: 120 + 30 * scale,
    t: 0,
    hp,
    maxHp: hp,
    pattern: spawner.pattern,
    shoot: 1.6 / scale,
  };
}

function makeTank(pos, state, spawner) {
  const scale = difficultyScale(state);
  const baseHp = spawner.pattern === "burst" ? 14 : 10;
  const hp = Math.round(baseHp * scale);
  return {
    id: cryptoId(),
    type: "tank",
    x: pos.x,
    y: pos.y,
    w: 40,
    h: 40,
    vx: 0,
    vy: 80 + 20 * scale,
    t: 0,
    hp,
    maxHp: hp,
    pattern: spawner.pattern,
    shoot: 2.2 / scale,
  };
}

function updatePlayer(state, dt, input, view) {
  const p = state.player;
  const focus = !!input.focus;
  const speed = focus ? 240 : 380;

  const handPos = state.hand?.right?.pos;
  const handPresent = !!(state.hand?.right?.present && handPos);

  if (handPresent) {
    const margin = 16;
    const controlScale = 2;
    const offsetX = -30;
    const offsetY = -30;
    const scaledX = clamp(0.5 + (handPos.x - 0.5) * controlScale, 0, 1);
    const scaledY = clamp(0.5 + (handPos.y - 0.5) * controlScale, 0, 1);
    const targetX = margin + scaledX * (view.w - margin * 2) + offsetX;
    const targetY = margin + scaledY * (view.h - margin * 2) + offsetY;
    const k = focus ? 9 : 14;
    const t = expSmoothingFactor(dt, k);
    p.x += (targetX - p.x) * t;
    p.y += (targetY - p.y) * t;
  } else if (state.pointerAim) {
    const margin = 16;
    const targetX = margin + state.pointerAim.x * (view.w - margin * 2);
    const targetY = margin + state.pointerAim.y * (view.h - margin * 2);
    const t = expSmoothingFactor(dt, 14);
    p.x += (targetX - p.x) * t;
    p.y += (targetY - p.y) * t;
  } else {
    p.x += input.axis.x * speed * dt;
    p.y += input.axis.y * speed * dt;
  }

  p.x = clamp(p.x, 18, view.w - 18);
  p.y = clamp(p.y, 18, view.h - 18);
  p.invuln = Math.max(0, p.invuln - dt);

  if (input.bombPressed) tryBomb(state, view);
}

function updateBullets(state, dt, view) {
  const step = (b) => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  };
  for (const b of state.playerBullets) step(b);
  for (const b of state.enemyBullets) step(b);

  state.playerBullets = state.playerBullets.filter((b) => b.y > -80 && b.y < view.h + 80);
  state.enemyBullets = state.enemyBullets.filter(
    (b) => b.x > -120 && b.x < view.w + 120 && b.y > -120 && b.y < view.h + 120,
  );
}

function updateEnemies(state, dt, view) {
  const scale = difficultyScale(state);
  for (const e of state.enemies) {
    e.t += dt;
    if (e.type === "boss") {
      e.x += e.vx * dt;
      if (e.x < 90 || e.x > view.w - 90) e.vx *= -1;
      e.shoot = Math.max(0, e.shoot - dt);
      if (e.shoot <= 0) {
        bossShoot(state, e);
        e.shoot = (e.kind === "final" ? 0.45 : 0.65) / scale;
      }
      continue;
    }

    e.y += e.vy * dt;
    if (e.pattern === "sine") e.x += Math.sin(e.t * 3.0) * 90 * dt;
    if (e.pattern === "zig") e.x += Math.sin(e.t * 6.0) * 140 * dt;
    if (e.pattern === "pair") e.x += Math.sin(e.t * 4.2 + e.id.length) * 70 * dt;
    if (e.pattern === "swoop") e.x += Math.sin(e.t * 2.3) * 120 * dt;
    if (e.pattern === "ring") e.x += Math.sin(e.t * 2.7) * 160 * dt;
    e.x = clamp(e.x, 18, view.w - 18);

    e.shoot = Math.max(0, e.shoot - dt);
    if (e.shoot <= 0) {
      enemyShoot(state, e, view);
      const base = e.type === "tank" ? 1.6 : 1.35;
      e.shoot = base / scale;
    }
  }

  state.enemies = state.enemies.filter((e) => e.y < view.h + 140 && e.hp > 0);
}

function updatePickups(state, dt, view) {
  const magnet = !!state.hand?.right?.grasp;
  for (const p of state.pickups) {
    p.vx = p.vx || 0;
    p.vy = p.vy || 90;
    if (magnet) {
      const dx = state.player.x - p.x;
      const dy = state.player.y - p.y;
      const accel = 520;
      p.vx += dx * dt * (accel / 200);
      p.vy += dy * dt * (accel / 200);
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = clamp(p.x, 18, view.w - 18);
  }
  state.pickups = state.pickups.filter((p) => p.y < view.h + 80);
}

function updateBeams(state, dt, view) {
  state.plasma = null;
  const beam = state.weapon.beam;
  if (!beam) return;

  if (beam.kind === "laser") {
    const level = beam.level;
    const width = 10 + level * 3.5;
    for (const e of state.enemies) {
      if (e.type === "boss" || e.type === "drone" || e.type === "tank") {
        if (Math.abs(e.x - state.player.x) <= (e.w / 2 + width / 2) && e.y < state.player.y) {
          e.hp -= dt * (22 + level * 10);
        }
      }
    }
    return;
  }

  const target = acquirePlasmaTarget(state, beam.level);
  const from = { x: state.player.x, y: state.player.y - 20 };
  const to = target ? { x: target.x, y: target.y } : { x: state.player.x, y: Math.max(-30, state.player.y - 260) };
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const wobble = Math.sin(state.scrollY * 0.02) * (18 + beam.level * 3);
  const ctrl = { x: midX + wobble, y: midY - 28 };
  state.plasma = { from, to, ctrl, targetId: target?.id || null };
  if (target) target.hp -= dt * (18 + beam.level * 9);
}

function acquirePlasmaTarget(state, level) {
  const range = 260 + level * 50;
  const p = state.player;
  let best = null;
  let bestD2 = Infinity;
  for (const e of state.enemies) {
    if (e.y > p.y - 18) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > range * range) continue;
    if (d2 < bestD2) {
      best = e;
      bestD2 = d2;
    }
  }
  return best;
}

function updateBomb(state, dt, view) {
  const bomb = state.bomb;
  if (!bomb.active) return;
  bomb.radius += dt * 860;
  for (const e of state.enemies) {
    const dx = e.x - bomb.x;
    const dy = e.y - bomb.y;
    const d = Math.hypot(dx, dy);
    if (d <= bomb.radius) e.hp -= dt * 120;
  }
  if (bomb.radius > Math.hypot(view.w, view.h)) bomb.active = false;
}

function tryBomb(state, view) {
  const now = performance.now();
  const can = state.bombs > 0 && now - state.lastBombAt > 700;
  if (!can) return;
  state.bombs -= 1;
  state.lastBombAt = now;
  state.bomb = { active: true, x: state.player.x, y: state.player.y, radius: 0 };
  state.enemyBullets.length = 0;
}

function handleCollisions(state, view) {
  for (const b of state.playerBullets) {
    for (const e of state.enemies) {
      if (hitCircleRect(b, e)) {
        e.hp -= b.damage;
        b.y = -9999;
        if (e.hp <= 0) killEnemy(state, e);
        break;
      }
    }
  }

  state.playerBullets = state.playerBullets.filter((b) => b.y > -5000);

  const p = state.player;
  if (p.invuln <= 0 && !state.bomb.active) {
    for (const b of state.enemyBullets) {
      if (hitCircleRect(b, p)) {
        hurtPlayer(state, view);
        break;
      }
    }
    for (const e of state.enemies) {
      if (hitRectRect(p, e)) {
        hurtPlayer(state, view);
        break;
      }
    }
  }

  for (const item of state.pickups) {
    if (hitRectRect(p, item)) {
      pickupPower(state.weapon);
      state.score += 500;
      item.y = view.h + 999;
    }
  }
  state.pickups = state.pickups.filter((it) => it.y < view.h + 200);
}

function hurtPlayer(state, view) {
  state.lives -= 1;
  state.player.invuln = 1.2;
  state.enemyBullets.length = 0;
  state.bomb.active = false;
  state.player.x = view.w / 2;
  state.player.y = view.h * 0.78;
}

function killEnemy(state, enemy) {
  state.score += enemy.type === "tank" ? 220 : enemy.type === "boss" ? 5000 : 150;
  if (enemy.type === "tank" || Math.random() < 0.12) {
    state.pickups.push({ x: enemy.x, y: enemy.y, vy: 90, w: 26, h: 26, kind: "P" });
  }
}

function enemyShoot(state, e, view) {
  const speed = e.type === "tank" ? 220 : 260;
  const spread = e.pattern === "burst" ? 0.65 : 0.25;
  const count = e.type === "tank" ? (e.pattern === "burst" ? 5 : 3) : 1;
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0 : i / (count - 1);
    const ang = (-spread / 2 + spread * t) + Math.PI / 2;
    state.enemyBullets.push({
      x: e.x,
      y: e.y + 16,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      r: 3.2,
      damage: 1,
      color: "rgba(255,255,255,0.85)",
    });
  }
}

function bossShoot(state, boss) {
  const kind = boss.kind;
  const base = kind === "final" ? 320 : 270;
  const bullets = kind === "final" ? 14 : 10;
  for (let i = 0; i < bullets; i += 1) {
    const t = i / bullets;
    const ang = t * Math.PI * 2 + boss.t * 1.8;
    state.enemyBullets.push({
      x: boss.x,
      y: boss.y + 26,
      vx: Math.cos(ang) * base,
      vy: Math.sin(ang) * base,
      r: 3.2,
      damage: 1,
      color: "rgba(110,231,255,0.9)",
    });
  }
}

function hitCircleRect(circle, rect) {
  const rx = rect.x - rect.w / 2;
  const ry = rect.y - rect.h / 2;
  const cx = clamp(circle.x, rx, rx + rect.w);
  const cy = clamp(circle.y, ry, ry + rect.h);
  const dx = circle.x - cx;
  const dy = circle.y - cy;
  return dx * dx + dy * dy <= circle.r * circle.r;
}

function hitRectRect(a, b) {
  return (
    Math.abs(a.x - b.x) * 2 < a.w + b.w &&
    Math.abs(a.y - b.y) * 2 < a.h + b.h
  );
}

function cryptoId() {
  try {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return Math.random().toString(16).slice(2);
  }
}
