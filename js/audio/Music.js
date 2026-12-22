// Музыка. Высота нот записана в герцах, 0 это пауза.

// prettier-ignore
const BASS = [110, 0, 110, 165, 131, 0, 131, 196, 98, 0, 98, 147, 104, 0, 124, 165];
// prettier-ignore
const MELODY = [
  0, 440, 0, 523, 659, 0, 523, 0, 494, 0, 392, 0, 415, 494, 0, 0,
  0, 659, 0, 587, 523, 0, 440, 0, 392, 440, 494, 0, 415, 0, 330, 0,
];
const FRAMES_PER_NOTE = 10;

export class Music {
  #synthesizer;
  #tick = 0;

  constructor(synthesizer) {
    this.#synthesizer = synthesizer;
  }

  // Вызывается каждый кадр. Раз в 10 кадров играет следующую ноту.
  update() {
    this.#tick++;
    if (this.#tick % FRAMES_PER_NOTE === 0) this.#playNote(this.#tick / FRAMES_PER_NOTE);
  }

  #playNote(noteNumber) {
    const bass = BASS[noteNumber % BASS.length];
    if (bass) {
      this.#synthesizer.playTone(bass, { duration: 0.13, wave: 'triangle', volume: 0.07 });
    }

    // Каждый четвёртый круг мелодия молчит, чтобы не надоедала
    const lap = Math.floor(noteNumber / MELODY.length);
    const isResting = lap % 4 === 3;
    const note = MELODY[noteNumber % MELODY.length];
    if (note && !isResting) this.#synthesizer.playTone(note, { duration: 0.1, volume: 0.014 });
  }
}
