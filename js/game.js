// Правила игры: что происходит на поле за один кадр.

import { BRICK, COLS, EMPTY, LADDER, TILE, pickRandom, randInt } from './util.js';
import { CONFIG } from './config.js';
import { cellIndex, game, tileAt, upgradeLevel } from './state.js';
import { addDebris, addDust, addFire, updateEffects } from './effects.js';
import { killPlayer, revivePlayer, updateDeathScene, updatePlayer } from './player.js';
import { createEnemy, killEnemy, updateEnemy } from './enemies.js';
import { wallColors } from './render.js';
import { playMusic, sounds } from './audio.js';
import { countItemsLeft, showToast, updateHud } from './hud.js';
import { showGameOver } from './screens.js';

// Вызывается 60 раз в секунду, пока идёт игра.
export function updateGame() {
  game.tick++;
  playMusic();

  if (game.player.deathTimer > 0) updateDeath();
  else updatePlayer();
  if (game.mode !== 'play') return; // этаж пройден или жизни кончились

  updateBombs();
  updateHoles();
  updateEnemies();
  updateRespawns();
  collectItems();
  updateEffects();
  updateFlashes();
}

// Гном погибает. Когда сцена кончилась, отнимаем жизнь.
function updateDeath() {
  updateDeathScene();
  game.player.deathTimer--;
  if (game.player.deathTimer > 0) return;

  game.lives--;
  updateHud();
  if (game.lives < 1) showGameOver();
  else revivePlayer();
}

// ---------- Взрывы и ямы ----------

function updateBombs() {
  for (const bomb of game.bombs) {
    bomb.fuse--;
    if (bomb.fuse <= 0) explode(bomb);
  }
  game.bombs = game.bombs.filter((bomb) => bomb.fuse > 0);
}

function explode(bomb) {
  const x = bomb.col * TILE;
  const y = bomb.row * TILE;
  const wideLevel = upgradeLevel('wideBlast');

  sounds.explosion();
  game.shake = 14;
  game.explosionFlash = { x: x + 8, y: y + 8, life: 16 };

  // Пробиваем пол под шашкой, а с улучшением ещё и по сторонам
  for (let shift = -wideLevel; shift <= wideLevel; shift++) {
    breakBrick(bomb.col + shift, bomb.row + 1);
  }
  // И столбики слева и справа
  for (const shift of [-1, 1]) {
    breakBrick(bomb.col + shift, bomb.row);
    breakBrick(bomb.col + shift, bomb.row - 1);
  }
  addFire(x + 8, y + 8);

  const radius = (CONFIG.blastRadius + 0.5 * wideLevel) * TILE;
  for (const enemy of [...game.enemies]) {
    const isHit = Math.abs(enemy.x - x) < radius && Math.abs(enemy.y - y) < TILE * 1.6;
    if (isHit && !enemy.spawning) killEnemy(enemy, enemy.frozen ? 500 : 300);
  }

  const player = game.player;
  const isPlayerHit = Math.abs(player.x - x) < radius && Math.abs(player.y - y) < TILE * 1.5;
  if (isPlayerHit && !upgradeLevel('blastHelmet')) killPlayer();
}

// Превращает кирпич в яму, которая потом зарастёт.
function breakBrick(col, row) {
  const isInside = col >= 1 && col <= COLS - 2 && row >= 1 && row <= 14;
  if (!isInside || tileAt(game.grid, col, row) !== BRICK) return;
  // Пол под открытым выходом не ломаем, иначе к нему не подойти
  if (game.exitOpen && row === 3 && col === game.exitCol) return;

  game.grid[cellIndex(col, row)] = EMPTY;
  game.holes.push({ col, row, timer: CONFIG.holeTime });
  game.backgroundChanged = true;
  const { light, main, dark } = wallColors();
  for (let i = 0; i < 9; i++) {
    addDebris(col * TILE + randInt(16), row * TILE + randInt(16), pickRandom([light, main, dark]));
  }
}

function updateHoles() {
  for (const hole of game.holes) {
    hole.timer--;
    if (hole.timer <= 0) closeHole(hole);
  }
  game.holes = game.holes.filter((hole) => hole.timer > 0);
}

