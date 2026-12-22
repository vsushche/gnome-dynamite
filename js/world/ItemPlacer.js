// Раскладывает по этажу монеты, кристаллы и динамит.

import { TOP_FLOOR_ROW } from '../core/constants.js';
import { LEVEL_RULES } from '../config.js';
import { pickRandom, randInt } from '../core/helpers.js';
import { BigCoin, Crystal, DynamitePack, SmallCoin } from '../entities/items.js';
import { Grid } from './Grid.js';

const WALK_ROWS = [2, 5, 8, 11, 14]; // строки, по которым ходят

export class ItemPlacer {
  #world;
  #takenCells = new Set();

  constructor(world) {
    this.#world = world;
    this.#markTaken(world.start); // под ногами у гнома ничего не кладём
    this.#markTaken({ col: world.door.col, row: TOP_FLOOR_ROW - 1 }); // и дверь не загораживаем
  }

  placeAll() {
    const { floor } = this.#world.run;
    this.#placeCrystals(LEVEL_RULES.crystals(floor));
    this.#placeDynamite(LEVEL_RULES.dynamite(floor));
    this.#placeCoins(LEVEL_RULES.coins(floor));
  }

  // Кристаллы раскидываем по разным ярусам.
  #placeCrystals(count) {
    let rowNumber = randInt(WALK_ROWS.length);
    for (let i = 0; i < count; i++) {
      const cellsInRow = this.#freeCellsInRow(rowNumber);
      this.#place(Crystal, pickRandom(cellsInRow.length ? cellsInRow : this.#freeCells()));
      rowNumber += 2;
    }
  }

  #placeDynamite(count) {
    for (let i = 0; i < count; i++) this.#place(DynamitePack, pickRandom(this.#freeCells()));
  }

  // Монеты кладём дорожками по 2-4 штуки, ярус за ярусом.
  #placeCoins(count) {
    let coinsLeft = count;
    let rowNumber = 0;
    while (coinsLeft > 0 && this.#freeCells().length > 0) {
      const cellsInRow = this.#freeCellsInRow(rowNumber);
      rowNumber++;
      if (cellsInRow.length > 0) coinsLeft -= this.#placeCoinTrail(cellsInRow, coinsLeft);
    }
  }

  // Возвращает, сколько монет положено.
  #placeCoinTrail(cellsInRow, maxCoins) {
    const first = pickRandom(cellsInRow);
    const length = Math.min(2 + randInt(3), maxCoins);
    for (let i = 0; i < length; i++) {
      const cell = { col: first.col + i, row: first.row };
      if (!this.#isFree(cell)) return i;
      this.#place(i % 3 === 1 ? SmallCoin : BigCoin, cell);
    }
    return length;
  }

  #place(ItemClass, cell) {
    this.#markTaken(cell);
    this.#world.items.push(new ItemClass(cell));
  }

  #markTaken(cell) {
    this.#takenCells.add(Grid.index(cell.col, cell.row));
  }

  #isFree({ col, row }) {
    const { grid } = this.#world;
    const canStand = grid.isEmpty(col, row) && grid.isSolid(col, row + 1);
    return canStand && !this.#takenCells.has(Grid.index(col, row));
  }

  #freeCells() {
    return this.#world.standingCells.filter((cell) => this.#isFree(cell));
  }

  #freeCellsInRow(rowNumber) {
    const row = WALK_ROWS[rowNumber % WALK_ROWS.length];
    return this.#freeCells().filter((cell) => cell.row === row);
  }
}
