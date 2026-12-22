// Общее состояние игры и проверки клеток.

const game = {
  mode: 'title',
  tick: 0,
  floor: 1,
  score: 0,
  gold: 0,
  lives: 3,
  dynamite: 3,
  freezes: 1,
  upgrades: {},
  grid: [],
  baseGrid: [],
  items: [],
  enemies: [],
  bombs: [],
  holes: [],
  particles: [],
  texts: [],
  player: null,
  exitCol: 0,
  exitOpen: false,
  shake: 0,
  bgDirty: true,
};
const upgradeLevel = (id) => game.upgrades[id] || 0,
  cellAt = (grid, col, row) => grid[row * COLS + col];

function isSolid(col, row, grid = game.grid) {
  if (col < 0 || col >= COLS || row >= ROWS) return true;
  if (row < 0) return !(game.exitOpen && col === game.exitCol);
  const tile = cellAt(grid, col, row);
  return tile === BRICK || tile === STONE;
}

function isLadder(col, row, grid = game.grid) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
  const tile = cellAt(grid, col, row);
  return tile === LADDER || tile === ROPE;
}

const keys = { left: 0, right: 0, up: 0, down: 0 };
