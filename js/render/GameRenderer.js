// Рисует игру. Здесь ничего не меняется, только показывается то, что есть.
//
// Паттерн «Компоновщик» (Composite), упрощённый: картинка собрана из слоёв.
// У каждого слоя есть метод draw, и рисуются они по очереди, как прозрачные листы.

import { Pen } from './Pen.js';
import { WallLayer } from './WallLayer.js';
import { ExitLayer } from './ExitLayer.js';
import { ItemLayer } from './ItemLayer.js';
import { EnemyLayer } from './EnemyLayer.js';
import { DeadPlayerLayer, PlayerLayer } from './PlayerLayer.js';
import {
  BloodStainLayer,
  FlashLayer,
  HoleLayer,
  ParticleLayer,
  PointLabelLayer,
} from './effectLayers.js';

export class GameRenderer {
  #pen = new Pen();
  // Включена ли в системе настройка «меньше движения». Тогда экран не трясётся.
  #prefersCalm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Чем ниже в списке, тем ближе к зрителю.
  #layers = [
    new WallLayer(),
    new BloodStainLayer(),
    new ExitLayer(),
    new HoleLayer(),
    new ItemLayer(),
    new DeadPlayerLayer(),
    new EnemyLayer(),
    new PlayerLayer(),
    new ParticleLayer(),
    new FlashLayer(),
    new PointLabelLayer(),
  ];

  resize(scale) {
    this.#pen.resize(scale);
  }

  draw(world, state) {
    this.#pen.startFrame();
    if (world.effects.isShaking && state.isPlaying && !this.#prefersCalm) this.#pen.shake();
    for (const layer of this.#layers) layer.draw(this.#pen, world, state);
  }
}
