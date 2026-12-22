// Гном: движение, динамит, заморозка и гибель.
//
// player.x и player.y это левый верхний угол гнома в пикселях.

import { TILE, clamp } from './util.js';
import { CONFIG } from './config.js';
import { game, isLadder, isSolid, isTrappedGoblinAt, keys, upgradeLevel } from './state.js';
import { addBlood, addDust } from './effects.js';
import { sounds } from './audio.js';
import { updateHud } from './hud.js';
import { finishFloor } from './screens.js';

export function createPlayer(cell) {
  return {
    x: cell.col * TILE,
    y: cell.row * TILE,
    facing: 1, // 1 смотрит вправо, -1 влево
    isMoving: false,
    isClimbing: false,
    isFalling: false,
    animationTick: 0,
    invulnerable: 120, // сколько кадров гнома нельзя ранить
    deathTimer: 0, // больше нуля, пока идёт сцена гибели
    eater: null, // кто поймал гнома
    hat: null, // отлетевшая каска
  };
}

// Столбец, в котором находится середина гнома.
function playerCol() {
  return Math.floor((game.player.x + 8) / TILE);
}

// Строка, в которой окажутся ступни, если верх гнома будет на высоте y.
function feetRowAt(y) {
  return Math.floor((y + 15.9) / TILE);
}

// ---------- Движение ----------

// Один кадр движения. Гном либо падает, либо лезет, либо бежит.
export function updatePlayer() {
  const player = game.player;
  player.isMoving = false;
  if (player.invulnerable > 0) player.invulnerable--;

  if (!hasSupport()) {
    fall();
    return;
  }
  if (player.isFalling) {
    player.isFalling = false;
    addDust(player.x + 8, player.y + 15, 4, '#8892a8');
  }

  const hasClimbed = climb();
  if (hasClimbed) {
    if (player.y < 3 && game.exitOpen) finishFloor();
  } else {
    walk();
  }
}

// Стоит ли гном ровно на уровне пола, а не посередине лестницы.
function isLevelWithFloor() {
  const y = game.player.y;
  const nearestFloorY = Math.round(y / TILE) * TILE;
  return Math.abs(y - nearestFloorY) < 0.01;
}

// Есть ли у гнома опора: лестница, пол или голова гоблина в яме.
function hasSupport() {
  const player = game.player;
  if (isLadder(playerCol(), feetRowAt(player.y))) return true;
  if (!isLevelWithFloor()) return false;

  const rowBelow = Math.floor((player.y + 16) / TILE);
  const holdsAt = (x) => {
    const col = Math.floor(x / TILE);
    return canStandOn(col, rowBelow);
  };
  // Проверяем под левой и под правой ногой
  return holdsAt(player.x + 5) || holdsAt(player.x + 10);
}

function canStandOn(col, row) {
  return isSolid(col, row) || isLadder(col, row) || isTrappedGoblinAt(col, row);
}

function fall() {
  const player = game.player;
  const col = playerCol();
  player.x += clamp(col * TILE - player.x, -2, 2); // сдвигаем к середине клетки

  let nextY = player.y + CONFIG.fallSpeed;
  const nextRow = feetRowAt(nextY);
  const entersNewRow = nextRow > feetRowAt(player.y);
  if (entersNewRow && canStandOn(col, nextRow)) nextY = (nextRow - 1) * TILE; // приземлились

  player.y = nextY;
  player.isClimbing = false;
  player.isFalling = true;
}

// Лезет вверх или вниз. Возвращает true, если гном сдвинулся.
function climb() {
  const player = game.player;
  const col = playerCol();
  const isOnLadder = isLadder(col, feetRowAt(player.y));
  const rowBelow = Math.floor((player.y + 16) / TILE);

  const canGoUp = isOnLadder;
  const canGoDown =
    isLadder(col, rowBelow) || (isOnLadder && (!isLevelWithFloor() || !isSolid(col, rowBelow)));

  let nextY = player.y;
  if (keys.up && canGoUp) {
    nextY = player.y - CONFIG.climbSpeed;
    const headRow = Math.floor(nextY / TILE);
    const feetRow = feetRowAt(nextY);
    if (isSolid(col, headRow))
      nextY = (headRow + 1) * TILE; // упёрлись головой
    else if (!isLadder(col, feetRow)) nextY = feetRow * TILE; // лестница кончилась
  } else if (keys.down && canGoDown) {
    nextY = player.y + CONFIG.climbSpeed;
    const feetRow = feetRowAt(nextY);
    if (isSolid(col, feetRow)) nextY = (feetRow - 1) * TILE; // встали на пол
  }

  if (nextY === player.y) return false;
  player.y = nextY;
  player.x += clamp(col * TILE - player.x, -1.6, 1.6); // сдвигаем к середине лестницы
  player.isClimbing = true;
  player.isMoving = true;
  player.animationTick++;
  return true;
}

// Бежит влево или вправо.
function walk() {
  const player = game.player;
  const isOnLadder = isLadder(playerCol(), feetRowAt(player.y));
  const direction = Number(keys.right) - Number(keys.left);
  if (direction === 0) {
    player.isClimbing = isOnLadder && !isLevelWithFloor();
    return;
  }
  player.facing = direction;

  // Если гном сходит с лестницы, плавно ставим его на уровень пола
  const floorY = Math.round(player.y / TILE) * TILE;
  const offset = player.y - floorY;
  if (Math.abs(offset) <= 2) player.y = floorY;
  else player.y -= 2 * Math.sign(offset);

  const speed = CONFIG.runSpeed * (1 + 0.1 * upgradeLevel('fastBoots'));
  let nextX = player.x + direction * speed;
  const frontX = direction > 0 ? nextX + 12 : nextX + 3;
  const frontCol = Math.floor(frontX / TILE);
  const headRow = Math.floor(player.y / TILE);
  const hitsWall = isSolid(frontCol, headRow) || isSolid(frontCol, feetRowAt(player.y));
  if (hitsWall) nextX = direction > 0 ? frontCol * TILE - 12.01 : (frontCol + 1) * TILE - 3;

  if (Math.abs(nextX - player.x) > 0.05) {
    player.isMoving = true;
    player.animationTick++;
  }
  player.x = nextX;
  player.isClimbing = isOnLadder && Math.abs(offset) >= 6;
}

