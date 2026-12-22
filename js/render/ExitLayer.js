// Дверь выхода: закрытая на замок, открывающаяся или открытая, с золотым светом внутри.

import { TILE } from '../core/constants.js';
import { glows } from './SpriteSheet.js';

const TOP = 20; // верх двери на поле
const HEIGHT = 28;

export class ExitLayer {
  draw(pen, world) {
    const { door } = world;
    if (door.isOpen) this.#drawOpen(pen, door);
    else this.#drawClosed(pen, door.x);
  }

  #drawClosed(pen, x) {
    pen.fillRect('#54310f', x, TOP, TILE, HEIGHT); // рама
    this.#drawLeaf(pen, x + 2, 12);
    this.#drawLock(pen, x + 6, 33);
  }

  #drawOpen(pen, door) {
    const { x, openProgress } = door;
    // Золотое сияние, которое слегка пульсирует
    const brightness = (0.75 + 0.25 * Math.sin(pen.tick / 9)) * openProgress;
    pen.withOpacity(brightness, () => pen.drawImage(glows.gold, x - 28, -2));

    pen.fillRect('#54310f', x, TOP, TILE, HEIGHT); // рама
    this.#drawLight(pen, x + 2);
    this.#drawSwingingLeaf(pen, x, openProgress);
    if (openProgress < 1) {
      this.#drawLock(pen, x + 6, 33 + openProgress * openProgress * 11); // замок падает
      return;
    }
    if (!door.isEntering && pen.blink(40, 26)) this.#drawArrow(pen, x);
  }

  // Проём, залитый светом: чем ближе к середине, тем ярче.
  #drawLight(pen, x) {
    pen.fillRect('#e08a1c', x, TOP + 2, 12, HEIGHT - 2);
    pen.fillRect('#ffc933', x + 1, TOP + 4, 10, HEIGHT - 4);
    pen.fillRect('#ffe88a', x + 3, TOP + 7, 6, HEIGHT - 7);
    pen.fillRect('#fffbe0', x + 5, TOP + 11, 2, HEIGHT - 11);
  }

  // Створка поворачивается: сначала сужается в проёме, потом раскрывается наружу.
  #drawSwingingLeaf(pen, x, progress) {
    if (progress < 0.5) {
      const width = Math.round(12 * (1 - progress * 2));
      if (width > 0) this.#drawLeaf(pen, x + 14 - width, width);
      return;
    }
    const width = Math.round(9 * (progress * 2 - 1));
    if (width > 0) this.#drawLeaf(pen, x + TILE, width);
  }

  // Деревянная створка с железными полосами.
  #drawLeaf(pen, x, width) {
    pen.fillRect('#7d4d1e', x, TOP + 2, width, HEIGHT - 2);
    pen.fillRect('#54310f', x + Math.floor(width / 2), TOP + 2, 1, HEIGHT - 2);
    pen.fillRect('#8d97ab', x, TOP + 7, width, 2);
    pen.fillRect('#8d97ab', x, TOP + 20, width, 2);
  }

  #drawLock(pen, x, y) {
    pen.fillRect('#ffc933', x, y, 4, 4);
    pen.fillRect('#2a1604', x + 1, y + 1, 2, 2);
  }

  // Стрелка над дверью показывает вниз, на вход.
  #drawArrow(pen, x) {
    const y = 4 + (Math.floor(pen.tick / 8) % 3);
    pen.fillRect('#fff', x + 7, y, 2, 8);
    pen.fillRect('#fff', x + 4, y + 4, 8, 1);
    pen.fillRect('#fff', x + 5, y + 5, 6, 1);
    pen.fillRect('#fff', x + 6, y + 6, 4, 1);
  }
}
