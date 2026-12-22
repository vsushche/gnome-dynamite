// Магазин: предлагает три случайных улучшения и продаёт их.

import { pickRandom, randInt } from '../core/helpers.js';
import { CONFIG } from '../config.js';
import { UPGRADES } from './upgrades.js';

export class Shop {
  constructor(run) {
    this.run = run;
    this.offer = this.#chooseOffer();
  }

  get canReroll() {
    return this.run.gold >= CONFIG.rerollPrice;
  }

  canAfford(upgrade) {
    return upgrade.priceFor(this.run) <= this.run.gold;
  }

  // Покупает улучшение с карточки. Возвращает true, если получилось.
  buy(cardNumber) {
    const upgrade = this.offer[cardNumber];
    if (!upgrade || !this.canAfford(upgrade)) return false;
    this.run.gold -= upgrade.priceFor(this.run);
    this.run.addUpgrade(upgrade);
    return true;
  }

  // Меняет карточки за золото. Возвращает true, если получилось.
  reroll() {
    if (!this.canReroll) return false;
    this.run.gold -= CONFIG.rerollPrice;
    this.offer = this.#chooseOffer();
    return true;
  }

  // Выбирает три разных улучшения. По возможности хотя бы одно будет по карману.
  #chooseOffer() {
    const available = UPGRADES.filter((upgrade) => upgrade.isAvailable(this.run));
    const offer = [];
    while (offer.length < 3 && available.length > 0) {
      const index = randInt(available.length);
      offer.push(available[index]);
      available.splice(index, 1); // чтобы не выбрать его второй раз
    }

    const hasAffordable = offer.some((upgrade) => this.canAfford(upgrade));
    if (!hasAffordable) {
      const affordable = available.filter((upgrade) => this.canAfford(upgrade));
      if (affordable.length > 0) offer[randInt(offer.length)] = pickRandom(affordable);
    }
    return offer;
  }
}
