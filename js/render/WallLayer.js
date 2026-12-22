// Стены, лестницы и ямы.
//
// Они меняются редко, поэтому рисуются один раз на отдельном холсте, а потом копируются.

import { BRICK, COLS, LADDER, ROPE, ROWS, STONE, TILE } from '../core/constants.js';
import { Grid } from '../world/Grid.js';
import { wallColors } from './wallColors.js';

export class WallLayer {
  #canvas = document.createElement('canvas');
  #context;
  #world = null; // какой этаж нарисован на холсте
  #version = -1; // и какая его версия
  #colors = null;

  constructor() {
    this.#canvas.width = COLS * TILE;
    this.#canvas.height = ROWS * TILE;
    this.#context = this.#canvas.getContext('2d');
  }

  draw(pen, world) {
    const isOutdated = this.#world !== world || this.#version !== world.grid.version;
    if (isOutdated) this.#redraw(world);
    pen.drawImage(this.#canvas, 0, 0);
  }

  #redraw(world) {
    this.#world = world;
    this.#version = world.grid.version;
    this.#colors = wallColors(world.run.floor);

    this.#fill('#000', 0, 0, this.#canvas.width, this.#canvas.height);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) this.#drawTile(col, row);
    }
    for (const hole of world.holes) this.#drawHoleEdges(hole.x, hole.y);
  }

  #fill(color, x, y, width, height) {
    this.#context.fillStyle = color;
    this.#context.fillRect(x, y, width, height);
  }

  #drawTile(col, row) {
    const world = this.#world;
    const tile = world.grid.get(col, row);
    if (tile === BRICK || tile === STONE) {
      this.#drawBrick(col, row);
      return;
    }
    if (world.dimBricks[Grid.index(col, row)]) this.#drawDimBrick(col, row);
    if (tile === ROPE) this.#drawRope(col * TILE, row * TILE);
    if (tile === LADDER) {
      const isExit = world.isExitOpen && col === world.exitCol && row < 3;
      this.#drawLadder(col * TILE, row * TILE, isExit);
    }
  }

  // Клетка стены это два ряда кирпичей по 8 пикселей. Через ряд кирпичи сдвинуты,
  // как в настоящей кладке: в одном ряду целый кирпич, в другом две половинки.
  #brickParts(row) {
    const y = row * TILE;
    return [
      { line: 0, shift: 0, y, width: 15 },
      { line: 1, shift: 0, y: y + 8, width: 7 },
      { line: 1, shift: 8, y: y + 8, width: 8 },
    ];
  }

  #drawBrick(col, row) {
    const { light, main, dark, gap } = this.#colors;
    const x = col * TILE;
    this.#fill(gap, x, row * TILE, TILE, TILE);

    for (const { line, shift, y, width } of this.#brickParts(row)) {
      // Некоторые кирпичи темнее, а на некоторых есть блик, чтобы стена не была скучной.
      // Числа подобраны так, чтобы узор казался случайным, но не мигал при перерисовке.
      const isDarker = (col * 7 + row * 5 + line * 3 + shift) % 5 === 0;
      const hasGlint = (col * 13 + row * 7 + shift + line) % 4 === 0;
      this.#fill(isDarker ? dark : main, x + shift, y, width, 7);
      this.#fill(light, x + shift, y, width, 1);
      this.#fill(dark, x + shift, y + 6, width, 1);
      if (hasGlint) this.#fill(light, x + shift + 3, y + 3, 2, 1);
    }

    // Светлая полоска на верхнем крае пола
    const isTop = row === 0 || !this.#world.grid.isSolid(col, row - 1);
    if (isTop) this.#fill('#ffffff55', x, row * TILE, TILE, 1);
  }

  // Тёмный кирпич на заднем плане.
  #drawDimBrick(col, row) {
    for (const { shift, y, width } of this.#brickParts(row)) {
      this.#fill(this.#colors.dim, col * TILE + shift, y, width, 7);
    }
  }

  #drawRope(x, y) {
    for (let i = 0; i < TILE; i += 4) {
      this.#fill('#c98f3c', x + 6, y + i, 4, 4);
      this.#fill('#7a4c17', x + 6, y + i + 2, 2, 2);
      this.#fill('#f0c878', x + 8, y + i, 2, 1);
    }
  }

  // isGolden: лестница выхода, она золотая.
  #drawLadder(x, y, isGolden) {
    const side = isGolden ? '#fff0a0' : '#e0952c';
    const sideShadow = isGolden ? '#e0a020' : '#8a4e10';
    const step = isGolden ? '#ffe26a' : '#f2b04a';
    const stepShadow = isGolden ? '#b87812' : '#8a4e10';

    this.#fill(side, x + 2, y, 2, TILE);
    this.#fill(side, x + 12, y, 2, TILE);
    this.#fill(sideShadow, x + 4, y, 1, TILE);
    this.#fill(sideShadow, x + 14, y, 1, TILE);
    for (let i = 1; i < TILE; i += 5) {
      this.#fill(step, x + 4, y + i, 8, 2);
      this.#fill(stepShadow, x + 4, y + i + 2, 8, 1);
    }
  }

  // Обломки кирпича по краям ямы.
  #drawHoleEdges(x, y) {
    const { dark } = this.#colors;
    this.#fill(dark, x, y + 2, 2, 2);
    this.#fill(dark, x, y + 9, 2, 2);
    this.#fill(dark, x + 1, y + 13, 1, 2);
    this.#fill(dark, x + 15, y + 3, 1, 2);
    this.#fill(dark, x + 14, y + 8, 1, 2);
    this.#fill(dark, x + 15, y + 12, 1, 2);
  }
}
