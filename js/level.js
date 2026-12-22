// Генерация этажа, проверка проходимости и поиск пути.

/* Граф проходимости: общий для проверки этажа и для погони гоблинов */
function neighbors(col, row, grid) {
  if (!isSolid(col, row + 1, grid) && !isLadder(col, row + 1, grid) && !isLadder(col, row, grid))
    return [[col, row + 1]];
  const result = [];
  if (!isSolid(col - 1, row, grid)) result.push([col - 1, row]);
  if (!isSolid(col + 1, row, grid)) result.push([col + 1, row]);
  if (isLadder(col, row, grid) && row > 0 && !isSolid(col, row - 1, grid))
    result.push([col, row - 1]);
  if (!isSolid(col, row + 1, grid)) result.push([col, row + 1]);
  return result;
}

function floodFill(grid, col, row, reverse) {
  const seen = new Uint8Array(COLS * ROWS),
    queue = [row * COLS + col];
  seen[queue[0]] = 1;
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    const nextCells = reverse
      ? reverse[cell]
      : neighbors(cell % COLS, (cell / COLS) | 0, grid).map(([a, b]) => b * COLS + a);
    for (const next of nextCells)
      if (!seen[next]) {
        seen[next] = 1;
        queue.push(next);
      }
  }
  return seen;
}

function nextStepTo(grid, col, row, targetCol, targetRow) {
  const from = new Int16Array(COLS * ROWS).fill(-1),
    queue = [row * COLS + col],
    goal = targetRow * COLS + targetCol;
  from[queue[0]] = queue[0];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (cell === goal) break;
    for (const [a, b] of neighbors(cell % COLS, (cell / COLS) | 0, grid)) {
      const next = b * COLS + a;
      if (from[next] < 0) {
        from[next] = cell;
        queue.push(next);
      }
    }
  }
  if (from[goal] < 0 || goal === queue[0]) return null;
  let cell = goal;
  while (from[cell] !== queue[0]) cell = from[cell];
  return [cell % COLS, (cell / COLS) | 0];
}

function carveLevel(floor, ease) {
  const grid = new Uint8Array(COLS * ROWS),
    set = (col, row, type) => (grid[row * COLS + col] = type);
  for (let col = 0; col < COLS; col++) {
    set(col, 0, STONE);
    set(col, 15, STONE);
  }
  for (let row = 0; row < ROWS; row++) {
    set(0, row, STONE);
    set(COLS - 1, row, STONE);
  }
  const floors = [3, 6, 9, 12];
  for (const row of floors) {
    for (let col = 1; col < COLS - 1; col++) set(col, row, BRICK);
    for (let count = ease ? 1 : 1 + randInt(3); count--;) {
      const width = 1 + randInt(2);
      let col = Math.random() < 0.2 ? (randInt(2) ? 1 : COLS - 1 - width) : 3 + randInt(COLS - 7);
      for (let i = 0; i < width; i++) set(col + i, row, 0);
    }
  }
  for (const row of floors) {
    let start = 1;
    const segments = [];
    for (let col = 1; col <= COLS - 1; col++)
      if (col === COLS - 1 || cellAt(grid, col, row) !== BRICK) {
        if (col - start > 0) segments.push([start, col - 1]);
        start = col + 1;
      }
    for (const [segStart, segEnd] of segments) {
      let count = segEnd - segStart > 11 ? 2 : 1;
      for (let tries = 0; count && tries < 40; tries++) {
        const col = segStart + randInt(segEnd - segStart + 1);
        if (
          cellAt(grid, col, row) !== BRICK ||
          !cellAt(grid, col, row + 3) ||
          isLadder(col - 1, row, grid) ||
          isLadder(col + 1, row, grid)
        )
          continue;
        const type = Math.random() < 0.22 ? ROPE : LADDER;
        for (let i = 0; i < 3; i++) set(col, row + i, type);
        count--;
      }
    }
  }
  if (floor > 1 && !ease)
    for (let count = randInt(3); count--;) {
      const col = 3 + randInt(COLS - 6),
        row = pickRandom(floors) + 3;
      if (
        cellAt(grid, col, row) &&
        !isLadder(col, row, grid) &&
        !cellAt(grid, col, row - 1) &&
        !cellAt(grid, col, row - 2) &&
        !isLadder(col - 1, row - 1, grid) &&
        !isLadder(col + 1, row - 1, grid)
      ) {
        set(col, row - 1, BRICK);
        set(col, row - 2, BRICK);
      }
    }
  return grid;
}

