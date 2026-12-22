// Синтезатор: создаёт звук прямо в браузере, без файлов.

export class Synthesizer {
  #storage;
  #audio = null; // звуковая система браузера
  #noise = null; // запись шипения для взрывов

  constructor(storage) {
    this.#storage = storage;
  }

  // Браузер разрешает звук только после нажатия кнопки, поэтому включаем его отдельно.
  unlock() {
    try {
      if (!this.#audio) this.#audio = new (window.AudioContext || window.webkitAudioContext)();
      this.#audio.resume();
    } catch (error) {
      // Звука не будет, но играть можно
    }
  }

  get #isSilent() {
    return this.#storage.isMuted || !this.#audio;
  }

  // Играет одну ноту.
  // frequency: высота в герцах, duration: длительность в секундах,
  // wave: тембр ('square' резкий, 'triangle' мягкий, 'sawtooth' грубый),
  // slideTo: к какой высоте съехать к концу, delay: через сколько секунд начать.
  playTone(
    frequency,
    { duration = 0.08, wave = 'square', volume = 0.05, slideTo = 0, delay = 0 } = {},
  ) {
    if (this.#isSilent) return;
    const start = this.#audio.currentTime + delay;
    const end = start + duration;

    const tone = this.#audio.createOscillator();
    tone.type = wave;
    tone.frequency.setValueAtTime(frequency, start);
    if (slideTo) tone.frequency.exponentialRampToValueAtTime(slideTo, end);

    tone.connect(this.#createFadeOut(volume, 0.0005, start, end));
    tone.start(start);
    tone.stop(end + 0.02);
  }

  // Играет несколько нот подряд. step: время между началами нот в секундах.
  playNotes(frequencies, step, options) {
    frequencies.forEach((frequency, i) => {
      this.playTone(frequency, { ...options, delay: i * step });
    });
  }

  // Шипение, как у взрыва на старой приставке.
  playNoise(duration, volume) {
    if (this.#isSilent) return;
    if (!this.#noise) this.#noise = this.#recordNoise();
    const start = this.#audio.currentTime;
    const end = start + duration;

    const source = this.#audio.createBufferSource();
    source.buffer = this.#noise;
    source.connect(this.#createFadeOut(volume, 0.001, start, end));
    source.start();
    source.stop(end);
  }

  // Громкость, которая плавно падает от volume почти до нуля.
  #createFadeOut(volume, endVolume, start, end) {
    const loudness = this.#audio.createGain();
    loudness.gain.setValueAtTime(volume, start);
    loudness.gain.exponentialRampToValueAtTime(endVolume, end);
    loudness.connect(this.#audio.destination);
    return loudness;
  }

  // Шум это просто случайные числа. Каждое держим 9 отсчётов, чтобы он звучал грубее.
  #recordNoise() {
    const { sampleRate } = this.#audio;
    const recording = this.#audio.createBuffer(1, sampleRate * 0.6, sampleRate);
    const data = recording.getChannelData(0);
    let value = 0;
    for (let i = 0; i < data.length; i++) {
      if (i % 9 === 0) value = Math.random() * 2 - 1;
      data[i] = value;
    }
    return recording;
  }
}
