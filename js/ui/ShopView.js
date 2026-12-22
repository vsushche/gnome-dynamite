// Как выглядит магазин. Что в нём продаётся, решает Shop, а этот класс только показывает.

import { CONFIG } from '../config.js';
import { element } from '../core/helpers.js';
import { sprites } from '../render/SpriteSheet.js';

export class ShopView {
  #shop;

  // onBuy, onReroll и onSkip: что сделать, когда игрок нажал кнопку.
  constructor(shop, { onBuy, onReroll, onSkip }) {
    this.#shop = shop;
    element('button-reroll').onclick = onReroll;
    element('button-skip').onclick = onSkip;
    element('cards').onclick = (event) => {
      const card = event.target.closest('button');
      if (card) onBuy(Number(card.dataset.number));
    };
  }

  show() {
    const { run, offer, canReroll } = this.#shop;
    element('shop-title').textContent = `Этаж ${run.floor} пройден!`;
    element('shop-gold').textContent = Math.floor(run.gold);
    element('cards').innerHTML = offer.map((upgrade, i) => this.#cardHtml(upgrade, i)).join('');
    element('button-reroll').textContent = 'Другие: ' + CONFIG.rerollPrice;
    element('button-reroll').disabled = !canReroll;
  }

  #cardHtml(upgrade, number) {
    const { run } = this.#shop;
    return `
      <button data-number="${number}" ${this.#shop.canAfford(upgrade) ? '' : 'disabled'}>
        <img alt="" src="${sprites.url(upgrade.icon)}">
        <b>${upgrade.name}</b>
        <small>${upgrade.text}</small>
        <i>${upgrade.levelText(run)}</i>
        <em>${upgrade.priceFor(run)}</em>
      </button>`;
  }
}
