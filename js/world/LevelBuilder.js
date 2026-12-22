// Паттерн «Строитель» (Builder): собирает случайный этаж по шагам.
//
//   new LevelBuilder().addBorder().addFloors(3).addLadders().build()

import { BRICK, COLS, EMPTY, LADDER, ROPE, ROWS, STONE } from '../core/constants.js';
import { pickRandom, randInt } from '../core/helpers.js';
import { Grid } from './Grid.js';

const FLOOR_ROWS = [3, 6, 9, 12]; // строки, где лежат кирпичные полы

export class LevelBuilder {
  #grid = new Grid();

  build() {
    return this.#grid;
  }

  // Каменная рамка вокруг поля.
  addBorder() {
    for (let col = 0; col < COLS; col++) {
      this.#grid.set(col, 0, STONE);
      this.#grid.set(col, ROWS - 1, STONE);
    }
    for (let row = 0; row < ROWS; row++) {
      this.#grid.set(0, row, STONE);
      this.#grid.set(COLS - 1, row, STONE);
    }
    return this;
  }

  // Кирпичные полы. В каждом от одной до maxGaps дыр.
  addFloors(maxGaps) {
    for (const row of FLOOR_ROWS) {
      for (let col = 1; col < COLS - 1; col++) this.#grid.set(col, row, BRICK);
      const gapCount = maxGaps > 1 ? 1 + randInt(maxGaps) : 1;
      for (let i = 0; i < gapCount; i++) this.#addGap(row);
    }
    return this;
  }

  #addGap(row) {
    const width = 1 + randInt(2);
    const isAtWall = Math.random() < 0.2;
    let startCol;
    if (isAtWall) startCol = randInt(2) ? 1 : COLS - 1 - width;
    else startCol = 3 + randInt(COLS - 7);
    for (let n = 0; n < width; n++) this.#grid.set(startCol + n, row, EMPTY);
  }

  // На каждый кусок пола одна лестница, а на длинный две.
  addLadders() {
    for (const row of FLOOR_ROWS) {
      for (const piece of this.#findFloorPieces(row)) this.#addLaddersTo(piece, row);
    }
    return this;
  }

  #addLaddersTo(piece, row) {
    const length = piece.end - piece.start + 1;
    let laddersLeft = length > 12 ? 2 : 1;
    for (let attempt = 0; attempt < 40 && laddersLeft > 0; attempt++) {
      const col = piece.start + randInt(length);
      const isBrick = this.#grid.get(col, row) === BRICK;
      const hasFloorBelow = !this.#grid.isEmpty(col, row + 3);
      if (!isBrick || !hasFloorBelow || this.#hasLadderBeside(col, row)) continue;

      const tile = Math.random() < 0.22 ? ROPE : LADDER;
      for (let n = 0; n < 3; n++) this.#grid.set(col, row + n, tile);
      laddersLeft--;
    }
  }

  // Куски пола между дырами.
  #findFloorPieces(row) {
    const pieces = [];
    let start = 1;
    for (let col = 1; col < COLS; col++) {
      const isEnd = col === COLS - 1 || this.#grid.get(col, row) !== BRICK;
      if (!isEnd) continue;
      if (col > start) pieces.push({ start, end: col - 1 });
      start = col + 1;
    }
    return pieces;
  }

  #hasLadderBeside(col, row) {
    return this.#grid.isLadder(col - 1, row) || this.#grid.isLadder(col + 1, row);
  }

  // До двух столбиков, которые перегораживают дорогу.
  addPillars() {
    const count = randInt(3);
    for (let i = 0; i < count; i++) {
      const col = 3 + randInt(COLS - 6);
      const floorRow = pickRandom(FLOOR_ROWS) + 3;
      const standsOnFloor =
        !this.#grid.isEmpty(col, floorRow) && !this.#grid.isLadder(col, floorRow);
      const hasRoom =
        this.#grid.isEmpty(col, floorRow - 1) && this.#grid.isEmpty(col, floorRow - 2);
      if (!standsOnFloor || !hasRoom || this.#hasLadderBeside(col, floorRow - 1)) continue;
      this.#grid.set(col, floorRow - 1, BRICK);
      this.#grid.set(col, floorRow - 2, BRICK);
    }
    return this;
  }
}
