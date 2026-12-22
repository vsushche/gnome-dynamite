// Рисование поля. Здесь ничего не меняется в игре, только показывается то, что есть.
//
// Поле рисуется в пикселях старой приставки (384 на 256) и увеличивается до размера экрана.

import {
  BRICK,
  COLS,
  LADDER,
  ROPE,
  ROWS,
  STONE,
  TILE,
  element,
  pickRandom,
  randInt,
  reducedMotion,
} from './util.js';
import { CONFIG } from './config.js';
import { cellIndex, game, isSolid, tileAt } from './state.js';
import { GLOW_FIRE, GLOW_GOLD, GLOW_ICE, sprites } from './sprites.js';

const board = element('board');
const screen = board.getContext('2d');
let scale = 2; // во сколько раз увеличиваем картинку
let drawTick = 0; // счётчик нарисованных кадров, по нему идёт анимация

// Стены меняются редко, поэтому рисуем их один раз на отдельном холсте и потом копируем.
const wallsCanvas = document.createElement('canvas');
wallsCanvas.width = COLS * TILE;
wallsCanvas.height = ROWS * TILE;
const walls = wallsCanvas.getContext('2d');

// Цвета стен. Меняются каждые 3 этажа.
const WALL_COLORS = [
  { light: '#4f9cf2', main: '#2463c4', dark: '#143f8c', gap: '#0a1c48', dim: '#0b1530' },
  { light: '#56c98a', main: '#22835c', dark: '#125040', gap: '#07261f', dim: '#081d19' },
  { light: '#f2895a', main: '#b8442c', dark: '#742218', gap: '#330c0c', dim: '#260d0e' },
  { light: '#c9b27a', main: '#86704a', dark: '#54432c', gap: '#241b12', dim: '#1c1610' },
  { light: '#e27ab8', main: '#a33a80', dark: '#661f55', gap: '#2b0b26', dim: '#220c20' },
];

export function wallColors() {
  const world = Math.floor((game.floor - 1) / 3);
  return WALL_COLORS[world % WALL_COLORS.length];
}

export function resizeBoard(newScale) {
  scale = newScale;
  board.width = COLS * TILE * scale;
  board.height = ROWS * TILE * scale;
}

// ---------- Кадр целиком ----------

// Рисует весь кадр. Что нарисовано позже, то оказывается сверху.
export function drawGame() {
  drawTick++;
  if (game.backgroundChanged) drawWalls();

  screen.setTransform(scale, 0, 0, scale, 0, 0);
  screen.imageSmoothingEnabled = false; // чтобы пиксели оставались чёткими
  if (game.shake > 0 && game.mode === 'play' && !reducedMotion) {
    screen.translate(randInt(5) - 2, randInt(5) - 2);
  }

  screen.drawImage(wallsCanvas, 0, 0);
  drawBloodStains();
  if (game.exitOpen) drawOpenExit();
  else drawClosedExit();
  drawClosingHoles();
  game.items.forEach(drawItem);
  game.bombs.forEach(drawBomb);
  if (game.mode !== 'title' && game.player.deathTimer) drawDeadPlayer();
  game.enemies.forEach(drawEnemy);
  if (game.mode !== 'title' && !game.player.deathTimer) drawPlayer();
  drawParticles();
  drawExplosionFlash();
  drawFreezeWave();
  drawPointLabels();
}

// ---------- Помощники ----------

// Закрашивает прямоугольник на экране.
function fillRect(color, x, y, width, height) {
  screen.fillStyle = color;
  screen.fillRect(x, y, width, height);
}

// Рисует картинку из sprites.js. isFlipped: отразить слева направо.
function drawSprite(name, x, y, isFlipped = false) {
  const { normal, flipped } = sprites[name];
  // Округляем до настоящих пикселей экрана, чтобы картинка не мылилась
  const screenX = Math.round(x * scale) / scale;
  const screenY = Math.round(y * scale) / scale;
  screen.drawImage(isFlipped ? flipped : normal, screenX, screenY);
}

// Мигание: true в начале каждого периода, потом false.
function blink(period, visibleFor) {
  return drawTick % period < visibleFor;
}

// ---------- Стены ----------

