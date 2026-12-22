// Игровой цикл: вызывает игру ровно 60 раз в секунду.

const FRAME_TIME = 1000 / 60;

export class GameLoop {
  #game;
  #previousTime = 0;
  #unusedTime = 0;

  constructor(game) {
    this.#game = game;
  }

  start() {
    requestAnimationFrame((now) => this.#onFrame(now));
  }

  // Браузер вызывает это перед каждым обновлением экрана.
  // Экраны бывают на 60, 120 и 144 Гц, поэтому считаем, сколько времени прошло,
  // и делаем столько шагов игры, сколько в него помещается.
  #onFrame(now) {
    this.start();
    this.#unusedTime = Math.min(100, this.#unusedTime + now - this.#previousTime);
    this.#previousTime = now;

    let hasUpdated = false;
    while (this.#unusedTime >= FRAME_TIME) {
      this.#unusedTime -= FRAME_TIME;
      this.#game.update();
      hasUpdated = true;
    }
    if (hasUpdated) this.#game.draw();
  }
}
