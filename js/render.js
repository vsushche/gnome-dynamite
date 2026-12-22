// Отрисовка поля на canvas.

const canvas = $('c'),
  ctx = canvas.getContext('2d'),
  bgCanvas = document.createElement('canvas');
bgCanvas.width = COLS * TILE;
bgCanvas.height = ROWS * TILE;
const bgCtx = bgCanvas.getContext('2d');
let pixelScale = 2;
const WALL_PALETTES = [
  ['#4f9cf2', '#2463c4', '#143f8c', '#0a1c48', '#0b1530'],
  ['#56c98a', '#22835c', '#125040', '#07261f', '#081d19'],
  ['#f2895a', '#b8442c', '#742218', '#330c0c', '#260d0e'],
  ['#c9b27a', '#86704a', '#54432c', '#241b12', '#1c1610'],
  ['#e27ab8', '#a33a80', '#661f55', '#2b0b26', '#220c20'],
];
const wallPalette = () => WALL_PALETTES[Math.floor((game.floor - 1) / 3) % WALL_PALETTES.length];

function drawBrick(col, row, colors, dim) {
  const x = col * TILE,
    y = row * TILE;
  for (let j = 0; j < 2; j++) {
    const oy = y + j * 8,
      sh = (row * 2 + j) % 2 ? 8 : 0;
    bgCtx.fillStyle = dim ? '#000' : colors[3];
    bgCtx.fillRect(x, oy, 16, 8);
    const seg = sh
      ? [
          [0, 7],
          [8, 8],
        ]
      : [[0, 15]];
    for (const [a, w] of seg) {
      const full = dim
        ? colors[4]
        : (col * 7 + row * 5 + j * 3 + a) % 5 === 0
          ? colors[2]
          : colors[1];
      bgCtx.fillStyle = full;
      bgCtx.fillRect(x + a, oy, w, 7);
      if (!dim) {
        bgCtx.fillStyle = colors[0];
        bgCtx.fillRect(x + a, oy, w, 1);
        bgCtx.fillStyle = colors[2];
        bgCtx.fillRect(x + a, oy + 6, w, 1);
        if ((col * 13 + row * 7 + a + j) % 4 === 0) {
          bgCtx.fillStyle = colors[0];
          bgCtx.fillRect(x + a + 3, oy + 3, 2, 1);
        }
      }
    }
  }
  if (!dim && (row === 0 || !isSolid(col, row - 1))) {
    bgCtx.fillStyle = '#ffffff55';
    bgCtx.fillRect(x, y, 16, 1);
  }
}

function drawLadder(g, x, y, rope, gold) {
  if (rope) {
    for (let i = 0; i < 16; i += 4) {
      g.fillStyle = '#c98f3c';
      g.fillRect(x + 6, y + i, 4, 4);
      g.fillStyle = '#7a4c17';
      g.fillRect(x + 6, y + i + 2, 2, 2);
      g.fillStyle = '#f0c878';
      g.fillRect(x + 8, y + i, 2, 1);
    }
    return;
  }
  g.fillStyle = gold ? '#fff0a0' : '#e0952c';
  g.fillRect(x + 2, y, 2, 16);
  g.fillRect(x + 12, y, 2, 16);
  g.fillStyle = gold ? '#e0a020' : '#8a4e10';
  g.fillRect(x + 4, y, 1, 16);
  g.fillRect(x + 14, y, 1, 16);
  for (let i = 1; i < 16; i += 5) {
    g.fillStyle = gold ? '#ffe26a' : '#f2b04a';
    g.fillRect(x + 4, y + i, 8, 2);
    g.fillStyle = gold ? '#b87812' : '#8a4e10';
    g.fillRect(x + 4, y + i + 2, 8, 1);
  }
}

