// Счётчики, экраны и магазин.

$('i-dyn').src = spriteUrls.dyn;
$('i-cry').src = spriteUrls.cry;
$('i-coin').src = spriteUrls.coin;
$('b-dyn').firstChild.src = spriteUrls.dyn;
$('b-ice').firstChild.src = spriteUrls.cry;

function showToast(s) {
  const e = $('toast');
  e.textContent = s;
  e.classList.remove('on');
  void e.offsetWidth;
  e.classList.add('on');
}

const padZero = (n, k) => String(Math.floor(n)).padStart(k, '0');

function updateHud() {
  if (game.score > saved.hi) saved.hi = game.score;
  $('hs').textContent = padZero(game.score, 6);
  $('hf').textContent = padZero(game.floor, 2);
  $('hh').textContent = padZero(saved.hi, 6);
  $('hd').textContent = 'x' + game.dynamite;
  $('hi').textContent = 'x' + game.freezes;
  $('hg').textContent = Math.floor(game.gold);
  $('hl').textContent = itemsLeft();
  $('lives').innerHTML =
    `<img alt="" src="${spriteUrls.helm}">`.repeat(Math.min(game.lives, 4)) +
    (game.lives > 4 ? '+' + (game.lives - 4) : '');
}

function showScreen(id) {
  for (const o of ['o-title', 'o-shop', 'o-pause', 'o-over']) $(o).hidden = o !== id;
  $('b-pause').hidden = game.mode !== 'play';
  if (id) {
    const b = $(id).querySelector('button:not([hidden]):not(:disabled)');
    if (b) b.focus({ preventScroll: true });
  } else if (document.activeElement) document.activeElement.blur();
}

function startFloor() {
  game.mode = 'play';
  game.respawns = [];
  game.wave = game.flash = null;
  makeLevel();
  saved.run = { up: { ...game.upgrades } };
  for (const key in RUN_FIELDS) saved.run[key] = game[RUN_FIELDS[key]];
  writeSave();
  keys.left = keys.right = keys.up = keys.down = 0;
  showScreen(null);
  showToast('Этаж ' + game.floor);
}

function newGame(savedRun) {
  unlockAudio();
  if (savedRun) {
    for (const key in RUN_FIELDS) game[RUN_FIELDS[key]] = savedRun[key];
    game.upgrades = { ...savedRun.up };
  } else
    Object.assign(game, {
      floor: 1,
      score: 0,
      gold: 0,
      lives: CFG.lives,
      dynamite: CFG.dynamite,
      freezes: CFG.freeze,
      upgrades: {},
    });
  startFloor();
}

function clearFloor() {
  game.mode = 'shop';
  game.score += 500 + game.floor * 100;
  SFX.open();
  updateHud();
  game.offer = null;
  showShop();
}

const price = (id) => UPGRADES[id].cost + (id === 'lif' ? game.floor * 3 : upgradeLevel(id) * 14);

function showShop() {
  if (!game.offer) {
    const pool = Object.keys(UPGRADES).filter(
      (id) => upgradeLevel(id) < UPGRADES[id].max && !(id === 'lif' && game.lives >= 8),
    );
    game.offer = [];
    while (game.offer.length < 3 && pool.length)
      game.offer.push(pool.splice(randInt(pool.length), 1)[0]);
    if (!game.offer.some((id) => price(id) <= game.gold)) {
      const affordable = pool.filter((id) => price(id) <= game.gold);
      if (affordable.length) game.offer[randInt(game.offer.length)] = pickRandom(affordable);
    }
  }
  $('sh-t').textContent = `Этаж ${game.floor} пройден!`;
  $('sh-g').textContent = Math.floor(game.gold);
  $('cards').innerHTML = game.offer
    .map(
      (id, i) =>
        `<button data-k="${id}" ${price(id) > game.gold ? 'disabled' : ''}><img alt="" src="${spriteUrls[UPGRADE_ICONS[id]]}"><b>${UPGRADES[id].name}</b><small>${UPGRADES[id].desc}</small><i>${id === 'lif' ? 'Жизней: ' + game.lives : UPGRADES[id].max === 1 ? 'Навсегда' : `Уровень ${upgradeLevel(id) + 1} из ${UPGRADES[id].max}`}</i><em>${price(id)}</em></button>`,
    )
    .join('');
  $('b-roll').disabled = game.gold < 5;
  showScreen('o-shop');
}

function nextFloor() {
  game.floor++;
  game.dynamite += upgradeLevel('dyn');
  startFloor();
}

function buyUpgrade(id) {
  if (game.mode !== 'shop' || !id || price(id) > game.gold) return;
  game.gold -= price(id);
  game.upgrades[id] = upgradeLevel(id) + 1;
  if (id === 'dyn') game.dynamite += 2;
  if (id === 'lif') {
    game.lives++;
  }
  SFX.buy();
  nextFloor();
}

function gameOver() {
  game.mode = 'over';
  saved.run = null;
  const isRecord = game.score >= saved.hi && game.score > 0;
  updateHud();
  writeSave();
  $('ov-t').textContent =
    `Этаж ${game.floor}, счёт ${game.score}.` +
    (isRecord ? ' Новый рекорд!' : ` Рекорд: ${saved.hi}.`);
  showScreen('o-over');
}

function showTitle() {
  game.mode = 'title';
  $('b-cont').hidden = !saved.run;
  if (saved.run) $('b-cont').textContent = 'Этаж ' + saved.run.floor + ': продолжить';
  showScreen('o-title');
}

function togglePause() {
  if (game.mode === 'play') {
    game.mode = 'pause';
    showScreen('o-pause');
  } else if (game.mode === 'pause') {
    game.mode = 'play';
    showScreen(null);
  }
}

$('b-start').onclick = () => newGame();
$('b-cont').onclick = () => newGame(saved.run);
$('b-again').onclick = () => newGame();
$('b-res').onclick = $('b-pause').onclick = togglePause;
$('b-quit').onclick = showTitle;
$('b-skip').onclick = () => game.mode === 'shop' && nextFloor();
$('b-roll').onclick = () => {
  if (game.gold < 5) return;
  game.gold -= 5;
  game.offer = null;
  SFX.pack();
  updateHud();
  showShop();
};
$('cards').onclick = (e) => buyUpgrade(e.target.closest('button')?.dataset.k);
const updateMuteIcon = () => ($('snd').style.display = muted ? 'none' : '');
updateMuteIcon();
const toggleMute = () => {
  unlockAudio();
  muted = saved.mute = !muted;
  updateMuteIcon();
  writeSave();
};
$('b-mute').onclick = () => {
  toggleMute();
  $('b-mute').blur();
};
