// Общее для всех врагов.
//
// Враг ходит от клетки к клетке. col и row: где он сейчас,
// nextCol и nextRow: куда идёт, x и y: точное место в пикселях.
//
// Паттерн «Шаблонный метод» (Template Method): этот класс знает общий порядок
// действий, а куда идти и с какой скоростью, решают Goblin и Bat.

import { COLS, ROWS, TILE } from '../core/constants.js';
import { clamp, randInt } from '../core/helpers.js';
import { CONFIG } from '../config.js';
import { EatenScene } from '../death/EatenScene.js';
import { Entity } from './Entity.js';
import { FrozenState, SpawningState, TrappedState, WalkingState } from './enemyStates.js';

export class Enemy extends Entity {
  state = new SpawningState();
  isBodiless = false; // бесплотного не берут ни взрыв, ни лёд, ни зарастающая яма
  deathScene = EatenScene; // что будет с гномом, если этот враг его поймает
  catchReachUpDown = 0; // как близко по высоте надо подойти, чтобы поймать гнома

  constructor(world, { col, row }) {
    super(col * TILE, row * TILE);
    this.world = world;
    this.col = col;
    this.row = row;
    this.nextCol = col;
    this.nextRow = row;
    this.facing = randInt(2) ? 1 : -1; // 1 смотрит вправо, -1 влево
    this.animationTick = randInt(60);
  }

  // В какой клетке начинать. Мышь меняет это по-своему.
  static adjustStartCell(cell, grid) {
    return cell;
  }

  // ---------- Это обязан описать каждый враг ----------

  get speed() {
    throw new Error('Враг должен знать свою скорость');
  }

  chooseNextCell(previousCell) {
    throw new Error('Враг должен уметь выбирать дорогу');
  }

  // Чует ли погибшего гнома, чтобы прибежать на обед.
  canSmell(player) {
    return false;
  }

  // ---------- Состояние ----------

  get isSpawning() {
    return this.state instanceof SpawningState;
  }

  get isFrozen() {
    return this.state instanceof FrozenState;
  }

  // Гоблин может сидеть в яме и быть замороженным одновременно.
  get isTrapped() {
    const state = this.isFrozen ? this.state.previousState : this.state;
    return state instanceof TrappedState;
  }

  // Может ли двигаться и нападать.
  get isActive() {
    return this.state instanceof WalkingState;
  }

  freeze(duration) {
    if (this.isSpawning || this.isBodiless) return;
    const previousState = this.isFrozen ? this.state.previousState : this.state;
    this.state = new FrozenState(duration, previousState);
  }

  canCatch(player) {
    return this.isActive && this.isNear(player, CONFIG.catchReachSide, this.catchReachUpDown);
  }

  // ---------- Движение ----------

  update() {
    this.animationTick++;
    this.state.update(this);
  }

  // Двигается к следующей клетке. Возвращает true, когда дошёл.
  moveToNextCell() {
    const targetX = this.nextCol * TILE;
    const targetY = this.nextRow * TILE;
    const { speed } = this;
    this.x += clamp(targetX - this.x, -speed, speed);
    this.y += clamp(targetY - this.y, -speed, speed);
    return this.x === targetX && this.y === targetY;
  }

  // Дошёл до клетки и решает, куда идти дальше.
  arrive() {
    const previousCell = { col: this.col, row: this.row };
    this.col = this.nextCol;
    this.row = this.nextRow;
    this.chooseNextCell(previousCell);
  }

  // Считать, что враг стоит в этой клетке и никуда не идёт.
  standAt({ col, row }) {
    this.col = col;
    this.row = row;
    this.nextCol = col;
    this.nextRow = row;
  }

  goTo({ col, row }) {
    if (col !== this.col) this.facing = col > this.col ? 1 : -1;
    this.nextCol = col;
    this.nextRow = row;
  }

  // Клетка, в которой сейчас гном.
  get playerCell() {
    const { player } = this.world;
    return {
      col: clamp(player.col, 1, COLS - 2),
      row: clamp(player.row, 1, ROWS - 2),
    };
  }
}
