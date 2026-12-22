import { GameState } from './GameState.js';
import { element } from '../core/helpers.js';

// Жизни кончились.
export class GameOverState extends GameState {
  enter() {
    const { run, storage, screens } = this.game;
    const isRecord = run.score > 0 && run.score >= storage.record;
    const ending = isRecord ? 'Новый рекорд!' : `Рекорд: ${storage.record}.`;
    element('result-text').textContent = `Этаж ${run.floor}, счёт ${run.score}. ${ending}`;

    storage.run = null; // этот забег больше нельзя продолжить
    storage.write();
    screens.show('screen-over');
  }
}
