// Карандаш: простые действия для рисования на поле.
//
// Поле рисуется в пикселях старой приставки (384 на 256) и увеличивается до размера экрана.

import { COLS, ROWS, TILE } from '../core/constants.js';
import { element, randInt } from '../core/helpers.js';
import { sprites } from './SpriteSheet.js';

export class Pen {
  #canvas = element('board');
  #scale = 2; // во сколько раз увеличиваем картинку

  constructor() {
    this.context = this.#canvas.getContext('2d');
    this.tick = 0; // счётчик нарисованных кадров, по нему идёт анимация
  }

  resize(scale) {
    this.#scale = scale;
    this.#canvas.width = COLS * TILE * scale;
    this.#canvas.height = ROWS * TILE * scale;
  }

  // Готовится к новому кадру.
  startFrame() {
    this.tick++;
    this.context.setTransform(this.#scale, 0, 0, this.#scale, 0, 0);
    this.context.imageSmoothingEnabled = false; // чтобы пиксели оставались чёткими
  }

  // Сдвигает весь кадр на пару пикселей в случайную сторону.
  shake() {
    this.context.translate(randInt(5) - 2, randInt(5) - 2);
  }

  fillRect(color, x, y, width, height) {
    this.context.fillStyle = color;
    this.context.fillRect(x, y, width, height);
  }

  drawImage(image, x, y) {
    this.context.drawImage(image, x, y);
  }

  // Рисует картинку из pictures.js. isFlipped: отразить слева направо.
  drawSprite(name, x, y, isFlipped = false) {
    // Округляем до настоящих пикселей экрана, чтобы картинка не мылилась
    const screenX = Math.round(x * this.#scale) / this.#scale;
    const screenY = Math.round(y * this.#scale) / this.#scale;
    this.context.drawImage(sprites.get(name, isFlipped), screenX, screenY);
  }

  // Мигание: true в начале каждого периода, потом false.
  blink(period, visibleFor) {
    return this.tick % period < visibleFor;
  }

  // Рисует полупрозрачно всё, что нарисует функция draw.
  withOpacity(opacity, draw) {
    this.context.globalAlpha = opacity;
    draw();
    this.context.globalAlpha = 1;
  }
}
