// Создание случайного этажа и поиск пути по нему.
//
// Клетка в этом файле записывается так: { col: столбец, row: строка }.

import {
  BRICK,
  COLS,
  EMPTY,
  LADDER,
  ROPE,
  ROWS,
  STONE,
  TILE,
  pickRandom,
  randInt,
} from './util.js';
import { LEVEL_RULES } from './config.js';
import { cellIndex, game, isLadder, isSolid, tileAt } from './state.js';
import { createEnemy } from './enemies.js';
import { createPlayer } from './player.js';
import { updateHud } from './hud.js';

const FLOOR_ROWS = [3, 6, 9, 12]; // строки, где лежат кирпичные полы
const WALK_ROWS = [2, 5, 8, 11, 14]; // строки, по которым ходят

// ---------- Создание этажа ----------

// Создаёт новый этаж: стены, предметы, гнома и врагов.
export function makeLevel() {
  const level = findFairLevel();

  game.originalGrid = level.grid;
  game.grid = level.grid.slice();
  game.start = level.start;
  game.exitCol = level.exitCol;
  game.exitOpen = false;

  game.items = [];
  game.enemies = [];
  game.bombs = [];
  game.holes = [];
  game.particles = [];
  game.bloodStains = [];
  game.pointLabels = [];
  game.shake = 0;
  game.dimBricks = Array.from(level.grid, () => Math.random() < 0.2);
  game.backgroundChanged = true;

  placeItems(level.grid, level.cells, level.start);
  game.player = createPlayer(level.start);
  for (let i = 0; i < LEVEL_RULES.goblins(game.floor); i++) {
    game.enemies.push(createEnemy('goblin', level.cells));
  }
  for (let i = 0; i < LEVEL_RULES.bats(game.floor); i++) {
    game.enemies.push(createEnemy('bat', level.cells));
  }
  updateHud();
}

// Строит случайные этажи, пока не получится такой, который можно пройти.
function findFairLevel() {
  game.exitOpen = false;
  for (let attempt = 0; ; attempt++) {
    // Если долго не везёт, строим этаж попроще
    const grid = buildGrid(attempt > 150);
    const cells = findStandingCells(grid);
    const startCells = cells.filter((cell) => cell.row === 14);
    const exitCells = cells.filter(
      ({ col, row }) => row === 2 && col > 1 && col < COLS - 2 && tileAt(grid, col, 1) === EMPTY,
    );
    if (startCells.length === 0 || exitCells.length === 0) continue;

    const start = pickRandom(startCells);
    const exitCol = pickRandom(exitCells).col;
    if (canReachEverything(grid, cells, start)) return { grid, cells, start, exitCol };
  }
}

// Строит клетки этажа: края, полы с дырами, лестницы и столбики.
function buildGrid(isSimple) {
  const grid = new Uint8Array(COLS * ROWS);
  buildBorder(grid);
  for (const row of FLOOR_ROWS) buildFloor(grid, row, isSimple);
  for (const row of FLOOR_ROWS) addLadders(grid, row);
  if (game.floor > 1 && !isSimple) addPillars(grid);
  return grid;
}

function setTile(grid, col, row, tile) {
  grid[cellIndex(col, row)] = tile;
}

function buildBorder(grid) {
  for (let col = 0; col < COLS; col++) {
    setTile(grid, col, 0, STONE);
    setTile(grid, col, ROWS - 1, STONE);
  }
  for (let row = 0; row < ROWS; row++) {
    setTile(grid, 0, row, STONE);
    setTile(grid, COLS - 1, row, STONE);
  }
}

// Кладёт кирпичный пол и пробивает в нём от одной до трёх дыр.
function buildFloor(grid, row, isSimple) {
  for (let col = 1; col < COLS - 1; col++) setTile(grid, col, row, BRICK);

  const gapCount = isSimple ? 1 : 1 + randInt(3);
  for (let i = 0; i < gapCount; i++) {
    const width = 1 + randInt(2);
    const isAtWall = Math.random() < 0.2;
    let startCol;
    if (isAtWall) startCol = randInt(2) ? 1 : COLS - 1 - width;
    else startCol = 3 + randInt(COLS - 7);
    for (let n = 0; n < width; n++) setTile(grid, startCol + n, row, EMPTY);
  }
}

