// Мелкие помощники, которые нужны почти всем файлам.

// Размер поля в клетках. Одна клетка это 16 на 16 пикселей.
export const COLS = 24;
export const ROWS = 16;
export const TILE = 16;

// Что может стоять в клетке. 0 значит пусто.
export const EMPTY = 0;
export const BRICK = 1; // обычный кирпич, его можно взорвать
export const STONE = 2; // край поля, его взорвать нельзя
export const LADDER = 3;
export const ROPE = 4;

// Включена ли в системе настройка «меньше движения». Тогда экран не трясётся.
export const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Находит элемент страницы по его id.
export function element(id) {
  return document.getElementById(id);
}

// Случайное целое число от 0 до max - 1.
export function randInt(max) {
  return Math.floor(Math.random() * max);
}

// Случайный элемент списка.
export function pickRandom(list) {
  return list[randInt(list.length)];
}

// Не даёт числу выйти за границы: clamp(15, 0, 10) вернёт 10.
export function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}
