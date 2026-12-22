// Статистика: сколько играют, где погибают и что покупают.
//
// Как и звуки, подписана на события (паттерн «Наблюдатель»), поэтому остальная игра
// о ней не знает. Считает сервис GoatCounter, он подключён в index.html.
// Посмотреть цифры: https://gnome-dynamite.goatcounter.com

import { EVENTS } from './EventBus.js';

const KILLER_NAMES = {
  goblin: 'гоблин',
  bat: 'летучая мышь',
  ghost: 'привидение',
  dynamite: 'свой динамит',
};

export class Analytics {
  constructor(game) {
    const { events } = game;

    events.on(EVENTS.gameStarted, () => {
      this.#count('game-started', 'Игра начата');
    });
    events.on(EVENTS.floorFinished, () => {
      this.#count(`floor-${game.run.floor}-finished`, `Пройден этаж ${game.run.floor}`);
    });
    events.on(EVENTS.livesEnded, () => {
      this.#count(`game-over-floor-${game.run.floor}`, `Игра окончена на этаже ${game.run.floor}`);
    });
    events.on(EVENTS.playerCaught, (killer) => {
      const cause = killer ? killer.kind : 'dynamite'; // без врага гном гибнет только от взрыва
      this.#count(`killed-by-${cause}`, `Причина гибели: ${KILLER_NAMES[cause]}`);
    });
    events.on(EVENTS.upgradeBought, (upgrade) => {
      this.#count(`bought-${upgrade.id}`, `Куплено: ${upgrade.name}`);
    });
  }

  // Прибавляет единицу к счётчику с таким названием.
  #count(name, title) {
    // Счётчик мог не загрузиться или его закрыл блокировщик рекламы. Играть это не мешает.
    if (!window.goatcounter || !window.goatcounter.count) return;
    window.goatcounter.count({
      path: name,
      title,
      event: true,
      no_session: true, // считать каждый раз, а не один раз на посетителя
    });
  }
}