function drawWalls() {
  game.backgroundChanged = false;
  walls.fillStyle = '#000';
  walls.fillRect(0, 0, wallsCanvas.width, wallsCanvas.height);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const tile = tileAt(game.grid, col, row);
      if (tile === BRICK || tile === STONE) {
        drawBrick(col, row);
        continue;
      }
      if (game.dimBricks[cellIndex(col, row)]) drawDimBrick(col, row);
      if (tile === ROPE) drawRope(col * TILE, row * TILE);
      if (tile === LADDER) {
        const isExit = game.exitOpen && col === game.exitCol && row < 3;
        drawLadder(col * TILE, row * TILE, isExit);
      }
    }
  }
  game.holes.forEach(drawHoleEdges);
}

function fillWall(color, x, y, width, height) {
  walls.fillStyle = color;
  walls.fillRect(x, y, width, height);
}

// Клетка стены это два ряда кирпичей по 8 пикселей. Через ряд кирпичи сдвинуты,
// как в настоящей кладке: в одном ряду целый кирпич, в другом две половинки.
function brickParts(col, row) {
  const parts = [];
  for (let line = 0; line < 2; line++) {
    const y = row * TILE + line * 8;
    if (line === 0) parts.push({ line, shift: 0, y, width: 15 });
    else parts.push({ line, shift: 0, y, width: 7 }, { line, shift: 8, y, width: 8 });
  }
  return parts;
}

function drawBrick(col, row) {
  const colors = wallColors();
  const x = col * TILE;
  fillWall(colors.gap, x, row * TILE, TILE, TILE);

  for (const { line, shift, y, width } of brickParts(col, row)) {
    // Некоторые кирпичи темнее, а на некоторых есть блик, чтобы стена не была скучной.
    // Числа подобраны так, чтобы узор казался случайным, но не мигал при перерисовке.
    const isDarker = (col * 7 + row * 5 + line * 3 + shift) % 5 === 0;
    const hasGlint = (col * 13 + row * 7 + shift + line) % 4 === 0;
    fillWall(isDarker ? colors.dark : colors.main, x + shift, y, width, 7);
    fillWall(colors.light, x + shift, y, width, 1);
    fillWall(colors.dark, x + shift, y + 6, width, 1);
    if (hasGlint) fillWall(colors.light, x + shift + 3, y + 3, 2, 1);
  }

  // Светлая полоска на верхнем крае пола
  const isTop = row === 0 || !isSolid(col, row - 1);
  if (isTop) fillWall('#ffffff55', x, row * TILE, TILE, 1);
}

// Тёмный кирпич на заднем плане, просто для красоты.
function drawDimBrick(col, row) {
  for (const { shift, y, width } of brickParts(col, row)) {
    fillWall(wallColors().dim, col * TILE + shift, y, width, 7);
  }
}

function drawRope(x, y) {
  for (let i = 0; i < TILE; i += 4) {
    fillWall('#c98f3c', x + 6, y + i, 4, 4);
    fillWall('#7a4c17', x + 6, y + i + 2, 2, 2);
    fillWall('#f0c878', x + 8, y + i, 2, 1);
  }
}

// isGolden: лестница выхода, она золотая.
function drawLadder(x, y, isGolden) {
  const side = isGolden ? '#fff0a0' : '#e0952c';
  const sideShadow = isGolden ? '#e0a020' : '#8a4e10';
  const step = isGolden ? '#ffe26a' : '#f2b04a';
  const stepShadow = isGolden ? '#b87812' : '#8a4e10';

  fillWall(side, x + 2, y, 2, TILE);
  fillWall(side, x + 12, y, 2, TILE);
  fillWall(sideShadow, x + 4, y, 1, TILE);
  fillWall(sideShadow, x + 14, y, 1, TILE);
  for (let i = 1; i < TILE; i += 5) {
    fillWall(step, x + 4, y + i, 8, 2);
    fillWall(stepShadow, x + 4, y + i + 2, 8, 1);
  }
}

// Обломки кирпича по краям ямы.
function drawHoleEdges(hole) {
  const x = hole.col * TILE;
  const y = hole.row * TILE;
  const color = wallColors().dark;
  fillWall(color, x, y + 2, 2, 2);
  fillWall(color, x, y + 9, 2, 2);
  fillWall(color, x + 1, y + 13, 1, 2);
  fillWall(color, x + 15, y + 3, 1, 2);
  fillWall(color, x + 14, y + 8, 1, 2);
  fillWall(color, x + 15, y + 12, 1, 2);
}

