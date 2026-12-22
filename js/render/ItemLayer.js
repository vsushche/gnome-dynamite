// Монеты, кристаллы, динамит и горящие шашки.

import { pickRandom, randInt } from '../core/helpers.js';
import { glows, sprites } from './SpriteSheet.js';

export class ItemLayer {
  // Какой метод рисует какой предмет.
  #painters = {
    coin: (pen, item) => this.#drawCoin(pen, item, 'coin', 8),
    smallCoin: (pen, item) => this.#drawCoin(pen, item, 'smallCoin', 4),
    crystal: (pen, item) => this.#drawCrystal(pen, item),
    dynamite: (pen, item) => pen.drawSprite('dynamite', item.x + 3, item.y + 5),
  };

  draw(pen, world) {
    for (const item of world.items) this.#painters[item.kind](pen, item);
    for (const bomb of world.bombs) this.#drawBomb(pen, bomb);
  }

  // Монета «крутится»: становится то шире, то уже. size: её размер в пикселях.
  #drawCoin(pen, { x, y, animationShift }, name, size) {
    const turn = Math.abs(Math.cos((pen.tick + animationShift * 3) / 22));
    const width = Math.max(size / 4, Math.round(size * turn));
    const left = x + 8 - width / 2;
    const top = y + 9 - size / 2;
    pen.context.drawImage(sprites.get(name), left, top, width, size);
  }

  // Кристалл светится, качается и посверкивает.
  #drawCrystal(pen, { x, y, animationShift }) {
    const bob = Math.round(Math.sin((pen.tick + animationShift * 4) / 16));
    pen.drawImage(glows.ice, x - 6, y - 6);
    pen.drawSprite('crystal', x + 3.5, y + 3 + bob);
    if ((pen.tick + animationShift) % 50 < 25) {
      pen.fillRect('#a8f4ff', x, y + 4, 2, 1);
      pen.fillRect('#a8f4ff', x + 14, y + 3, 2, 1);
      pen.fillRect('#a8f4ff', x, y + 12, 2, 1);
      pen.fillRect('#a8f4ff', x + 14, y + 12, 2, 1);
    }
  }

  #drawBomb(pen, { x, y, fuse }) {
    pen.drawSprite('dynamite', x + 3, y + 6);
    if (pen.blink(4, 2)) {
      // Искра на фитиле
      const color = pickRandom(['#fff', '#ffc933', '#ff7a1c']);
      pen.fillRect(color, x + 10 + randInt(3), y + 4 + randInt(3), 2, 2);
    }
    const isAboutToExplode = fuse < 30;
    if (isAboutToExplode && fuse % 8 < 4) pen.fillRect('#ffffff99', x + 3, y + 9, 10, 7);
  }
}
