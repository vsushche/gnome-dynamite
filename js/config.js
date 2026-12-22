// Все настройки игры. Хотите сделать игру легче или труднее, меняйте числа здесь.
//
// Время измеряется в кадрах: 60 кадров = 1 секунда.
// Скорость измеряется в пикселях за кадр.

export const CONFIG = {
  // С чем гном начинает игру
  startLives: 3,
  startDynamite: 3,
  startFreezes: 1,

  // Скорость гнома
  runSpeed: 1.35,
  climbSpeed: 1.2,
  fallSpeed: 3,

  // Динамит
  fuseTime: 80, // сколько горит фитиль
  holeTime: 430, // через сколько яма зарастает
  trappedTime: 270, // сколько гоблин сидит в яме
  blastRadius: 1.75, // радиус взрыва в клетках

  // Заморозка
  freezeTime: 240, // сколько враг остаётся во льду
  freezeRadius: 7, // радиус в клетках

  // Сколько длится сцена гибели гнома
  deathTime: 140,

  // Через сколько убитый враг появляется снова
  respawnTime: 360,
};

// Чем глубже этаж, тем труднее. Math.min задаёт предел, выше которого число не растёт.
export const LEVEL_RULES = {
  goblins: (floor) => Math.min(6, 1 + Math.floor(floor / 2)),
  bats: (floor) => Math.min(5, Math.floor((floor + 1) / 2)),
  goblinSpeed: (floor) => Math.min(1.05, 0.5 + 0.045 * floor),
  batSpeed: (floor) => Math.min(1.1, 0.62 + 0.035 * floor),
  coins: (floor) => Math.min(30, 16 + floor),
  crystals: (floor) => Math.min(6, 2 + Math.floor(floor / 2)),
  dynamite: (floor) => Math.min(4, 2 + Math.floor(floor / 4)),
};

// Улучшения в магазине.
// icon: имя картинки из sprites.js, maxLevel: сколько раз можно купить, cost: цена первого уровня.
export const UPGRADES = {
  moreDynamite: {
    name: 'Больше динамита',
    text: '+2 сразу и ещё +1 на каждом этаже',
    icon: 'dynamite',
    maxLevel: 3,
    cost: 18,
  },
  blastHelmet: {
    name: 'Каска сапёра',
    text: 'Свои взрывы больше не ранят',
    icon: 'helmet',
    maxLevel: 1,
    cost: 34,
  },
  magnet: {
    name: 'Магнит',
    text: 'Монеты и кристаллы летят к гному',
    icon: 'magnet',
    maxLevel: 3,
    cost: 20,
  },
  longFreeze: {
    name: 'Вечная мерзлота',
    text: 'Заморозка длится на 2 секунды дольше',
    icon: 'snowflake',
    maxLevel: 3,
    cost: 16,
  },
  wideBlast: {
    name: 'Тройной заряд',
    text: 'Взрыв пробивает яму шире',
    icon: 'blast',
    maxLevel: 2,
    cost: 22,
  },
  fastBoots: {
    name: 'Быстрые сапоги',
    text: 'Гном бегает на 10% быстрее',
    icon: 'boot',
    maxLevel: 3,
    cost: 22,
  },
  goldVein: {
    name: 'Золотая жила',
    text: 'На 50% больше золота с монет',
    icon: 'goldOre',
    maxLevel: 2,
    cost: 24,
  },
  extraLife: {
    name: 'Запасная каска',
    text: 'Плюс одна жизнь',
    icon: 'helmet',
    maxLevel: 99,
    cost: 26,
  },
};