// Яма, которая вот-вот зарастёт, мигает рамкой.
function drawClosingHoles() {
  for (const hole of game.holes) {
    if (hole.timer >= 90 || !blink(12, 6)) continue;
    screen.strokeStyle = wallColors().light;
    screen.lineWidth = 1;
    screen.strokeRect(hole.col * TILE + 0.5, hole.row * TILE + 0.5, 15, 15);
  }
}

// ---------- Выход ----------

function drawClosedExit() {
  const x = game.exitCol * TILE;
  fillRect('#54310f', x, 20, 16, 28); // рама
  fillRect('#7d4d1e', x + 2, 22, 12, 26); // дверь
  fillRect('#54310f', x + 7, 22, 1, 26); // щель посередине
  fillRect('#8d97ab', x + 2, 27, 12, 2); // железные полосы
  fillRect('#8d97ab', x + 2, 40, 12, 2);
  fillRect('#ffc933', x + 6, 33, 4, 4); // замок
  fillRect('#2a1604', x + 7, 34, 2, 2);
}

function drawOpenExit() {
  const x = game.exitCol * TILE;
  // Золотое сияние, которое слегка пульсирует
  screen.globalAlpha = 0.75 + 0.25 * Math.sin(drawTick / 9);
  screen.drawImage(GLOW_GOLD, x - 28, -10);
  screen.globalAlpha = 1;

  fillRect('#8a5522', x - 3, 18, 3, 30); // рама
  fillRect('#8a5522', x + 16, 18, 3, 30);
  fillRect('#8a5522', x + 19, 20, 9, 28); // открытая дверь
  fillRect('#5c3512', x + 21, 22, 5, 10);
  fillRect('#5c3512', x + 21, 35, 5, 10);
  fillRect('#ffe26a', x + 25, 32, 2, 2); // ручка

  if (blink(40, 26)) {
    // Стрелка вверх
    const y = 4 + (Math.floor(drawTick / 8) % 3);
    fillRect('#fff', x + 7, y, 2, 8);
    fillRect('#fff', x + 5, y + 2, 6, 1);
    fillRect('#fff', x + 6, y + 1, 4, 1);
    fillRect('#fff', x + 4, y + 3, 8, 1);
  }
}

// ---------- Предметы и шашки ----------

function drawItem(item) {
  if (item.kind === 'coin') drawCoin(item);
  if (item.kind === 'smallCoin') drawSprite('smallCoin', item.x + 6, item.y + 7);
  if (item.kind === 'crystal') drawCrystal(item);
  if (item.kind === 'dynamite') drawSprite('dynamite', item.x + 3, item.y + 5);
}

// Монета «крутится»: становится то шире, то уже.
function drawCoin(coin) {
  const turn = Math.abs(Math.cos((drawTick + coin.animationShift * 3) / 22));
  const width = Math.max(2, Math.round(8 * turn));
  screen.drawImage(sprites.coin.normal, coin.x + 8 - width / 2, coin.y + 5, width, 8);
}

// Кристалл светится, качается и посверкивает.
function drawCrystal(crystal) {
  const { x, y, animationShift } = crystal;
  const bob = Math.round(Math.sin((drawTick + animationShift * 4) / 16));
  screen.drawImage(GLOW_ICE, x - 6, y - 6);
  drawSprite('crystal', x + 3.5, y + 3 + bob);
  if ((drawTick + animationShift) % 50 < 25) {
    fillRect('#a8f4ff', x, y + 4, 2, 1);
    fillRect('#a8f4ff', x + 14, y + 3, 2, 1);
    fillRect('#a8f4ff', x, y + 12, 2, 1);
    fillRect('#a8f4ff', x + 14, y + 12, 2, 1);
  }
}

function drawBomb(bomb) {
  const x = bomb.col * TILE;
  const y = bomb.row * TILE;
  drawSprite('dynamite', x + 3, y + 6);
  if (blink(4, 2)) {
    // Искра на фитиле
    fillRect(
      pickRandom(['#fff', '#ffc933', '#ff7a1c']),
      x + 10 + randInt(3),
      y + 4 + randInt(3),
      2,
      2,
    );
  }
  const isAboutToExplode = bomb.fuse < 30;
  if (isAboutToExplode && bomb.fuse % 8 < 4) fillRect('#ffffff99', x + 3, y + 9, 10, 7);
}

// ---------- Враги ----------

