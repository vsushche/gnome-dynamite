// Гоблины и летучие мыши.

function spawnEnemy(kind, cells = standingCells(game.baseGrid)) {
  const player = game.player,
    far = cells.filter(
      ([col, row]) => Math.abs(col * TILE - player.x) + Math.abs(row * TILE - player.y) * 1.5 > 150,
    ),
    top = far.filter((a) => a[1] < 9);
  const [col, row] = pickRandom(top.length ? top : far.length ? far : cells),
    startRow = kind === 'bat' && !isSolid(col, row - 1) ? row - 1 : row;
  return {
    kind,
    col,
    row: startRow,
    nextCol: col,
    nextRow: startRow,
    x: col * TILE,
    y: startRow * TILE,
    facing: randInt(2) ? 1 : -1,
    spawning: 90,
    frozen: 0,
    trapped: 0,
    ignoreHole: false,
    animTick: randInt(60),
    flyDir: [randInt(2) ? 1 : -1, 0],
  };
}

function killEnemy(enemy, points) {
  game.enemies.splice(game.enemies.indexOf(enemy), 1);
  game.score += points;
  game.texts.push({ x: enemy.x + 8, y: enemy.y, text: '+' + points, life: 50 });
  const colors = enemy.frozen
    ? ['#d8fbff', '#48d8f5', '#fff']
    : enemy.kind === 'gob'
      ? ['#7d4bb0', '#a06fd6', '#4d2a78']
      : ['#b3202c', '#6e0f20'];
  for (let i = 0; i < 16; i++)
    spawnDebris(enemy.x + randInt(16), enemy.y + randInt(16), pickRandom(colors));
  game.respawns.push({ kind: enemy.kind, timer: 360 });
  updateHud();
}

function updateEnemy(enemy) {
  enemy.animTick++;
  if (enemy.spawning) {
    enemy.spawning--;
    return;
  }
  if (enemy.frozen) {
    enemy.frozen--;
    return;
  }
  const player = game.player,
    playerCol = clamp(Math.floor((player.x + 8) / TILE), 1, COLS - 2),
    playerRow = clamp(Math.round(player.y / TILE), 1, 14);
  if (enemy.trapped) {
    const targetY = enemy.row * TILE;
    if (enemy.y < targetY) {
      enemy.y = Math.min(targetY, enemy.y + 2);
      return;
    }
    if (--enemy.trapped === 0) {
      enemy.nextCol = enemy.col;
      enemy.nextRow = enemy.row - 1;
      enemy.ignoreHole = true;
    }
    return;
  }
  const speed = enemy.kind === 'gob' ? CFG.goblinSpeed(game.floor) : CFG.batSpeed(game.floor),
    targetX = enemy.nextCol * TILE,
    targetY = enemy.nextRow * TILE;
  if (enemy.x !== targetX || enemy.y !== targetY) {
    const falling =
        enemy.kind === 'gob' &&
        enemy.nextRow > enemy.row &&
        !isLadder(enemy.nextCol, enemy.nextRow, game.baseGrid) &&
        !isLadder(enemy.col, enemy.row, game.baseGrid),
      stepSize = falling ? 2.6 : speed;
    enemy.x += clamp(targetX - enemy.x, -stepSize, stepSize);
    enemy.y += clamp(targetY - enemy.y, -stepSize, stepSize);
    if (enemy.x !== targetX || enemy.y !== targetY) return;
  }
  const prevCol = enemy.col,
    prevRow = enemy.row;
  enemy.col = enemy.nextCol;
  enemy.row = enemy.nextRow;
  if (enemy.kind === 'gob') {
    const hole = game.holes.some((hole) => hole.col === enemy.col && hole.row === enemy.row + 1);
    if (hole && !enemy.ignoreHole && !trappedAt(enemy.col, enemy.row + 1)) {
      enemy.row++;
      enemy.nextRow = enemy.row;
      enemy.trapped = CFG.trapped;
      SFX.crush();
      return;
    }
    if (!hole) enemy.ignoreHole = false;
    let next = null;
    const exits = neighbors(enemy.col, enemy.row, game.baseGrid).filter(
      ([a, b]) => !isSolid(a, b, game.baseGrid),
    );
    if (Math.random() > Math.max(0.08, 0.3 - 0.02 * game.floor))
      next = nextStepTo(game.baseGrid, enemy.col, enemy.row, playerCol, playerRow);
    if (!next) {
      const onward = exits.filter(([a, b]) => a !== prevCol || b !== prevRow);
      next = pickRandom(onward.length ? onward : exits);
    }
    if (next) {
      if (next[0] !== enemy.col) enemy.facing = next[0] > enemy.col ? 1 : -1;
      [enemy.nextCol, enemy.nextRow] = next;
    }
  } else {
    const options = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].filter(([a, b]) => enemy.row + b > 0 && !isSolid(enemy.col + a, enemy.row + b));
    if (!options.length) return;
    const forward = options.filter(([a, b]) => !(a === -enemy.flyDir[0] && b === -enemy.flyDir[1]));
    const choices = forward.length ? forward : options;
    let next;
    if (Math.random() < 0.36)
      next = choices
        .slice()
        .sort(
          (a, b) =>
            Math.hypot(enemy.col + a[0] - playerCol, enemy.row + a[1] - playerRow) -
            Math.hypot(enemy.col + b[0] - playerCol, enemy.row + b[1] - playerRow),
        )[0];
    else
      next =
        (Math.random() < 0.75 &&
          choices.find(([a, b]) => a === enemy.flyDir[0] && b === enemy.flyDir[1])) ||
        pickRandom(choices);
    enemy.flyDir = next;
    if (next[0]) enemy.facing = next[0];
    enemy.nextCol = enemy.col + next[0];
    enemy.nextRow = enemy.row + next[1];
  }
}
