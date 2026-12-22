// Все настройки игры. Хотите сделать игру легче или труднее, меняйте числа здесь.
// Улучшения и их цены лежат отдельно, в upgrades/upgrades.js.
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