function drawEnemy(enemy) {
  if (enemy.spawning) {
    // Появляющийся враг мигает и просвечивает
    if (blink(8, 4)) return;
    screen.globalAlpha = 0.6;
  }

  const player = game.player;
  const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);
  const isEating = player.deathTimer > 0 && !enemy.frozen && distance < 22;
  screen.save();
  if (isEating) {
    // Трясётся, пока грызёт
    screen.translate(randInt(3) - 1, -(Math.floor(drawTick / 4) % 2));
  }
  if (enemy.kind === 'bat') drawBat(enemy);
  else drawGoblin(enemy);
  screen.restore();
  screen.globalAlpha = 1;

  const isThawing = enemy.frozen < 60;
  if (enemy.frozen && !(isThawing && blink(10, 4))) drawIceBlock(enemy.x, enemy.y);
}

function drawBat(bat) {
  const wingsUp = bat.frozen || bat.animationTick % 16 < 8;
  const sway = bat.frozen ? 0 : Math.sin(bat.animationTick / 7) * 2;
  drawSprite(wingsUp ? 'batWingsUp' : 'batWingsDown', bat.x, bat.y + 3 + sway, bat.facing < 0);
}

function drawGoblin(goblin) {
  const { x, y, frozen, trapped } = goblin;
  // Шаг: картинка отражается и чуть подпрыгивает
  const isStep = !frozen && goblin.animationTick % 16 < 8;
  const jump = isStep && !trapped ? 1 : 0;
  // Скоро вылезет из ямы и поэтому дёргается
  const isStruggling = trapped && !frozen && trapped < 80;
  const twitch = isStruggling ? randInt(3) - 1 : 0;
  drawSprite('goblin', x + twitch, y - jump, isStep);
  if (!trapped) drawGoblinPick(x, y, goblin.facing > 0);
}

function drawGoblinPick(x, y, looksRight) {
  const handX = x + (looksRight ? 13 : 0);
  const tipX = handX + (looksRight ? 4 : -2);
  fillRect('#8a5522', handX + 1, y + 6, 1, 8); // ручка
  fillRect('#c4ccdc', handX - 1, y + 5, 5, 1); // железо
  fillRect('#c4ccdc', tipX, y + 6, 1, 2);
}

function drawIceBlock(x, y) {
  fillRect('#48c8f566', x - 1, y - 1, 18, 17); // лёд
  fillRect('#d8fbff', x - 1, y - 1, 18, 1); // светлые края
  fillRect('#d8fbff', x - 1, y - 1, 1, 17);
  fillRect('#d8fbff', x + 2, y + 2, 4, 1); // блик
  fillRect('#d8fbff', x + 2, y + 2, 1, 4);
  fillRect('#1580b8', x - 1, y + 15, 18, 1); // тёмные края
  fillRect('#1580b8', x + 16, y - 1, 1, 17);
}

// ---------- Гном ----------

function drawPlayer() {
  const player = game.player;
  if (player.invulnerable && blink(8, 3)) return; // мигает, пока неуязвим

  if (player.isClimbing) {
    const isOtherHand = Math.floor(player.animationTick / 8) % 2 === 1;
    drawSprite('gnomeClimb', player.x, player.y, isOtherHand);
    return;
  }
  const isStep = player.isMoving && Math.floor(player.animationTick / 4) % 2 === 1;
  const y = isStep ? player.y - 1 : player.y; // подпрыгивает на бегу
  drawLampLight();
  drawSprite(isStep ? 'gnomeStep' : 'gnome', player.x, y, player.facing < 0);
  drawPlayerPick(player.x, y, player.facing < 0);
}

// Луч фонаря на каске.
function drawLampLight() {
  const { x, y, facing } = game.player;
  const lampX = x + (facing < 0 ? 3 : 13);
  const lampY = y + 3;
  const endX = lampX + facing * 52;

  const light = screen.createLinearGradient(lampX, 0, endX, 0);
  light.addColorStop(0, 'rgba(255,244,170,.55)');
  light.addColorStop(1, 'rgba(255,244,170,0)');
  screen.fillStyle = light;
  screen.beginPath();
  screen.moveTo(lampX, lampY - 1);
  screen.lineTo(endX, lampY - 12);
  screen.lineTo(endX, lampY + 16);
  screen.lineTo(lampX, lampY + 1);
  screen.fill();
}

