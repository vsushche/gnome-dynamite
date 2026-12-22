// Гоблины и летучие мыши.
//
// Враг ходит от клетки к клетке. col и row: где он сейчас,
// nextCol и nextRow: куда идёт, x и y: точное место в пикселях.

import { COLS, TILE, clamp, pickRandom, randInt } from './util.js';
import { CONFIG, LEVEL_RULES } from './config.js';
import { game, isLadder, isSolid, isTrappedGoblinAt } from './state.js';
import { findStandingCells, neighbors, nextStepTo } from './level.js';
import { addDebris } from './effects.js';
import { sounds } from './audio.js';
import { updateHud } from './hud.js';

// kind: 'goblin' или 'bat'.
export function createEnemy(kind, cells = findStandingCells(game.originalGrid)) {
  const player = game.player;
  // Враг появляется подальше от гнома и по возможности наверху
  const farCells = cells.filter(({ col, row }) => {
    const distanceX = Math.abs(col * TILE - player.x);
    const distanceY = Math.abs(row * TILE - player.y);
    return distanceX + distanceY * 1.5 > 150;
  });
  const highCells = farCells.filter((cell) => cell.row < 9);
  let choices = cells;
  if (highCells.length) choices = highCells;
  else if (farCells.length) choices = farCells;

  const { col, row: floorRow } = pickRandom(choices);
  // Мышь летает, поэтому начинает на клетку выше пола
  const canStartHigher = kind === 'bat' && !isSolid(col, floorRow - 1);
  const row = canStartHigher ? floorRow - 1 : floorRow;

  return {
    kind,
    col,
    row,
    nextCol: col,
    nextRow: row,
    x: col * TILE,
    y: row * TILE,
    facing: randInt(2) ? 1 : -1, // 1 смотрит вправо, -1 влево
    spawning: 90, // сколько кадров ещё появляется (и не опасен)
    frozen: 0, // сколько кадров ещё во льду
    trapped: 0, // сколько кадров ещё сидит в яме
    ignoresHole: false, // только что вылез и не падает в ту же яму
    isEating: false,
    animationTick: randInt(60),
    flyDirection: { x: randInt(2) ? 1 : -1, y: 0 }, // только для мыши
  };
}

export function killEnemy(enemy, points) {
  game.enemies = game.enemies.filter((other) => other !== enemy);
  game.respawns.push({ kind: enemy.kind, timer: CONFIG.respawnTime });
  game.score += points;
  game.pointLabels.push({ x: enemy.x + 8, y: enemy.y, text: '+' + points, life: 50 });

  let colors = ['#b3202c', '#6e0f20'];
  if (enemy.kind === 'goblin') colors = ['#7d4bb0', '#a06fd6', '#4d2a78'];
  if (enemy.frozen) colors = ['#d8fbff', '#48d8f5', '#fff'];
  for (let i = 0; i < 16; i++) {
    addDebris(enemy.x + randInt(16), enemy.y + randInt(16), pickRandom(colors));
  }
  updateHud();
}

// Один кадр жизни врага.
export function updateEnemy(enemy) {
  enemy.animationTick++;
  if (enemy.spawning > 0) {
    enemy.spawning--;
  } else if (enemy.frozen > 0) {
    enemy.frozen--;
  } else if (enemy.trapped > 0) {
    sitInHole(enemy);
  } else {
    const hasArrived = moveToNextCell(enemy);
    if (hasArrived) chooseNextCell(enemy);
  }
}

// Гоблин в яме: сначала сползает вниз, потом ждёт и вылезает.
function sitInHole(goblin) {
  const bottomY = goblin.row * TILE;
  if (goblin.y < bottomY) {
    goblin.y = Math.min(bottomY, goblin.y + 2);
    return;
  }
  goblin.trapped--;
  if (goblin.trapped === 0) {
    goblin.nextCol = goblin.col;
    goblin.nextRow = goblin.row - 1;
    goblin.ignoresHole = true;
  }
}

// Двигает врага к следующей клетке. Возвращает true, когда он дошёл.
function moveToNextCell(enemy) {
  const targetX = enemy.nextCol * TILE;
  const targetY = enemy.nextRow * TILE;
  const speed = enemySpeed(enemy);
  enemy.x += clamp(targetX - enemy.x, -speed, speed);
  enemy.y += clamp(targetY - enemy.y, -speed, speed);
  return enemy.x === targetX && enemy.y === targetY;
}

