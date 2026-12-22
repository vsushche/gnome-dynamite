// Простые слои: пятна крови, ямы, частицы, вспышки и очки.

import { glows } from './SpriteSheet.js';
import { wallColors } from './wallColors.js';

export class BloodStainLayer {
  draw(pen, world) {
    for (const stain of world.effects.bloodStains) {
      pen.withOpacity(stain.opacity, () => pen.fillRect(stain.color, stain.x, stain.y, 2, 2));
    }
  }
}

// Яма, которая вот-вот зарастёт, мигает рамкой.
export class HoleLayer {
  draw(pen, world) {
    if (!pen.blink(12, 6)) return;
    pen.context.strokeStyle = wallColors(world.run.floor).light;
    pen.context.lineWidth = 1;
    for (const hole of world.holes) {
      if (hole.isClosing) pen.context.strokeRect(hole.x + 0.5, hole.y + 0.5, 15, 15);
    }
  }
}

export class ParticleLayer {
  draw(pen, world) {
    for (const { color, x, y } of world.effects.particles) {
      pen.fillRect(color, Math.trunc(x), Math.trunc(y), 2, 2);
    }
  }
}

// Вспышка взрыва и кольцо холода.
export class FlashLayer {
  draw(pen, world) {
    for (const flash of world.effects.explosionFlashes) this.#drawExplosion(pen, flash);
    for (const wave of world.effects.freezeWaves) this.#drawFreezeWave(pen, wave);
  }

  #drawExplosion(pen, { x, y, opacity }) {
    // 'lighter' прибавляет свет к тому, что уже нарисовано
    pen.context.globalCompositeOperation = 'lighter';
    pen.withOpacity(opacity, () => pen.drawImage(glows.fire, x - 44, y - 44));
    pen.context.globalCompositeOperation = 'source-over';
  }

  #drawFreezeWave(pen, { x, y, radius, opacity }) {
    pen.context.strokeStyle = '#a8f4ff';
    pen.context.lineWidth = 3;
    pen.context.beginPath();
    pen.context.arc(x, y, radius, 0, 7);
    pen.withOpacity(opacity, () => pen.context.stroke());
  }
}

// Крошечные цифры и буквы 3 на 5 пикселей для надписей вроде «+300».
const GLYPHS = {
  0: ['###', '# #', '# #', '# #', '###'],
  1: [' # ', '## ', ' # ', ' # ', '###'],
  2: ['###', '  #', '###', '#  ', '###'],
  3: ['###', '  #', '###', '  #', '###'],
  4: ['# #', '# #', '###', '  #', '  #'],
  5: ['###', '#  ', '###', '  #', '###'],
  6: ['###', '#  ', '###', '# #', '###'],
  7: ['###', '  #', '  #', ' # ', ' # '],
  8: ['###', '# #', '###', '# #', '###'],
  9: ['###', '# #', '###', '  #', '###'],
  '+': ['   ', ' # ', '###', ' # ', '   '],
  '?': ['###', '  #', ' ##', '   ', ' # '],
  '!': [' # ', ' # ', ' # ', '   ', ' # '],
  Х: ['# #', '# #', ' # ', '# #', '# #'],
  А: [' # ', '# #', '###', '# #', '# #'],
};

export class LabelLayer {
  draw(pen, world) {
    for (const label of world.effects.labels) {
      let x = Math.round(label.x - label.text.length * 2);
      for (const char of label.text) {
        this.#drawGlyph(pen, char, x, Math.round(label.y));
        x += 4;
      }
    }
  }

  #drawGlyph(pen, char, x, y) {
    GLYPHS[char].forEach((line, lineNumber) => {
      [...line].forEach((pixel, column) => {
        if (pixel === '#') pen.fillRect('#fff', x + column, y + lineNumber, 1, 1);
      });
    });
  }
}
