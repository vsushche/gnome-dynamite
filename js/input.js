// Управление: клавиатура и кнопки на сенсорном экране.

import { element } from './util.js';
import { game, keys, releaseAllKeys } from './state.js';
import { throwDynamite, useFreeze } from './player.js';
import { buyUpgrade } from './shop.js';
import { togglePause, toggleSound } from './screens.js';

// ---------- Клавиатура ----------

const MOVE_KEYS = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
};
const DYNAMITE_KEYS = ['KeyZ', 'KeyJ', 'Space'];
const FREEZE_KEYS = ['KeyX', 'KeyK'];
const PAUSE_KEYS = ['KeyP', 'Escape'];
const SHOP_KEYS = ['Digit1', 'Digit2', 'Digit3'];

addEventListener('keydown', (event) => {
  // Не мешаем сочетаниям вроде Ctrl+R
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = event.code;
  const isFirstPress = !event.repeat; // false, если клавишу держат

  if (isFirstPress && key === 'KeyM') toggleSound();
  if (isFirstPress && PAUSE_KEYS.includes(key)) {
    togglePause();
    return;
  }
  if (game.mode === 'shop' && SHOP_KEYS.includes(key)) {
    buyUpgrade(game.shopOffer[SHOP_KEYS.indexOf(key)]);
    return;
  }
  if (game.mode !== 'play') return;

  if (MOVE_KEYS[key]) {
    keys[MOVE_KEYS[key]] = true;
    event.preventDefault(); // чтобы страница не прокручивалась
  }
  if (isFirstPress && DYNAMITE_KEYS.includes(key)) {
    throwDynamite();
    event.preventDefault();
  }
  if (isFirstPress && FREEZE_KEYS.includes(key)) useFreeze();
});

addEventListener('keyup', (event) => {
  const direction = MOVE_KEYS[event.code];
  if (direction) keys[direction] = false;
});

// Если игрок ушёл в другое окно, ставим паузу.
function pauseWhenAway() {
  releaseAllKeys();
  if (game.mode === 'play') togglePause();
}

addEventListener('blur', pauseWhenAway);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseWhenAway();
});

// ---------- Сенсорный экран ----------

const dpad = element('dpad');
const DPAD_ORDER = ['up', 'right', 'down', 'left']; // порядок стрелок в index.html

// По месту касания понимает, куда идти. По диагонали нажимаются сразу две стрелки.
function readDpad(event) {
  const box = dpad.getBoundingClientRect();
  const x = event.clientX - (box.left + box.width / 2);
  const y = event.clientY - (box.top + box.height / 2);

  releaseAllKeys();
  const isInCenter = Math.hypot(x, y) <= 12;
  if (!isInCenter) {
    if (Math.abs(x) > Math.abs(y) * 0.45) keys[x > 0 ? 'right' : 'left'] = true;
    if (Math.abs(y) > Math.abs(x) * 0.45) keys[y > 0 ? 'down' : 'up'] = true;
  }
  highlightDpad();
}

function highlightDpad() {
  DPAD_ORDER.forEach((direction, i) => {
    dpad.children[i].classList.toggle('on', keys[direction]);
  });
}

function releaseDpad() {
  releaseAllKeys();
  highlightDpad();
}

dpad.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  try {
    dpad.setPointerCapture(event.pointerId); // следим за пальцем, даже если он съехал
  } catch (error) {
    // Не все браузеры это умеют
  }
  readDpad(event);
});
dpad.addEventListener('pointermove', (event) => {
  const isPressed = event.buttons > 0 || event.pressure > 0;
  if (isPressed) readDpad(event);
});
dpad.addEventListener('pointerup', releaseDpad);
dpad.addEventListener('pointercancel', releaseDpad);

element('button-dynamite').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  throwDynamite();
});
element('button-freeze').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  useFreeze();
});

// Долгое нажатие не должно открывать меню браузера.
addEventListener('contextmenu', (event) => event.preventDefault());
