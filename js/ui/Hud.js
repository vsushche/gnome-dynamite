// Счётчики над полем и крупная надпись посередине.

import { element } from '../core/helpers.js';
import { sprites } from '../render/SpriteSheet.js';

const SHOWN_LIVES = 4; // столько касок помещается, остальные жизни пишем числом

export class Hud {
  #game;

  constructor(game) {
    this.#game = game;
    this.#showIcons();
    this.updateSoundIcon();
  }

  #showIcons() {
    element('icon-dynamite').src = sprites.url('dynamite');
    element('icon-freeze').src = sprites.url('crystal');
    element('icon-coin').src = sprites.url('coin');
    element('button-dynamite').querySelector('img').src = sprites.url('dynamite');
    element('button-freeze').querySelector('img').src = sprites.url('crystal');
  }

  update() {
    const { run, world, storage } = this.#game;
    element('hud-score').textContent = this.#withZeros(run.score, 6);
    element('hud-floor').textContent = this.#withZeros(run.floor, 2);
    element('hud-record').textContent = this.#withZeros(storage.record, 6);
    element('hud-dynamite').textContent = 'x' + run.dynamite;
    element('hud-freezes').textContent = 'x' + run.freezes;
    element('hud-gold').textContent = Math.floor(run.gold);
    element('hud-left').textContent = world.countItemsLeft();
    this.#showLives(run.lives);
  }

  #showLives(lives) {
    const helmet = `<img alt="" src="${sprites.url('helmet')}">`;
    const shown = Math.min(lives, SHOWN_LIVES);
    const hidden = lives - shown;
    element('lives').innerHTML = helmet.repeat(shown) + (hidden > 0 ? '+' + hidden : '');
  }

  // Дописывает нули спереди: 42 превращается в «000042».
  #withZeros(number, length) {
    return String(Math.floor(number)).padStart(length, '0');
  }

  updateSoundIcon() {
    element('sound-waves').style.display = this.#game.storage.isMuted ? 'none' : '';
  }

  updateContinueButton() {
    const button = element('button-continue');
    const savedRun = this.#game.storage.run;
    button.hidden = !savedRun;
    if (savedRun) button.textContent = `Этаж ${savedRun.floor}: продолжить`;
  }

  // Показывает крупную надпись, например «Этаж 3». Она сама исчезает через 2 секунды.
  showToast(text) {
    const toast = element('toast');
    toast.textContent = text;
    // Убираем класс и ставим снова, чтобы анимация началась сначала.
    // Чтение offsetWidth заставляет браузер заметить, что класс убрали.
    toast.classList.remove('on');
    void toast.offsetWidth;
    toast.classList.add('on');
  }
}
