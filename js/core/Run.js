// Один забег: чего игрок добился с начала игры.

import { CONFIG } from '../config.js';
import { UPGRADES } from '../upgrades/upgrades.js';

export class Run {
  constructor(snapshot = {}) {
    this.floor = snapshot.floor ?? 1;
    this.score = snapshot.score ?? 0;
    this.gold = snapshot.gold ?? 0;
    this.lives = snapshot.lives ?? CONFIG.startLives;
    this.dynamite = snapshot.dynamite ?? CONFIG.startDynamite;
    this.freezes = snapshot.freezes ?? CONFIG.startFreezes;
    this.upgrades = { ...snapshot.upgrades }; // { magnet: 2 } значит «магнит второго уровня»
    this.#updateAbilities();
  }

  // Паттерн «Снимок» (Memento): превращает забег в простые данные,
  // которые можно сохранить. Обратно их принимает конструктор.
  toSnapshot() {
    return {
      floor: this.floor,
      score: this.score,
      gold: this.gold,
      lives: this.lives,
      dynamite: this.dynamite,
      freezes: this.freezes,
      upgrades: { ...this.upgrades },
    };
  }

  // Уровень улучшения. 0 значит «не куплено».
  upgradeLevel(id) {
    return this.upgrades[id] || 0;
  }

  addUpgrade(upgrade) {
    this.upgrades[upgrade.id] = this.upgradeLevel(upgrade.id) + 1;
    upgrade.onBuy(this);
    this.#updateAbilities();
  }

  goToNextFloor() {
    this.floor++;
    for (const upgrade of UPGRADES) {
      upgrade.onNewFloor(this, this.upgradeLevel(upgrade.id));
    }
  }

  // Паттерн «Декоратор» (Decorator), упрощённый: берём обычные способности гнома,
  // и каждое купленное улучшение добавляет к ним своё.
  #updateAbilities() {
    this.abilities = {
      runSpeed: CONFIG.runSpeed,
      freezeTime: CONFIG.freezeTime,
      blastReachSide: CONFIG.blastReachSide,
      extraBlastWidth: 0, // сколько ещё кирпичей ломается с каждой стороны
      isBlastProof: false,
      magnetRadius: 0,
      goldMultiplier: 1,
    };
    for (const upgrade of UPGRADES) {
      const level = this.upgradeLevel(upgrade.id);
      if (level > 0) upgrade.improve(this.abilities, level);
    }
  }
}
