// Паттерн «Наблюдатель» (Observer).
//
// Одни части игры сообщают о событиях, другие на них подписаны.
// Например, взрыв не знает про звук. Он просто говорит «я взорвался»,
// а звуковая часть это слышит и играет «бум».

export const EVENTS = {
  // Изменились счёт, золото, жизни или запасы: пора обновить счётчики
  statsChanged: 'statsChanged',

  // Гном
  fuseLit: 'fuseLit',
  freezeUsed: 'freezeUsed',
  actionDenied: 'actionDenied', // нет динамита или заморозки
  playerCaught: 'playerCaught', // передаёт врага, который поймал (при взрыве null)
  playerBitten: 'playerBitten',
  playerLaughed: 'playerLaughed', // хохочет, потому что сошёл с ума

  // Поле
  explosion: 'explosion',
  enemyCrushed: 'enemyCrushed',
  coinTaken: 'coinTaken',
  crystalTaken: 'crystalTaken',
  dynamiteTaken: 'dynamiteTaken',
  exitOpened: 'exitOpened',

  // Ход игры
  gameStarted: 'gameStarted',
  floorFinished: 'floorFinished',
  livesEnded: 'livesEnded',
  upgradeBought: 'upgradeBought', // передаёт купленное улучшение
  shopRerolled: 'shopRerolled',
};

export class EventBus {
  #listeners = {};

  // Подписаться: при событии будет вызвана функция listener.
  on(event, listener) {
    if (!this.#listeners[event]) this.#listeners[event] = [];
    this.#listeners[event].push(listener);
  }

  // Сообщить всем подписчикам, что событие случилось.
  // data: подробности, если они нужны, например кто поймал гнома.
  emit(event, data) {
    const listeners = this.#listeners[event] || [];
    for (const listener of listeners) listener(data);
  }
}
