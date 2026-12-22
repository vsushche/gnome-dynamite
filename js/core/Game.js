// Главный класс. Собирает все части игры вместе и переключает состояния.

import { Analytics } from './Analytics.js';
import { EVENTS, EventBus } from './EventBus.js';
import { Run } from './Run.js';
import { SaveStorage } from './SaveStorage.js';
import { randInt } from './helpers.js';
import { Controls } from '../input/Controls.js';
import { WorldFactory } from '../world/WorldFactory.js';
import { GameRenderer } from '../render/GameRenderer.js';
import { Synthesizer } from '../audio/Synthesizer.js';
import { SoundEffects } from '../audio/SoundEffects.js';
import { Music } from '../audio/Music.js';
import { Hud } from '../ui/Hud.js';
import { Screens } from '../ui/Screens.js';
import { TitleState } from '../states/TitleState.js';
import { PlayState } from '../states/PlayState.js';
import { ShopState } from '../states/ShopState.js';
import { GameOverState } from '../states/GameOverState.js';

export class Game {
  #worldFactory;
  #synthesizer;

  constructor() {
    this.events = new EventBus();
    this.storage = new SaveStorage();
    this.controls = new Controls();
    this.renderer = new GameRenderer();
    this.screens = new Screens();
    this.hud = new Hud(this);

    this.#synthesizer = new Synthesizer(this.storage);
    this.music = new Music(this.#synthesizer);
    new SoundEffects(this.#synthesizer, this.events);
    new Analytics(this);

    this.#worldFactory = new WorldFactory(this.events, this.controls);
    this.#listenToEvents();

    // За меню показываем случайный этаж
    this.run = new Run();
    this.world = this.#worldFactory.create(new Run({ floor: 1 + randInt(3) }));
    this.events.emit(EVENTS.statsChanged);
    this.changeState(new TitleState(this));
  }

  #listenToEvents() {
    this.events.on(EVENTS.statsChanged, () => {
      this.storage.updateRecord(this.run.score);
      this.hud.update();
    });
    this.events.on(EVENTS.exitOpened, () => this.hud.showToast('Выход открыт!'));
    this.events.on(EVENTS.floorFinished, () => this.changeState(new ShopState(this)));
    this.events.on(EVENTS.livesEnded, () => this.changeState(new GameOverState(this)));
  }

  // Паттерн «Состояние» (State). Меню, игра, пауза, магазин и конец игры
  // это отдельные классы. Game не проверяет, что сейчас на экране,
  // а просто просит текущее состояние сделать свою работу.
  changeState(state) {
    this.state = state;
    state.enter();
  }

  // Один шаг игры.
  update() {
    this.state.update();
  }

  draw() {
    this.renderer.draw(this.world, this.state);
  }

  // ---------- Ход игры ----------

  startNewRun() {
    this.#startRun(new Run());
    this.events.emit(EVENTS.gameStarted);
  }

  continueRun() {
    this.#startRun(new Run(this.storage.run));
  }

  #startRun(run) {
    this.#synthesizer.unlock();
    this.run = run;
    this.startFloor();
  }

  goToNextFloor() {
    this.run.goToNextFloor();
    this.startFloor();
  }

  // Создаёт этаж, сохраняет забег и начинает играть.
  startFloor() {
    this.world = this.#worldFactory.create(this.run);
    this.events.emit(EVENTS.statsChanged);
    this.storage.run = this.run.toSnapshot();
    this.storage.write();
    this.controls.releaseAll();
    this.changeState(new PlayState(this));
    this.hud.showToast('Этаж ' + this.run.floor);
  }

  goToMenu() {
    this.changeState(new TitleState(this));
  }

  toggleSound() {
    this.#synthesizer.unlock();
    this.storage.isMuted = !this.storage.isMuted;
    this.storage.write();
    this.hud.updateSoundIcon();
  }
}
