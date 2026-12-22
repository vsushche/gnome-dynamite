// Размер поля в клетках. Одна клетка это 16 на 16 пикселей.
export const COLS = 24;
export const ROWS = 16;
export const TILE = 16;

// Что может стоять в клетке.
export const EMPTY = 0;
export const BRICK = 1; // обычный кирпич, его можно взорвать
export const STONE = 2; // край поля, его взорвать нельзя
export const LADDER = 3;
export const ROPE = 4;
