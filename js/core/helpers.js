// Мелкие помощники, которые нужны почти всем файлам.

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
