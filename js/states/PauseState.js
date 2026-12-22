import { GameState } from './GameState.js';

// Пауза. Ничего не двигается.
export class PauseState extends GameState {
  #previousState;

  constructor(game, previousState) {
    super(game);
    this.#previousState = previousState;
  }

  enter() {
    this.game.screens.show('screen-pause');
  }

  togglePause() {
    this.game.changeState(this.#previousState);
  }
}
