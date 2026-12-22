// Улучшения из магазина. Паттерн «Стратегия» (Strategy).
//
// Каждое улучшение это отдельный класс, и он сам знает, что меняет.
// Чтобы добавить новое, напишите класс и допишите его в список UPGRADES внизу.

import { CONFIG } from '../config.js';
import { TILE } from '../core/constants.js';

class Upgrade {
  id = ''; // под этим именем улучшение хранится в сохранении, поэтому его не меняем
  name = '';
  text = '';
  icon = ''; // имя картинки из pictures.js
  maxLevel = 1; // сколько раз можно купить
  cost = 0; // цена первого уровня

  // Меняет способности гнома. level: какой уровень куплен.
  improve(abilities, level) {}

  // Что получить сразу при покупке.
  onBuy(run) {}

  // Что получать на каждом новом этаже.
  onNewFloor(run, level) {}

  // Сколько стоит следующий уровень.
  priceFor(run) {
    return this.cost + run.upgradeLevel(this.id) * 14;
  }

  isAvailable(run) {
    return run.upgradeLevel(this.id) < this.maxLevel;
  }

  // Подпись на карточке.
  levelText(run) {
    if (this.maxLevel === 1) return 'Навсегда';
    return `Уровень ${run.upgradeLevel(this.id) + 1} из ${this.maxLevel}`;
  }
}

class MoreDynamite extends Upgrade {
  id = 'moreDynamite';
  name = 'Больше динамита';
  text = '+2 сразу и ещё +1 на каждом этаже';
  icon = 'dynamite';
  maxLevel = 3;
  cost = 18;

  onBuy(run) {
    run.dynamite += 2;
  }

  onNewFloor(run, level) {
    run.dynamite += level;
  }
}

class BlastHelmet extends Upgrade {
  id = 'blastHelmet';
  name = 'Каска сапёра';
  text = 'Свои взрывы больше не ранят';
  icon = 'helmet';
  maxLevel = 1;
  cost = 34;

  improve(abilities) {
    abilities.isBlastProof = true;
  }
}

class Magnet extends Upgrade {
  id = 'magnet';
  name = 'Магнит';
  text = 'Монеты и кристаллы летят к гному';
  icon = 'magnet';
  maxLevel = 3;
  cost = 20;

  improve(abilities, level) {
    abilities.magnetRadius = (1.2 + 1.2 * level) * TILE;
  }
}

class LongFreeze extends Upgrade {
  id = 'longFreeze';
  name = 'Вечная мерзлота';
  text = 'Заморозка длится на 2 секунды дольше';
  icon = 'snowflake';
  maxLevel = 3;
  cost = 16;

  improve(abilities, level) {
    abilities.freezeTime += 120 * level; // 120 кадров это 2 секунды
  }
}

class WideBlast extends Upgrade {
  id = 'wideBlast';
  name = 'Тройной заряд';
  text = 'Взрыв пробивает яму шире';
  icon = 'blast';
  maxLevel = 2;
  cost = 22;

  improve(abilities, level) {
    abilities.extraBlastWidth = level;
    abilities.blastReachSide += 0.5 * level;
  }
}

class FastBoots extends Upgrade {
  id = 'fastBoots';
  name = 'Быстрые сапоги';
  text = 'Гном бегает на 10% быстрее';
  icon = 'boot';
  maxLevel = 3;
  cost = 22;

  improve(abilities, level) {
    abilities.runSpeed *= 1 + 0.1 * level;
  }
}

class GoldVein extends Upgrade {
  id = 'goldVein';
  name = 'Золотая жила';
  text = 'На 50% больше золота с монет';
  icon = 'goldOre';
  maxLevel = 2;
  cost = 24;

  improve(abilities, level) {
    abilities.goldMultiplier += 0.5 * level;
  }
}

class ExtraLife extends Upgrade {
  id = 'extraLife';
  name = 'Запасная каска';
  text = 'Плюс одна жизнь';
  icon = 'helmet';
  cost = 26;

  onBuy(run) {
    run.lives++;
  }

  // Дорожает не с каждой покупкой, а с каждым этажом
  priceFor(run) {
    return this.cost + run.floor * 3;
  }

  isAvailable(run) {
    return run.lives < CONFIG.maxLives;
  }

  levelText(run) {
    return 'Жизней: ' + run.lives;
  }
}

export const UPGRADES = [
  new MoreDynamite(),
  new BlastHelmet(),
  new Magnet(),
  new LongFreeze(),
  new WideBlast(),
  new FastBoots(),
  new GoldVein(),
  new ExtraLife(),
];
