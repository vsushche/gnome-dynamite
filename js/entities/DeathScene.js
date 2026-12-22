// Сцена гибели: враги сбегаются и грызут гнома, летит кровь, отскакивает каска.

import { TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { clamp } from '../core/helpers.js';
import { CONFIG } from '../config.js';

export class DeathScene {
  #player;
  #killer;
  #world;
  #eaters = new Set(); // враги, которые сейчас едят
  #timeLeft = CONFIG.deathTime;

  constructor(player, killer, world) {
    this.#player = player;
    this.#killer = killer;
    this.#world = world;

    world.events.emit(EVENTS.playerCaught, killer);
    world.effects.shake(10);
    world.effects.addBlood(player.centerX, player.centerY, 36, 4.2);
    this.hat = new FlyingHat(player.x + 3, player.y, world.grid);
  }

  get isOver() {
    return this.#timeLeft <= 0;
  }

  get timePassed() {
    return CONFIG.deathTime - this.#timeLeft;
  }

  // Какая часть гнома ещё не съедена: от 1 до 0.
  get partLeft() {
    return Math.max(0, (this.#timeLeft - 30) / (CONFIG.deathTime - 30));
  }

  isEating(enemy) {
    return this.#eaters.has(enemy);
  }

  update() {
    this.#eaters = new Set(this.#world.enemies.filter((enemy) => this.#isNearFood(enemy)));
    for (const enemy of this.#eaters) this.#moveToFood(enemy);

    const isBiteTime = this.#timeLeft > 30 && this.#timeLeft % 12 === 0;
    if (isBiteTime) this.#bite();

    this.hat.update();
    this.#timeLeft--;
  }

  // Достаточно ли враг близко, чтобы прибежать на обед.
  #isNearFood(enemy) {
    if (!enemy.isActive) return false;
    return enemy === this.#killer || enemy.canSmell(this.#player);
  }

  #moveToFood(enemy) {
    const player = this.#player;
    // Главный обидчик садится прямо на гнома, остальные рядом
    let shift = 0;
    if (enemy !== this.#killer) shift = enemy.x < player.x ? -6 : 6;
    enemy.x += clamp(player.x + shift - enemy.x, -1.4, 1.4);
    enemy.y += clamp(player.y - enemy.y, -1.4, 1.4);
  }

  #bite() {
    this.#world.effects.addBlood(this.#player.centerX, this.#player.y + 10, 12, 3.2);
    this.#world.effects.shake(3);
    this.#world.events.emit(EVENTS.playerBitten);
  }
}

// Каска летит, отскакивает от пола и от стен.
class FlyingHat {
  #grid;
  #speedX;
  #speedY = -3.6;

  constructor(x, y, grid) {
    this.x = x;
    this.y = y;
    this.#grid = grid;
    const direction = Math.random() < 0.5 ? -1 : 1;
    this.#speedX = direction * (0.8 + Math.random());
  }

  update() {
    this.#moveDown();
    this.#moveSideways();
  }

  #moveDown() {
    this.#speedY = Math.min(4, this.#speedY + 0.18);
    const nextY = this.y + this.#speedY;
    const col = Math.floor((this.x + 5) / TILE);
    const bottomRow = Math.floor((nextY + 5) / TILE);
    const hitsFloor = this.#speedY > 0 && this.#grid.isSolid(col, bottomRow);
    if (!hitsFloor) {
      this.y = nextY;
      return;
    }
    this.y = bottomRow * TILE - 5;
    this.#speedY = this.#speedY > 1.2 ? -this.#speedY * 0.35 : 0;
    this.#speedX *= 0.6;
  }

  #moveSideways() {
    const nextCol = Math.floor((this.x + 5 + this.#speedX * 3) / TILE);
    const row = Math.floor((this.y + 2) / TILE);
    if (this.#grid.isSolid(nextCol, row)) this.#speedX *= -0.5;
    else this.x += this.#speedX;
  }
}
