// Спрайты: каждый символ это пиксель, цвета берутся из PALETTE.

const PALETTE = {
  y: '#f7b51c',
  Y: '#ffe88a',
  o: '#a85a0a',
  w: '#ffffff',
  W: '#fff6b0',
  s: '#f0b080',
  S: '#d98858',
  e: '#10101a',
  b: '#f2efe6',
  B: '#c4c0b6',
  r: '#9a5526',
  R: '#5e3013',
  u: '#2e6fb8',
  k: '#4a2a16',
  p: '#7d4bb0',
  P: '#a06fd6',
  d: '#4d2a78',
  g: '#ffe14a',
  m: '#1d0c2a',
  t: '#f4f1e4',
  n: '#6b4a2c',
  N: '#45301c',
  a: '#b3202c',
  A: '#6e0f20',
  c: '#48d8f5',
  C: '#d8fbff',
  v: '#1580b8',
  x: '#d6281f',
  X: '#ff7a5c',
  z: '#7d1010',
  q: '#8d97ab',
  Q: '#d7dfee',
  l: '#57b04a',
};

const SPRITE_SRC = {
  hero1: `......yyyy......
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
  climb: `.....yyyyyy.....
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
  gob: `................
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
  bat1: `a..............a
aa...a....a...aa
aaa..aa..aa..aaa
aAaa.aaaaaa.aaAa
aAAaaagaagaaaAAa
.aAAaaaaaaaaAAa.
.a.aAaattaaAa.a.
....a.aaaa.a....
......a..a......`,
  bat2: `................
.....a....a.....
.....aa..aa.....
.....aaaaaa.....
...aaagaagaaa...
..aAAaaaaaaAAa..
.aAAAaattaaAAAa.
aAAa..aaaa..aAAa
aA.a..a..a..a.Aa`,
  coin: `..oooo..
.oYYyyo.
oYYyyyyo
oYyooyyo
oYyooyyo
oyyyyyyo
.oyyyyo.
..oooo..`,
  small: `.oo.
oYyo
oyyo
.oo.`,
  cry: `....v....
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
  dyn: `.......gW.
......B...
.....B....
..zz.Bzz..
.xXzxXzxX.
.xXzxXzxX.
.NNNNNNNN.
.xXzxXzxX.
.xXzxXzxX.
..zz.zz.zz`,
  helm: `...yyyy...
..yYWWyy..
.yYYwwyyy.
.yyyyyyyy.
oooooooooo`,
  mag: `.xxx....xxx.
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
  boo: `............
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
  vei: `............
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
  bla: `.....g......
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
  fro: `.....C......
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

SPRITE_SRC.hero2 = SPRITE_SRC.hero1
  .split('\n')
  .slice(0, 13)
  .concat('....uuuuuu......', '.....uuuu.......', '.....kkkkk......')
  .join('\n');
const sprites = {},
  spriteUrls = {};

for (const k in SPRITE_SRC) {
  const rows = SPRITE_SRC[k].split('\n'),
    c = document.createElement('canvas');
  c.width = Math.max(...rows.map((r) => r.length));
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      if (PALETTE[ch]) {
        g.fillStyle = PALETTE[ch];
        g.fillRect(x, y, 1, 1);
      }
    }),
  );
  const f = document.createElement('canvas');
  f.width = c.width;
  f.height = c.height;
  const h = f.getContext('2d');
  h.translate(c.width, 0);
  h.scale(-1, 1);
  h.drawImage(c, 0, 0);
  sprites[k] = c;
  c.flip = f;
  spriteUrls[k] = c.toDataURL();
}

const UPGRADE_ICONS = {
  dyn: 'dyn',
  imm: 'helm',
  mag: 'mag',
  fro: 'fro',
  bla: 'bla',
  boo: 'boo',
  vei: 'vei',
  lif: 'helm',
};
const makeGlow = (col, r) => {
  const c = document.createElement('canvas');
  c.width = c.height = r * 2;
  const g = c.getContext('2d'),
    q = g.createRadialGradient(r, r, 0, r, r, r);
  q.addColorStop(0, col);
  q.addColorStop(1, 'transparent');
  g.fillStyle = q;
  g.fillRect(0, 0, r * 2, r * 2);
  return c;
};
const GLOW_ICE = makeGlow('rgba(70,215,255,.5)', 14),
  GLOW_GOLD = makeGlow('rgba(255,190,50,.6)', 36),
  GLOW_FIRE = makeGlow('rgba(255,150,40,.9)', 44);
