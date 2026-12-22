// Паттерн «Фабрика» (Factory): создаёт готовый этаж с гномом, врагами и предметами.

import { COLS, EMPTY } from '../core/constants.js';
import { pickRandom } from '../core/helpers.js';
import { LEVEL_RULES } from '../config.js';
import { ItemPlacer } from './ItemPlacer.js';
import { LevelBuilder } from './LevelBuilder.js';
import { PathFinder } from './PathFinder.js';
import { World } from './World.js';

export class WorldFactory {
  #events;
  #controls;

  constructor(events, controls) {
    this.#events = events;
    this.#controls = controls;
  }

  create(run) {
    const layout = this.#findFairLayout(run.floor);
    const world = new World({ run, layout, events: this.#events, controls: this.#controls });

    new ItemPlacer(world).placeAll();
    for (let i = 0; i < LEVEL_RULES.goblins(run.floor); i++) world.spawner.spawn('goblin');
    for (let i = 0; i < LEVEL_RULES.bats(run.floor); i++) world.spawner.spawn('bat');
    for (let i = 0; i < LEVEL_RULES.ghosts(run.floor); i++) world.spawner.spawn('ghost');
    return world;
  }

  // Строит случайные этажи, пока не получится такой, который можно пройти.
  #findFairLayout(floor) {
    for (let attempt = 0; ; attempt++) {
      // Если долго не везёт, строим этаж попроще
      const grid = attempt > 150 ? this.#buildSimpleGrid() : this.#buildGrid(floor);
      const cells = grid.findStandingCells();
      const startCells = cells.filter((cell) => cell.row === 14);
      const exitCells = cells.filter(
        ({ col, row }) => row === 2 && col > 1 && col < COLS - 2 && grid.get(col, 1) === EMPTY,
      );
      if (startCells.length === 0 || exitCells.length === 0) continue;

      const start = pickRandom(startCells);
      const exitCol = pickRandom(exitCells).col;
      if (new PathFinder(grid).canReachAll(cells, start)) return { grid, cells, start, exitCol };
    }
  }

  #buildGrid(floor) {
    const builder = new LevelBuilder().addBorder().addFloors(3).addLadders();
    if (floor > 1) builder.addPillars();
    return builder.build();
  }

  #buildSimpleGrid() {
    return new LevelBuilder().addBorder().addFloors(1).addLadders().build();
  }
}
