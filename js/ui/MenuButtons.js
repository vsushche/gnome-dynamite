// Кнопки в меню, на паузе и в углу экрана. Каждая запускает свою команду.

import { element } from '../core/helpers.js';
import {
  ContinueCommand,
  GoToMenuCommand,
  NewGameCommand,
  TogglePauseCommand,
  ToggleSoundCommand,
  runCommand,
} from '../input/commands.js';

const BUTTONS = {
  'button-start': new NewGameCommand(),
  'button-again': new NewGameCommand(),
  'button-continue': new ContinueCommand(),
  'button-pause': new TogglePauseCommand(),
  'button-resume': new TogglePauseCommand(),
  'button-menu': new GoToMenuCommand(),
  'button-sound': new ToggleSoundCommand(),
};

export class MenuButtons {
  constructor(game) {
    for (const id in BUTTONS) {
      element(id).onclick = () => {
        runCommand(BUTTONS[id], game);
      };
    }
    // Иначе пробел снова нажмёт кнопку звука
    element('button-sound').addEventListener('click', () => element('button-sound').blur());
  }
}
