// Частицы: осколки, пыль, кровь.

function spawnDebris(x, y, color) {
  game.particles.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 3,
    vy: -Math.random() * 3,
    life: 24 + randInt(20),
    color,
  });
}

function spawnDust(x, y, count, color) {
  while (count--)
    game.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -Math.random(),
      life: 8 + randInt(8),
      color,
    });
}

const DEATH_TIME = 140,
  BLOOD_COLORS = ['#d10f1f', '#a00818', '#ff3344', '#6e0010', '#d10f1f'];

function spawnBlood(x, y, count, power) {
  while (count--) {
    const angle = Math.random() * 6.283,
      speed = 0.6 + Math.random() * power;
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      life: 50 + randInt(50),
      color: pickRandom(BLOOD_COLORS),
      isBlood: 1,
    });
  }
}
