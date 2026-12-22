// Сцена гибели: общее для всех её видов.
//
// Паттерн «Шаблонный метод» (Template Method): этот класс считает время и роняет каску,
// а что происходит с гномом, решают EatenScene (съели), CarriedAwayScene (утащила мышь),
// MadnessScene (сошёл с ума) и BlownUpScene (разорвало).

import { EVENTS } from '../core/EventBus.js';
import { CONFIG } from '../config.js';
import { FlyingPiece } from './FlyingPiece.js';

const HAT_WIDTH = 10;
const HAT_HEIGHT = 5;

export class DeathScene {
  kind = ''; // по этому имени рисование выбирает, как показать сцену
  timeLeft = CONFIG.deathTime;

  constructor(player, killer, world) {
    this.player = player;
    this.world = world;
    world.events.emit(EVENTS.playerCaught, killer);
    world.effects.shake(this.shakeTime);
    world.effects.addBlood(player.centerX, player.centerY, this.bloodAmount, 4.2);
    this.hat = this.#throwHat();
  }

  // ---------- Это описывает каждая сцена ----------

  // Сколько капель крови брызнет в первый миг.
  get bloodAmount() {
    return 36;
  }

  // Сколько кадров трясётся экран в первый миг.
  get shakeTime() {
    return 10;
  }

  // Что происходит каждый кадр.
  act() {}

  // Занят ли враг гномом. Занятый не ходит и никого не ловит.
  isEating(enemy) {
    return false;
  }

  // Жуёт ли враг прямо сейчас. Жующий трясётся.
  isChewing(enemy) {
    return false;
  }

  // ---------- Общее ----------

  get isOver() {
    return this.timeLeft <= 0;
  }

  get timePassed() {
    return CONFIG.deathTime - this.timeLeft;
  }

  update() {
    this.act();
    this.hat.update();
    this.timeLeft--;
  }

  #throwHat() {
    const direction = Math.random() < 0.5 ? -1 : 1;
    return new FlyingPiece(this.world.grid, {
      x: this.player.x + 3,
      y: this.player.y,
      width: HAT_WIDTH,
      height: HAT_HEIGHT,
      speedX: direction * (0.8 + Math.random()),
      speedY: -3.6,
    });
  }
}
