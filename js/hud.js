// Счётчики над полем и крупная надпись посередине.

import { element } from './util.js';
import { game } from './state.js';
import { saved } from './storage.js';
import { spriteUrls } from './sprites.js';

// Картинки в счётчиках и на сенсорных кнопках
element('icon-dynamite').src = spriteUrls.dynamite;
element('icon-freeze').src = spriteUrls.crystal;
element('icon-coin').src = spriteUrls.coin;
element('button-dynamite').querySelector('img').src = spriteUrls.dynamite;
element('button-freeze').querySelector('img').src = spriteUrls.crystal;

// Сколько монет и кристаллов ещё не собрано. Динамит собирать не обязательно.
export function countItemsLeft() {
  return game.items.filter((item) => item.kind !== 'dynamite').length;
}

// Дописывает нули спереди: withZeros(42, 6) вернёт «000042».
function withZeros(number, length) {
  return String(Math.floor(number)).padStart(length, '0');
}

export function updateHud() {
  if (game.score > saved.hi) saved.hi = game.score;
  element('hud-score').textContent = withZeros(game.score, 6);
  element('hud-floor').textContent = withZeros(game.floor, 2);
  element('hud-record').textContent = withZeros(saved.hi, 6);
  element('hud-dynamite').textContent = 'x' + game.dynamite;
  element('hud-freezes').textContent = 'x' + game.freezes;
  element('hud-gold').textContent = Math.floor(game.gold);
  element('hud-left').textContent = countItemsLeft();
  showLives();
}

// Рисует до четырёх касок, остальные жизни показывает числом: «+2».
function showLives() {
  const helmet = `<img alt="" src="${spriteUrls.helmet}">`;
  const shown = Math.min(game.lives, 4);
  const hidden = game.lives - shown;
  element('lives').innerHTML = helmet.repeat(shown) + (hidden > 0 ? '+' + hidden : '');
}

// Показывает крупную надпись, например «Этаж 3». Она сама исчезает через 2 секунды.
export function showToast(text) {
  const toast = element('toast');
  toast.textContent = text;
  // Убираем класс и ставим снова, чтобы анимация началась сначала.
  // Чтение offsetWidth заставляет браузер заметить, что класс убрали.
  toast.classList.remove('on');
  void toast.offsetWidth;
  toast.classList.add('on');
}
