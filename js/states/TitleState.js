import { GameState } from './GameState.js';

// Меню. За ним по случайному этажу бродят враги.
export class TitleState extends GameState {
  showsPlayer = false;

  enter() {
    this.game.hud.updateContinueButton();
    this.game.screens.show('screen-title');
  }

  update() {
    this.game.world.updateEnemiesOnly();
  }
}
