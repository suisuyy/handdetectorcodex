import { clamp } from "../math.js";

export const WeaponMode = Object.freeze({
  red: "red",
  blue: "blue",
  purple: "purple",
});

export function createWeaponState() {
  return {
    mode: WeaponMode.red,
    levels: { [WeaponMode.red]: 1, [WeaponMode.blue]: 0, [WeaponMode.purple]: 0 },
    fireCooldown: 0,
    beam: null,
  };
}

export function pickupPower(weapon) {
  const next = weapon.mode === WeaponMode.red ? WeaponMode.blue : weapon.mode === WeaponMode.blue ? WeaponMode.purple : WeaponMode.red;
  weapon.mode = next;
  weapon.levels[next] = clamp((weapon.levels[next] || 0) + 1, 1, 4);
}

export function getWeaponLabel(weapon) {
  const level = weapon.levels[weapon.mode] || 1;
  switch (weapon.mode) {
    case WeaponMode.red:
      return `Red Vulcan Lv${level}`;
    case WeaponMode.blue:
      return `Blue Laser Lv${level}`;
    case WeaponMode.purple:
      return `Purple Plasma Lv${level}`;
    default:
      return "Weapon";
  }
}

export function updateWeaponFire(state, dt, { fire } = {}) {
  const weapon = state.weapon;
  weapon.beam = null;
  weapon.fireCooldown = Math.max(0, weapon.fireCooldown - dt);
  if (!fire) return;

  const level = weapon.levels[weapon.mode] || 1;

  if (weapon.mode === WeaponMode.red) {
    const rate = 10 + level * 1.2;
    const interval = 1 / rate;
    if (weapon.fireCooldown > 0) return;
    weapon.fireCooldown = interval;
    fireRed(state, level);
    return;
  }

  if (weapon.mode === WeaponMode.blue) {
    weapon.beam = { kind: "laser", level };
    return;
  }

  weapon.beam = { kind: "plasma", level };
}

function fireRed(state, level) {
  const { x, y } = state.player;
  const count = 1 + (level - 1) * 2;
  const spread = 0.32 + (level - 1) * 0.08;
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0 : i / (count - 1);
    const angle = (-spread / 2 + spread * t) - Math.PI / 2;
    const vx = Math.cos(angle) * 620;
    const vy = Math.sin(angle) * 620;
    state.playerBullets.push({
      x,
      y: y - 18,
      vx,
      vy,
      r: 3,
      damage: 1,
      color: "#FB7185",
    });
  }
}

