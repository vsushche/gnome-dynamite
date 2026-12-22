// Гном: движение, динамит и заморозка.

import { HALF_TILE, TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { clamp } from '../core/helpers.js';
import { CONFIG } from '../config.js';
import { BlownUpScene } from '../death/BlownUpScene.js';
import { Bomb } from './Bomb.js';
import { Entity } from './Entity.js';

// Где у гнома что находится, в пикселях от левого верхнего угла картинки.
// Это размеры рисунка, а не настройки: если их поменять, гном начнёт проваливаться.
const FEET = 15.9; // ступни (16 было бы уже следующей клеткой)
const LEFT_FOOT = 5;
const RIGHT_FOOT = 10;
const BODY_LEFT = 3; // левый край туловища
const BODY_RIGHT = 12; // правый край туловища

export class Player extends Entity {
  #world;

  facing = 1; // 1 смотрит вправо, -1 влево
  isMoving = false;
  isClimbing = false;
  isFalling = false;
  animationTick = 0;
  invulnerable = CONFIG.invulnerableAtStart; // сколько кадров гнома нельзя ранить
  death = null; // сцена гибели, пока она идёт

  constructor(world) {
    super(world.start.col * TILE, world.start.row * TILE);
    this.#world = world;
  }

  get isDead() {
    return this.death !== null;
  }

  // Столбец, в котором находится середина гнома.
  get col() {
    return Math.floor(this.centerX / TILE);
  }

  // Ближайшая строка.
  get row() {
    return Math.round(this.y / TILE);
  }

  // На лестнице гном держится обеими руками и вперёд не светит.
  get hasLight() {
    return !this.isDead && !this.isClimbing;
  }

  // Попадает ли кто-то в луч фонаря. Луч расширяется, чем дальше от гнома.
  isLighting(other) {
    if (!this.hasLight) return false;
    const ahead = (other.centerX - this.centerX) * this.facing;
    const aside = Math.abs(other.centerY - this.centerY);
    return ahead > 0 && ahead < CONFIG.lampLength + HALF_TILE && aside < HALF_TILE + ahead * 0.35;
  }

  // Строка под ногами.
  get #rowBelow() {
    return Math.floor((this.y + TILE) / TILE);
  }

  // Строка, в которой окажутся ступни, если верх гнома будет на высоте y.
  #feetRowAt(y) {
    return Math.floor((y + FEET) / TILE);
  }

  get #isOnLadder() {
    return this.#world.grid.isLadder(this.col, this.#feetRowAt(this.y));
  }

  // Стоит ли гном ровно на уровне пола, а не посередине лестницы.
  get #isLevelWithFloor() {
    return Math.abs(this.y - this.row * TILE) < 0.01;
  }

  // Один шаг. Гном либо погибает, либо падает, либо лезет, либо бежит.
  update() {
    if (this.isDead) {
      this.death.update();
      if (this.death.isOver) this.#world.loseLife();
      return;
    }

    this.isMoving = false;
    if (this.invulnerable > 0) this.invulnerable--;

    if (!this.#hasSupport()) {
      this.#fall();
      return;
    }
    if (this.isFalling) this.#land();

    const hasClimbed = this.#climb();
    if (!hasClimbed) this.#walk();
    else if (this.y < 3 && this.#world.isExitOpen) this.#world.finishFloor();
  }

  // ---------- Движение ----------

  #hasSupport() {
    if (this.#isOnLadder) return true;
    if (!this.#isLevelWithFloor) return false;
    // Проверяем под левой и под правой ногой
    const leftCol = Math.floor((this.x + LEFT_FOOT) / TILE);
    const rightCol = Math.floor((this.x + RIGHT_FOOT) / TILE);
    return (
      this.#world.canStandOn(leftCol, this.#rowBelow) ||
      this.#world.canStandOn(rightCol, this.#rowBelow)
    );
  }

  #fall() {
    const { col } = this;
    this.#moveToColumnCenter(col, 2);

    let nextY = this.y + CONFIG.fallSpeed;
    const nextRow = this.#feetRowAt(nextY);
    const entersNewRow = nextRow > this.#feetRowAt(this.y);
    if (entersNewRow && this.#world.canStandOn(col, nextRow)) {
      nextY = (nextRow - 1) * TILE; // приземлились
    }

    this.y = nextY;
    this.isClimbing = false;
    this.isFalling = true;
  }

  #land() {
    this.isFalling = false;
    this.#world.effects.addDust(this.centerX, this.y + TILE - 1, 4, '#8892a8');
  }

  // Лезет вверх или вниз. Возвращает true, если гном сдвинулся.
  #climb() {
    const { col } = this;
    const { controls } = this.#world;

    let nextY = this.y;
    if (controls.up && this.#isOnLadder) nextY = this.#climbUp(col);
    else if (controls.down && this.#canClimbDown(col)) nextY = this.#climbDown(col);
    if (nextY === this.y) return false;

    this.y = nextY;
    this.#moveToColumnCenter(col, 1.6);
    this.isClimbing = true;
    this.isMoving = true;
    this.animationTick++;
    return true;
  }

  #climbUp(col) {
    const { grid } = this.#world;
    const nextY = this.y - CONFIG.climbSpeed;
    const headRow = Math.floor(nextY / TILE);
    const feetRow = this.#feetRowAt(nextY);
    if (grid.isSolid(col, headRow)) return (headRow + 1) * TILE; // упёрлись головой
    if (!grid.isLadder(col, feetRow)) return feetRow * TILE; // лестница кончилась
    return nextY;
  }

  #canClimbDown(col) {
    const { grid } = this.#world;
    if (grid.isLadder(col, this.#rowBelow)) return true;
    const isAboveFloor = !this.#isLevelWithFloor || !grid.isSolid(col, this.#rowBelow);
    return this.#isOnLadder && isAboveFloor;
  }

  #climbDown(col) {
    const nextY = this.y + CONFIG.climbSpeed;
    const feetRow = this.#feetRowAt(nextY);
    if (this.#world.grid.isSolid(col, feetRow)) return (feetRow - 1) * TILE; // встали на пол
    return nextY;
  }

  #moveToColumnCenter(col, speed) {
    this.x += clamp(col * TILE - this.x, -speed, speed);
  }

  // Бежит влево или вправо.
  #walk() {
    const isOnLadder = this.#isOnLadder;
    const { direction } = this.#world.controls;
    if (direction === 0) {
      this.isClimbing = isOnLadder && !this.#isLevelWithFloor;
      return;
    }
    this.facing = direction;

    // Если гном сходит с лестницы, плавно ставим его на уровень пола
    const floorY = this.row * TILE;
    const offset = this.y - floorY;
    if (Math.abs(offset) <= 2) this.y = floorY;
    else this.y -= 2 * Math.sign(offset);

    const nextX = this.#stopAtWall(this.x + direction * this.#world.run.abilities.runSpeed);
    if (Math.abs(nextX - this.x) > 0.05) {
      this.isMoving = true;
      this.animationTick++;
    }
    this.x = nextX;
    this.isClimbing = isOnLadder && Math.abs(offset) >= 6;
  }

  // Если на пути стена, возвращает место прямо перед ней.
  #stopAtWall(nextX) {
    const { grid } = this.#world;
    const looksRight = this.facing > 0;
    const frontCol = Math.floor((nextX + (looksRight ? BODY_RIGHT : BODY_LEFT)) / TILE);
    const headRow = Math.floor(this.y / TILE);
    const hitsWall =
      grid.isSolid(frontCol, headRow) || grid.isSolid(frontCol, this.#feetRowAt(this.y));
    if (!hitsWall) return nextX;
    return looksRight ? frontCol * TILE - (BODY_RIGHT + 0.01) : (frontCol + 1) * TILE - BODY_LEFT;
  }

  // ---------- Динамит и заморозка ----------

  // Кладёт шашку под ноги.
  throwDynamite() {
    if (this.isDead) return;
    const { run, bombs, grid, events } = this.#world;
    const { col, row } = this;

    const hasFloor = grid.isSolid(col, row + 1) || grid.isLadder(col, row + 1);
    const hasBombHere = bombs.some((bomb) => bomb.col === col && bomb.row === row);
    if (run.dynamite < 1 || this.isFalling || !hasFloor || hasBombHere) {
      events.emit(EVENTS.actionDenied);
      return;
    }

    run.dynamite--;
    bombs.push(new Bomb(col, row));
    events.emit(EVENTS.fuseLit);
    events.emit(EVENTS.statsChanged);
  }

  // Замораживает всех врагов вокруг.
  useFreeze() {
    if (this.isDead) return;
    const { run, enemies, effects, events } = this.#world;
    if (run.freezes < 1) {
      events.emit(EVENTS.actionDenied);
      return;
    }

    run.freezes--;
    for (const enemy of enemies) {
      const isInRange = this.distanceTo(enemy) < CONFIG.freezeRadius * TILE;
      if (isInRange) enemy.freeze(run.abilities.freezeTime);
    }
    effects.addFreezeWave(this.centerX, this.centerY);
    events.emit(EVENTS.freezeUsed);
    events.emit(EVENTS.statsChanged);
  }

  // ---------- Гибель ----------

  // killer: враг, который поймал гнома (при взрыве его нет).
  die(killer = null) {
    if (this.isDead || this.invulnerable > 0) return;
    const SceneClass = killer ? killer.deathScene : BlownUpScene;
    this.death = new SceneClass(this, killer, this.#world);
  }

  isEatenBy(enemy) {
    return this.isDead && this.death.isEating(enemy);
  }

  // Возвращает гнома в начало этажа.
  revive() {
    this.x = this.#world.start.col * TILE;
    this.y = this.#world.start.row * TILE;
    this.invulnerable = CONFIG.invulnerableAfterDeath;
    this.isFalling = false;
    this.isClimbing = false;
    this.death = null;
  }
}
