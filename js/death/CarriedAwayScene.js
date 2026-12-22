// Гнома поймала летучая мышь: хватает его, уносит наверх и там доедает.

import { TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { clamp } from '../core/helpers.js';
import { PathFinder } from '../world/PathFinder.js';
import { DeathScene } from './DeathScene.js';
import { FlyingPiece } from './FlyingPiece.js';

const FLY_SPEED = 2;
const MAX_ROUTE = 17; // на сколько клеток мышь может унести, это чуть больше 2 секунд полёта
const GRIP = 7; // на столько пикселей мышь выше гнома
const MEAL_TIME = 55; // сколько кадров доедает
const END_PAUSE = 15; // и сколько ещё показываем пустое место

export class CarriedAwayScene extends DeathScene {
  kind = 'carriedAway';
  #bat;
  #route; // клетки, через которые мышь полетит
  #finalTime = 0; // сколько кадров прошло после полёта
  #fallingBody = null; // гном, если мышь погибла и выронила его

  constructor(player, bat, world) {
    super(player, bat, world);
    this.#bat = bat;
    this.body = { x: player.x, y: player.y }; // где сейчас висит гном
    this.#route = new PathFinder(world.grid).routeUp(player, MAX_ROUTE, (cell) => {
      // Не останавливаться в яме: она зарастёт и раздавит мышь
      return !world.originalGrid.isSolid(cell.col, cell.row);
    });
  }

  get isOver() {
    return this.#finalTime >= MEAL_TIME + END_PAUSE;
  }

  get isFlying() {
    return this.#route.length > 0;
  }

  // Какая часть гнома ещё не съедена: от 1 до 0.
  get partLeft() {
    if (this.#fallingBody) return 1;
    return Math.max(0, 1 - this.#finalTime / MEAL_TIME);
  }

  // Мышь занята гномом и сама никуда не летит.
  isEating(enemy) {
    return enemy === this.#bat;
  }

  isChewing(enemy) {
    return enemy === this.#bat && !this.isFlying;
  }

  act() {
    if (!this.world.enemies.includes(this.#bat)) {
      this.#fall();
      return;
    }
    this.#bat.animationTick += 1.5; // машет крыльями чаще обычного, ноша тяжёлая
    if (this.isFlying) this.#fly();
    else this.#eat();
    this.#bat.x = this.body.x;
    this.#bat.y = this.body.y - GRIP;
  }

  #fly() {
    const { body } = this;
    const [cell] = this.#route;
    const targetX = cell.col * TILE;
    const targetY = cell.row * TILE;
    if (targetX !== body.x) this.#bat.facing = Math.sign(targetX - body.x);
    body.x += clamp(targetX - body.x, -FLY_SPEED, FLY_SPEED);
    body.y += clamp(targetY - body.y, -FLY_SPEED, FLY_SPEED);

    if (this.timeLeft % 4 === 0) this.world.effects.addBlood(body.x + 8, body.y + 14, 1, 0.6);
    if (body.x === targetX && body.y === targetY) {
      this.#route.shift();
      this.#bat.standAt(cell); // чтобы потом полететь дальше отсюда
    }
  }

  #eat() {
    const isBiteTime = this.#finalTime < MEAL_TIME && this.#finalTime % 12 === 0;
    if (isBiteTime) {
      this.world.effects.addBlood(this.body.x + 8, this.body.y + 8, 12, 3.2);
      this.world.effects.shake(3);
      this.world.events.emit(EVENTS.playerBitten);
    }
    this.#finalTime++;
  }

  // Мышь подорвали или раздавили, пока она несла гнома. Он падает.
  #fall() {
    if (!this.#fallingBody) {
      this.#route = [];
      this.#finalTime = 0;
      this.#fallingBody = new FlyingPiece(this.world.grid, {
        x: this.body.x,
        y: this.body.y,
        width: TILE,
        height: TILE,
        speedX: 0,
        speedY: 0,
      });
    }
    this.#fallingBody.update();
    this.body = this.#fallingBody;
    this.#finalTime++;
  }
}
