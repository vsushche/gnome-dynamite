// Подгоняет размер поля под экран.

import { clamp, element } from '../core/helpers.js';

const BOARD_WIDTH = 384;
const BOARD_HEIGHT = 256;
const TOUCH_BUTTONS_HEIGHT = 192;

export class Viewport {
  #renderer;
  #isTouchScreen = matchMedia('(pointer:coarse)').matches;

  constructor(renderer) {
    this.#renderer = renderer;
    addEventListener('resize', () => this.fit());
    addEventListener('touchstart', () => this.#onTouch(), { passive: true });
    this.fit();
  }

  // Коснулись экрана, значит нужны кнопки.
  #onTouch() {
    if (this.#isTouchScreen) return;
    this.#isTouchScreen = true;
    this.fit();
  }

  // Делает поле как можно больше, но так, чтобы всё поместилось.
  fit() {
    const isLandscape = innerWidth > innerHeight;
    document.body.classList.toggle('touch', this.#isTouchScreen);
    document.body.classList.toggle('land', isLandscape);

    // На телефоне, который держат вертикально, внизу нужно место для кнопок
    const needsButtons = this.#isTouchScreen && !isLandscape;
    const freeHeight = innerHeight - (needsButtons ? TOUCH_BUTTONS_HEIGHT : 0);

    const zoom = this.#findZoom(freeHeight);
    document.documentElement.style.setProperty('--u', Math.max(0.5, zoom) + 'px');
    this.#moveHudFromButtons(zoom, freeHeight);

    // На экранах с высокой чёткостью рисуем подробнее
    const pixelsPerDot = Math.ceil(zoom * (devicePixelRatio || 1) - 0.15);
    this.#renderer.resize(clamp(pixelsPerDot, 1, this.#isTouchScreen ? 3 : 4));
  }

  // Размер счётчиков зависит от увеличения, а увеличение от счётчиков,
  // поэтому уточняем ответ несколько раз.
  #findZoom(freeHeight) {
    const zoomByWidth = innerWidth / BOARD_WIDTH;
    let zoom = zoomByWidth;
    for (let i = 0; i < 4; i++) {
      const zoomByHeight = (freeHeight - this.#hudHeight(zoom)) / BOARD_HEIGHT;
      zoom = Math.min(zoomByWidth, zoomByHeight);
    }
    return zoom;
  }

  #hudHeight(zoom) {
    return clamp(zoom * 7, 9.5, 22) * 5.2;
  }

  // Кнопки звука и паузы висят в углу. Если счётчики до них достают, сдвигаем счётчики.
  #moveHudFromButtons(zoom, freeHeight) {
    const sideGap = (innerWidth - zoom * BOARD_WIDTH) / 2;
    const topGap = (freeHeight - this.#hudHeight(zoom) - zoom * BOARD_HEIGHT) / 2;
    const isUnderButtons = sideGap < 112 && topGap < 50;
    element('hud').style.paddingRight = isUnderButtons ? Math.max(0, 114 - sideGap) + 'px' : '';
  }
}
