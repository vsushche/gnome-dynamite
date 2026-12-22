// Размеры поля, типы клеток и мелкие помощники.

const $ = (id) => document.getElementById(id);
const COLS = 24,
  ROWS = 16,
  TILE = 16,
  BRICK = 1,
  STONE = 2,
  LADDER = 3,
  ROPE = 4;
const randInt = (n) => Math.floor(Math.random() * n),
  pickRandom = (a) => a[randInt(a.length)],
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
