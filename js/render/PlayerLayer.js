// Гном, луч его фонаря и сцена гибели.

import { TILE } from '../core/constants.js';
import { sprites } from './SpriteSheet.js';

// Погибший гном лежит под врагами, поэтому это отдельный слой.
export class DeadPlayerLayer {
  // Какой метод рисует какую сцену гибели.
  #painters = {
    eaten: (pen, player) => {
      this.#drawBloodPool(pen, player);
      this.#drawRemains(pen, player);
    },
    blownUp: (pen, player) => {
      for (const piece of player.death.pieces) this.#drawPiece(pen, piece, player.death.timePassed);
    },
  };

  draw(pen, world, state) {
    const { player } = world;
    if (!state.showsPlayer || !player.isDead) return;
    this.#painters[player.death.kind](pen, player);
    const { hat } = player.death;
    pen.drawSprite('helmet', hat.x, hat.y);
  }

  // Кусок гнома. В полёте кувыркается: каждые несколько кадров поворачивается на четверть круга.
  #drawPiece({ context }, piece, time) {
    const { left, top, width, height, push } = piece.part;
    const turns = piece.isFlying ? Math.floor(time / 5) * Math.sign(push) : 0;
    context.save();
    context.translate(Math.round(piece.x + width / 2), Math.round(piece.y + height / 2));
    context.rotate((turns * Math.PI) / 2);
    context.drawImage(
      sprites.get('gnome'),
      left,
      top,
      width,
      height,
      -width / 2,
      -height / 2,
      width,
      height,
    );
    context.fillStyle = '#c4101f'; // кровавый край
    context.fillRect(-width / 2, -height / 2, width, 1);
    context.restore();
  }

  // Лужа растёт, пока не станет шириной с клетку.
  #drawBloodPool(pen, player) {
    const middleX = player.x + 8;
    const y = Math.round(player.y);
    const width = Math.min(TILE, Math.floor(player.death.timePassed / 5));
    pen.fillRect('#8a0a14', Math.round(middleX - width / 2), y + 15, width, 1);
    pen.fillRect(
      '#c4101f',
      Math.round(middleX - width / 3),
      y + 14,
      Math.floor((width * 2) / 3),
      1,
    );
  }

  // Гном исчезает сверху вниз.
  #drawRemains(pen, player) {
    const height = Math.round(11 * player.death.partLeft);
    if (height === 0) return;
    const top = TILE - height;
    const x = Math.round(player.x);
    const y = Math.round(player.y) + top;
    pen.context.drawImage(sprites.get('gnome'), 0, top, TILE, height, x, y, TILE, height);
  }
}

export class PlayerLayer {
  draw(pen, world, state) {
    const { player } = world;
    if (!state.showsPlayer || player.isDead) return;
    if (player.invulnerable > 0 && pen.blink(8, 3)) return; // мигает, пока неуязвим

    if (player.isClimbing) this.#drawClimbing(pen, player);
    else this.#drawRunning(pen, player);
  }

  #drawClimbing(pen, player) {
    const isOtherHand = Math.floor(player.animationTick / 8) % 2 === 1;
    pen.drawSprite('gnomeClimb', player.x, player.y, isOtherHand);
  }

  #drawRunning(pen, player) {
    const looksLeft = player.facing < 0;
    const isStep = player.isMoving && Math.floor(player.animationTick / 4) % 2 === 1;
    const y = isStep ? player.y - 1 : player.y; // подпрыгивает на бегу
    this.#drawLampLight(pen, player);
    pen.drawSprite(isStep ? 'gnomeStep' : 'gnome', player.x, y, looksLeft);
    this.#drawPick(pen, player.x, y, looksLeft);
  }

  // Луч фонаря на каске.
  #drawLampLight({ context }, { x, y, facing }) {
    const lampX = x + (facing < 0 ? 3 : 13);
    const lampY = y + 3;
    const endX = lampX + facing * 52;

    const light = context.createLinearGradient(lampX, 0, endX, 0);
    light.addColorStop(0, 'rgba(255,244,170,.55)');
    light.addColorStop(1, 'rgba(255,244,170,0)');
    context.fillStyle = light;
    context.beginPath();
    context.moveTo(lampX, lampY - 1);
    context.lineTo(endX, lampY - 12);
    context.lineTo(endX, lampY + 16);
    context.lineTo(lampX, lampY + 1);
    context.fill();
  }

  // Кирка в руке у гнома.
  #drawPick(pen, x, y, isFlipped) {
    // Рисует полоску высотой в 1 пиксель и отражает её, если гном смотрит влево
    const line = (color, shiftX, shiftY, width) => {
      const lineX = isFlipped ? x + TILE - shiftX - width : x + shiftX;
      pen.fillRect(color, lineX, y + shiftY, width, 1);
    };
    for (let i = 0; i < 5; i++) line('#b87436', 11 + i, 12 - i, 1); // ручка наискосок
    line('#d7dfee', 13, 6, 3); // железо
    line('#d7dfee', 16, 7, 1);
    line('#8d97ab', 17, 8, 1);
    line('#8d97ab', 17, 9, 1);
  }
}