// ---------- Динамит и заморозка ----------

// Кладёт шашку под ноги.
export function throwDynamite() {
  const player = game.player;
  if (game.mode !== 'play' || player.deathTimer) return;

  const col = playerCol();
  const row = Math.round(player.y / TILE);
  const isStanding = !player.isFalling && (isSolid(col, row + 1) || isLadder(col, row + 1));
  const hasBombHere = game.bombs.some((bomb) => bomb.col === col && bomb.row === row);
  if (game.dynamite < 1 || !isStanding || hasBombHere) {
    sounds.notAllowed();
    return;
  }

  game.dynamite--;
  game.bombs.push({ col, row, fuse: CONFIG.fuseTime });
  sounds.lightFuse();
  updateHud();
}

// Замораживает всех врагов вокруг.
export function useFreeze() {
  const player = game.player;
  if (game.mode !== 'play' || player.deathTimer) return;
  if (game.freezes < 1) {
    sounds.notAllowed();
    return;
  }

  game.freezes--;
  const duration = CONFIG.freezeTime + 120 * upgradeLevel('longFreeze');
  for (const enemy of game.enemies) {
    const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);
    if (distance < CONFIG.freezeRadius * TILE && !enemy.spawning) enemy.frozen = duration;
  }
  game.freezeWave = { x: player.x + 8, y: player.y + 8, radius: 0 };
  sounds.freeze();
  updateHud();
}

// ---------- Гибель ----------

// Начинает сцену гибели. killer: враг, который поймал гнома (при взрыве его нет).
export function killPlayer(killer = null) {
  const player = game.player;
  if (player.deathTimer || player.invulnerable) return;

  player.deathTimer = CONFIG.deathTime;
  player.eater = killer;
  sounds.death();
  game.shake = 10;
  addBlood(player.x + 8, player.y + 8, 36, 4.2);

  const hatDirection = Math.random() < 0.5 ? -1 : 1;
  player.hat = {
    x: player.x + 3,
    y: player.y,
    speedX: hatDirection * (0.8 + Math.random()),
    speedY: -3.6,
  };
}

// Один кадр сцены гибели: враги грызут гнома, летит кровь, падает каска.
export function updateDeathScene() {
  const player = game.player;
  for (const enemy of game.enemies) {
    enemy.isEating = isNearFood(enemy);
    if (enemy.isEating) moveToFood(enemy);
  }

  const isBiteTime = player.deathTimer > 30 && player.deathTimer % 12 === 0;
  if (isBiteTime) {
    addBlood(player.x + 8, player.y + 10, 12, 3.2);
    sounds.bite();
    game.shake = 3;
  }

  moveHat();
}

// Достаточно ли враг близко, чтобы прибежать на обед.
function isNearFood(enemy) {
  const player = game.player;
  if (enemy.spawning || enemy.frozen || enemy.trapped) return false;
  if (enemy === player.eater) return true;
  const distanceX = Math.abs(enemy.x - player.x);
  const distanceY = Math.abs(enemy.y - player.y);
  if (enemy.kind === 'bat') return Math.hypot(distanceX, distanceY) < 56;
  return distanceY < 8 && distanceX < 48;
}

function moveToFood(enemy) {
  const player = game.player;
  // Главный обидчик садится прямо на гнома, остальные рядом
  let shift = 0;
  if (enemy !== player.eater) shift = enemy.x < player.x ? -6 : 6;
  enemy.x += clamp(player.x + shift - enemy.x, -1.4, 1.4);
  enemy.y += clamp(player.y - enemy.y, -1.4, 1.4);
}

// Каска летит, отскакивает от пола и от стен.
function moveHat() {
  const hat = game.player.hat;
  if (!hat) return;

  hat.speedY = Math.min(4, hat.speedY + 0.18);
  const nextY = hat.y + hat.speedY;
  const middleCol = Math.floor((hat.x + 5) / TILE);
  const bottomRow = Math.floor((nextY + 5) / TILE);
  if (hat.speedY > 0 && isSolid(middleCol, bottomRow)) {
    hat.y = bottomRow * TILE - 5;
    hat.speedY = hat.speedY > 1.2 ? -hat.speedY * 0.35 : 0;
    hat.speedX *= 0.6;
  } else {
    hat.y = nextY;
  }

  const nextCol = Math.floor((hat.x + 5 + hat.speedX * 3) / TILE);
  if (isSolid(nextCol, Math.floor((hat.y + 2) / TILE))) hat.speedX *= -0.5;
  else hat.x += hat.speedX;
}

// Возвращает гнома в начало этажа после гибели.
export function revivePlayer() {
  const player = game.player;
  player.x = game.start.col * TILE;
  player.y = game.start.row * TILE;
  player.invulnerable = 150;
  player.isFalling = false;
  player.isClimbing = false;
  player.eater = null;
  player.hat = null;
  for (const enemy of game.enemies) enemy.isEating = false;
}
