// Звуки и музыка. Файлов со звуком нет, браузер создаёт всё сам.

import { game } from './state.js';
import { saved } from './storage.js';

let audio = null; // звуковая система браузера
let noiseRecording = null; // запись шипения для взрывов

// Браузер разрешает звук только после нажатия кнопки, поэтому включаем его отдельно.
export function unlockAudio() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch (error) {
    // Звука не будет, но играть можно
  }
}

// Играет одну ноту.
// frequency: высота в герцах, duration: длительность в секундах,
// wave: тембр ('square' резкий, 'triangle' мягкий, 'sawtooth' грубый),
// slideTo: к какой высоте съехать к концу, delay: через сколько секунд начать.
function playTone(
  frequency,
  { duration = 0.08, wave = 'square', volume = 0.05, slideTo = 0, delay = 0 } = {},
) {
  if (saved.mute || !audio) return;
  const start = audio.currentTime + delay;
  const end = start + duration;

  const tone = audio.createOscillator();
  tone.type = wave;
  tone.frequency.setValueAtTime(frequency, start);
  if (slideTo) tone.frequency.exponentialRampToValueAtTime(slideTo, end);

  // Нота начинается громко и затухает
  const loudness = audio.createGain();
  loudness.gain.setValueAtTime(volume, start);
  loudness.gain.exponentialRampToValueAtTime(0.0005, end);

  tone.connect(loudness).connect(audio.destination);
  tone.start(start);
  tone.stop(end + 0.02);
}

// Играет несколько нот подряд. step: пауза между началами нот в секундах.
function playNotes(frequencies, step, options) {
  frequencies.forEach((frequency, i) => playTone(frequency, { ...options, delay: i * step }));
}

// Шипение, как у взрыва на старой приставке.
function playNoise(duration, volume) {
  if (saved.mute || !audio) return;
  if (!noiseRecording) noiseRecording = recordNoise();
  const end = audio.currentTime + duration;

  const source = audio.createBufferSource();
  source.buffer = noiseRecording;

  const loudness = audio.createGain();
  loudness.gain.setValueAtTime(volume, audio.currentTime);
  loudness.gain.exponentialRampToValueAtTime(0.001, end);

  source.connect(loudness).connect(audio.destination);
  source.start();
  source.stop(end);
}

// Шум это просто случайные числа. Каждое держим 9 отсчётов, чтобы он звучал грубее.
function recordNoise() {
  const recording = audio.createBuffer(1, audio.sampleRate * 0.6, audio.sampleRate);
  const data = recording.getChannelData(0);
  let value = 0;
  for (let i = 0; i < data.length; i++) {
    if (i % 9 === 0) value = Math.random() * 2 - 1;
    data[i] = value;
  }
  return recording;
}

// Все звуки игры.
export const sounds = {
  coin() {
    playTone(988, { duration: 0.05 });
    playTone(1319, { duration: 0.12, delay: 0.05 });
  },
  crystal() {
    playNotes([1047, 1319, 1568, 2093], 0.04, { duration: 0.09, wave: 'triangle', volume: 0.09 });
  },
  takeDynamite() {
    playTone(330, { duration: 0.06 });
    playTone(494, { duration: 0.1, delay: 0.06 });
  },
  lightFuse() {
    playTone(200, { duration: 0.1, slideTo: 420 });
  },
  explosion() {
    playNoise(0.5, 0.28);
    playTone(140, { duration: 0.4, volume: 0.1, slideTo: 35 });
  },
  freeze() {
    playTone(2400, { duration: 0.35, wave: 'triangle', volume: 0.12, slideTo: 500 });
    playTone(1800, { duration: 0.3, volume: 0.03, slideTo: 300, delay: 0.05 });
  },
  death() {
    playNotes([523, 440, 349, 262, 175], 0.11, { duration: 0.14, volume: 0.07 });
  },
  exitOpen() {
    playNotes([523, 659, 784, 1047, 1319], 0.08, { duration: 0.14, volume: 0.06 });
  },
  crush() {
    playNoise(0.18, 0.2);
    playTone(220, { duration: 0.2, wave: 'sawtooth', volume: 0.06, slideTo: 60 });
  },
  bite() {
    playNoise(0.09, 0.16);
    playTone(95, { duration: 0.09, wave: 'sawtooth', volume: 0.07, slideTo: 45 });
  },
  notAllowed() {
    playTone(120, { duration: 0.1 });
  },
  buy() {
    playTone(784);
    playTone(1175, { duration: 0.16, volume: 0.06, delay: 0.08 });
  },
};

// Музыка: высота нот в герцах, 0 это пауза.
// prettier-ignore
const BASS = [110, 0, 110, 165, 131, 0, 131, 196, 98, 0, 98, 147, 104, 0, 124, 165];
// prettier-ignore
const MELODY = [
  0, 440, 0, 523, 659, 0, 523, 0, 494, 0, 392, 0, 415, 494, 0, 0,
  0, 659, 0, 587, 523, 0, 440, 0, 392, 440, 494, 0, 415, 0, 330, 0,
];

// Вызывается каждый кадр. Раз в 10 кадров играет следующую ноту.
export function playMusic() {
  if (game.tick % 10 !== 0) return;
  const noteNumber = game.tick / 10;

  const bassNote = BASS[noteNumber % BASS.length];
  if (bassNote) playTone(bassNote, { duration: 0.13, wave: 'triangle', volume: 0.07 });

  // Каждый четвёртый круг мелодия молчит, чтобы не надоедала
  const lap = Math.floor(noteNumber / MELODY.length);
  const melodyIsResting = lap % 4 === 3;
  const melodyNote = MELODY[noteNumber % MELODY.length];
  if (melodyNote && !melodyIsResting) playTone(melodyNote, { duration: 0.1, volume: 0.014 });
}