// Ставит на каждый кусок пола одну лестницу, а на длинный две.
function addLadders(grid, row) {
  for (const piece of findFloorPieces(grid, row)) {
    const length = piece.end - piece.start + 1;
    let laddersLeft = length > 12 ? 2 : 1;
    for (let attempt = 0; attempt < 40 && laddersLeft > 0; attempt++) {
      const col = piece.start + randInt(length);
      const hasFloorBelow = tileAt(grid, col, row + 3) !== EMPTY;
      const hasLadderNearby = isLadder(col - 1, row, grid) || isLadder(col + 1, row, grid);
      if (tileAt(grid, col, row) !== BRICK || !hasFloorBelow || hasLadderNearby) continue;

      const tile = Math.random() < 0.22 ? ROPE : LADDER;
      for (let n = 0; n < 3; n++) setTile(grid, col, row + n, tile);
      laddersLeft--;
    }
  }
}

// Находит куски пола между дырами.
function findFloorPieces(grid, row) {
  const pieces = [];
  let start = 1;
  for (let col = 1; col < COLS; col++) {
    const isEnd = col === COLS - 1 || tileAt(grid, col, row) !== BRICK;
    if (!isEnd) continue;
    if (col - start > 0) pieces.push({ start, end: col - 1 });
    start = col + 1;
  }
  return pieces;
}

// Ставит кое-где столбики, которые перегораживают дорогу.
function addPillars(grid) {
  const count = randInt(3);
  for (let i = 0; i < count; i++) {
    const col = 3 + randInt(COLS - 6);
    const row = pickRandom(FLOOR_ROWS) + 3;
    const standsOnFloor = tileAt(grid, col, row) !== EMPTY && !isLadder(col, row, grid);
    const hasRoom = tileAt(grid, col, row - 1) === EMPTY && tileAt(grid, col, row - 2) === EMPTY;
    const hasLadderNearby = isLadder(col - 1, row - 1, grid) || isLadder(col + 1, row - 1, grid);
    if (standsOnFloor && hasRoom && !hasLadderNearby) {
      setTile(grid, col, row - 1, BRICK);
      setTile(grid, col, row - 2, BRICK);
    }
  }
}

// Все пустые клетки, где можно стоять на полу.
export function findStandingCells(grid) {
  const cells = [];
  for (let row = 1; row < ROWS - 1; row++) {
    for (let col = 1; col < COLS - 1; col++) {
      const isEmpty = tileAt(grid, col, row) === EMPTY;
      if (isEmpty && isSolid(col, row + 1, grid)) cells.push({ col, row });
    }
  }
  return cells;
}

// ---------- Предметы ----------

function placeItems(grid, cells, start) {
  const taken = new Set([cellIndex(start.col, start.row)]);
  const isTaken = (cell) => taken.has(cellIndex(cell.col, cell.row));
  const freeCells = () => cells.filter((cell) => !isTaken(cell));
  const freeCellsInRow = (row) => freeCells().filter((cell) => cell.row === row);

  const place = (kind, cell) => {
    taken.add(cellIndex(cell.col, cell.row));
    game.items.push({
      kind,
      x: cell.col * TILE,
      y: cell.row * TILE,
      animationShift: randInt(60), // чтобы предметы крутились не в такт
    });
  };

  // Кристаллы раскидываем по разным ярусам
  let rowNumber = randInt(5);
  for (let i = 0; i < LEVEL_RULES.crystals(game.floor); i++) {
    const inRow = freeCellsInRow(WALK_ROWS[rowNumber % 5]);
    rowNumber += 2;
    place('crystal', pickRandom(inRow.length ? inRow : freeCells()));
  }

  for (let i = 0; i < LEVEL_RULES.dynamite(game.floor); i++) {
    place('dynamite', pickRandom(freeCells()));
  }

  // Монеты кладём дорожками по 2-4 штуки, ярус за ярусом
  let coinsLeft = LEVEL_RULES.coins(game.floor);
  rowNumber = 0;
  while (coinsLeft > 0 && freeCells().length > 0) {
    const inRow = freeCellsInRow(WALK_ROWS[rowNumber % 5]);
    rowNumber++;
    if (inRow.length === 0) continue;

    const first = pickRandom(inRow);
    const trailLength = 2 + randInt(3);
    for (let i = 0; i < trailLength && coinsLeft > 0; i++) {
      const cell = { col: first.col + i, row: first.row };
      const canStand =
        tileAt(grid, cell.col, cell.row) === EMPTY && isSolid(cell.col, cell.row + 1, grid);
      if (isTaken(cell) || !canStand) break;
      place(i % 3 === 1 ? 'smallCoin' : 'coin', cell);
      coinsLeft--;
    }
  }
}

