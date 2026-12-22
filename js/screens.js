// Экраны (меню, пауза, конец игры) и переходы между ними.

import { element } from './util.js';
import { CONFIG } from './config.js';
import { game, releaseAllKeys } from './state.js';
import { saved, writeSave } from './storage.js';
import { makeLevel } from './level.js';
import { sounds, unlockAudio } from './audio.js';
import { showToast, updateHud } from './hud.js';
import { openShop } from './shop.js';

const SCREENS = ['screen-title', 'screen-shop', 'screen-pause', 'screen-over'];

// Показывает один экран и прячет остальные. null прячет все, видно только поле.
export function showScreen(id) {
  for (const screen of SCREENS) element(screen).hidden = screen !== id;
  element('button-pause').hidden = game.mode !== 'play';

  if (id) {
    // Выделяем первую кнопку, чтобы её можно было нажать клавишей Enter
    const firstButton = element(id).querySelector('button:not([hidden]):not(:disabled)');
    if (firstButton) firstButton.focus({ preventScroll: true });
  } else if (document.activeElement) {
    document.activeElement.blur();
  }
}

export function showTitle() {
  game.mode = 'title';
  const continueButton = element('button-continue');
  continueButton.hidden = !saved.run;
  if (saved.run) continueButton.textContent = `Этаж ${saved.run.floor}: продолжить`;
  showScreen('screen-title');
}

// Начинает игру заново.
export function newGame() {
  startRun({
    floor: 1,
    score: 0,
    gold: 0,
    lives: CONFIG.startLives,
    dynamite: CONFIG.startDynamite,
    freezes: CONFIG.startFreezes,
    upgrades: {},
  });
}

// Начинает забег с указанными успехами: новыми или из сохранения.
export function startRun(run) {
  unlockAudio();
  Object.assign(game, run);
  game.upgrades = { ...run.upgrades };
  startFloor();
}

// Создаёт этаж, сохраняет забег и начинает играть.
export function startFloor() {
  game.mode = 'play';
  game.respawns = [];
  game.freezeWave = null;
  game.explosionFlash = null;
  makeLevel();
  saveRun();
  releaseAllKeys();
  showScreen(null);
  showToast('Этаж ' + game.floor);
}

function saveRun() {
  saved.run = {
    floor: game.floor,
    score: game.score,
    gold: game.gold,
    lives: game.lives,
    dynamite: game.dynamite,
    freezes: game.freezes,
    upgrades: { ...game.upgrades },
  };
  writeSave();
}

// Гном ушёл по лестнице наверх.
export function finishFloor() {
  game.score += 500 + game.floor * 100;
  sounds.exitOpen();
  updateHud();
  openShop();
}

export function showGameOver() {
  game.mode = 'over';
  updateHud(); // здесь же обновляется рекорд
  const isRecord = game.score > 0 && game.score >= saved.hi;
  const ending = isRecord ? 'Новый рекорд!' : `Рекорд: ${saved.hi}.`;
  element('result-text').textContent = `Этаж ${game.floor}, счёт ${game.score}. ${ending}`;
  saved.run = null;
  writeSave();
  showScreen('screen-over');
}

export function togglePause() {
  if (game.mode === 'play') {
    game.mode = 'pause';
    showScreen('screen-pause');
  } else if (game.mode === 'pause') {
    game.mode = 'play';
    showScreen(null);
  }
}

export function toggleSound() {
  unlockAudio();
  saved.mute = !saved.mute;
  writeSave();
  showSoundIcon();
}

function showSoundIcon() {
  element('sound-waves').style.display = saved.mute ? 'none' : '';
}

element('button-start').onclick = newGame;
element('button-again').onclick = newGame;
element('button-continue').onclick = () => startRun(saved.run);
element('button-pause').onclick = togglePause;
element('button-resume').onclick = togglePause;
element('button-menu').onclick = showTitle;
element('button-sound').onclick = () => {
  toggleSound();
  element('button-sound').blur(); // иначе пробел снова нажмёт эту кнопку
};
showSoundIcon();
