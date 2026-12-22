// Баланс и улучшения: всё, что захочется подкрутить.

const CFG = {
  lives: 3,
  dynamite: 3,
  freeze: 1,
  speed: 1.35,
  climb: 1.2,
  fall: 3, // пикселей за кадр (60 к/с)
  fuse: 80,
  hole: 430,
  trapped: 270, // кадры: фитиль, дыра до зарастания, гоблин в яме
  freezeTime: 240,
  freezeRadius: 7,
  blastRadius: 1.75,
  goblins: (f) => Math.min(6, 1 + (f >> 1)),
  bats: (f) => Math.min(5, (f + 1) >> 1),
  goblinSpeed: (f) => Math.min(1.05, 0.5 + 0.045 * f),
  batSpeed: (f) => Math.min(1.1, 0.62 + 0.035 * f),
  coins: (f) => Math.min(30, 16 + f),
  crystals: (f) => Math.min(6, 2 + (f >> 1)),
  packs: (f) => Math.min(4, 2 + (f >> 2)),
};

const UPGRADES = {
  dyn: { name: 'Больше динамита', desc: '+2 сразу и ещё +1 на каждом этаже', max: 3, cost: 18 },
  imm: { name: 'Каска сапёра', desc: 'Свои взрывы больше не ранят', max: 1, cost: 34 },
  mag: { name: 'Магнит', desc: 'Монеты и кристаллы летят к гному', max: 3, cost: 20 },
  fro: { name: 'Вечная мерзлота', desc: 'Заморозка длится на 2 секунды дольше', max: 3, cost: 16 },
  bla: { name: 'Тройной заряд', desc: 'Взрыв пробивает яму шире', max: 2, cost: 22 },
  boo: { name: 'Быстрые сапоги', desc: 'Гном бегает на 10% быстрее', max: 3, cost: 22 },
  vei: { name: 'Золотая жила', desc: 'На 50% больше золота с монет', max: 2, cost: 24 },
  lif: { name: 'Запасная каска', desc: 'Плюс одна жизнь', max: 99, cost: 26 },
};
