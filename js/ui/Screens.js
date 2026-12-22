// Показывает и прячет экраны: меню, магазин, паузу и конец игры.

import { element } from '../core/helpers.js';

const SCREENS = ['screen-title', 'screen-shop', 'screen-pause', 'screen-over'];

export class Screens {
  // Показывает один экран и прячет остальные.
  show(id) {
    this.#showOnly(id);
    element('button-pause').hidden = true;

    // Выделяем первую кнопку, чтобы её можно было нажать клавишей Enter
    const firstButton = element(id).querySelector('button:not([hidden]):not(:disabled)');
    if (firstButton) firstButton.focus({ preventScroll: true });
  }

  // Прячет все экраны, видно только поле.
  hideAll() {
    this.#showOnly(null);
    element('button-pause').hidden = false;
    if (document.activeElement) document.activeElement.blur();
  }

  #showOnly(id) {
    for (const screen of SCREENS) element(screen).hidden = screen !== id;
  }
}
