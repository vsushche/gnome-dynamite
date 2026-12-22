// Яма от взрыва. Через некоторое время зарастает и давит врага, который в ней сидит.

import { TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { CONFIG, POINTS } from '../config.js';
import { Entity } from './Entity.js';

export class Hole extends Entity {
  constructor(col, row) {
    super(col * TILE, row * TILE);
    this.col = col;
    this.row = row;
    this.timer = CONFIG.holeTime; // сколько кадров осталось до зарастания
  }

  get isClosed() {
    return this.timer <= 0;
  }

  // Скоро ли зарастёт. В это время яма мигает.
  get isClosing() {
    return this.timer < 90;
  }

  closeSoon() {
    this.timer = 1;
  }

  update(world) {
    this.timer--;
    if (this.timer > 0) return;

    if (!world.player.isDead && this.#contains(world.player)) {
      this.timer = 8; // гнома не давим, ждём, пока он выйдет
      return;
    }
    this.#close(world);
  }

  #close(world) {
    const { col, row } = this;
    world.grid.set(col, row, world.originalGrid.get(col, row));
    for (const enemy of world.enemies) {
      if (!this.#contains(enemy) || enemy.isSpawning || enemy.isBodiless) continue;
      world.killEnemy(enemy, POINTS.enemyCrushed);
      world.events.emit(EVENTS.enemyCrushed);
    }
  }

  #contains(entity) {
    return this.isNear(entity, 13, 14);
  }
}
