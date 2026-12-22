// Гном подорвался на своём динамите: его разрывает на куски.

import { DeathScene } from './DeathScene.js';
import { FlyingPiece } from './FlyingPiece.js';

// Из каких кусков состоит картинка гнома. Числа это место куска на картинке.
// push: в какую сторону его отбросит (-1 влево, 1 вправо).
const BODY_PARTS = [
  { left: 3, top: 5, width: 9, height: 4, push: 0.3 }, // голова с бородой
  { left: 5, top: 9, width: 5, height: 4, push: -0.2 }, // туловище
  { left: 2, top: 9, width: 3, height: 4, push: -1 }, // левая рука
  { left: 10, top: 10, width: 3, height: 3, push: 1 }, // правая рука
  { left: 1, top: 13, width: 5, height: 3, push: -0.7 }, // левая нога
  { left: 8, top: 13, width: 5, height: 3, push: 0.7 }, // правая нога
];

export class BlownUpScene extends DeathScene {
  kind = 'blownUp';
  pieces = BODY_PARTS.map((part) => this.#throwPiece(part));

  splash() {
    this.world.effects.shake(20);
    this.world.effects.addBlood(this.player.centerX, this.player.centerY, 90, 5.5);
  }

  act() {
    for (const piece of this.pieces) {
      piece.update();
      // Куски в полёте оставляют кровавый след
      if (piece.isFlying && this.timeLeft % 3 === 0) {
        this.world.effects.addBlood(piece.x + piece.width / 2, piece.y, 1, 0.8);
      }
    }
  }

  #throwPiece(part) {
    const piece = new FlyingPiece(this.world.grid, {
      x: this.player.x + part.left,
      y: this.player.y + part.top,
      width: part.width,
      height: part.height,
      speedX: part.push * (1.5 + Math.random() * 1.5),
      speedY: -2 - Math.random() * 2.5,
    });
    piece.part = part; // какой кусок картинки рисовать
    return piece;
  }
}
