// Картинки игры. Они нарисованы буквами: одна буква это один пиксель.
//
// Точка значит «прозрачно», остальные буквы это цвета из COLORS.
// Чтобы изменить картинку, просто замените буквы.

const COLORS = {
  y: '#f7b51c', // жёлтый
  Y: '#ffe88a', // светло-жёлтый
  o: '#a85a0a', // тёмно-оранжевый
  w: '#ffffff', // белый
  W: '#fff6b0', // свет фонаря
  s: '#f0b080', // кожа
  S: '#d98858', // кожа в тени
  e: '#10101a', // глаза
  b: '#f2efe6', // борода
  B: '#c4c0b6', // борода в тени
  r: '#9a5526', // куртка
  R: '#5e3013', // куртка в тени
  u: '#2e6fb8', // синие штаны
  k: '#4a2a16', // ботинки
  p: '#7d4bb0', // кожа гоблина
  P: '#a06fd6', // светлая кожа гоблина
  d: '#4d2a78', // тёмная кожа гоблина
  g: '#ffe14a', // жёлтые глаза и огонь
  m: '#1d0c2a', // рот гоблина
  t: '#f4f1e4', // зубы и когти
  n: '#6b4a2c', // одежда гоблина
  N: '#45301c', // одежда в тени
  a: '#b3202c', // летучая мышь
  A: '#6e0f20', // летучая мышь в тени
  c: '#48d8f5', // лёд
  C: '#d8fbff', // светлый лёд
  v: '#1580b8', // тёмный лёд
  x: '#d6281f', // красный
  X: '#ff7a5c', // светло-красный
  z: '#7d1010', // тёмно-красный
  q: '#8d97ab', // металл
  Q: '#d7dfee', // светлый металл
};

const PICTURES = {
  gnome: `
......yyyy......
....yyYYYyy.....
...yyYYYyyywW...
...yyyyyyyywW...
..ooooooooooo...
....sssesse.....
...bsssssssS....
...bbbbssSSS....
...bbbbbbbbb....
..rrbbbbbbb.....
..rrrbbbbbrr....
..srrrbBbrrrs...
...rRRRyRRR.....
...uuuuuuuu.....
..uuu...uuu.....
.kkk.....kkk....`,
  gnomeClimb: `
.....yyyyyy.....
....yyYYyyyy....
...yyyYyyyyyy...
...yyyyyyyyyy...
..oooooooooooo..
....bbssssbb....
..s.bbbbbbbb....
..rrrbbbbbbrr...
...rrrrrrrrrrs..
....rrRrrRrr.r..
....rrRrrRrr....
....RRRRRRRR....
....uuuuuuuu....
....uuu..uuu....
....kkk..uuu....
.........kkk....`,
  goblin: `
................
.....pppppp.....
p...pPPPPPPp...p
pp.ppPPPPPPpp.pp
dppppgePPgeppppd
.dpppggPPggpppd.
..ddppPPPPppdd..
....pmmmmmmp....
....ppmtmtpp....
...ppnnnnnnpp...
..pp.nnnnnn.pp..
..pp.nNNNNn.pp..
..t..NNNNNN..t..
.....pp..pp.....
....ppp..pp.....
....ddd..ddd....`,
  batWingsUp: `
a..............a
aa...a....a...aa
aaa..aa..aa..aaa
aAaa.aaaaaa.aaAa
aAAaaagaagaaaAAa
.aAAaaaaaaaaAAa.
.a.aAaattaaAa.a.
....a.aaaa.a....
......a..a......`,
  batWingsDown: `
................
.....a....a.....
.....aa..aa.....
.....aaaaaa.....
...aaagaagaaa...
..aAAaaaaaaAAa..
.aAAAaattaaAAAa.
aAAa..aaaa..aAAa
aA.a..a..a..a.Aa`,
  coin: `
..oooo..
.oYYyyo.
oYYyyyyo
oYyooyyo
oYyooyyo
oyyyyyyo
.oyyyyo.
..oooo..`,
  smallCoin: `
.oo.
oYyo
oyyo
.oo.`,
  crystal: `
....v....
...vCv...
..vCCcv..
..vCccv..
.vCCccvv.
.vCccccv.
.vCccccv.
..vCccv..
..vcccv..
...vcv...
....v....`,
  dynamite: `
.......gW.
......B...
.....B....
..zz.Bzz..
.xXzxXzxX.
.xXzxXzxX.
.NNNNNNNN.
.xXzxXzxX.
.xXzxXzxX.
..zz.zz.zz`,
  helmet: `
...yyyy...
..yYWWyy..
.yYYwwyyy.
.yyyyyyyy.
oooooooooo`,
  magnet: `
.xxx....xxx.
.xXx....xxx.
.xXx....xxx.
.xXx....xxx.
.xXx....xxx.
.xXxx..xxxx.
.xXXxxxxxx..
..xxxxxxxx..
...xxxxxx...
............
QQQ......QQQ
.Q........Q.`,
  boot: `
............
..rrrr......
..rRRr......
..rrrr......
..rrrr......
..rrrrrr....
..rrrrrrrr..
..rrrrrrrrr.
..kkkkkkkkk.
QQ..........
.QQQ..QQ....
............`,
  goldOre: `
............
...qqqqq....
..qQqqyYq...
.qQqqyyyqq..
.qqqqqyqqqq.
.qyYqqqqqqq.
.qyyyqqqyYq.
.qqyqqqqyyq.
..qqqqqqqqq.
..qqqqqqqq..
............
............`,
  blast: `
.....g......
.g...y...g..
..y..Y..y...
...yYWYy....
...YWwWY....
gyYWwwwWYyg.
...YWwWY....
...yYWYy....
..y..Y..y...
.g...y...g..
.....g......
............`,
  snowflake: `
.....C......
..C..C..C...
...C.C.C....
....CCC.....
.C..cCc..C..
CCCCCCCCCCC.
.C..cCc..C..
....CCC.....
...C.C.C....
..C..C..C...
.....C......
............`,
};

