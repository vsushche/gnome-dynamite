// Гном, луч его фонаря и сцена гибели.

import { TILE } from '../core/constants.js';
import { CONFIG } from '../config.js';
import { sprites } from './SpriteSheet.js';

// Погибший гном лежит под врагами, поэтому это отдельный слой.
export class DeadPlayerLayer {
  // Какой метод рисует какую сцену гибели.
  #painters = {
    eaten: (pen, player) => {
      this.#drawBloodPool(pen, player);
      this.#drawRemains(pen, player);
    },
    carriedAway: (pen, player) => this.#drawCarried(pen, player.death),
    madness: (pen, player) => this.#drawMadness(pen, player.death),
    blownUp: (pen, player) => {
      for (const piece of player.death.pieces) this.#drawBodyPart(pen, piece);
    },
  };

  draw(pen, world, state) {
    const { player } = world;
    if (!state.showsPlayer || !player.isDead) return;
    this.#painters[player.death.kind](pen, player);
    this.#drawHat(pen, player.death.hat);
  }

  #drawBodyPart(pen, piece) {
    const { left, top, width, height } = piece.part;
    this.#drawSpinning(pen, piece, (x, y) => {
      pen.context.drawImage(sprites.get('gnome'), left, top, width, height, x, y, width, height);
      pen.fillRect('#c4101f', x, y, width, 1); // кровавый край
    });
  }

  // Гном висит в лапах у мыши и дрыгает ногами. Без каски, поэтому рисуем с пятой строки.
  #drawCarried(pen, scene) {
    const bodyTop = 5;
    const height = Math.round((TILE - bodyTop) * scene.partLeft);
    if (height === 0) return;
    const isKicking = scene.isFlying && pen.blink(16, 8);
    const image = sprites.get(isKicking ? 'gnomeStep' : 'gnome');
    const x = Math.round(scene.body.x);
    const y = Math.round(scene.body.y) + bodyTop;
    // Съеденная часть исчезает сверху, а остаток подтягивается к мыши
    pen.context.drawImage(image, 0, TILE - height, TILE, height, x, y, TILE, height);
  }

  // Сначала бродит, а вокруг мерещатся призраки. Потом лежит, и душа улетает вверх.
  #drawMadness(pen, scene) {
    const { body } = scene;
    if (scene.isRaving) {
      const image = pen.blink(16, 8) ? 'gnomeMad' : 'gnomeMadStep';
      pen.drawSprite(image, body.x, body.y, scene.facing < 0);
      for (const { x, y } of scene.visions) {
        pen.withOpacity(0.3, () => pen.drawSprite('ghostScared', x, y));
      }
      return;
    }
    const lying = { x: body.x, y: body.y + 3, width: TILE, height: TILE, quarterTurns: 1 };
    this.#drawSpinning(pen, lying, (x, y) => pen.drawImage(sprites.get('gnomeMad'), x, y));
    const sway = Math.sin(scene.timePassed / 8) * 3;
    pen.withOpacity(0.8 * (1 - scene.soulProgress), () => {
      pen.drawSprite('gnomeSoul', body.x + sway, body.y - scene.soulProgress * 60);
    });
  }

  #drawHat(pen, hat) {
    this.#drawSpinning(pen, hat, (x, y) => pen.drawImage(sprites.get('helmet'), x, y));
  }

  // Поворачивает рисунок вокруг его середины. draw получает, где у рисунка левый верхний угол.
  #drawSpinning({ context }, piece, draw) {
    const { x, y, width, height, quarterTurns } = piece;
    context.save();
    context.translate(Math.round(x) + width / 2, Math.round(y) + height / 2);
    context.rotate((quarterTurns * Math.PI) / 2);
    draw(-width / 2, -height / 2);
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
    if (world.door.isEntering) {
      this.#drawEntering(pen, world.door);
      return;
    }
    if (player.invulnerable > 0 && pen.blink(8, 3)) return; // мигает, пока неуязвим

    if (player.isClimbing) this.#drawClimbing(pen, player);
    else this.#drawRunning(pen, player);
  }

  // Уходит в дверь спиной к нам: становится меньше и тает в свете.
  #drawEntering(pen, { x, y, enterProgress }) {
    const size = TILE * (1 - 0.4 * enterProgress);
    const isOtherFoot = pen.blink(12, 6);
    pen.withOpacity(1 - enterProgress, () => {
      pen.context.drawImage(
        sprites.get('gnomeClimb', isOtherFoot),
        x + (TILE - size) / 2,
        y + TILE - size,
        size,
        size,
      );
    });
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
    const endX = lampX + facing * CONFIG.lampLength;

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
