// Всё, что игра помнит прямо сейчас, и простые вопросы о поле.

import { BRICK, COLS, LADDER, ROPE, ROWS, STONE } from './util.js';

export const game = {
  // Что сейчас на экране: 'title', 'play', 'pause', 'shop' или 'over'
  mode: 'title',
  tick: 0, // счётчик кадров

  // Успехи игрока
  floor: 1,
  score: 0,
  gold: 0,
  lives: 3,
  dynamite: 3,
  freezes: 1,
  upgrades: {}, // например { magnet: 2 } значит «магнит второго уровня»
  shopOffer: null, // три улучшения, которые сейчас предлагает магазин

  // Поле
  grid: [], // клетки сейчас, с ямами от взрывов
  originalGrid: [], // клетки, какими они были до взрывов
  start: null, // клетка, где появляется гном
  exitCol: 0, // столбец, в котором откроется выход
  exitOpen: false,

  // Кто и что находится на поле
  player: null,
  enemies: [],
  respawns: [], // убитые враги, которые скоро вернутся
  items: [], // монеты, кристаллы и динамит
  bombs: [], // горящие шашки
  holes: [], // ямы от взрывов

  // Только для красоты
  particles: [],
  bloodStains: [],
  pointLabels: [], // всплывающие «+300»
  dimBricks: [], // тёмные кирпичи на заднем плане
  freezeWave: null,
  explosionFlash: null,
  shake: 0, // сколько кадров ещё трясти экран
  backgroundChanged: true, // стены изменились, их надо перерисовать
};

// Какие кнопки движения сейчас нажаты.
export const keys = { left: false, right: false, up: false, down: false };

export function releaseAllKeys() {
  keys.left = false;
  keys.right = false;
  keys.up = false;
  keys.down = false;
}

// Уровень купленного улучшения. 0 значит «не куплено».
export function upgradeLevel(id) {
  return game.upgrades[id] || 0;
}

// Поле хранится одним длинным списком. Это номер клетки в нём.
export function cellIndex(col, row) {
  return row * COLS + col;
}

// Что стоит в клетке.
export function tileAt(grid, col, row) {
  return grid[cellIndex(col, row)];
}

// Нельзя ли пройти сквозь клетку.
export function isSolid(col, row, grid = game.grid) {
  if (col < 0 || col >= COLS || row >= ROWS) return true;
  if (row < 0) {
    // Выше поля пройти можно только через открытый выход
    const isExit = game.exitOpen && col === game.exitCol;
    return !isExit;
  }
  const tile = tileAt(grid, col, row);
  return tile === BRICK || tile === STONE;
}

// Можно ли здесь лезть вверх и вниз.
export function isLadder(col, row, grid = game.grid) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
  const tile = tileAt(grid, col, row);
  return tile === LADDER || tile === ROPE;
}

// Сидит ли в этой клетке пойманный в яму гоблин. По его голове можно ходить.
export function isTrappedGoblinAt(col, row) {
  return game.enemies.some((enemy) => enemy.trapped > 0 && enemy.col === col && enemy.row === row);
}
