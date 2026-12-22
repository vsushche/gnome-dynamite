// Сохранение в браузере: рекорд, текущий забег и настройка звука.

const STORAGE_KEY = 'gnom1';

export const saved = { hi: 0, run: null, mute: false };

export function writeSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (error) {
    // Браузер запретил сохранять. Играть это не мешает.
  }
}

function readSave() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (text) Object.assign(saved, JSON.parse(text));
    if (saved.run && saved.run.up) saved.run = convertOldRun(saved.run);
  } catch (error) {
    saved.run = null;
  }
}

// В первой версии игры названия в сохранении были короткими.
// Переводим их в новые, чтобы старый забег не пропал.
function convertOldRun(old) {
  const newNames = {
    dyn: 'moreDynamite',
    imm: 'blastHelmet',
    mag: 'magnet',
    fro: 'longFreeze',
    bla: 'wideBlast',
    boo: 'fastBoots',
    vei: 'goldVein',
    lif: 'extraLife',
  };
  const upgrades = {};
  for (const oldName in old.up) {
    upgrades[newNames[oldName]] = old.up[oldName];
  }
  return {
    floor: old.floor,
    score: old.score,
    gold: old.gold,
    lives: old.lives,
    dynamite: old.dyn,
    freezes: old.ice,
    upgrades,
  };
}

readSave();
