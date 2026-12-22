// Каска или кусок гнома: летит, отскакивает от пола, потолка и стен.

import { TILE } from '../core/constants.js';

const GRAVITY = 0.18;
const MAX_FALL_SPEED = 4;

export class FlyingPiece {
  #grid;
  #speedX;
  #speedY;

  constructor(grid, { x, y, width, height, speedX, speedY }) {
    this.#grid = grid;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.#speedX = speedX;
    this.#speedY = speedY;
    this.isFlying = true; // станет false, когда упадёт и успокоится
  }

  update() {
    this.#moveUpOrDown();
    this.#moveSideways();
  }

  #moveUpOrDown() {
    this.#speedY = Math.min(MAX_FALL_SPEED, this.#speedY + GRAVITY);
    const nextY = this.y + this.#speedY;
    const col = Math.floor((this.x + this.width / 2) / TILE);

    if (this.#speedY > 0) {
      const bottomRow = Math.floor((nextY + this.height) / TILE);
      if (this.#grid.isSolid(col, bottomRow)) {
        this.#land(bottomRow);
        return;
      }
    } else if (this.#grid.isSolid(col, Math.floor(nextY / TILE))) {
      this.#speedY = 0; // стукнулся о потолок
      return;
    }
    this.y = nextY;
  }

  #land(floorRow) {
    this.y = floorRow * TILE - this.height;
    this.#speedX *= 0.6;
    const isHardLanding = this.#speedY > 1.2;
    this.#speedY = isHardLanding ? -this.#speedY * 0.35 : 0;
    this.isFlying = isHardLanding;
  }

  #moveSideways() {
    const middleX = this.x + this.width / 2;
    const nextCol = Math.floor((middleX + this.#speedX * 3) / TILE);
    const row = Math.floor((this.y + this.height / 2) / TILE);
    if (this.#grid.isSolid(nextCol, row)) this.#speedX *= -0.5;
    else this.x += this.#speedX;
  }
}
