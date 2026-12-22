// Паттерн «Команда» (Command): каждое действие игрока это отдельный объект.
//
// Одну и ту же команду может запустить клавиша, кнопка на экране телефона
// или кнопка в меню, и действие не нужно писать три раза.

class Command {
  // Имеет ли команда смысл прямо сейчас.
  canExecute(game) {
    return true;
  }

  execute(game) {}
}

// Команды, которые работают только во время игры.
class PlayCommand extends Command {
  canExecute(game) {
    return game.state.isPlaying;
  }
}

export class ThrowDynamiteCommand extends PlayCommand {
  execute(game) {
    game.world.player.throwDynamite();
  }
}

export class FreezeCommand extends PlayCommand {
  execute(game) {
    game.world.player.useFreeze();
  }
}

// Чит для проверки игры: сразу на следующий этаж, без магазина.
export class SkipFloorCommand extends PlayCommand {
  execute(game) {
    game.goToNextFloor();
  }
}

export class TogglePauseCommand extends Command {
  execute(game) {
    game.state.togglePause();
  }
}

export class ToggleSoundCommand extends Command {
  execute(game) {
    game.toggleSound();
  }
}

export class BuyCardCommand extends Command {
  #cardNumber;

  constructor(cardNumber) {
    super();
    this.#cardNumber = cardNumber;
  }

  execute(game) {
    game.state.buyCard(this.#cardNumber);
  }
}

export class NewGameCommand extends Command {
  execute(game) {
    game.startNewRun();
  }
}

export class ContinueCommand extends Command {
  execute(game) {
    game.continueRun();
  }
}

export class GoToMenuCommand extends Command {
  execute(game) {
    game.goToMenu();
  }
}

// Запускает команду, если она сейчас уместна. Возвращает true, если запустил.
export function runCommand(command, game) {
  if (!command.canExecute(game)) return false;
  command.execute(game);
  return true;
}
