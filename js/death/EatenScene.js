// Гнома поймал враг: монстры сбегаются и грызут его.

import { EVENTS } from '../core/EventBus.js';
import { clamp } from '../core/helpers.js';
import { CONFIG } from '../config.js';
import { DeathScene } from './DeathScene.js';

export class EatenScene extends DeathScene {
  kind = 'eaten';
  #killer;
  #eaters = new Set(); // враги, которые сейчас едят

  constructor(player, killer, world) {
    super(player, killer, world);
    this.#killer = killer;
  }

  splash() {
    this.world.effects.shake(10);
    this.world.effects.addBlood(this.player.centerX, this.player.centerY, 36, 4.2);
  }

  // Какая часть гнома ещё не съедена: от 1 до 0.
  get partLeft() {
    return Math.max(0, (this.timeLeft - 30) / (CONFIG.deathTime - 30));
  }

  isEating(enemy) {
    return this.#eaters.has(enemy);
  }

  act() {
    this.#eaters = new Set(this.world.enemies.filter((enemy) => this.#isNearFood(enemy)));
    for (const enemy of this.#eaters) this.#moveToFood(enemy);

    const isBiteTime = this.timeLeft > 30 && this.timeLeft % 12 === 0;
    if (isBiteTime) this.#bite();
  }

  // Достаточно ли враг близко, чтобы прибежать на обед.
  #isNearFood(enemy) {
    if (!enemy.isActive) return false;
    return enemy === this.#killer || enemy.canSmell(this.player);
  }

  #moveToFood(enemy) {
    const { player } = this;
    // Главный обидчик садится прямо на гнома, остальные рядом
    let shift = 0;
    if (enemy !== this.#killer) shift = enemy.x < player.x ? -6 : 6;
    enemy.x += clamp(player.x + shift - enemy.x, -1.4, 1.4);
    enemy.y += clamp(player.y - enemy.y, -1.4, 1.4);
  }

  #bite() {
    this.world.effects.addBlood(this.player.centerX, this.player.y + 10, 12, 3.2);
    this.world.effects.shake(3);
    this.world.events.emit(EVENTS.playerBitten);
  }
}
