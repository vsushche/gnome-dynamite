// Горящая шашка динамита.

import { BRICK, COLS, EMPTY, TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { CONFIG } from '../config.js';
import { Entity } from './Entity.js';
import { Hole } from './Hole.js';

export class Bomb extends Entity {
  constructor(col, row) {
    super(col * TILE, row * TILE);
    this.col = col;
    this.row = row;
    this.fuse = CONFIG.fuseTime; // сколько кадров осталось гореть
  }

  get isExploded() {
    return this.fuse <= 0;
  }

  update(world) {
    this.fuse--;
    if (this.isExploded) this.#explode(world);
  }

  #explode(world) {
    world.events.emit(EVENTS.explosion);
    world.effects.addExplosionFlash(this.x + 8, this.y + 8);
    this.#breakBricks(world);
    world.effects.addFire(this.x + 8, this.y + 8);
    this.#hurtEveryone(world);
  }

  #breakBricks(world) {
    // Пол под шашкой, а с улучшением ещё и по сторонам
    const width = world.run.abilities.extraBlastWidth;
    for (let shift = -width; shift <= width; shift++) {
      this.#breakBrick(world, this.col + shift, this.row + 1);
    }
    // Столбики слева и справа
    for (const shift of [-1, 1]) {
      this.#breakBrick(world, this.col + shift, this.row);
      this.#breakBrick(world, this.col + shift, this.row - 1);
    }
  }

  // Превращает кирпич в яму, которая потом зарастёт.
  #breakBrick(world, col, row) {
    const isInside = col >= 1 && col <= COLS - 2 && row >= 1 && row <= 14;
    if (!isInside || world.grid.get(col, row) !== BRICK) return;
    // Пол под открытым выходом не ломаем, иначе к нему не подойти
    if (world.isExitOpen && row === 3 && col === world.exitCol) return;

    world.grid.set(col, row, EMPTY);
    world.holes.push(new Hole(col, row));
    world.effects.addBrickDebris(col, row, world.run.floor);
  }

  #hurtEveryone(world) {
    const { abilities } = world.run;
    const reachSide = abilities.blastReachSide * TILE;
    const reachUpDown = CONFIG.blastReachUpDown * TILE;
    const reachUpDownPlayer = CONFIG.blastReachUpDownPlayer * TILE;

    for (const enemy of world.enemies) {
      if (!this.isNear(enemy, reachSide, reachUpDown) || enemy.isSpawning) continue;
      world.killEnemy(enemy, enemy.isFrozen ? 500 : 300); // за ледяного дают больше
    }
    const isPlayerNear = this.isNear(world.player, reachSide, reachUpDownPlayer);
    if (isPlayerNear && !abilities.isBlastProof) world.player.die();
  }
}