// Яма зарастает и давит врагов внутри.
function closeHole(hole) {
  const isInside = (someone) =>
    Math.abs(someone.x - hole.col * TILE) < 13 && Math.abs(someone.y - hole.row * TILE) < 14;

  if (!game.player.deathTimer && isInside(game.player)) {
    hole.timer = 8; // гнома не давим, ждём, пока он выйдет
    return;
  }

  const index = cellIndex(hole.col, hole.row);
  game.grid[index] = game.originalGrid[index];
  game.backgroundChanged = true;
  for (const enemy of [...game.enemies]) {
    if (isInside(enemy) && !enemy.spawning) {
      killEnemy(enemy, 500);
      sounds.crush();
    }
  }
}

// ---------- Враги ----------

function updateEnemies() {
  for (const enemy of game.enemies) {
    if (game.player.deathTimer && enemy.isEating) continue; // занят обедом и никуда не идёт
    updateEnemy(enemy);
    if (canCatchPlayer(enemy)) killPlayer(enemy);
  }
}

function canCatchPlayer(enemy) {
  if (enemy.spawning || enemy.frozen || enemy.trapped) return false;
  const reachY = enemy.kind === 'bat' ? 9 : 11;
  return Math.abs(enemy.x - game.player.x) < 9 && Math.abs(enemy.y - game.player.y) < reachY;
}

// Возвращает убитых врагов, когда подошло их время.
function updateRespawns() {
  for (const respawn of game.respawns) {
    respawn.timer--;
    if (respawn.timer <= 0) game.enemies.push(createEnemy(respawn.kind));
  }
  game.respawns = game.respawns.filter((respawn) => respawn.timer > 0);
}

// ---------- Предметы ----------

function collectItems() {
  if (game.player.deathTimer) return;
  for (const item of [...game.items]) collectItem(item);
}

// Притягивает предмет магнитом и подбирает его, если он рядом.
function collectItem(item) {
  const player = game.player;
  const distanceX = player.x - item.x;
  const distanceY = player.y - item.y;
  const distance = Math.hypot(distanceX, distanceY);

  const magnetLevel = upgradeLevel('magnet');
  const magnetRadius = magnetLevel ? (1.2 + 1.2 * magnetLevel) * TILE : 0;
  if (item.kind !== 'dynamite' && distance < magnetRadius && distance > 1) {
    item.x += (distanceX / distance) * 2.6;
    item.y += (distanceY / distance) * 2.6;
  }
  if (Math.abs(distanceX) < 10 && Math.abs(distanceY) < 11) takeItem(item);
}

function takeItem(item) {
  game.items = game.items.filter((other) => other !== item);

  if (item.kind === 'dynamite') {
    game.dynamite++;
    game.score += 50;
    sounds.takeDynamite();
  } else if (item.kind === 'crystal') {
    game.freezes = Math.min(9, game.freezes + 1);
    game.score += 250;
    sounds.crystal();
  } else {
    const value = item.kind === 'coin' ? 2 : 1;
    game.gold += value * (1 + 0.5 * upgradeLevel('goldVein'));
    game.score += value * 50;
    sounds.coin();
  }
  addDust(item.x + 8, item.y + 8, 5, item.kind === 'crystal' ? '#7cecff' : '#ffe88a');

  if (!game.exitOpen && countItemsLeft() === 0) openExit();
  updateHud();
}

// Всё собрано: наверху появляется лестница.
function openExit() {
  game.exitOpen = true;
  for (let row = 0; row < 3; row++) {
    game.grid[cellIndex(game.exitCol, row)] = LADDER;
  }
  // Если под выходом яма, сразу её закрываем
  for (const hole of game.holes) {
    if (hole.row === 3 && hole.col === game.exitCol) hole.timer = 1;
  }
  game.backgroundChanged = true;
  sounds.exitOpen();
  showToast('Выход открыт!');
}

// ---------- Вспышки ----------

function updateFlashes() {
  if (game.freezeWave) {
    game.freezeWave.radius += 5;
    if (game.freezeWave.radius > CONFIG.freezeRadius * TILE) game.freezeWave = null;
  }
  if (game.explosionFlash) {
    game.explosionFlash.life--;
    if (game.explosionFlash.life <= 0) game.explosionFlash = null;
  }
  if (game.shake > 0) game.shake--;
}