function enemySpeed(enemy) {
  if (enemy.kind === 'bat') return LEVEL_RULES.batSpeed(game.floor);

  const isOnLadder =
    isLadder(enemy.col, enemy.row, game.originalGrid) ||
    isLadder(enemy.nextCol, enemy.nextRow, game.originalGrid);
  const isFalling = enemy.nextRow > enemy.row && !isOnLadder;
  return isFalling ? 2.6 : LEVEL_RULES.goblinSpeed(game.floor);
}

function chooseNextCell(enemy) {
  const previous = { col: enemy.col, row: enemy.row };
  enemy.col = enemy.nextCol;
  enemy.row = enemy.nextRow;
  if (enemy.kind === 'bat') {
    chooseBatStep(enemy);
    return;
  }
  const hasFallen = fallIntoHole(enemy);
  if (!hasFallen) chooseGoblinStep(enemy, previous);
}

// Клетка, в которой сейчас гном.
function playerCell() {
  const player = game.player;
  return {
    col: clamp(Math.floor((player.x + 8) / TILE), 1, COLS - 2),
    row: clamp(Math.round(player.y / TILE), 1, 14),
  };
}

// Если под гоблином яма, он падает в неё. Возвращает true, если упал.
function fallIntoHole(goblin) {
  const rowBelow = goblin.row + 1;
  const hasHole = game.holes.some((hole) => hole.col === goblin.col && hole.row === rowBelow);
  if (!hasHole) {
    goblin.ignoresHole = false;
    return false;
  }
  if (goblin.ignoresHole || isTrappedGoblinAt(goblin.col, rowBelow)) return false;

  goblin.row = rowBelow;
  goblin.nextRow = rowBelow;
  goblin.trapped = CONFIG.trappedTime;
  sounds.crush();
  return true;
}

// Гоблин обычно идёт к гному кратчайшим путём, но иногда сворачивает наугад.
// Чем глубже этаж, тем реже он ошибается.
function chooseGoblinStep(goblin, previous) {
  const mistakeChance = Math.max(0.08, 0.3 - 0.02 * game.floor);
  let next = null;
  if (Math.random() > mistakeChance) {
    next = nextStepTo(game.originalGrid, goblin, playerCell());
  }
  if (!next) {
    const allSteps = neighbors(goblin.col, goblin.row, game.originalGrid);
    // По возможности не возвращаемся туда, откуда пришли
    const newSteps = allSteps.filter(
      (cell) => cell.col !== previous.col || cell.row !== previous.row,
    );
    next = pickRandom(newSteps.length ? newSteps : allSteps);
  }
  if (!next) return;

  if (next.col !== goblin.col) goblin.facing = next.col > goblin.col ? 1 : -1;
  goblin.nextCol = next.col;
  goblin.nextRow = next.row;
}

// Мышь летит прямо, иногда сворачивает, а иногда бросается к гному.
function chooseBatStep(bat) {
  const allDirections = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];
  const openDirections = allDirections.filter(
    ({ x, y }) => bat.row + y > 0 && !isSolid(bat.col + x, bat.row + y),
  );
  if (openDirections.length === 0) return;

  const old = bat.flyDirection;
  const withoutTurningBack = openDirections.filter(({ x, y }) => x !== -old.x || y !== -old.y);
  const choices = withoutTurningBack.length ? withoutTurningBack : openDirections;

  let direction;
  if (Math.random() < 0.36) {
    direction = closestToPlayer(bat, choices);
  } else {
    const straight = choices.find(({ x, y }) => x === old.x && y === old.y);
    const keepsStraight = Math.random() < 0.75 && straight;
    direction = keepsStraight ? straight : pickRandom(choices);
  }

  bat.flyDirection = direction;
  if (direction.x !== 0) bat.facing = direction.x;
  bat.nextCol = bat.col + direction.x;
  bat.nextRow = bat.row + direction.y;
}

// Из нескольких направлений выбирает то, что сильнее приближает мышь к гному.
function closestToPlayer(bat, directions) {
  const target = playerCell();
  let best = null;
  let bestDistance = Infinity;
  for (const direction of directions) {
    const distance = Math.hypot(
      bat.col + direction.x - target.col,
      bat.row + direction.y - target.row,
    );
    if (distance < bestDistance) {
      best = direction;
      bestDistance = distance;
    }
  }
  return best;
}
