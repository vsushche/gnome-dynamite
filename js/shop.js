// Магазин между этажами: три случайных улучшения на выбор.

import { element, pickRandom, randInt } from './util.js';
import { UPGRADES } from './config.js';
import { game, upgradeLevel } from './state.js';
import { spriteUrls } from './sprites.js';
import { sounds } from './audio.js';
import { updateHud } from './hud.js';
import { showScreen, startFloor } from './screens.js';

const REROLL_PRICE = 5; // цена кнопки «Другие»
const MAX_LIVES = 8;

export function openShop() {
  game.mode = 'shop';
  game.shopOffer = chooseOffer();
  showShop();
}

// Сколько стоит следующий уровень улучшения.
function priceOf(id) {
  const basePrice = UPGRADES[id].cost;
  if (id === 'extraLife') return basePrice + game.floor * 3;
  return basePrice + upgradeLevel(id) * 14;
}

function canAfford(id) {
  return priceOf(id) <= game.gold;
}

function canStillBuy(id) {
  if (id === 'extraLife' && game.lives >= MAX_LIVES) return false;
  return upgradeLevel(id) < UPGRADES[id].maxLevel;
}

// Выбирает три разных улучшения. По возможности хотя бы одно будет по карману.
function chooseOffer() {
  const available = Object.keys(UPGRADES).filter(canStillBuy);
  const offer = [];
  while (offer.length < 3 && available.length > 0) {
    const index = randInt(available.length);
    offer.push(available[index]);
    available.splice(index, 1); // чтобы не выбрать его второй раз
  }

  if (!offer.some(canAfford)) {
    const affordable = available.filter(canAfford);
    if (affordable.length > 0) offer[randInt(offer.length)] = pickRandom(affordable);
  }
  return offer;
}

function showShop() {
  element('shop-title').textContent = `Этаж ${game.floor} пройден!`;
  element('shop-gold').textContent = Math.floor(game.gold);
  element('cards').innerHTML = game.shopOffer.map(cardHtml).join('');
  element('button-reroll').disabled = game.gold < REROLL_PRICE;
  showScreen('screen-shop');
}

function cardHtml(id) {
  const upgrade = UPGRADES[id];
  let levelText = `Уровень ${upgradeLevel(id) + 1} из ${upgrade.maxLevel}`;
  if (upgrade.maxLevel === 1) levelText = 'Навсегда';
  if (id === 'extraLife') levelText = 'Жизней: ' + game.lives;

  return `
    <button data-upgrade="${id}" ${canAfford(id) ? '' : 'disabled'}>
      <img alt="" src="${spriteUrls[upgrade.icon]}">
      <b>${upgrade.name}</b>
      <small>${upgrade.text}</small>
      <i>${levelText}</i>
      <em>${priceOf(id)}</em>
    </button>`;
}

// Покупает улучшение и ведёт на следующий этаж.
export function buyUpgrade(id) {
  if (game.mode !== 'shop' || !id || !canAfford(id)) return;
  game.gold -= priceOf(id);
  game.upgrades[id] = upgradeLevel(id) + 1;
  if (id === 'moreDynamite') game.dynamite += 2;
  if (id === 'extraLife') game.lives++;
  sounds.buy();
  goToNextFloor();
}

function goToNextFloor() {
  game.floor++;
  game.dynamite += upgradeLevel('moreDynamite');
  startFloor();
}

element('cards').onclick = (event) => {
  const card = event.target.closest('button');
  if (card) buyUpgrade(card.dataset.upgrade);
};

element('button-skip').onclick = () => {
  if (game.mode === 'shop') goToNextFloor();
};

element('button-reroll').onclick = () => {
  if (game.gold < REROLL_PRICE) return;
  game.gold -= REROLL_PRICE;
  game.shopOffer = chooseOffer();
  sounds.takeDynamite();
  updateHud();
  showShop();
};