// ---------- Поиск пути ----------

// Куда можно попасть из клетки за один шаг.
export function neighbors(col, row, grid) {
  const below = { col, row: row + 1 };
  const isFalling =
    !isSolid(col, row + 1, grid) && !isLadder(col, row + 1, grid) && !isLadder(col, row, grid);
  if (isFalling) return [below];

  const result = [];
  if (!isSolid(col - 1, row, grid)) result.push({ col: col - 1, row });
  if (!isSolid(col + 1, row, grid)) result.push({ col: col + 1, row });
  if (isLadder(col, row, grid) && row > 0 && !isSolid(col, row - 1, grid)) {
    result.push({ col, row: row - 1 });
  }
  if (!isSolid(col, row + 1, grid)) result.push(below);
  return result;
}

// Проверяет, что из начала можно дойти до любой клетки и вернуться обратно.
// Так игрок никогда не застрянет.
function canReachEverything(grid, cells, start) {
  const stepsForward = []; // куда можно шагнуть из клетки
  const stepsBack = []; // откуда можно шагнуть в клетку
  for (let i = 0; i < COLS * ROWS; i++) {
    stepsForward.push([]);
    stepsBack.push([]);
  }
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (isSolid(col, row, grid)) continue;
      const from = cellIndex(col, row);
      for (const cell of neighbors(col, row, grid)) {
        const to = cellIndex(cell.col, cell.row);
        stepsForward[from].push(to);
        stepsBack[to].push(from);
      }
    }
  }

  const startIndex = cellIndex(start.col, start.row);
  const canGetTo = findConnected(startIndex, stepsForward);
  const canReturnFrom = findConnected(startIndex, stepsBack);
  return cells.every(({ col, row }) => {
    const index = cellIndex(col, row);
    return canGetTo.has(index) && canReturnFrom.has(index);
  });
}

// Обходит клетки шаг за шагом и собирает все, до которых дошёл.
function findConnected(startIndex, steps) {
  const visited = new Set([startIndex]);
  // Новые клетки добавляются в Set прямо во время обхода, и цикл дойдёт и до них
  for (const index of visited) {
    for (const next of steps[index]) visited.add(next);
  }
  return visited;
}

// Кратчайший путь: возвращает первый шаг к цели или null, если пути нет.
export function nextStepTo(grid, start, target) {
  const startIndex = cellIndex(start.col, start.row);
  const targetIndex = cellIndex(target.col, target.row);
  if (startIndex === targetIndex) return null;

  // Расходимся от начала во все стороны и запоминаем, откуда пришли в каждую клетку
  const cameFrom = new Map([[startIndex, null]]);
  const queue = [start];
  for (const cell of queue) {
    if (cellIndex(cell.col, cell.row) === targetIndex) break;
    for (const next of neighbors(cell.col, cell.row, grid)) {
      const nextIndex = cellIndex(next.col, next.row);
      if (cameFrom.has(nextIndex)) continue;
      cameFrom.set(nextIndex, cell);
      queue.push(next);
    }
  }
  if (!cameFrom.has(targetIndex)) return null;

  // Идём от цели назад, пока не окажемся в одном шаге от начала
  let step = target;
  while (true) {
    const previous = cameFrom.get(cellIndex(step.col, step.row));
    if (cellIndex(previous.col, previous.row) === startIndex) return step;
    step = previous;
  }
}
