// Отсюда всё начинается: подгоняем размер экрана и запускаем игру.

import { clamp, element, randInt } from './util.js';
import { game } from './state.js';
import { makeLevel } from './level.js';
import { updateEnemy } from './enemies.js';
import { updateGame } from './game.js';
import { drawGame, resizeBoard } from './render.js';
import { updateHud } from './hud.js';
import { showTitle } from './screens.js';
import './input.js';

// ---------- Размер экрана ----------

const BOARD_WIDTH = 384;
const BOARD_HEIGHT = 256;
const TOUCH_BUTTONS_HEIGHT = 192;

let isTouchScreen = matchMedia('(pointer:coarse)').matches;

// Высота счётчиков зависит от того, насколько увеличено поле.
function hudHeight(zoom) {
  return clamp(zoom * 7, 9.5, 22) * 5.2;
}

// Делает поле как можно больше, но так, чтобы всё поместилось.
function fitScreen() {
  const isLandscape = innerWidth > innerHeight;
  document.body.classList.toggle('touch', isTouchScreen);
  document.body.classList.toggle('land', isLandscape);

  // На телефоне, который держат вертикально, внизу нужно место для кнопок
  const buttonsHeight = isTouchScreen && !isLandscape ? TOUCH_BUTTONS_HEIGHT : 0;
  const freeHeight = innerHeight - buttonsHeight;

  // Размер счётчиков зависит от увеличения, а увеличение от счётчиков,
  // поэтому уточняем ответ несколько раз
  const zoomByWidth = innerWidth / BOARD_WIDTH;
  let zoom = zoomByWidth;
  for (let i = 0; i < 4; i++) {
    const zoomByHeight = (freeHeight - hudHeight(zoom)) / BOARD_HEIGHT;
    zoom = Math.min(zoomByWidth, zoomByHeight);
  }
  document.documentElement.style.setProperty('--u', Math.max(0.5, zoom) + 'px');

  // Кнопки звука и паузы висят в углу. Если счётчики до них достают, сдвигаем счётчики
  const sideGap = (innerWidth - zoom * BOARD_WIDTH) / 2;
  const topGap = (freeHeight - hudHeight(zoom) - zoom * BOARD_HEIGHT) / 2;
  const isUnderButtons = sideGap < 112 && topGap < 50;
  element('hud').style.paddingRight = isUnderButtons ? Math.max(0, 114 - sideGap) + 'px' : '';

  // На экранах с высокой чёткостью рисуем подробнее
  const pixelsPerDot = Math.ceil(zoom * (devicePixelRatio || 1) - 0.15);
  resizeBoard(clamp(pixelsPerDot, 1, isTouchScreen ? 3 : 4));
}

addEventListener('resize', fitScreen);
addEventListener(
  'touchstart',
  () => {
    if (isTouchScreen) return;
    isTouchScreen = true; // коснулись экрана, значит нужны кнопки
    fitScreen();
  },
  { passive: true },
);

// ---------- Игровой цикл ----------

const FRAME_TIME = 1000 / 60; // игра считает ровно 60 кадров в секунду
let previousTime = 0;
let unusedTime = 0;

// Браузер вызывает эту функцию перед каждым обновлением экрана.
// Экраны бывают на 60, 120 и 144 Гц, поэтому считаем, сколько времени прошло,
// и делаем столько шагов игры, сколько в него помещается.
function onFrame(now) {
  requestAnimationFrame(onFrame);
  unusedTime = Math.min(100, unusedTime + now - previousTime);
  previousTime = now;

  let hasUpdated = false;
  while (unusedTime >= FRAME_TIME) {
    unusedTime -= FRAME_TIME;
    hasUpdated = true;
    if (game.mode === 'play') updateGame();
    if (game.mode === 'title') game.enemies.forEach(updateEnemy); // враги бродят за меню
  }
  if (hasUpdated) drawGame();
}

// ---------- Запуск ----------

fitScreen();

// За меню показываем случайный этаж
game.floor = 1 + randInt(3);
makeLevel();
game.floor = 1;
updateHud();

showTitle();
requestAnimationFrame(onFrame);
