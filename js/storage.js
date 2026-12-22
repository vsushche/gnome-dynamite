// Сохранение рекорда, забега и настройки звука в localStorage.

let saved = { hi: 0, run: null, mute: false };
try {
  saved = Object.assign(saved, JSON.parse(localStorage.getItem('gnom1') || '{}'));
} catch (e) {}
const writeSave = () => {
  try {
    localStorage.setItem('gnom1', JSON.stringify(saved));
  } catch (e) {}
};
muted = saved.mute;

/* ключ в сохранении -> поле в game; ключи не менять, иначе старые сохранения не загрузятся */
const RUN_FIELDS = {
  floor: 'floor',
  score: 'score',
  gold: 'gold',
  lives: 'lives',
  dyn: 'dynamite',
  ice: 'freezes',
};
