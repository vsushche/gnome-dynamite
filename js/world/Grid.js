// Клетки поля: где кирпич, где лестница, где пусто.

import { BRICK, COLS, EMPTY, LADDER, ROPE, ROWS, STONE } from '../core/constants.js';

export class Grid {
  #tiles; // поле хранится одним длинным списком, ряд за рядом

  // Столбец, где в потолке открыт выход. null значит «закрыт».
  exitCol = null;
  // Растёт при каждом изменении. По нему видно, что стены пора перерисовать.
  version = 0;

  constructor(tiles = new Uint8Array(COLS * ROWS)) {
    this.#tiles = tiles;
  }

  // Номер клетки в списке.
  static index(col, row) {
    return row * COLS + col;
  }

  copy() {
    return new Grid(this.#tiles.slice());
  }

  get(col, row) {
    return this.#tiles[Grid.index(col, row)];
  }

  set(col, row, tile) {
    this.#tiles[Grid.index(col, row)] = tile;
    this.version++;
  }

  isEmpty(col, row) {
    return this.get(col, row) === EMPTY;
  }

  // Нельзя ли пройти сквозь клетку.
  isSolid(col, row) {
    if (col < 0 || col >= COLS || row >= ROWS) return true;
    if (row < 0) return col !== this.exitCol; // выше поля можно попасть только через выход
    const tile = this.get(col, row);
    return tile === BRICK || tile === STONE;
  }

  // Можно ли здесь лезть вверх и вниз.
  isLadder(col, row) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
    const tile = this.get(col, row);
    return tile === LADDER || tile === ROPE;
  }

  // Все пустые клетки, где можно стоять на полу.
  findStandingCells() {
    const cells = [];
    for (let row = 1; row < ROWS - 1; row++) {
      for (let col = 1; col < COLS - 1; col++) {
        if (this.isEmpty(col, row) && this.isSolid(col, row + 1)) cells.push({ col, row });
      }
    }
    return cells;
  }

  // Куда можно попасть из клетки за один шаг.
  neighbors(col, row) {
    const below = { col, row: row + 1 };
    const isFalling =
      !this.isSolid(col, row + 1) && !this.isLadder(col, row + 1) && !this.isLadder(col, row);
    if (isFalling) return [below];

    const result = [];
    if (!this.isSolid(col - 1, row)) result.push({ col: col - 1, row });
    if (!this.isSolid(col + 1, row)) result.push({ col: col + 1, row });
    if (this.isLadder(col, row) && row > 0 && !this.isSolid(col, row - 1)) {
      result.push({ col, row: row - 1 });
    }
    if (!this.isSolid(col, row + 1)) result.push(below);
    return result;
  }
}
