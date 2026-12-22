// Гоблины, летучие мыши и привидения.

import { randInt } from '../core/helpers.js';

export class EnemyLayer {
  // Какой метод рисует какого врага.
  #painters = {
    goblin: (pen, enemy) => this.#drawGoblin(pen, enemy),
    bat: (pen, enemy) => this.#drawBat(pen, enemy),
    ghost: (pen, enemy) => this.#drawGhost(pen, enemy),
  };

  draw(pen, world) {
    for (const enemy of world.enemies) this.#drawEnemy(pen, enemy, world.player);
  }

  #drawEnemy(pen, enemy, player) {
    const paint = () => this.#painters[enemy.kind](pen, enemy);

    if (enemy.isSpawning) {
      // Появляющийся враг мигает и просвечивает
      if (!pen.blink(8, 4))
        pen.withOpacity(0.6, () => this.#shakeWhileEating(pen, enemy, player, paint));
      return;
    }
    this.#shakeWhileEating(pen, enemy, player, paint);
    if (enemy.isFrozen) this.#drawIce(pen, enemy);
  }

  // Враг трясётся, пока грызёт гнома.
  #shakeWhileEating(pen, enemy, player, paint) {
    const isChewing = player.isDead && player.death.isChewing(enemy);
    if (!isChewing) {
      paint();
      return;
    }
    pen.context.save();
    pen.context.translate(randInt(3) - 1, -(Math.floor(pen.tick / 4) % 2));
    paint();
    pen.context.restore();
  }

  #drawBat(pen, bat) {
    const areWingsUp = bat.isFrozen || bat.animationTick % 16 < 8;
    const sway = bat.isFrozen ? 0 : Math.sin(bat.animationTick / 7) * 2;
    const name = areWingsUp ? 'batWingsUp' : 'batWingsDown';
    pen.drawSprite(name, bat.x, bat.y + 3 + sway, bat.facing < 0);
  }

  // Просвечивает и покачивается. На свету пугается и почти исчезает.
  #drawGhost(pen, ghost) {
    const sway = Math.sin(ghost.animationTick / 14) * 2;
    const name = ghost.isScared ? 'ghostScared' : 'ghost';
    pen.withOpacity(ghost.isScared ? 0.45 : 0.85, () => {
      pen.drawSprite(name, ghost.x, ghost.y + sway, ghost.facing < 0);
    });
  }

  #drawGoblin(pen, goblin) {
    const { x, y, isFrozen, isTrapped } = goblin;
    // Шаг: картинка отражается и чуть подпрыгивает
    const isStep = !isFrozen && goblin.animationTick % 16 < 8;
    const jump = isStep && !isTrapped ? 1 : 0;
    // Перед тем как вылезти из ямы, дёргается
    const isStruggling = !isFrozen && isTrapped && goblin.state.isStruggling;
    const twitch = isStruggling ? randInt(3) - 1 : 0;
    pen.drawSprite('goblin', x + twitch, y - jump, isStep);
    if (!isTrapped) this.#drawPick(pen, x, y, goblin.facing > 0);
  }

  // Кирка в руке у гоблина.
  #drawPick(pen, x, y, looksRight) {
    const handX = x + (looksRight ? 13 : 0);
    const tipX = handX + (looksRight ? 4 : -2);
    pen.fillRect('#8a5522', handX + 1, y + 6, 1, 8); // ручка
    pen.fillRect('#c4ccdc', handX - 1, y + 5, 5, 1); // железо
    pen.fillRect('#c4ccdc', tipX, y + 6, 1, 2);
  }

  #drawIce(pen, enemy) {
    if (enemy.state.isThawing && pen.blink(10, 4)) return; // лёд тает и мигает
    const { x, y } = enemy;
    pen.fillRect('#48c8f566', x - 1, y - 1, 18, 17); // лёд
    pen.fillRect('#d8fbff', x - 1, y - 1, 18, 1); // светлые края
    pen.fillRect('#d8fbff', x - 1, y - 1, 1, 17);
    pen.fillRect('#d8fbff', x + 2, y + 2, 4, 1); // блик
    pen.fillRect('#d8fbff', x + 2, y + 2, 1, 4);
    pen.fillRect('#1580b8', x - 1, y + 15, 18, 1); // тёмные края
    pen.fillRect('#1580b8', x + 16, y - 1, 1, 17);
  }
}
