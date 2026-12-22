// Паттерн «Фасад» (Facade): всё, что нужно только для красоты, за одной простой дверью.
//
// Остальная игра говорит «добавь крови», а как летят капли, её не касается.

import { TILE } from '../core/constants.js';
import { pickRandom, randInt } from '../core/helpers.js';
import { CONFIG } from '../config.js';
import { wallColors } from '../render/wallColors.js';
import { BloodDrop, BloodStain, ExplosionFlash, FreezeWave, Particle, Label } from './particles.js';

const BLOOD_COLORS = ['#d10f1f', '#a00818', '#ff3344', '#6e0010', '#d10f1f'];
const FIRE_COLORS = ['#fff3b0', '#ffc933', '#ff7a1c', '#d6281f'];
const ICE_COLORS = ['#d8fbff', '#48d8f5', '#fff'];
const MAX_BLOOD_STAINS = 500;

export class EffectSystem {
  #grid;
  #shakeTime = 0;

  particles = [];
  bloodStains = [];
  labels = [];
  explosionFlashes = [];
  freezeWaves = [];

  constructor(grid) {
    this.#grid = grid;
  }

  get isShaking() {
    return this.#shakeTime > 0;
  }

  // Трясёт экран столько кадров.
  shake(time) {
    this.#shakeTime = time;
  }

  update() {
    this.particles = this.#updateAll(this.particles);
    this.labels = this.#updateAll(this.labels);
    this.bloodStains = this.#updateAll(this.bloodStains);
    this.explosionFlashes = this.#updateAll(this.explosionFlashes);
    this.freezeWaves = this.#updateAll(this.freezeWaves);
    if (this.isShaking) this.#shakeTime--;
  }

  // Обновляет эффекты и возвращает только те, что ещё живы.
  #updateAll(effects) {
    for (const effect of effects) effect.update();
    return effects.filter((effect) => effect.isAlive);
  }

  // ---------- Осколки, пыль и огонь ----------

  // Осколки разбитого кирпича.
  addBrickDebris(col, row, floor) {
    const { light, main, dark } = wallColors(floor);
    this.#addDebris(col * TILE, row * TILE, 9, [light, main, dark]);
  }

  addEnemyDebris(enemy) {
    const colors = enemy.isFrozen ? ICE_COLORS : enemy.debrisColors;
    this.#addDebris(enemy.x, enemy.y, 16, colors);
  }

  // Осколки вылетают из случайных мест клетки.
  #addDebris(x, y, count, colors) {
    for (let i = 0; i < count; i++) {
      this.particles.push(
        new Particle({
          x: x + randInt(TILE),
          y: y + randInt(TILE),
          color: pickRandom(colors),
          speedX: (Math.random() - 0.5) * 3,
          speedY: -Math.random() * 3,
          life: 24 + randInt(20),
        }),
      );
    }
  }

  // Облачко пыли: когда гном приземлился или что-то подобрал.
  addDust(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      this.particles.push(
        new Particle({
          x,
          y,
          color,
          speedX: (Math.random() - 0.5) * 1.6,
          speedY: -Math.random(),
          life: 8 + randInt(8),
        }),
      );
    }
  }

  addFire(x, y) {
    for (let i = 0; i < 22; i++) {
      this.particles.push(
        new Particle({
          x,
          y,
          speedX: (Math.random() - 0.5) * 5,
          speedY: (Math.random() - 0.8) * 4,
          life: 18 + randInt(18),
          color: pickRandom(FIRE_COLORS),
        }),
      );
    }
  }

  // ---------- Кровь ----------

  // Капли во все стороны. power: насколько далеко разлетаются.
  addBlood(x, y, count, power) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 6.283;
      const speed = 0.6 + Math.random() * power;
      const options = {
        x,
        y,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed - 1.2,
        life: 50 + randInt(50),
        color: pickRandom(BLOOD_COLORS),
      };
      this.particles.push(new BloodDrop(options, this, this.#grid));
    }
  }

  addBloodStain(x, y, color) {
    if (this.bloodStains.length >= MAX_BLOOD_STAINS) return;
    this.bloodStains.push(new BloodStain(x, y, color, 1400 + randInt(400)));
  }

  // ---------- Вспышки и надписи ----------

  addExplosionFlash(x, y) {
    this.explosionFlashes = [new ExplosionFlash(x, y)];
    this.shake(14);
  }

  addFreezeWave(x, y) {
    this.freezeWaves = [new FreezeWave(x, y, CONFIG.freezeRadius * TILE)];
  }

  addPointLabel(x, y, points) {
    this.addLabel(x, y, '+' + points);
  }

  // Короткая надпись над полем. Доступные знаки перечислены в effectLayers.js.
  addLabel(x, y, text) {
    this.labels.push(new Label(x, y, text));
  }
}
