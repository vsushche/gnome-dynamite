// Звуки игры. Подписан на события (паттерн «Наблюдатель»), поэтому остальной код
// ничего о звуках не знает.

import { EVENTS } from '../core/EventBus.js';

export class SoundEffects {
  #synthesizer;

  constructor(synthesizer, events) {
    this.#synthesizer = synthesizer;

    events.on(EVENTS.coinTaken, () => this.#coin());
    events.on(EVENTS.crystalTaken, () => this.#crystal());
    events.on(EVENTS.dynamiteTaken, () => this.#takeDynamite());
    events.on(EVENTS.shopRerolled, () => this.#takeDynamite());
    events.on(EVENTS.fuseLit, () => this.#lightFuse());
    events.on(EVENTS.explosion, () => this.#explosion());
    events.on(EVENTS.freezeUsed, () => this.#freeze());
    events.on(EVENTS.playerCaught, () => this.#death());
    events.on(EVENTS.playerBitten, () => this.#bite());
    events.on(EVENTS.playerLaughed, () => this.#madLaugh());
    events.on(EVENTS.enemyCrushed, () => this.#crush());
    events.on(EVENTS.exitOpened, () => this.#fanfare());
    events.on(EVENTS.floorFinished, () => this.#fanfare());
    events.on(EVENTS.upgradeBought, () => this.#buy());
    events.on(EVENTS.actionDenied, () => this.#notAllowed());
  }

  #coin() {
    this.#synthesizer.playTone(988, { duration: 0.05 });
    this.#synthesizer.playTone(1319, { duration: 0.12, delay: 0.05 });
  }

  #crystal() {
    this.#synthesizer.playNotes([1047, 1319, 1568, 2093], 0.04, {
      duration: 0.09,
      wave: 'triangle',
      volume: 0.09,
    });
  }

  #takeDynamite() {
    this.#synthesizer.playTone(330, { duration: 0.06 });
    this.#synthesizer.playTone(494, { duration: 0.1, delay: 0.06 });
  }

  #lightFuse() {
    this.#synthesizer.playTone(200, { duration: 0.1, slideTo: 420 });
  }

  #explosion() {
    this.#synthesizer.playNoise(0.5, 0.28);
    this.#synthesizer.playTone(140, { duration: 0.4, volume: 0.1, slideTo: 35 });
  }

  #freeze() {
    this.#synthesizer.playTone(2400, {
      duration: 0.35,
      wave: 'triangle',
      volume: 0.12,
      slideTo: 500,
    });
    this.#synthesizer.playTone(1800, { duration: 0.3, volume: 0.03, slideTo: 300, delay: 0.05 });
  }

  #death() {
    this.#synthesizer.playNotes([523, 440, 349, 262, 175], 0.11, { duration: 0.14, volume: 0.07 });
  }

  #bite() {
    this.#synthesizer.playNoise(0.09, 0.16);
    this.#synthesizer.playTone(95, { duration: 0.09, wave: 'sawtooth', volume: 0.07, slideTo: 45 });
  }

  // Каждый раз немного другой высоты, чтобы звучало безумнее
  #madLaugh() {
    const pitch = 0.8 + Math.random() * 0.6;
    const notes = [880, 620, 830, 580, 780, 520].map((note) => note * pitch);
    this.#synthesizer.playNotes(notes, 0.055, { duration: 0.06, volume: 0.05 });
  }

  #crush() {
    this.#synthesizer.playNoise(0.18, 0.2);
    this.#synthesizer.playTone(220, { duration: 0.2, wave: 'sawtooth', volume: 0.06, slideTo: 60 });
  }

  #fanfare() {
    this.#synthesizer.playNotes([523, 659, 784, 1047, 1319], 0.08, {
      duration: 0.14,
      volume: 0.06,
    });
  }

  #buy() {
    this.#synthesizer.playTone(784);
    this.#synthesizer.playTone(1175, { duration: 0.16, volume: 0.06, delay: 0.08 });
  }

  #notAllowed() {
    this.#synthesizer.playTone(120, { duration: 0.1 });
  }
}
