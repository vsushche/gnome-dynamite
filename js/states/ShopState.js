import { GameState } from './GameState.js';
import { EVENTS } from '../core/EventBus.js';
import { Shop } from '../upgrades/Shop.js';
import { ShopView } from '../ui/ShopView.js';

// Магазин между этажами.
export class ShopState extends GameState {
  #shop;
  #view;

  enter() {
    this.#shop = new Shop(this.game.run);
    this.#view = new ShopView(this.#shop, {
      onBuy: (cardNumber) => this.buyCard(cardNumber),
      onReroll: () => this.#reroll(),
      onSkip: () => this.game.goToNextFloor(),
    });
    this.#view.show();
    this.game.screens.show('screen-shop');
  }

  buyCard(cardNumber) {
    const upgrade = this.#shop.offer[cardNumber];
    const isBought = this.#shop.buy(cardNumber);
    if (!isBought) return;
    this.game.events.emit(EVENTS.upgradeBought, upgrade);
    this.game.goToNextFloor();
  }

  #reroll() {
    const isChanged = this.#shop.reroll();
    if (!isChanged) return;
    this.game.events.emit(EVENTS.shopRerolled);
    this.game.events.emit(EVENTS.statsChanged);
    this.#view.show();
  }
}
