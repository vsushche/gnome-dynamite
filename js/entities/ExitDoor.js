// Дверь на следующий этаж. Сначала закрыта на замок, а когда всё собрано, открывается.

import { TILE, TOP_FLOOR_ROW } from '../core/constants.js';
import { Entity } from './Entity.js';

const OPENING_TIME = 24; // сколько кадров падает замок и открывается дверь
const ENTERING_TIME = 45; // сколько кадров гном заходит внутрь

export class ExitDoor extends Entity {
  isOpen = false;
  isEntering = false; // гном сейчас заходит
  #openTime = 0;
  #enterTime = 0;

  constructor(col) {
    super(col * TILE, (TOP_FLOOR_ROW - 1) * TILE);
    this.col = col;
  }

  open() {
    this.isOpen = true;
  }

  // Насколько открылась: от 0 до 1.
  get openProgress() {
    return Math.min(1, this.#openTime / OPENING_TIME);
  }

  // Насколько гном зашёл: от 0 до 1.
  get enterProgress() {
    return Math.min(1, this.#enterTime / ENTERING_TIME);
  }

  get isEntered() {
    return this.#enterTime >= ENTERING_TIME;
  }

  update(player) {
    if (this.isOpen) this.#openTime++;
    if (this.isEntering) this.#enterTime++;
    else if (this.#canEnter(player)) this.isEntering = true;
  }

  #canEnter(player) {
    return this.openProgress === 1 && !player.isDead && this.isNear(player, 7, 4);
  }

  // Пол под дверью: его клетка и ничья больше.
  standsOn(col, row) {
    return row === TOP_FLOOR_ROW && col === this.col;
  }
}
