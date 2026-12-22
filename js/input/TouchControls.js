// Кнопки на сенсорном экране.

import { element } from '../core/helpers.js';
import { FreezeCommand, ThrowDynamiteCommand, runCommand } from './commands.js';

const DPAD_ORDER = ['up', 'right', 'down', 'left']; // порядок стрелок в index.html

export class TouchControls {
  #game;
  #dpad = element('dpad');

  constructor(game) {
    this.#game = game;
    this.#listenToDpad();
    this.#connectButton('button-dynamite', new ThrowDynamiteCommand());
    this.#connectButton('button-freeze', new FreezeCommand());

    // Долгое нажатие не должно открывать меню браузера
    addEventListener('contextmenu', (event) => event.preventDefault());
  }

  #connectButton(id, command) {
    element(id).addEventListener('pointerdown', (event) => {
      event.preventDefault();
      runCommand(command, this.#game);
    });
  }

  #listenToDpad() {
    this.#dpad.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      try {
        this.#dpad.setPointerCapture(event.pointerId); // следим за пальцем, даже если он съехал
      } catch (error) {
        // Не все браузеры это умеют
      }
      this.#read(event);
    });
    this.#dpad.addEventListener('pointermove', (event) => {
      const isPressed = event.buttons > 0 || event.pressure > 0;
      if (isPressed) this.#read(event);
    });
    this.#dpad.addEventListener('pointerup', () => this.#release());
    this.#dpad.addEventListener('pointercancel', () => this.#release());
  }

  // По месту касания понимает, куда идти. По диагонали нажимаются сразу две стрелки.
  #read(event) {
    const { controls } = this.#game;
    const box = this.#dpad.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);

    controls.releaseAll();
    const isInCenter = Math.hypot(x, y) <= 12;
    if (!isInCenter) {
      if (Math.abs(x) > Math.abs(y) * 0.45) controls[x > 0 ? 'right' : 'left'] = true;
      if (Math.abs(y) > Math.abs(x) * 0.45) controls[y > 0 ? 'down' : 'up'] = true;
    }
    this.#highlight();
  }

  #release() {
    this.#game.controls.releaseAll();
    this.#highlight();
  }

  // Подсвечивает нажатые стрелки.
  #highlight() {
    DPAD_ORDER.forEach((direction, i) => {
      this.#dpad.children[i].classList.toggle('on', this.#game.controls[direction]);
    });
  }
}
