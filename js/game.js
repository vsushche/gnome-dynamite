// Один кадр логики: взрывы, ямы, столкновения, сбор предметов.

function explode(bomb) {
  const x = bomb.col * TILE,
    y = bomb.row * TILE,
    blastLevel = upgradeLevel('bla'),
    radius = (CFG.blastRadius + 0.5 * blastLevel) * TILE;
  SFX.boom();
  game.shake = 14;
  game.flash = { x: x + 8, y: y + 8, life: 16 };
  const hit = (col, row) => {
    if (
      col < 1 ||
      col > COLS - 2 ||
      row < 1 ||
      row > 14 ||
      cellAt(game.grid, col, row) !== BRICK ||
      (game.exitOpen && row === 3 && col === game.exitCol)
    )
      return;
    game.grid[row * COLS + col] = 0;
    game.holes.push({ col, row, timer: CFG.hole });
    game.bgDirty = true;
    for (let i = 0; i < 9; i++)
      spawnDebris(
        col * TILE + randInt(16),
        row * TILE + randInt(16),
        pickRandom(wallPalette().slice(0, 3)),
      );
  };
  for (let i = -blastLevel; i <= blastLevel; i++) hit(bomb.col + i, bomb.row + 1);
  for (const i of [-1, 1]) for (const j of [0, -1]) hit(bomb.col + i, bomb.row + j);
  for (let i = 0; i < 22; i++)
    game.particles.push({
      x: x + 8,
      y: y + 8,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.8) * 4,
      life: 18 + randInt(18),
      color: pickRandom(['#fff3b0', '#ffc933', '#ff7a1c', '#d6281f']),
    });
  for (const enemy of game.enemies.slice())
    if (!enemy.spawning && Math.abs(enemy.x - x) < radius && Math.abs(enemy.y - y) < TILE * 1.6)
      killEnemy(enemy, enemy.frozen ? 500 : 300);
  const player = game.player;
  if (
    !upgradeLevel('imm') &&
    !player.invulnerable &&
    Math.abs(player.x - x) < radius &&
    Math.abs(player.y - y) < TILE * 1.5
  )
    killPlayer();
}

function updateGame() {
  game.tick++;
  const player = game.player;
  playMusic();
  if (player.deathTimer) {
    updateDeathScene();
    if (--player.deathTimer === 0) {
      player.hat = player.eater = null;
      game.lives--;
      updateHud();
      if (game.lives < 1) return gameOver();
      player.x = game.spawn[0] * TILE;
      player.y = game.spawn[1] * TILE;
      player.invulnerable = 150;
      player.falling = false;
      player.climbing = false;
    }
  } else {
    updatePlayer();
    if (game.mode !== 'play') return;
  }
  for (const bomb of game.bombs.slice())
    if (--bomb.fuse <= 0) {
      game.bombs.splice(game.bombs.indexOf(bomb), 1);
      explode(bomb);
    }
  for (const hole of game.holes.slice())
    if (--hole.timer <= 0) {
      const x = hole.col * TILE,
        y = hole.row * TILE,
        overlaps = (o) => Math.abs(o.x - x) < 13 && Math.abs(o.y - y) < 14;
      if (!player.deathTimer && overlaps(player)) {
        hole.timer = 8;
        continue;
      }
      game.holes.splice(game.holes.indexOf(hole), 1);
      game.grid[hole.row * COLS + hole.col] = game.baseGrid[hole.row * COLS + hole.col];
      game.bgDirty = true;
      for (const enemy of game.enemies.slice())
        if (!enemy.spawning && overlaps(enemy)) {
          killEnemy(enemy, 500);
          SFX.crush();
        }
    }
  for (const enemy of game.enemies.slice()) {
    if (player.deathTimer && enemy.feeding) {
      enemy.feeding = 0;
      continue;
    }
    enemy.feeding = 0;
    updateEnemy(enemy);
    if (
      !player.deathTimer &&
      !player.invulnerable &&
      !enemy.spawning &&
      !enemy.frozen &&
      !enemy.trapped &&
      Math.abs(enemy.x - player.x) < 9 &&
      Math.abs(enemy.y - player.y) < (enemy.kind === 'bat' ? 9 : 11)
    )
      killPlayer(enemy);
  }
  for (const respawn of game.respawns.slice())
    if (--respawn.timer <= 0) {
      game.respawns.splice(game.respawns.indexOf(respawn), 1);
      game.enemies.push(spawnEnemy(respawn.kind));
    }
  const magnetRange = upgradeLevel('mag') ? (1.2 + 1.2 * upgradeLevel('mag')) * TILE : 0;
  if (!player.deathTimer)
    for (const item of game.items.slice()) {
      const dx = player.x - item.x,
        dy = player.y - item.y,
        dist = Math.hypot(dx, dy);
      if (magnetRange && item.kind !== 'dyn' && dist < magnetRange && dist > 1) {
        item.x += (dx / dist) * 2.6;
        item.y += (dy / dist) * 2.6;
      }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 11) takeItem(item);
    }
  for (const list of [game.particles, game.texts])
    for (let i = list.length; i--;) {
      const particle = list[i];
      if (--particle.life <= 0) list.splice(i, 1);
      else if (particle.text) particle.y -= 0.4;
      else {
        const nextX = particle.x + particle.vx,
          nextY = particle.y + particle.vy;
        if (particle.isBlood && isSolid(Math.floor(nextX / TILE), Math.floor(nextY / TILE))) {
          if (game.splats.length < 500)
            game.splats.push({
              x: particle.x | 0,
              y: particle.y | 0,
              color: particle.color,
              life: 1400 + randInt(400),
            });
          list.splice(i, 1);
          continue;
        }
        particle.x = nextX;
        particle.y = nextY;
        particle.vy += 0.16;
      }
    }
  for (let i = game.splats.length; i--;) if (--game.splats[i].life <= 0) game.splats.splice(i, 1);
  if (game.wave && (game.wave.radius += 5) > CFG.freezeRadius * TILE) game.wave = null;
  if (game.flash && --game.flash.life <= 0) game.flash = null;
  if (game.shake) game.shake--;
}

const itemsLeft = () => game.items.reduce((count, item) => count + (item.kind !== 'dyn'), 0);

function takeItem(item) {
  game.items.splice(game.items.indexOf(item), 1);
  let points;
  if (item.kind === 'dyn') {
    game.dynamite++;
    points = 50;
    SFX.pack();
  } else if (item.kind === 'cry') {
    game.freezes = Math.min(9, game.freezes + 1);
    points = 250;
    SFX.cry();
  } else {
    const value = item.kind === 'coin' ? 2 : 1;
    game.gold += value * (1 + 0.5 * upgradeLevel('vei'));
    points = value * 50;
    SFX.coin();
  }
  game.score += points;
  spawnDust(item.x + 8, item.y + 8, 5, item.kind === 'cry' ? '#7cecff' : '#ffe88a');
  if (!game.exitOpen && itemsLeft() === 0) {
    game.exitOpen = true;
    for (let r = 0; r < 3; r++) game.grid[r * COLS + game.exitCol] = LADDER;
    for (let k = game.holes.length; k--;) {
      const hole = game.holes[k];
      if (hole.row === 3 && hole.col === game.exitCol) hole.timer = 1;
    }
    game.bgDirty = true;
    SFX.open();
    showToast('Выход открыт!');
  }
  updateHud();
}
