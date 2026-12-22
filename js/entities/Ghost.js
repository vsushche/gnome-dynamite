// Привидение: летает сквозь стены, боится света фонаря и подкрадывается сзади.
// Убить его нельзя, можно только отогнать светом.
//
// Гоблин и мышь ходят по клеткам, а привидение плывёт свободно, прямо по пикселям.

import { COLS, ROWS, TILE } from '../core/constants.js';
import { clamp } from '../core/helpers.js';
import { CONFIG, LEVEL_RULES } from '../config.js';
import { MadnessScene } from '../death/MadnessScene.js';
import { Enemy } from './Enemy.js';

// На столько пикселей отходит от гнома, чтобы не попасть в луч.
const DETOUR = 48;
// Насколько плавно меняет скорость: 1 сразу, 0 никогда.
const CALM_TURN = 0.06;
const SCARED_TURN = 0.2;

export class Ghost extends Enemy {
  kind = 'ghost';
  deathScene = MadnessScene;
  isBodiless = true;
  catchReachUpDown = CONFIG.ghostCatchReachUpDown;
  #fear = 0; // сколько кадров ещё будет бояться
  #isAttacking = false; // зашло за спину и нападает
  #speedX = 0;
  #speedY = 0;

  get isScared() {
    return this.#fear > 0;
  }

  get speed() {
    return this.isScared ? CONFIG.ghostEscapeSpeed : LEVEL_RULES.ghostSpeed(this.world.run.floor);
  }

  // Пока боится, никого не трогает.
  canCatch(player) {
    return !this.isScared && super.canCatch(player);
  }

  // Плывёт к цели. Клетки ему не важны, поэтому «дошёл» не случается никогда.
  moveToNextCell() {
    const { player } = this.world;
    if (player.isLighting(this)) this.#fear = CONFIG.ghostFearTime;
    else if (this.#fear > 0) this.#fear--;

    this.#floatTo(this.#chooseTarget(player));
    this.facing = player.x > this.x ? 1 : -1; // всегда смотрит на гнома
    return false;
  }

  #floatTo(target) {
    const distance = Math.hypot(target.x - this.x, target.y - this.y) || 1;
    const speed = Math.min(this.speed, distance);
    const turn = this.isScared ? SCARED_TURN : CALM_TURN;
    this.#speedX += (((target.x - this.x) / distance) * speed - this.#speedX) * turn;
    this.#speedY += (((target.y - this.y) / distance) * speed - this.#speedY) * turn;

    // За край поля не вылетает
    this.x = clamp(this.x + this.#speedX, TILE, (COLS - 2) * TILE);
    this.y = clamp(this.y + this.#speedY, TILE, (ROWS - 2) * TILE);
  }

  // Куда плыть прямо сейчас.
  #chooseTarget(player) {
    const side = this.x < player.x ? -1 : 1; // с какой стороны от гнома оно само
    if (this.isScared) {
      this.#isAttacking = false;
      // Прочь от гнома и в сторону от луча, прямо сквозь пол или потолок
      return { x: this.x + side * DETOUR, y: this.#detourY(player) };
    }

    // Сколько пикселей до гнома вперёд по лучу. Меньше нуля значит «за спиной»
    const ahead = (this.x - player.x) * player.facing;
    if (ahead < TILE - DETOUR) this.#isAttacking = true; // достаточно далеко за спиной
    if (ahead >= 0) this.#isAttacking = false; // гном обернулся
    if (this.#isAttacking || !player.hasLight) return player;

    // Гном смотрит в нашу сторону: сначала уходим выше или ниже луча, потом облетаем
    const isOutOfBeam = Math.abs(this.y - player.y) > DETOUR - TILE;
    if (!isOutOfBeam) return { x: this.x, y: this.#detourY(player) };
    return { x: player.x - player.facing * DETOUR, y: this.y };
  }

  // Высота, на которой луч не достаёт: над гномом, а если там нет места, под ним.
  #detourY(player) {
    const above = player.y - DETOUR;
    return above >= TILE ? above : player.y + DETOUR;
  }
}
