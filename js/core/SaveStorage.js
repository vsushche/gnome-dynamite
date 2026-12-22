// Сохранение в браузере: рекорд, текущий забег и настройка звука.

const STORAGE_KEY = 'gnom1';

export class SaveStorage {
  constructor() {
    this.record = 0;
    this.run = null; // снимок забега, который можно продолжить
    this.isMuted = false;
    this.#read();
  }

  // Запоминает рекорд, если он побит.
  updateRecord(score) {
    if (score > this.record) this.record = score;
  }

  write() {
    const data = { hi: this.record, run: this.run, mute: this.isMuted };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      // Браузер запретил сохранять. Играть это не мешает.
    }
  }

  #read() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      this.record = data.hi || 0;
      this.run = data.run || null;
      this.isMuted = Boolean(data.mute);
      if (this.run && this.run.up) this.run = this.#convertOldRun(this.run);
    } catch (error) {
      // Сохранение испорчено, начинаем с чистого листа
    }
  }

  // В первой версии игры названия в сохранении были короткими.
  // Переводим их в новые, чтобы старый забег не пропал.
  #convertOldRun(old) {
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
    const { floor, score, gold, lives, dyn, ice } = old;
    return { floor, score, gold, lives, dynamite: dyn, freezes: ice, upgrades };
  }
}
