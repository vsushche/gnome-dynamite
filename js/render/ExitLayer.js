// Дверь выхода: закрытая на замок или открытая и сияющая.

import { TILE } from '../core/constants.js';
import { glows } from './SpriteSheet.js';

export class ExitLayer {
  draw(pen, world) {
    const x = world.exitCol * TILE;
    if (world.isExitOpen) this.#drawOpen(pen, x);
    else this.#drawClosed(pen, x);
  }

  #drawClosed(pen, x) {
    pen.fillRect('#54310f', x, 20, 16, 28); // рама
    pen.fillRect('#7d4d1e', x + 2, 22, 12, 26); // дверь
    pen.fillRect('#54310f', x + 7, 22, 1, 26); // щель посередине
    pen.fillRect('#8d97ab', x + 2, 27, 12, 2); // железные полосы
    pen.fillRect('#8d97ab', x + 2, 40, 12, 2);
    pen.fillRect('#ffc933', x + 6, 33, 4, 4); // замок
    pen.fillRect('#2a1604', x + 7, 34, 2, 2);
  }

  #drawOpen(pen, x) {
    // Золотое сияние, которое слегка пульсирует
    const brightness = 0.75 + 0.25 * Math.sin(pen.tick / 9);
    pen.withOpacity(brightness, () => pen.drawImage(glows.gold, x - 28, -10));

    pen.fillRect('#8a5522', x - 3, 18, 3, 30); // рама
    pen.fillRect('#8a5522', x + 16, 18, 3, 30);
    pen.fillRect('#8a5522', x + 19, 20, 9, 28); // открытая дверь
    pen.fillRect('#5c3512', x + 21, 22, 5, 10);
    pen.fillRect('#5c3512', x + 21, 35, 5, 10);
    pen.fillRect('#ffe26a', x + 25, 32, 2, 2); // ручка
    if (pen.blink(40, 26)) this.#drawArrow(pen, x);
  }

  // Стрелка вверх.
  #drawArrow(pen, x) {
    const y = 4 + (Math.floor(pen.tick / 8) % 3);
    pen.fillRect('#fff', x + 7, y, 2, 8);
    pen.fillRect('#fff', x + 5, y + 2, 6, 1);
    pen.fillRect('#fff', x + 6, y + 1, 4, 1);
    pen.fillRect('#fff', x + 4, y + 3, 8, 1);
  }
}
