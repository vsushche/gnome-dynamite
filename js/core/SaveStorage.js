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
    } catch (error) {
      // Сохранение испорчено, начинаем с чистого листа
    }
  }
}
