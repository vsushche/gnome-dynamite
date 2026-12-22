// Предметы, которые можно подобрать.
//
// Здесь работает полиморфизм: этаж не проверяет, что именно подобрал гном,
// он вызывает item.giveTo(run), а каждый предмет сам знает, что дать.

import { TILE } from '../core/constants.js';
import { EVENTS } from '../core/EventBus.js';
import { randInt } from '../core/helpers.js';
import { CONFIG, POINTS } from '../config.js';
import { Entity } from './Entity.js';

class Item extends Entity {
  isRequired = true; // нужно ли собрать, чтобы открылся выход
  isTaken = false;
  dustColor = '#ffe88a';
  event = null; // о каком событии сообщить, когда предмет подобрали

  constructor(cell) {
    super(cell.col * TILE, cell.row * TILE);
    this.animationShift = randInt(60); // чтобы предметы крутились не в такт
  }

  // Отдаёт свою пользу игроку.
  giveTo(run) {}

  isTouching(player) {
    return this.isNear(player, 10, 11);
  }

  // Летит к гному, если у того есть магнит. Динамит не притягивается.
  pullTo(player, magnetRadius) {
    const distance = this.distanceTo(player);
    if (!this.isRequired || distance >= magnetRadius || distance <= 1) return;
    this.x += ((player.x - this.x) / distance) * CONFIG.magnetSpeed;
    this.y += ((player.y - this.y) / distance) * CONFIG.magnetSpeed;
  }
}

class Coin extends Item {
  event = EVENTS.coinTaken;
  value = 0; // сколько золота даёт

  giveTo(run) {
    run.gold += this.value * run.abilities.goldMultiplier;
    run.score += this.value * POINTS.perGold;
  }
}

export class BigCoin extends Coin {
  kind = 'coin';
  value = 2;
}

export class SmallCoin extends Coin {
  kind = 'smallCoin';
  value = 1;
}

export class Crystal extends Item {
  kind = 'crystal';
  event = EVENTS.crystalTaken;
  dustColor = '#7cecff';

  giveTo(run) {
    run.freezes = Math.min(CONFIG.maxFreezes, run.freezes + 1);
    run.score += POINTS.crystal;
  }
}

export class DynamitePack extends Item {
  kind = 'dynamite';
  event = EVENTS.dynamiteTaken;
  isRequired = false;

  giveTo(run) {
    run.dynamite++;
    run.score += POINTS.dynamite;
  }
}