function drawBackground() {
  game.bgDirty = false;
  const colors = wallPalette();
  bgCtx.fillStyle = '#000';
  bgCtx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
  for (let row = 0; row < ROWS; row++)
    for (let col = 0; col < COLS; col++) {
      const tile = cellAt(game.grid, col, row);
      if (tile === BRICK || tile === STONE) drawBrick(col, row, colors);
      else {
        if (game.bgTiles[row * COLS + col]) drawBrick(col, row, colors, true);
        if (tile === LADDER || tile === ROPE)
          drawLadder(
            bgCtx,
            col * TILE,
            row * TILE,
            tile === ROPE,
            game.exitOpen && col === game.exitCol && row < 3,
          );
      }
    }
  for (const hole of game.holes) {
    bgCtx.fillStyle = colors[2];
    for (const [a, b] of [
      [0, 2],
      [0, 9],
      [1, 13],
      [15, 3],
      [14, 8],
      [15, 12],
    ])
      bgCtx.fillRect(hole.col * TILE + a, hole.row * TILE + b, a ? 1 : 2, 2);
  }
}

const DIGITS = {
  0: '757' + '57',
  1: '26227',
  2: '71747',
  3: '71717',
  4: '55711',
  5: '74717',
  6: '74757',
  7: '71122',
  8: '75757',
  9: '75717',
  '+': '02720',
};

function drawNumber(s, x, y, c) {
  ctx.fillStyle = c;
  x = Math.round(x - s.length * 2);
  for (const ch of s) {
    const d = DIGITS[ch];
    for (let r = 0; r < 5; r++)
      for (let b = 0; b < 3; b++) if (+d[r] & (4 >> b)) ctx.fillRect(x + b, y + r, 1, 1);
    x += 4;
  }
}

const drawSprite = (n, x, y, f) =>
  ctx.drawImage(
    f ? sprites[n].flip : sprites[n],
    Math.round(x * pixelScale) / pixelScale,
    Math.round(y * pixelScale) / pixelScale,
  );