function drawPlayerPick(x, y, isFlipped) {
  // Рисует полоску высотой в 1 пиксель и отражает её, если гном смотрит влево
  const line = (color, shiftX, shiftY, width) => {
    const lineX = isFlipped ? x + TILE - shiftX - width : x + shiftX;
    fillRect(color, lineX, y + shiftY, width, 1);
  };
  for (let i = 0; i < 5; i++) line('#b87436', 11 + i, 12 - i, 1); // ручка наискосок
  line('#d7dfee', 13, 6, 3); // железо
  line('#d7dfee', 16, 7, 1);
  line('#8d97ab', 17, 8, 1);
  line('#8d97ab', 17, 9, 1);
}

// Гном исчезает сверху вниз, под ним растёт лужа крови.
function drawDeadPlayer() {
  const player = game.player;
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const timePassed = CONFIG.deathTime - player.deathTimer;

  const poolWidth = Math.min(16, Math.floor(timePassed / 5));
  fillRect('#8a0a14', Math.round(player.x + 8 - poolWidth / 2), y + 15, poolWidth, 1);
  fillRect(
    '#c4101f',
    Math.round(player.x + 8 - poolWidth / 3),
    y + 14,
    Math.floor((poolWidth * 2) / 3),
    1,
  );

  const partLeft = (player.deathTimer - 30) / (CONFIG.deathTime - 30);
  const height = Math.max(0, Math.round(11 * partLeft));
  if (height > 0) {
    const top = TILE - height;
    screen.drawImage(sprites.gnome.normal, 0, top, TILE, height, x, y + top, TILE, height);
  }
  if (player.hat) drawSprite('helmet', player.hat.x, player.hat.y);
}

// ---------- Эффекты ----------

function drawBloodStains() {
  for (const stain of game.bloodStains) {
    screen.globalAlpha = Math.min(1, stain.life / 200); // старые пятна бледнеют
    fillRect(stain.color, stain.x, stain.y, 2, 2);
  }
  screen.globalAlpha = 1;
}

function drawParticles() {
  for (const particle of game.particles) {
    fillRect(particle.color, Math.trunc(particle.x), Math.trunc(particle.y), 2, 2);
  }
}

function drawExplosionFlash() {
  const flash = game.explosionFlash;
  if (!flash) return;
  screen.globalCompositeOperation = 'lighter'; // прибавляет свет к тому, что уже нарисовано
  screen.globalAlpha = flash.life / 16;
  screen.drawImage(GLOW_FIRE, flash.x - 44, flash.y - 44);
  screen.globalAlpha = 1;
  screen.globalCompositeOperation = 'source-over';
}

// Кольцо, которое расходится от гнома при заморозке.
function drawFreezeWave() {
  const wave = game.freezeWave;
  if (!wave) return;
  screen.strokeStyle = '#a8f4ff';
  screen.lineWidth = 3;
  screen.globalAlpha = 1 - wave.radius / (CONFIG.freezeRadius * TILE + 6);
  screen.beginPath();
  screen.arc(wave.x, wave.y, wave.radius, 0, 7);
  screen.stroke();
  screen.globalAlpha = 1;
}

// Крошечные цифры 3 на 5 пикселей для надписей «+300».
const DIGITS = {
  0: ['###', '# #', '# #', '# #', '###'],
  1: [' # ', '## ', ' # ', ' # ', '###'],
  2: ['###', '  #', '###', '#  ', '###'],
  3: ['###', '  #', '###', '  #', '###'],
  4: ['# #', '# #', '###', '  #', '  #'],
  5: ['###', '#  ', '###', '  #', '###'],
  6: ['###', '#  ', '###', '# #', '###'],
  7: ['###', '  #', '  #', ' # ', ' # '],
  8: ['###', '# #', '###', '# #', '###'],
  9: ['###', '# #', '###', '  #', '###'],
  '+': ['   ', ' # ', '###', ' # ', '   '],
};

function drawPointLabels() {
  for (const label of game.pointLabels) {
    let x = Math.round(label.x - label.text.length * 2);
    const y = Math.round(label.y);
    for (const char of label.text) {
      drawDigit(char, x, y);
      x += 4;
    }
  }
}

function drawDigit(char, x, y) {
  DIGITS[char].forEach((line, lineNumber) => {
    [...line].forEach((pixel, column) => {
      if (pixel === '#') fillRect('#fff', x + column, y + lineNumber, 1, 1);
    });
  });
}
