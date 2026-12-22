// Паттерн «Фабрика» (Factory): создаёт врагов по названию.
//
// Чтобы добавить нового врага, напишите для него класс и допишите его в ENEMY_CLASSES.

import { TILE } from '../core/constants.js';
import { pickRandom } from '../core/helpers.js';
import { CONFIG } from '../config.js';
import { Bat } from './Bat.js';
import { Ghost } from './Ghost.js';
import { Goblin } from './Goblin.js';

const ENEMY_CLASSES = { goblin: Goblin, bat: Bat, ghost: Ghost };

export class EnemySpawner {
  #world;
  #queue = []; // убитые враги, которые скоро вернутся

  constructor(world) {
    this.#world = world;
  }

  spawn(kind) {
    const EnemyClass = ENEMY_CLASSES[kind];
    const cell = EnemyClass.adjustStartCell(this.#chooseCell(), this.#world.grid);
    this.#world.enemies.push(new EnemyClass(this.#world, cell));
  }

  spawnLater(kind) {
    this.#queue.push({ kind, timer: CONFIG.respawnTime });
  }

  update() {
    for (const waiting of this.#queue) {
      waiting.timer--;
      if (waiting.timer <= 0) this.spawn(waiting.kind);
    }
    this.#queue = this.#queue.filter((waiting) => waiting.timer > 0);
  }

  // Враг появляется подальше от гнома и по возможности наверху.
  #chooseCell() {
    const { standingCells, player } = this.#world;
    const farCells = standingCells.filter(({ col, row }) => {
      const distanceX = Math.abs(col * TILE - player.x);
      const distanceY = Math.abs(row * TILE - player.y);
      return distanceX + distanceY * 1.5 > 150;
    });
    const highCells = farCells.filter((cell) => cell.row < 9);
    if (highCells.length) return pickRandom(highCells);
    if (farCells.length) return pickRandom(farCells);
    return pickRandom(standingCells);
  }
}
