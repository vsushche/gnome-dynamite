// Поиск пути по клеткам поля.

import { COLS, ROWS } from '../core/constants.js';
import { Grid } from './Grid.js';

export class PathFinder {
  #grid;

  constructor(grid) {
    this.#grid = grid;
  }

  // Первый шаг кратчайшего пути к цели или null, если пути нет.
  nextStep(start, target) {
    const startIndex = Grid.index(start.col, start.row);
    const targetIndex = Grid.index(target.col, target.row);
    if (startIndex === targetIndex) return null;

    // Расходимся от начала во все стороны и запоминаем, откуда пришли в каждую клетку
    const cameFrom = new Map([[startIndex, null]]);
    const queue = [start];
    for (const cell of queue) {
      if (Grid.index(cell.col, cell.row) === targetIndex) break;
      for (const next of this.#grid.neighbors(cell.col, cell.row)) {
        const nextIndex = Grid.index(next.col, next.row);
        if (cameFrom.has(nextIndex)) continue;
        cameFrom.set(nextIndex, cell);
        queue.push(next);
      }
    }
    if (!cameFrom.has(targetIndex)) return null;

    // Идём от цели назад, пока не окажемся в одном шаге от начала
    let step = target;
    while (true) {
      const previous = cameFrom.get(Grid.index(step.col, step.row));
      if (Grid.index(previous.col, previous.row) === startIndex) return step;
      step = previous;
    }
  }

  // Дорога по воздуху как можно выше. Возвращает список клеток, кроме начальной.
  // maxSteps: не дальше скольких клеток, canStop: можно ли в этой клетке закончить путь.
  routeUp(start, maxSteps, canStop) {
    const first = { col: start.col, row: start.row, steps: 0, previous: null };
    const visited = new Set([Grid.index(first.col, first.row)]);
    const queue = [first];
    let best = first;
    for (const cell of queue) {
      // Чем выше, тем лучше. Из одинаково высоких выигрывает дальняя, она идёт в очереди позже
      if (canStop(cell) && cell.row <= best.row) best = cell;
      if (cell.steps === maxSteps) continue;
      for (const [x, y] of [
        [0, -1],
        [1, 0],
        [-1, 0],
        [0, 1],
      ]) {
        const col = cell.col + x;
        const row = cell.row + y;
        const index = Grid.index(col, row);
        if (row < 1 || visited.has(index) || this.#grid.isSolid(col, row)) continue;
        visited.add(index);
        queue.push({ col, row, steps: cell.steps + 1, previous: cell });
      }
    }

    const route = [];
    for (let cell = best; cell !== first; cell = cell.previous) route.unshift(cell);
    return route;
  }

  // Можно ли из начала дойти до любой клетки и вернуться обратно.
  // Если да, игрок никогда не застрянет.
  canReachAll(cells, start) {
    const stepsForward = []; // куда можно шагнуть из клетки
    const stepsBack = []; // откуда можно шагнуть в клетку
    for (let i = 0; i < COLS * ROWS; i++) {
      stepsForward.push([]);
      stepsBack.push([]);
    }
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (this.#grid.isSolid(col, row)) continue;
        const from = Grid.index(col, row);
        for (const next of this.#grid.neighbors(col, row)) {
          const to = Grid.index(next.col, next.row);
          stepsForward[from].push(to);
          stepsBack[to].push(from);
        }
      }
    }

    const startIndex = Grid.index(start.col, start.row);
    const canGetTo = this.#findConnected(startIndex, stepsForward);
    const canReturnFrom = this.#findConnected(startIndex, stepsBack);
    return cells.every(({ col, row }) => {
      const index = Grid.index(col, row);
      return canGetTo.has(index) && canReturnFrom.has(index);
    });
  }

  // Обходит клетки шаг за шагом и собирает все, до которых дошёл.
  #findConnected(startIndex, steps) {
    const visited = new Set([startIndex]);
    // Новые клетки добавляются в Set прямо во время обхода, и цикл дойдёт и до них
    for (const index of visited) {
      for (const next of steps[index]) visited.add(next);
    }
    return visited;
  }
}
