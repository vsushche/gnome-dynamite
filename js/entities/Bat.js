// Летучая мышь: летает где угодно, кроме стен. Чаще прямо, а иногда бросается к гному.

import { pickRandom, randInt } from '../core/helpers.js';
import { CONFIG, LEVEL_RULES } from '../config.js';
import { CarriedAwayScene } from '../death/CarriedAwayScene.js';
import { Enemy } from './Enemy.js';

const DIRECTIONS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export class Bat extends Enemy {
  kind = 'bat';
  deathScene = CarriedAwayScene;
  debrisColors = ['#b3202c', '#6e0f20'];
  catchReachUpDown = CONFIG.batCatchReachUpDown;
  #direction = { x: randInt(2) ? 1 : -1, y: 0 };

  // Мышь летает, поэтому начинает на клетку выше пола.
  static adjustStartCell({ col, row }, grid) {
    return grid.isSolid(col, row - 1) ? { col, row } : { col, row: row - 1 };
  }

  get speed() {
    return LEVEL_RULES.batSpeed(this.world.run.floor);
  }

  canSmell(player) {
    return this.distanceTo(player) < 56;
  }

  chooseNextCell() {
    const choices = this.#possibleDirections();
    if (choices.length === 0) return;

    const isAttacking = Math.random() < CONFIG.batAttackChance;
    this.#direction = isAttacking ? this.#attack(choices) : this.#wander(choices);
    this.goTo({ col: this.col + this.#direction.x, row: this.row + this.#direction.y });
  }

  // Куда можно лететь. Назад поворачивает, только если больше некуда.
  #possibleDirections() {
    const { grid } = this.world;
    const open = DIRECTIONS.filter(
      ({ x, y }) => this.row + y > 0 && !grid.isSolid(this.col + x, this.row + y),
    );
    const old = this.#direction;
    const withoutTurningBack = open.filter(({ x, y }) => x !== -old.x || y !== -old.y);
    return withoutTurningBack.length ? withoutTurningBack : open;
  }

  // Летит дальше прямо или сворачивает наугад.
  #wander(choices) {
    const old = this.#direction;
    const straight = choices.find(({ x, y }) => x === old.x && y === old.y);
    const keepsStraight = Math.random() < 0.75 && straight;
    return keepsStraight ? straight : pickRandom(choices);
  }

  // Выбирает направление, которое сильнее всего приближает к гному.
  #attack(choices) {
    const target = this.playerCell;
    const distanceAfter = ({ x, y }) =>
      Math.hypot(this.col + x - target.col, this.row + y - target.row);
    return choices.reduce((best, direction) =>
      distanceAfter(direction) < distanceAfter(best) ? direction : best,
    );
  }
}
