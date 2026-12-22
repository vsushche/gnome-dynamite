// Частицы: осколки, пыль и кровь. Каждая частица это квадратик 2 на 2 пикселя.
//
// speedX и speedY: куда и как быстро летит, life: сколько кадров ей осталось.

import { TILE, pickRandom, randInt } from './util.js';
import { game, isSolid } from './state.js';

const BLOOD_COLORS = ['#d10f1f', '#a00818', '#ff3344', '#6e0010', '#d10f1f'];
const FIRE_COLORS = ['#fff3b0', '#ffc933', '#ff7a1c', '#d6281f'];
const GRAVITY = 0.16;
const MAX_BLOOD_STAINS = 500;

// Один осколок кирпича или врага.
export function addDebris(x, y, color) {
  game.particles.push({
    x,
    y,
    speedX: (Math.random() - 0.5) * 3,
    speedY: -Math.random() * 3,
    life: 24 + randInt(20),
    color,
  });
}

// Облачко пыли: когда гном приземлился или что-то подобрал.
export function addDust(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x,
      y,
      speedX: (Math.random() - 0.5) * 1.6,
      speedY: -Math.random(),
      life: 8 + randInt(8),
      color,
    });
  }
}

// Искры взрыва.
export function addFire(x, y) {
  for (let i = 0; i < 22; i++) {
    game.particles.push({
      x,
      y,
      speedX: (Math.random() - 0.5) * 5,
      speedY: (Math.random() - 0.8) * 4,
      life: 18 + randInt(18),
      color: pickRandom(FIRE_COLORS),
    });
  }
}

// Капли крови во все стороны. power: насколько далеко разлетаются.
export function addBlood(x, y, count, power) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * 6.283;
    const speed = 0.6 + Math.random() * power;
    game.particles.push({
      x,
      y,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed - 1.2,
      life: 50 + randInt(50),
      color: pickRandom(BLOOD_COLORS),
      isBlood: true,
    });
  }
}

// Двигает все частицы на один кадр и убирает те, что отжили своё.
export function updateEffects() {
  game.particles = game.particles.filter(moveParticle);
  game.pointLabels = game.pointLabels.filter(movePointLabel);
  game.bloodStains = game.bloodStains.filter((stain) => {
    stain.life--;
    return stain.life > 0;
  });
}

// Возвращает true, если частица остаётся на экране.
function moveParticle(particle) {
  particle.life--;
  if (particle.life <= 0) return false;

  const nextX = particle.x + particle.speedX;
  const nextY = particle.y + particle.speedY;
  const hitsWall = isSolid(Math.floor(nextX / TILE), Math.floor(nextY / TILE));
  if (particle.isBlood && hitsWall) {
    addBloodStain(particle);
    return false;
  }

  particle.x = nextX;
  particle.y = nextY;
  particle.speedY += GRAVITY;
  return true;
}

// Капля долетела до стены и стала пятном.
function addBloodStain(drop) {
  if (game.bloodStains.length >= MAX_BLOOD_STAINS) return;
  game.bloodStains.push({
    x: Math.floor(drop.x),
    y: Math.floor(drop.y),
    color: drop.color,
    life: 1400 + randInt(400),
  });
}

// Надпись «+300» всплывает вверх и пропадает.
function movePointLabel(label) {
  label.life--;
  label.y -= 0.4;
  return label.life > 0;
}
