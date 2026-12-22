// Управление с клавиатуры.

import {
  BuyCardCommand,
  FreezeCommand,
  SkipFloorCommand,
  ThrowDynamiteCommand,
  TogglePauseCommand,
  ToggleSoundCommand,
  runCommand,
} from './commands.js';

// Пока клавишу держат, гном движется.
const MOVE_KEYS = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
};

// Срабатывает один раз при нажатии.
const COMMAND_KEYS = {
  KeyZ: new ThrowDynamiteCommand(),
  KeyJ: new ThrowDynamiteCommand(),
  Space: new ThrowDynamiteCommand(),
  KeyX: new FreezeCommand(),
  KeyK: new FreezeCommand(),
  KeyP: new TogglePauseCommand(),
  Escape: new TogglePauseCommand(),
  KeyM: new ToggleSoundCommand(),
  KeyL: new SkipFloorCommand(), // чит
  Digit1: new BuyCardCommand(0),
  Digit2: new BuyCardCommand(1),
  Digit3: new BuyCardCommand(2),
};

export class Keyboard {
  #game;

  constructor(game) {
    this.#game = game;
    addEventListener('keydown', (event) => this.#onKeyDown(event));
    addEventListener('keyup', (event) => this.#onKeyUp(event));

    // Если игрок ушёл в другое окно, ставим паузу
    addEventListener('blur', () => this.#onPlayerAway());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.#onPlayerAway();
    });
  }

  #onKeyDown(event) {
    // Не мешаем сочетаниям вроде Ctrl+R
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const direction = MOVE_KEYS[event.code];
    if (direction && this.#game.state.isPlaying) {
      this.#game.controls[direction] = true;
      event.preventDefault(); // чтобы страница не прокручивалась
    }

    const command = COMMAND_KEYS[event.code];
    const isFirstPress = !event.repeat; // false, если клавишу держат
    if (command && isFirstPress) {
      const hasRun = runCommand(command, this.#game);
      if (hasRun) event.preventDefault();
    }
  }

  #onKeyUp(event) {
    const direction = MOVE_KEYS[event.code];
    if (direction) this.#game.controls[direction] = false;
  }

  #onPlayerAway() {
    this.#game.controls.releaseAll();
    if (this.#game.state.isPlaying) this.#game.state.togglePause();
  }
}
