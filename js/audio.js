// Звуки и музыка, целиком через Web Audio API.

let audioCtx,
  muted = false;

function beep(freq, duration = 0.08, type = 'square', volume = 0.05, slideTo = 0, delay = 0) {
  if (muted || !audioCtx) return;
  const start = audioCtx.currentTime + delay,
    osc = audioCtx.createOscillator(),
    gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

let noiseBuffer;

function noise(duration, volume) {
  if (muted || !audioCtx) return;
  if (!noiseBuffer) {
    noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.6, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let sample = 0;
    for (let i = 0; i < data.length; i++) {
      if (i % 9 === 0) sample = Math.random() * 2 - 1;
      data[i] = sample;
    }
  }
  const source = audioCtx.createBufferSource(),
    gain = audioCtx.createGain();
  source.buffer = noiseBuffer;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  source.connect(gain).connect(audioCtx.destination);
  source.start();
  source.stop(audioCtx.currentTime + duration);
}

const SFX = {
  coin() {
    beep(988, 0.05);
    beep(1319, 0.12, 'square', 0.05, 0, 0.05);
  },
  cry() {
    [1047, 1319, 1568, 2093].forEach((f, i) => beep(f, 0.09, 'triangle', 0.09, 0, i * 0.04));
  },
  pack() {
    beep(330, 0.06);
    beep(494, 0.1, 'square', 0.05, 0, 0.06);
  },
  fuse() {
    beep(200, 0.1, 'square', 0.05, 420);
  },
  boom() {
    noise(0.5, 0.28);
    beep(140, 0.4, 'square', 0.1, 35);
  },
  ice() {
    beep(2400, 0.35, 'triangle', 0.12, 500);
    beep(1800, 0.3, 'square', 0.03, 300, 0.05);
  },
  die() {
    [523, 440, 349, 262, 175].forEach((f, i) => beep(f, 0.14, 'square', 0.07, 0, i * 0.11));
  },
  open() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.14, 'square', 0.06, 0, i * 0.08));
  },
  crush() {
    noise(0.18, 0.2);
    beep(220, 0.2, 'sawtooth', 0.06, 60);
  },
  no() {
    beep(120, 0.1, 'square', 0.05);
  },
  chomp() {
    noise(0.09, 0.16);
    beep(95, 0.09, 'sawtooth', 0.07, 45);
  },
  buy() {
    beep(784, 0.08);
    beep(1175, 0.16, 'square', 0.06, 0, 0.08);
  },
};

const BASS = [110, 0, 110, 165, 131, 0, 131, 196, 98, 0, 98, 147, 104, 0, 124, 165],
  MELODY = [
    0, 440, 0, 523, 659, 0, 523, 0, 494, 0, 392, 0, 415, 494, 0, 0, 0, 659, 0, 587, 523, 0, 440, 0,
    392, 440, 494, 0, 415, 0, 330, 0,
  ];

function playMusic() {
  if (game.tick % 10) return;
  const noteIndex = (game.tick / 10) | 0;
  const bass = BASS[noteIndex % 16];
  if (bass) beep(bass, 0.13, 'triangle', 0.07);
  const note = MELODY[noteIndex % 32];
  if (note && (noteIndex >> 5) % 4 !== 3) beep(note, 0.1, 'square', 0.014);
}

function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
  } catch (e) {}
}