function standingCells(grid) {
  const cells = [];
  for (let row = 1; row < 15; row++)
    for (let col = 1; col < COLS - 1; col++)
      if (!cellAt(grid, col, row) && isSolid(col, row + 1, grid)) cells.push([col, row]);
  return cells;
}

function isLevelFair(grid, cells, spawn) {
  const fromSpawn = floodFill(grid, spawn[0], spawn[1]);
  if (!cells.every(([col, row]) => fromSpawn[row * COLS + col])) return false;
  const reverse = Array.from({ length: COLS * ROWS }, () => []);
  for (let cell = 0; cell < COLS * ROWS; cell++)
    if (!isSolid(cell % COLS, (cell / COLS) | 0, grid))
      for (const [col, row] of neighbors(cell % COLS, (cell / COLS) | 0, grid))
        reverse[row * COLS + col].push(cell);
  const toSpawn = floodFill(grid, spawn[0], spawn[1], reverse);
  return cells.every(([col, row]) => toSpawn[row * COLS + col]);
}

function makeLevel() {
  const floor = game.floor;
  let grid, cells, spawn;
  game.exitOpen = false;
  for (let i = 0; ; i++) {
    grid = carveLevel(floor, i > 150);
    cells = standingCells(grid);
    const bottomCells = cells.filter((a) => a[1] === 14),
      topCells = cells.filter(
        ([col, row]) => row === 2 && col > 1 && col < COLS - 2 && !cellAt(grid, col, 1),
      );
    if (!bottomCells.length || !topCells.length) continue;
    spawn = pickRandom(bottomCells);
    game.exitCol = pickRandom(topCells)[0];
    if (isLevelFair(grid, cells, spawn)) break;
  }
  game.baseGrid = grid;
  game.grid = grid.slice();
  game.holes = [];
  game.bombs = [];
  game.splats = [];
  game.particles = [];
  game.texts = [];
  game.items = [];
  game.enemies = [];
  game.shake = 0;
  game.bgDirty = true;
  game.bgTiles = Array.from({ length: COLS * ROWS }, () => Math.random() < 0.2);
  game.spawn = spawn;
  const used = new Set([spawn[1] * COLS + spawn[0]]),
    free = () => cells.filter(([col, row]) => !used.has(row * COLS + col));
  const put = (col, row, k) => {
    used.add(row * COLS + col);
    game.items.push({ kind: k, x: col * TILE, y: row * TILE, phase: randInt(60) });
  };
  const rows = [2, 5, 8, 11, 14];
  let count = CFG.crystals(floor),
    rowIndex = randInt(5);
  while (count--) {
    const candidates = free().filter((a) => a[1] === rows[rowIndex % 5]);
    rowIndex += 2;
    const s = pickRandom(candidates.length ? candidates : free());
    put(...s, 'cry');
  }
  count = CFG.packs(floor);
  while (count--) put(...pickRandom(free()), 'dyn');
  count = CFG.coins(floor);
  rowIndex = 0;
  while (count > 0) {
    const candidates = free().filter((a) => a[1] === rows[rowIndex % 5]);
    rowIndex++;
    if (!candidates.length) {
      if (!free().length) break;
      continue;
    }
    let [col, row] = pickRandom(candidates);
    for (let i = 0, m = 2 + randInt(3); i < m && count > 0; i++, col++) {
      if (used.has(row * COLS + col) || cellAt(grid, col, row) || !isSolid(col, row + 1, grid))
        break;
      put(col, row, i % 3 === 1 ? 'small' : 'coin');
      count--;
    }
  }
  game.player = {
    x: spawn[0] * TILE,
    y: spawn[1] * TILE,
    facing: 1,
    animTick: 0,
    invulnerable: 120,
    deathTimer: 0,
    climbing: false,
    moving: false,
  };
  for (let i = CFG.goblins(floor); i--;) game.enemies.push(spawnEnemy('gob', cells));
  for (let i = CFG.bats(floor); i--;) game.enemies.push(spawnEnemy('bat', cells));
  updateHud();
}
