// Отсюда всё начинается.

import { Game } from './core/Game.js';
import { GameLoop } from './core/GameLoop.js';
import { Keyboard } from './input/Keyboard.js';
import { TouchControls } from './input/TouchControls.js';
import { MenuButtons } from './ui/MenuButtons.js';
import { Viewport } from './ui/Viewport.js';

const game = new Game();
new Viewport(game.renderer);
new Keyboard(game);
new TouchControls(game);
new MenuButtons(game);
new GameLoop(game).start();