// Бегущий гном: верх такой же, другие только ноги.
const GNOME_STEP_LEGS = `
....uuuuuu......
.....uuuu.......
.....kkkkk......`;
PICTURES.gnomeStep = pictureLines(PICTURES.gnome).slice(0, 13).join('\n') + GNOME_STEP_LEGS;

// sprites.gnome.normal это обычная картинка, sprites.gnome.flipped отражённая.
export const sprites = {};
// То же самое в виде адреса для тега <img>.
export const spriteUrls = {};

for (const name in PICTURES) {
  const normal = drawPicture(pictureLines(PICTURES[name]));
  sprites[name] = { normal, flipped: flip(normal) };
  spriteUrls[name] = normal.toDataURL();
}

function pictureLines(text) {
  return text.trim().split('\n');
}

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// Превращает буквы в настоящую картинку.
function drawPicture(lines) {
  const width = Math.max(...lines.map((line) => line.length));
  const canvas = createCanvas(width, lines.length);
  const pen = canvas.getContext('2d');
  lines.forEach((line, y) => {
    [...line].forEach((letter, x) => {
      if (letter === '.') return;
      pen.fillStyle = COLORS[letter];
      pen.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

// Отражает картинку слева направо.
function flip(picture) {
  const canvas = createCanvas(picture.width, picture.height);
  const pen = canvas.getContext('2d');
  pen.translate(picture.width, 0);
  pen.scale(-1, 1);
  pen.drawImage(picture, 0, 0);
  return canvas;
}

// Мягкое круглое сияние: яркое в середине и прозрачное по краям.
function createGlow(color, radius) {
  const canvas = createCanvas(radius * 2, radius * 2);
  const pen = canvas.getContext('2d');
  const gradient = pen.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, radius * 2, radius * 2);
  return canvas;
}

export const GLOW_ICE = createGlow('rgba(70,215,255,.5)', 14);
export const GLOW_GOLD = createGlow('rgba(255,190,50,.6)', 36);
export const GLOW_FIRE = createGlow('rgba(255,150,40,.9)', 44);
