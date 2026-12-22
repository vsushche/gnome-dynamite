// Частица это квадратик 2 на 2 пикселя, который куда-то летит.

import { TILE } from '../core/constants.js';

const GRAVITY = 0.16;

export class Particle {
  constructor({ x, y, speedX, speedY, life, color }) {
    this.x = x;
    this.y = y;
    this.speedX = speedX;
    this.speedY = speedY;
    this.life = life; // сколько кадров осталось жить
    this.color = color;
  }

  get isAlive() {
    return this.life > 0;
  }

  update() {
    this.life--;
    if (!this.isAlive) return;
    this.x += this.speedX;
    this.y += this.speedY;
    this.speedY += GRAVITY;
  }
}

// Капля крови. В отличие от обычной частицы оставляет на стенах пятна.
export class BloodDrop extends Particle {
  #effects;
  #grid;

  constructor(options, effects, grid) {
    super(options);
    this.#effects = effects;
    this.#grid = grid;
  }

  update() {
    const nextCol = Math.floor((this.x + this.speedX) / TILE);
    const nextRow = Math.floor((this.y + this.speedY) / TILE);
    const hitsWall = this.life > 1 && this.#grid.isSolid(nextCol, nextRow);
    if (hitsWall) {
      this.#effects.addBloodStain(this.x, this.y, this.color);
      this.life = 0;
      return;
    }
    super.update();
  }
}

// Пятно крови. Никуда не летит и со временем бледнеет.
export class BloodStain {
  constructor(x, y, color, life) {
    this.x = Math.floor(x);
    this.y = Math.floor(y);
    this.color = color;
    this.life = life;
  }

  get isAlive() {
    return this.life > 0;
  }

  // Насколько пятно заметно: от 1 до 0.
  get opacity() {
    return Math.min(1, this.life / 200);
  }

  update() {
    this.life--;
  }
}

// Надпись «+300» всплывает вверх и пропадает.
export class PointLabel {
  #life = 50;

  constructor(x, y, points) {
    this.x = x;
    this.y = y;
    this.text = '+' + points;
  }

  get isAlive() {
    return this.#life > 0;
  }

  update() {
    this.#life--;
    this.y -= 0.4;
  }
}

// Вспышка взрыва.
export class ExplosionFlash {
  #life = 16;

  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  get isAlive() {
    return this.#life > 0;
  }

  get opacity() {
    return this.#life / 16;
  }

  update() {
    this.#life--;
  }
}

// Кольцо холода, которое расходится от гнома.
export class FreezeWave {
  radius = 0;
  #maxRadius;

  constructor(x, y, maxRadius) {
    this.x = x;
    this.y = y;
    this.#maxRadius = maxRadius;
  }

  get isAlive() {
    return this.radius <= this.#maxRadius;
  }

  get opacity() {
    return 1 - this.radius / (this.#maxRadius + 6);
  }

  update() {
    this.radius += 5;
  }
}
