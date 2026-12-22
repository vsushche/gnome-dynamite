// Цвета стен. Меняются каждые 3 этажа.
const WALL_COLORS = [
  { light: '#4f9cf2', main: '#2463c4', dark: '#143f8c', gap: '#0a1c48', dim: '#0b1530' },
  { light: '#56c98a', main: '#22835c', dark: '#125040', gap: '#07261f', dim: '#081d19' },
  { light: '#f2895a', main: '#b8442c', dark: '#742218', gap: '#330c0c', dim: '#260d0e' },
  { light: '#c9b27a', main: '#86704a', dark: '#54432c', gap: '#241b12', dim: '#1c1610' },
  { light: '#e27ab8', main: '#a33a80', dark: '#661f55', gap: '#2b0b26', dim: '#220c20' },
];

export function wallColors(floor) {
  const world = Math.floor((floor - 1) / 3);
  return WALL_COLORS[world % WALL_COLORS.length];
}
