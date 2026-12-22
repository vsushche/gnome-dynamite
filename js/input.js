// Клавиатура и сенсорные кнопки.

const KEY_BINDINGS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
};

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM' && !e.repeat) return toggleMute();
  if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) return togglePause();
  if (game.mode === 'shop' && /^Digit[123]$/.test(e.code))
    return buyUpgrade(game.offer[e.code[5] - 1]);
  if (game.mode !== 'play') return;
  const k = KEY_BINDINGS[e.code];
  if (k) {
    keys[k] = 1;
    e.preventDefault();
  }
  if (e.repeat) return;
  if (e.code === 'KeyZ' || e.code === 'Space' || e.code === 'KeyJ') {
    throwDynamite();
    e.preventDefault();
  }
  if (e.code === 'KeyX' || e.code === 'KeyK') useFreeze();
});

addEventListener('keyup', (e) => {
  const k = KEY_BINDINGS[e.code];
  if (k) keys[k] = 0;
});
const pauseOnBlur = () => {
  keys.left = keys.right = keys.up = keys.down = 0;
  if (game.mode === 'play') togglePause();
};
addEventListener('blur', pauseOnBlur);
document.addEventListener('visibilitychange', () => document.hidden && pauseOnBlur());
const dpad = $('dpad'),
  PAD_DIRS = ['up', 'right', 'down', 'left'];

const readDpad = (e) => {
  const b = dpad.getBoundingClientRect(),
    x = e.clientX - b.left - b.width / 2,
    y = e.clientY - b.top - b.height / 2;
  keys.left = keys.right = keys.up = keys.down = 0;
  if (Math.hypot(x, y) > 12) {
    if (Math.abs(x) > Math.abs(y) * 0.45) keys[x > 0 ? 'right' : 'left'] = 1;
    if (Math.abs(y) > Math.abs(x) * 0.45) keys[y > 0 ? 'down' : 'up'] = 1;
  }
  highlightDpad();
};

const highlightDpad = () =>
  PAD_DIRS.forEach((k, i) => dpad.children[i].classList.toggle('on', !!keys[k]));
dpad.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try {
    dpad.setPointerCapture(e.pointerId);
  } catch (_) {}
  readDpad(e);
});
dpad.addEventListener('pointermove', (e) => {
  if (e.buttons || e.pressure) readDpad(e);
});
for (const t of ['pointerup', 'pointercancel'])
  dpad.addEventListener(t, () => {
    keys.left = keys.right = keys.up = keys.down = 0;
    highlightDpad();
  });
$('b-dyn').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  throwDynamite();
});
$('b-ice').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  useFreeze();
});
addEventListener('contextmenu', (e) => e.preventDefault());
