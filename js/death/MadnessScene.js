// Гнома коснулось привидение, и он сошёл с ума: бродит туда-сюда, хохочет, вокруг кружат призраки.
// Потом падает, и его собственная душа улетает вверх. Крови здесь нет.

import { TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { pickRandom, randInt } from '../core/helpers.js';
import { DeathScene } from './DeathScene.js';

const MADNESS_TIME = 130; // сколько кадров бродит
const SOUL_TIME = 70; // сколько улетает душа
const WALK_SPEED = 1.2;
const FALL_SPEED = 3;
const ORBIT = 26; // на каком расстоянии кружат призраки
const SCREAMS = ['ХА', 'ХАХА', '?!', '!?', '???'];

export class MadnessScene extends DeathScene {
  kind = 'madness';
  facing = this.player.facing;
  #ghost;
  #timeToTurn = 0; // через сколько кадров гном передумает, куда бежать

  constructor(player, ghost, world) {
    super(player, ghost, world);
    this.#ghost = ghost;
    this.body = { x: player.x, y: player.y };
  }

  get bloodAmount() {
    return 0;
  }

  get shakeTime() {
    return 0;
  }

  get isOver() {
    return this.timePassed >= MADNESS_TIME + SOUL_TIME;
  }

  get isRaving() {
    return this.timePassed < MADNESS_TIME;
  }

  // Как далеко улетела душа: от 0 до 1.
  get soulProgress() {
    return Math.max(0, (this.timePassed - MADNESS_TIME) / SOUL_TIME);
  }

  // Призраки, которые мерещатся гному. Кружат вокруг него вместе с настоящим.
  get visions() {
    if (!this.isRaving) return [];
    return [this.#orbitPoint(1 / 3), this.#orbitPoint(2 / 3)];
  }

  // Привидение занято гномом и никуда не улетает.
  isEating(enemy) {
    return enemy === this.#ghost;
  }

  act() {
    if (!this.isRaving) return;
    this.#walkAround();
    if (this.timePassed % 40 === 20) this.#scream();

    const { x, y } = this.#orbitPoint(0);
    this.#ghost.x = x;
    this.#ghost.y = y;
    this.#ghost.animationTick++;
  }

  // Бродит туда-сюда.
  #walkAround() {
    this.#timeToTurn--;
    if (this.#timeToTurn <= 0) {
      this.facing = -this.facing;
      this.#timeToTurn = 35 + randInt(20);
    }
    const isStanding = this.#fall();
    if (!isStanding) return;

    const nextX = this.body.x + this.facing * WALK_SPEED;
    const frontCol = Math.floor((nextX + (this.facing > 0 ? 12 : 3)) / TILE);
    const row = Math.floor(this.body.y / TILE);
    if (this.world.grid.isSolid(frontCol, row)) this.#timeToTurn = 0;
    else this.body.x = nextX;
  }

  // Падает, если под ногами пусто. Возвращает true, если стоит.
  #fall() {
    const { body } = this;
    const floorY = Math.ceil(body.y / TILE) * TILE; // ближайший возможный пол
    if (body.y < floorY) {
      body.y = Math.min(floorY, body.y + FALL_SPEED);
      return false;
    }
    const col = Math.floor((body.x + TILE / 2) / TILE);
    if (this.world.canStandOn(col, floorY / TILE + 1)) return true;
    body.y += FALL_SPEED;
    return false;
  }

  #scream() {
    const { effects, events } = this.world;
    effects.addLabel(this.body.x + randInt(TILE), this.body.y - 2, pickRandom(SCREAMS));
    events.emit(EVENTS.playerLaughed);
  }

  // Точка на круге около гнома. part: какая доля круга, от 0 до 1.
  #orbitPoint(part) {
    const angle = (this.timePassed / 80 + part) * Math.PI * 2;
    return {
      x: this.body.x + Math.cos(angle) * ORBIT,
      y: this.body.y - 4 + Math.sin(angle) * ORBIT * 0.6,
    };
  }
}
