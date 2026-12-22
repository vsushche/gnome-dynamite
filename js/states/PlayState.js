import { GameState } from './GameState.js';
import { PauseState } from './PauseState.js';

// Идёт игра.
export class PlayState extends GameState {
  isPlaying = true;

  enter() {
    this.game.screens.hideAll();
  }

  update() {
    this.game.music.update();
    this.game.world.update();
  }

  togglePause() {
    // Передаём себя, чтобы после паузы вернуться сюда же
    this.game.changeState(new PauseState(this.game, this));
  }
}
