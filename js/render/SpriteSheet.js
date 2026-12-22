// Превращает картинки из букв в настоящие и хранит их.

import { COLORS, PICTURES } from './pictures.js';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

class SpriteSheet {
  #sprites = {};

  constructor(pictures) {
    for (const name in pictures) {
      const normal = this.#drawPicture(pictures[name].trim().split('\n'));
      this.#sprites[name] = { normal, flipped: this.#flip(normal) };
    }
  }

  // Картинка для рисования на поле. isFlipped: отразить слева направо.
  get(name, isFlipped = false) {
    const sprite = this.#sprites[name];
    return isFlipped ? sprite.flipped : sprite.normal;
  }

  // Та же картинка в виде адреса для тега <img>.
  url(name) {
    return this.get(name).toDataURL();
  }

  #drawPicture(lines) {
    const width = Math.max(...lines.map((line) => line.length));
    const canvas = createCanvas(width, lines.length);
    const context = canvas.getContext('2d');
    lines.forEach((line, y) => {
      [...line].forEach((letter, x) => {
        if (letter === '.') return;
        context.fillStyle = COLORS[letter];
        context.fillRect(x, y, 1, 1);
      });
    });
    return canvas;
  }

  #flip(picture) {
    const canvas = createCanvas(picture.width, picture.height);
    const context = canvas.getContext('2d');
    context.translate(picture.width, 0);
    context.scale(-1, 1);
    context.drawImage(picture, 0, 0);
    return canvas;
  }
}

// Мягкое круглое сияние: яркое в середине и прозрачное по краям.
function createGlow(color, radius) {
  const canvas = createCanvas(radius * 2, radius * 2);
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  context.fillStyle = gradient;
  context.fillRect(0, 0, radius * 2, radius * 2);
  return canvas;
}

export const sprites = new SpriteSheet(PICTURES);

export const glows = {
  ice: createGlow('rgba(70,215,255,.5)', 14),
  gold: createGlow('rgba(255,190,50,.6)', 36),
  fire: createGlow('rgba(255,150,40,.9)', 44),
};
