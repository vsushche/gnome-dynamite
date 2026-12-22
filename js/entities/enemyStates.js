// Паттерн «Состояние» (State) для врагов.
//
// Враг в каждый момент что-то одно: появляется, ходит, сидит в яме или заморожен.
// Каждое состояние само решает, что делать врагу и когда перейти в следующее.

import { TILE } from '../core/constants.js';
import { CONFIG } from '../config.js';

// Только что появился: мигает и пока не опасен.
export class SpawningState {
  #timeLeft = CONFIG.spawnTime;

  update(enemy) {
    this.#timeLeft--;
    if (this.#timeLeft <= 0) enemy.state = new WalkingState();
  }
}

// Обычная жизнь: ходит от клетки к клетке.
export class WalkingState {
  update(enemy) {
    const hasArrived = enemy.moveToNextCell();
    if (hasArrived) enemy.arrive();
  }
}

// Сидит в яме: сначала сползает на дно, потом ждёт и вылезает.
export class TrappedState {
  #timeLeft = CONFIG.trappedTime;

  // Скоро вылезет и поэтому дёргается.
  get isStruggling() {
    return this.#timeLeft < 80;
  }

  update(enemy) {
    const bottomY = enemy.row * TILE;
    if (enemy.y < bottomY) {
      enemy.y = Math.min(bottomY, enemy.y + 2);
      return;
    }
    this.#timeLeft--;
    if (this.#timeLeft <= 0) {
      enemy.climbOutOfHole();
      enemy.state = new WalkingState();
    }
  }
}

// Во льду. Запоминает прежнее состояние, чтобы вернуться к нему, когда оттает.
export class FrozenState {
  #timeLeft;

  constructor(duration, previousState) {
    this.#timeLeft = duration;
    this.previousState = previousState;
  }

  // Лёд скоро растает и поэтому мигает.
  get isThawing() {
    return this.#timeLeft < 60;
  }

  update(enemy) {
    this.#timeLeft--;
    if (this.#timeLeft <= 0) enemy.state = this.previousState;
  }
}
