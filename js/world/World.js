// Один этаж и всё, что на нём происходит.

import { COLS, ROWS } from '../core/constants.js';
import { POINTS } from '../config.js';
import { EVENTS } from '../core/EventBus.js';
import { EffectSystem } from '../effects/EffectSystem.js';
import { EnemySpawner } from '../entities/EnemySpawner.js';
import { ExitDoor } from '../entities/ExitDoor.js';
import { Player } from '../entities/Player.js';
import { PathFinder } from './PathFinder.js';

export class World {
  constructor({ run, layout, events, controls }) {
    this.run = run;
    this.events = events;
    this.controls = controls;

    this.originalGrid = layout.grid; // клетки, какими они были до взрывов
    this.grid = layout.grid.copy(); // клетки сейчас, с ямами
    this.standingCells = layout.cells;
    this.start = layout.start; // клетка, где появляется гном
    this.door = new ExitDoor(layout.exitCol); // выход на следующий этаж
    this.isOver = false; // этаж пройден или жизни кончились
    // Враги не знают о ямах, поэтому путь ищут по полю без них
    this.pathFinder = new PathFinder(this.originalGrid);

    // Тёмные кирпичи на заднем плане, просто для красоты
    this.dimBricks = Array.from({ length: COLS * ROWS }, () => Math.random() < 0.2);

    this.effects = new EffectSystem(this.grid);
    this.spawner = new EnemySpawner(this);
    this.player = new Player(this);
    this.enemies = [];
    this.items = [];
    this.bombs = [];
    this.holes = [];
  }

  // Один шаг игры.
  update() {
    this.door.update(this.player);
    if (this.door.isEntering) {
      // Гном заходит в дверь, и всё вокруг замирает
      this.effects.update();
      if (this.door.isEntered) this.#finishFloor();
      return;
    }

    this.player.update();
    if (this.isOver) return;

    this.#updateBombs();
    this.#updateHoles();
    this.#updateEnemies();
    this.spawner.update();
    this.#updateItems();
    this.effects.update();
  }

  // Для меню: враги бродят, а гнома нет.
  updateEnemiesOnly() {
    for (const enemy of this.enemies) enemy.update();
  }

  // ---------- Шаги обновления ----------

  #updateBombs() {
    for (const bomb of this.bombs) bomb.update(this);
    this.bombs = this.bombs.filter((bomb) => !bomb.isExploded);
  }

  #updateHoles() {
    for (const hole of this.holes) hole.update(this);
    this.holes = this.holes.filter((hole) => !hole.isClosed);
  }

  #updateEnemies() {
    for (const enemy of this.enemies) {
      if (this.player.isEatenBy(enemy)) continue; // занят обедом и никуда не идёт
      enemy.update();
      if (enemy.canCatch(this.player)) this.player.die(enemy);
    }
  }

  #updateItems() {
    if (this.player.isDead) return;
    for (const item of this.items) {
      const isTouched = item.isTouching(this.player);
      item.pullTo(this.player, this.run.abilities.magnetRadius);
      if (isTouched) this.#take(item);
    }
    this.items = this.items.filter((item) => !item.isTaken);
  }

  // ---------- Вопросы о поле ----------

  // Сколько монет и кристаллов ещё не собрано. Динамит собирать не обязательно.
  countItemsLeft() {
    return this.items.filter((item) => item.isRequired && !item.isTaken).length;
  }

  // Есть ли в клетке опора: пол, лестница или голова гоблина в яме.
  canStandOn(col, row) {
    return (
      this.grid.isSolid(col, row) ||
      this.grid.isLadder(col, row) ||
      this.hasTrappedEnemyAt(col, row)
    );
  }

  hasTrappedEnemyAt(col, row) {
    return this.enemies.some((enemy) => enemy.isTrapped && enemy.col === col && enemy.row === row);
  }

  hasHoleAt(col, row) {
    return this.holes.some((hole) => hole.col === col && hole.row === row);
  }

  // ---------- События на этаже ----------

  #take(item) {
    item.isTaken = true;
    item.giveTo(this.run);
    this.events.emit(item.event);
    this.effects.addDust(item.centerX, item.centerY, 5, item.dustColor);
    if (!this.door.isOpen && this.countItemsLeft() === 0) this.#openDoor();
    this.events.emit(EVENTS.statsChanged);
  }

  // Всё собрано: замок падает, дверь открывается.
  #openDoor() {
    this.door.open();
    // Если под дверью яма, сразу её закрываем
    for (const hole of this.holes) {
      if (this.door.standsOn(hole.col, hole.row)) hole.closeSoon();
    }
    this.events.emit(EVENTS.exitOpened);
  }

  // enemy погиб. points: сколько очков за это дать.
  killEnemy(enemy, points) {
    this.enemies = this.enemies.filter((other) => other !== enemy);
    this.spawner.spawnLater(enemy.kind);
    this.run.score += points;
    this.effects.addPointLabel(enemy.centerX, enemy.y, points);
    this.effects.addEnemyDebris(enemy);
    this.events.emit(EVENTS.statsChanged);
  }

  // Гном вошёл в дверь.
  #finishFloor() {
    this.isOver = true;
    this.run.score += POINTS.floor(this.run.floor);
    this.events.emit(EVENTS.statsChanged);
    this.events.emit(EVENTS.floorFinished);
  }

  // Гнома съели. Либо пробуем ещё раз, либо игра окончена.
  loseLife() {
    this.run.lives--;
    this.events.emit(EVENTS.statsChanged);
    if (this.run.lives > 0) {
      this.player.revive();
      return;
    }
    this.isOver = true;
    this.events.emit(EVENTS.livesEnded);
  }
}
