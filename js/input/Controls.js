// Какие кнопки движения сейчас нажаты. Клавиатура и сенсорный экран пишут сюда,
// а гном отсюда читает и не знает, чем именно им управляют.

export class Controls {
  constructor() {
    this.releaseAll();
  }

  releaseAll() {
    this.left = false;
    this.right = false;
    this.up = false;
    this.down = false;
  }

  // 1 вправо, -1 влево, 0 стоим.
  get direction() {
    return Number(this.right) - Number(this.left);
  }
}
