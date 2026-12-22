// Всё, что стоит на поле: гном, враги и предметы.

import { HALF_TILE } from '../core/constants.js';

export class Entity {
  // x и y: левый верхний угол в пикселях.
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  // Середина.
  get centerX() {
    return this.x + HALF_TILE;
  }

  get centerY() {
    return this.y + HALF_TILE;
  }

  distanceTo(other) {
    return Math.hypot(other.x - this.x, other.y - this.y);
  }

  // Ближе ли другой, чем maxX по горизонтали и maxY по вертикали.
  isNear(other, maxX, maxY) {
    return Math.abs(other.x - this.x) < maxX && Math.abs(other.y - this.y) < maxY;
  }
}