function drawGame() {
  if (game.bgDirty) drawBackground();
  const tick = (game.drawTick = (game.drawTick || 0) + 1),
    player = game.player;
  ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (game.shake && !reducedMotion && game.mode === 'play')
    ctx.translate(randInt(5) - 2, randInt(5) - 2);
  ctx.drawImage(bgCanvas, 0, 0);
  for (const splat of game.splats) {
    ctx.globalAlpha = Math.min(1, splat.life / 200);
    ctx.fillStyle = splat.color;
    ctx.fillRect(splat.x, splat.y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // дверь и выход
  const exitX = game.exitCol * TILE;
  if (game.exitOpen) {
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(tick / 9);
    ctx.drawImage(GLOW_GOLD, exitX - 28, -10);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#8a5522';
    ctx.fillRect(exitX - 3, 18, 3, 30);
    ctx.fillRect(exitX + 16, 18, 3, 30);
    ctx.fillRect(exitX + 19, 20, 9, 28);
    ctx.fillStyle = '#5c3512';
    ctx.fillRect(exitX + 21, 22, 5, 10);
    ctx.fillRect(exitX + 21, 35, 5, 10);
    ctx.fillStyle = '#ffe26a';
    ctx.fillRect(exitX + 25, 32, 2, 2);
    if (tick % 40 < 26) {
      const y = 4 + ((tick >> 3) % 3);
      ctx.fillStyle = '#fff';
      ctx.fillRect(exitX + 7, y, 2, 8);
      ctx.fillRect(exitX + 5, y + 2, 6, 1);
      ctx.fillRect(exitX + 6, y + 1, 4, 1);
      ctx.fillRect(exitX + 4, y + 3, 8, 1);
    }
  } else {
    ctx.fillStyle = '#54310f';
    ctx.fillRect(exitX, 20, 16, 28);
    ctx.fillStyle = '#7d4d1e';
    ctx.fillRect(exitX + 2, 22, 12, 26);
    ctx.fillStyle = '#54310f';
    ctx.fillRect(exitX + 7, 22, 1, 26);
    ctx.fillStyle = '#8d97ab';
    ctx.fillRect(exitX + 2, 27, 12, 2);
    ctx.fillRect(exitX + 2, 40, 12, 2);
    ctx.fillStyle = '#ffc933';
    ctx.fillRect(exitX + 6, 33, 4, 4);
    ctx.fillStyle = '#2a1604';
    ctx.fillRect(exitX + 7, 34, 2, 2);
  }
  for (const hole of game.holes)
    if (hole.timer < 90 && tick % 12 < 6) {
      ctx.strokeStyle = wallPalette()[0];
      ctx.lineWidth = 1;
      ctx.strokeRect(hole.col * TILE + 0.5, hole.row * TILE + 0.5, 15, 15);
    }
  for (const item of game.items) {
    const b = Math.round(Math.sin((tick + item.phase * 4) / 16));
    if (item.kind === 'coin') {
      const w = Math.max(2, Math.round(8 * Math.abs(Math.cos((tick + item.phase * 3) / 22))));
      ctx.drawImage(sprites.coin, item.x + 8 - w / 2, item.y + 5, w, 8);
    } else if (item.kind === 'small') drawSprite('small', item.x + 6, item.y + 7);
    else if (item.kind === 'cry') {
      ctx.drawImage(GLOW_ICE, item.x - 6, item.y - 6);
      drawSprite('cry', item.x + 3.5, item.y + 3 + b);
      ctx.fillStyle = '#a8f4ff';
      if ((tick + item.phase) % 50 < 25)
        for (const [a, c] of [
          [0, 4],
          [14, 3],
          [0, 12],
          [14, 12],
        ])
          ctx.fillRect(item.x + a, item.y + c, 2, 1);
    } else drawSprite('dyn', item.x + 3, item.y + 5);
  }
  for (const bomb of game.bombs) {
    drawSprite('dyn', bomb.col * TILE + 3, bomb.row * TILE + 6);
    if (tick % 4 < 2) {
      ctx.fillStyle = pickRandom(['#fff', '#ffc933', '#ff7a1c']);
      ctx.fillRect(bomb.col * TILE + 10 + randInt(3), bomb.row * TILE + 4 + randInt(3), 2, 2);
    }
    if (bomb.fuse < 30 && bomb.fuse % 8 < 4) {
      ctx.fillStyle = '#ffffff99';
      ctx.fillRect(bomb.col * TILE + 3, bomb.row * TILE + 9, 10, 7);
    }
  }
  if (player.deathTimer && game.mode !== 'title') {
    const v = Math.max(0, Math.round((11 * (player.deathTimer - 30)) / (DEATH_TIME - 30))),
      w = Math.min(16, ((DEATH_TIME - player.deathTimer) / 5) | 0);
    ctx.fillStyle = '#8a0a14';
    ctx.fillRect(Math.round(player.x + 8 - w / 2), Math.round(player.y) + 15, w, 1);
    ctx.fillStyle = '#c4101f';
    ctx.fillRect(Math.round(player.x + 8 - w / 3), Math.round(player.y) + 14, ((w * 2) / 3) | 0, 1);
    if (v > 0)
      ctx.drawImage(
        sprites.hero1,
        0,
        16 - v,
        16,
        v,
        Math.round(player.x),
        Math.round(player.y) + 16 - v,
        16,
        v,
      );
    if (player.hat) drawSprite('helm', player.hat.x, player.hat.y);
  }
  for (const enemy of game.enemies) {
    if (enemy.spawning) {
      if (tick % 8 < 4) continue;
      ctx.globalAlpha = 0.6;
    }
    const isEating =
      player.deathTimer && !enemy.frozen && Math.hypot(enemy.x - player.x, enemy.y - player.y) < 22;
    if (isEating) {
      ctx.save();
      ctx.translate(randInt(3) - 1, -((tick >> 2) % 2));
    }
    if (enemy.kind === 'bat')
      drawSprite(
        enemy.frozen || enemy.animTick % 16 < 8 ? 'bat1' : 'bat2',
        enemy.x,
        enemy.y + 3 + (enemy.frozen ? 0 : Math.sin(enemy.animTick / 7) * 2),
        enemy.facing < 0,
      );
    else {
      const j = enemy.trapped && !enemy.frozen && enemy.trapped < 80 ? randInt(3) - 1 : 0;
      drawSprite(
        'gob',
        enemy.x + j,
        enemy.y - (!enemy.frozen && !enemy.trapped && enemy.animTick % 16 < 8 ? 1 : 0),
        enemy.animTick % 16 < 8 && !enemy.frozen,
      );
      if (!enemy.trapped) {
        const a = enemy.x + (enemy.facing > 0 ? 13 : 0),
          y = enemy.y + 6;
        ctx.fillStyle = '#8a5522';
        ctx.fillRect(a + 1, y, 1, 8);
        ctx.fillStyle = '#c4ccdc';
        ctx.fillRect(a - 1, y - 1, 5, 1);
        ctx.fillRect(a - 2 + (enemy.facing > 0 ? 6 : 0), y, 1, 2);
      }
    }
    if (isEating) ctx.restore();
    ctx.globalAlpha = 1;
    if (enemy.frozen && !(enemy.frozen < 60 && tick % 10 < 4)) {
      ctx.fillStyle = '#48c8f566';
      ctx.fillRect(enemy.x - 1, enemy.y - 1, 18, 17);
      ctx.fillStyle = '#d8fbff';
      ctx.fillRect(enemy.x - 1, enemy.y - 1, 18, 1);
      ctx.fillRect(enemy.x - 1, enemy.y - 1, 1, 17);
      ctx.fillRect(enemy.x + 2, enemy.y + 2, 4, 1);
      ctx.fillRect(enemy.x + 2, enemy.y + 2, 1, 4);
      ctx.fillStyle = '#1580b8';
      ctx.fillRect(enemy.x - 1, enemy.y + 15, 18, 1);
      ctx.fillRect(enemy.x + 16, enemy.y - 1, 1, 17);
    }
  }
  // гном
  if (game.mode !== 'title' && !(player.invulnerable && tick % 8 < 3)) {
    if (player.deathTimer) {
    } else if (player.climbing) drawSprite('climb', player.x, player.y, (player.animTick >> 3) % 2);
    else {
      const f = player.facing < 0,
        lx = player.x + (f ? 3 : 13),
        ly = player.y + 3,
        b = player.moving && (player.animTick >> 2) % 2 ? 1 : 0;
      const q = ctx.createLinearGradient(lx, 0, lx + player.facing * 52, 0);
      q.addColorStop(0, 'rgba(255,244,170,.55)');
      q.addColorStop(1, 'rgba(255,244,170,0)');
      ctx.fillStyle = q;
      ctx.beginPath();
      ctx.moveTo(lx, ly - 1);
      ctx.lineTo(lx + player.facing * 52, ly - 12);
      ctx.lineTo(lx + player.facing * 52, ly + 16);
      ctx.lineTo(lx, ly + 1);
      ctx.fill();
      drawSprite(
        player.moving && (player.animTick >> 2) % 2 ? 'hero2' : 'hero1',
        player.x,
        player.y - b,
        f,
      );
      const h = (i, j, w, c) => {
        ctx.fillStyle = c;
        ctx.fillRect(f ? player.x + 15 - i - w + 1 : player.x + i, player.y + j - b, w, 1);
      };
      for (let i = 0; i < 5; i++) h(11 + i, 12 - i, 1, '#b87436');
      h(13, 6, 3, '#d7dfee');
      h(16, 7, 1, '#d7dfee');
      h(17, 8, 1, '#8d97ab');
      h(17, 9, 1, '#8d97ab');
    }
  }
  for (const particle of game.particles) {
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x | 0, particle.y | 0, 2, 2);
  }
  if (game.flash) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = game.flash.life / 16;
    ctx.drawImage(GLOW_FIRE, game.flash.x - 44, game.flash.y - 44);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  if (game.wave) {
    ctx.strokeStyle = '#a8f4ff';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 1 - game.wave.radius / (CFG.freezeRadius * TILE + 6);
    ctx.beginPath();
    ctx.arc(game.wave.x, game.wave.y, game.wave.radius, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const label of game.texts) drawNumber(label.text, label.x, Math.round(label.y), '#fff');
}
