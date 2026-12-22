// Размер экрана, игровой цикл и запуск.

let isTouch = matchMedia('(pointer:coarse)').matches;

function fitScreen() {
  const classes = document.body.classList;
  classes.toggle('touch', isTouch);
  const landscape = innerWidth > innerHeight;
  classes.toggle('land', landscape);
  const padHeight = isTouch && !landscape ? 192 : 0,
    screenW = innerWidth,
    screenH = innerHeight - padHeight;
  let unit = screenW / 384;
  const hudHeight = (unit) => clamp(unit * 7, 9.5, 22) * 5.2;
  for (let i = 0; i < 4; i++) unit = Math.min(screenW / 384, (screenH - hudHeight(unit)) / 256);
  document.documentElement.style.setProperty('--u', Math.max(0.5, unit) + 'px');
  // место под кнопки звука и паузы, если поле доходит до угла экрана
  $('hud').style.paddingRight =
    (screenW - unit * 384) / 2 < 112 && (screenH - hudHeight(unit) - 256 * unit) / 2 < 50
      ? Math.max(0, 114 - (screenW - unit * 384) / 2) + 'px'
      : '';
  pixelScale = clamp(Math.ceil(unit * (devicePixelRatio || 1) - 0.15), 1, isTouch ? 3 : 4);
  canvas.width = COLS * TILE * pixelScale;
  canvas.height = ROWS * TILE * pixelScale;
}

addEventListener('resize', fitScreen);
addEventListener(
  'touchstart',
  () => {
    if (!isTouch) {
      isTouch = true;
      fitScreen();
    }
  },
  { passive: true },
);
fitScreen();
let lastTime = 0,
  accumulator = 0;

function frame(now) {
  requestAnimationFrame(frame);
  accumulator = Math.min(100, accumulator + now - lastTime);
  lastTime = now;
  let updated = false;
  while (accumulator >= 1000 / 60) {
    accumulator -= 1000 / 60;
    updated = true;
    if (game.mode === 'play') updateGame();
    else if (game.mode === 'title') {
      game.tick++;
      for (const e of game.enemies) updateEnemy(e);
    }
  }
  if (updated) drawGame();
}

game.respawns = [];
game.floor = 1 + randInt(3);
makeLevel();
game.floor = 1;
updateHud();
showTitle();
requestAnimationFrame(frame);
