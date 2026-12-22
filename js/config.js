// Правила игры. Хотите сделать игру легче или труднее, меняйте числа здесь.
//
// Время измеряется в кадрах: 60 кадров = 1 секунда.
// Скорость измеряется в пикселях за кадр. Одна клетка это 16 пикселей.
//
// Улучшения и их цены лежат в upgrades/upgrades.js.
// Числа, которые влияют только на красоту, лежат рядом со своим кодом.

export const CONFIG = {
  // С чем гном начинает игру
  startLives: 3,
  startDynamite: 3,
  startFreezes: 1,

  // Сколько кадров гнома нельзя ранить
  invulnerableAtStart: 120, // в начале этажа
  invulnerableAfterDeath: 150, // после потери жизни

  // Больше стольких жизней не купить
  maxLives: 8,

  // Скорость гнома
  runSpeed: 1.35,
  climbSpeed: 1.2,
  fallSpeed: 3,

  // Динамит
  fuseTime: 80, // сколько горит фитиль
  holeTime: 430, // через сколько яма зарастает
  trappedTime: 270, // сколько гоблин сидит в яме

  // Кого убивает взрыв: расстояние от шашки в клетках
  blastReachSide: 1.75, // влево и вправо
  blastReachUpDown: 1.6, // вверх и вниз, для врагов
  blastReachUpDownPlayer: 1.5, // вверх и вниз, для гнома (чуть добрее)

  // Заморозка
  freezeTime: 240, // сколько враг остаётся во льду
  freezeRadius: 7, // радиус в клетках

  // Больше стольких зарядов заморозки накопить нельзя
  maxFreezes: 9,

  // С какой скоростью предметы летят к магниту
  magnetSpeed: 2.6,

  // Сколько длится сцена гибели гнома
  deathTime: 140,

  // Враги
  respawnTime: 360, // через сколько убитый враг появляется снова
  spawnTime: 90, // сколько враг появляется, в это время он не опасен
  batAttackChance: 0.36, // как часто мышь бросается на гнома, а не летит куда попало

  // Как близко враг должен подойти, чтобы поймать гнома (в пикселях)
  catchReachSide: 9, // влево и вправо
  goblinCatchReachUpDown: 11, // вверх и вниз, для гоблина
  batCatchReachUpDown: 9, // вверх и вниз, для мыши
  ghostCatchReachUpDown: 10, // вверх и вниз, для привидения

  // Привидение
  ghostEscapeSpeed: 1.8, // как быстро удирает от света
  ghostFearTime: 100, // сколько ещё боится после того, как свет погас
  lampLength: 52, // длина луча фонаря в пикселях

  // Цена кнопки «Другие» в магазине
  rerollPrice: 5,
};

// Сколько очков за что дают.
export const POINTS = {
  perGold: 50, // за каждый золотой: маленькая монета это 1, большая 2
  crystal: 250,
  dynamite: 50,
  enemyBlown: 300, // взорвали врага
  frozenEnemyBlown: 500, // взорвали врага во льду
  enemyCrushed: 500, // врага раздавила зарастающая яма
  floor: (floor) => 500 + 100 * floor, // прошли этаж
};

// Чем глубже этаж, тем труднее. Math.min задаёт предел, выше которого число не растёт.
export const LEVEL_RULES = {
  // Каждое привидение занимает место одного гоблина, иначе слишком трудно
  goblins: (floor) => Math.min(6, 1 + Math.floor(floor / 2)) - LEVEL_RULES.ghosts(floor),
  bats: (floor) => Math.min(5, Math.floor((floor + 1) / 2)),
  goblinSpeed: (floor) => Math.min(1.05, 0.5 + 0.045 * floor),
  // Как часто гоблин ошибается дорогой. Math.max не даёт ему стать совсем безошибочным
  goblinMistakeChance: (floor) => Math.max(0.08, 0.3 - 0.02 * floor),
  batSpeed: (floor) => Math.min(1.1, 0.62 + 0.035 * floor),
  // Привидения: с третьего этажа одно, с шестого два. Больше не надо, убить их нельзя
  ghosts: (floor) => Math.min(2, Math.floor(floor / 3)),
  ghostSpeed: (floor) => Math.min(0.95, 0.5 + 0.03 * floor),
  coins: (floor) => Math.min(30, 16 + floor),
  crystals: (floor) => Math.min(6, 2 + Math.floor(floor / 2)),
  dynamite: (floor) => Math.min(4, 2 + Math.floor(floor / 4)),
};
