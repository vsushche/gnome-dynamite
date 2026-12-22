// Гном: движение, динамит, заморозка, гибель.

function trappedAt(col, row) {
  return game.enemies.some((enemy) => enemy.trapped > 0 && enemy.col === col && enemy.row === row);
}

function updatePlayer() {
  const player = game.player;
  player.moving = false;
  if (player.invulnerable) player.invulnerable--;
  const col = Math.floor((player.x + 8) / TILE),
    feet = Math.floor((player.y + 15.9) / TILE),
    speed = CFG.speed * (1 + 0.1 * upgradeLevel('boo'));
  const onLadder = isLadder(col, feet),
    under = Math.floor((player.y + 16) / TILE),
    aligned = Math.abs(player.y - Math.round(player.y / TILE) * TILE) < 0.01;
  const held = (x) => {
    const col = Math.floor(x / TILE);
    return isSolid(col, under) || isLadder(col, under) || trappedAt(col, under);
  };
  const supported = onLadder || (aligned && (held(player.x + 5) || held(player.x + 10)));
  if (!supported) {
    player.x += clamp(col * TILE - player.x, -2, 2);
    let nextY = player.y + CFG.fall;
    const row = Math.floor((nextY + 15.9) / TILE);
    if (
      row > Math.floor((player.y + 15.9) / TILE) &&
      (isSolid(col, row) || isLadder(col, row) || trappedAt(col, row))
    )
      nextY = (row - 1) * TILE;
    player.y = nextY;
    player.climbing = false;
    player.falling = true;
    return;
  }
  if (player.falling) {
    player.falling = false;
    spawnDust(player.x + 8, player.y + 15, 4, '#8892a8');
  }
  let moved = false;
  if (keys.up && onLadder) {
    let nextY = player.y - CFG.climb;
    const headRow = Math.floor(nextY / TILE),
      feetRow = Math.floor((nextY + 15.9) / TILE);
    if (isSolid(col, headRow)) nextY = (headRow + 1) * TILE;
    else if (!isLadder(col, feetRow)) nextY = feetRow * TILE;
    moved = nextY !== player.y;
    player.y = nextY;
  } else if (
    keys.down &&
    (isLadder(col, under) || (onLadder && !aligned) || (onLadder && !isSolid(col, under)))
  ) {
    let nextY = player.y + CFG.climb;
    const feetRow = Math.floor((nextY + 15.9) / TILE);
    if (isSolid(col, feetRow)) nextY = (feetRow - 1) * TILE;
    moved = nextY !== player.y;
    player.y = nextY;
  }
  if (moved) {
    player.x += clamp(col * TILE - player.x, -1.6, 1.6);
    player.climbing = true;
    player.moving = true;
    player.animTick++;
    if (player.y < 3 && game.exitOpen) return clearFloor();
  } else {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) {
      player.facing = dir;
      const row = Math.round(player.y / TILE) * TILE,
        offset = player.y - row;
      if (Math.abs(offset) <= 2) player.y = row;
      else player.y -= 2 * Math.sign(offset); /* доводка до уровня этажа при сходе с лестницы */
      let nextX = player.x + dir * speed;
      const edgeCol = Math.floor((dir > 0 ? nextX + 12 : nextX + 3) / TILE),
        headRow = Math.floor(player.y / TILE),
        feetRow = Math.floor((player.y + 15.9) / TILE);
      if (isSolid(edgeCol, headRow) || isSolid(edgeCol, feetRow))
        nextX = dir > 0 ? edgeCol * TILE - 12.01 : (edgeCol + 1) * TILE - 3;
      if (Math.abs(nextX - player.x) > 0.05) {
        player.moving = true;
        player.animTick++;
      }
      player.x = nextX;
      player.climbing = onLadder && Math.abs(offset) >= 6;
    } else if (onLadder && !aligned) player.climbing = true;
    else player.climbing = false;
  }
}

function throwDynamite() {
  const player = game.player;
  if (game.mode !== 'play' || player.deathTimer) return;
  const col = Math.floor((player.x + 8) / TILE),
    row = Math.round(player.y / TILE);
  if (
    game.dynamite < 1 ||
    player.falling ||
    !(isSolid(col, row + 1) || isLadder(col, row + 1)) ||
    game.bombs.some((bomb) => bomb.col === col && bomb.row === row)
  )
    return SFX.no();
  game.dynamite--;
  game.bombs.push({ col, row, fuse: CFG.fuse });
  SFX.fuse();
  updateHud();
}

function useFreeze() {
  const player = game.player;
  if (game.mode !== 'play' || player.deathTimer) return;
  if (game.freezes < 1) return SFX.no();
  game.freezes--;
  SFX.ice();
  game.wave = { x: player.x + 8, y: player.y + 8, radius: 0 };
  const duration = CFG.freezeTime + 120 * upgradeLevel('fro');
  for (const enemy of game.enemies)
    if (
      Math.hypot(enemy.x - player.x, enemy.y - player.y) < CFG.freezeRadius * TILE &&
      !enemy.spawning
    )
      enemy.frozen = duration;
  updateHud();
}

function killPlayer(killer) {
  const player = game.player;
  if (player.deathTimer || player.invulnerable) return;
  player.deathTimer = DEATH_TIME;
  player.eater = killer || null;
  SFX.die();
  game.shake = 10;
  spawnBlood(player.x + 8, player.y + 8, 36, 4.2);
  player.hat = {
    x: player.x + 3,
    y: player.y,
    vx: (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random()),
    vy: -3.6,
  };
}

/* гном убит: монстры подтягиваются и грызут, кровь брызжет, каска падает */
function updateDeathScene() {
  const player = game.player,
    timer = player.deathTimer;
  for (const enemy of game.enemies) {
    if (enemy.spawning || enemy.frozen || enemy.trapped) continue;
    const near =
      enemy === player.eater ||
      (enemy.kind === 'bat'
        ? Math.hypot(enemy.x - player.x, enemy.y - player.y) < 56
        : Math.abs(enemy.y - player.y) < 8 && Math.abs(enemy.x - player.x) < 48);
    if (near) {
      const side = enemy === player.eater ? 0 : enemy.x < player.x ? -6 : 6;
      enemy.x += clamp(player.x + side - enemy.x, -1.4, 1.4);
      enemy.y += clamp(player.y - enemy.y, -1.4, 1.4);
      enemy.feeding = 1;
    }
  }
  if (timer > 30 && timer % 12 === 0) {
    spawnBlood(player.x + 8, player.y + 10, 12, 3.2);
    SFX.chomp();
    game.shake = 3;
  }
  const hat = player.hat;
  if (hat) {
    hat.vy = Math.min(4, hat.vy + 0.18);
    const nextY = hat.y + hat.vy,
      row = Math.floor((nextY + 5) / TILE);
    if (hat.vy > 0 && isSolid(Math.floor((hat.x + 5) / TILE), row)) {
      hat.y = row * TILE - 5;
      hat.vy = hat.vy > 1.2 ? -hat.vy * 0.35 : 0;
      hat.vx *= 0.6;
    } else hat.y = nextY;
    const nextCol = Math.floor((hat.x + 5 + hat.vx * 3) / TILE);
    if (isSolid(nextCol, Math.floor((hat.y + 2) / TILE))) hat.vx = -hat.vx * 0.5;
    else hat.x += hat.vx;
  }
}
