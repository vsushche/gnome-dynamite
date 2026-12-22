// Гоблин: ходит по полу и лестницам, ищет дорогу к гному и падает в ямы.

import { EVENTS } from '../core/EventBus.js';
import { pickRandom } from '../core/helpers.js';
import { CONFIG, LEVEL_RULES } from '../config.js';
import { Enemy } from './Enemy.js';
import { TrappedState } from './enemyStates.js';

const FALL_SPEED = 2.6;

export class Goblin extends Enemy {
  kind = 'goblin';
  debrisColors = ['#7d4bb0', '#a06fd6', '#4d2a78'];
  catchReachUpDown = CONFIG.goblinCatchReachUpDown;
  #ignoresHole = false; // только что вылез и не падает в ту же яму

  get speed() {
    const { originalGrid, run } = this.world;
    const isOnLadder =
      originalGrid.isLadder(this.col, this.row) ||
      originalGrid.isLadder(this.nextCol, this.nextRow);
    const isFalling = this.nextRow > this.row && !isOnLadder;
    return isFalling ? FALL_SPEED : LEVEL_RULES.goblinSpeed(run.floor);
  }

  canSmell(player) {
    return this.isNear(player, 48, 8);
  }

  chooseNextCell(previousCell) {
    const hasFallen = this.#fallIntoHole();
    if (hasFallen) return;
    const next = this.#stepToPlayer() || this.#randomStep(previousCell);
    if (next) this.goTo(next);
  }

  // Обычно идёт к гному кратчайшим путём, но иногда ошибается и возвращает null.
  // Чем глубже этаж, тем реже ошибки.
  #stepToPlayer() {
    const mistakeChance = LEVEL_RULES.goblinMistakeChance(this.world.run.floor);
    if (Math.random() <= mistakeChance) return null;
    return this.world.pathFinder.nextStep(this, this.playerCell);
  }

  #randomStep(previousCell) {
    const allSteps = this.world.originalGrid.neighbors(this.col, this.row);
    // По возможности не возвращаемся туда, откуда пришли
    const newSteps = allSteps.filter(
      ({ col, row }) => col !== previousCell.col || row !== previousCell.row,
    );
    return pickRandom(newSteps.length ? newSteps : allSteps);
  }

  // Если под ногами яма, падает в неё. Возвращает true, если упал.
  #fallIntoHole() {
    const rowBelow = this.row + 1;
    if (!this.world.hasHoleAt(this.col, rowBelow)) {
      this.#ignoresHole = false;
      return false;
    }
    if (this.#ignoresHole || this.world.hasTrappedEnemyAt(this.col, rowBelow)) return false;

    this.row = rowBelow;
    this.nextRow = rowBelow;
    this.state = new TrappedState();
    this.world.events.emit(EVENTS.enemyCrushed);
    return true;
  }

  climbOutOfHole() {
    this.nextCol = this.col;
    this.nextRow = this.row - 1;
    this.#ignoresHole = true;
  }
}
