'use strict';
/* ------------------------------------------------------------------
   scene-card.js - the last screen: a Christmas card from Santa.
   Nini and ME practise cross-country skiing along the bottom, badly.
   ------------------------------------------------------------------ */
const Card = {
  irisX: 192, irisY: 130,
  enter() {
    Object.assign(this, { t: 0, ready: false });
    this.parts = new Parts();
    // two learners: each glides, wobbles, falls and gets back up
    this.duo = [{ me: 0, off: 0, st: 'go', st_t: 0, next: 5.2 }, { me: 1, off: 0, st: 'go', st_t: 0, next: 2.6 }];
    this.x = 118; this.dir = 1;
    this.btn = new Button('SKI AGAIN', 192, 192, 1, () => go('ski'));
    AU.play('finale');
    if (!this.bg) this.bg = bakeBg(W, H, () => this.paint());
    document.getElementById('speech').textContent = "MERRY CHRISTMAS, NINI! LET'S LEARN TO SKI TOGETHER! HO HO HO! SEE YOU ON THE SNOW! Press space to ski again.";
  },
  key(k) { if (k === 'go' && this.t > 4) this.btn.press(); },
  click(x, y) { if (this.t > 3 && this.btn.hit(x, y)) this.btn.press(); },
  update(dt) {
    this.t += dt; if (this.t > 3) this.btn.update(dt);
    const moving = this.duo.every(d => d.st === 'go');
    if (moving) { this.x += this.dir * 15 * dt; if (this.x > (GIVER.length > 5 ? 146 : 176)) this.dir = -1; if (this.x < 104) this.dir = 1; }
    this.duo.forEach((d, j) => {
      d.st_t += dt;
      if (d.st === 'go' && d.st_t > d.next && this.duo[1 - j].st === 'go') { d.st = 'wobble'; d.st_t = 0; }
      else if (d.st === 'wobble' && d.st_t > .8) { d.st = 'down'; d.st_t = 0; AU.sfx('fall'); for (let q = 0; q < 14; q++) this.parts.add({ x: this.px(j), y: 170, vx: rnd(-50, 50), vy: rnd(-70, -10), g: 150, life: .7, c: pick(['w', 'I']), s: 2 }); }
      else if (d.st === 'down' && d.st_t > 1.7) { d.st = 'up'; d.st_t = 0; AU.sfx('up'); for (let q = 0; q < 4; q++) this.parts.add({ k: '♥', x: this.px(j) + rnd(-10, 10), y: 128, vy: -14, life: 1.3, c: 'r', s: 1 }); }
      else if (d.st === 'up' && d.st_t > .8) { d.st = 'go'; d.st_t = 0; d.next = rnd(4.5, 8); }
    });
    if (rnd() < dt * 9) this.parts.add({ k: 'conf', x: rnd(16, W - 16), y: 8, vy: rnd(20, 40), life: 8, c: pick(CONF), s: rnd(9) });
    if (rnd() < dt * 5) this.parts.add({ k: 'star', x: rnd(20, W - 20), y: rnd(16, 120), life: .7, c: pick(['y', 'w', 't']) });
    this.parts.update(dt);
  },
  px(j) { return this.x + (j ? 42 : 0); },
  paint() {
    nightSky(150, 120, 71); moon(330, 82, 9);
    [[40, 96, 1, 1.1, 51], [110, 88, 1, .9, 52], [196, 98, 1, 1, 53], [270, 86, 1, 1, 54], [350, 98, 1.1, 1, 55]].forEach(([x, y, a, b, s]) => peak(x, y, 146, a, b, 'u', 'U', s));
    for (let x = 0; x < W; x++) { const y = 137 + Math.sin(x / 44) * 5; R(x, y, 1, 90, 'i'); R(x, y, 1, 2, 'w'); }
    for (const [x, y, k] of [[30, 146, 2], [58, 141, 2], [344, 146, 2], [322, 141, 2], [146, 141, 2], [250, 142, 2]]) put(PINES[k], x, y);
    R(0, 158, W, 60, 'w'); for (let x = 0; x < W; x++) R(x, 156 + Math.sin(x / 19) * 1.6, 1, 4, 'w');
    for (const y of [168, 171]) for (let x = 60; x < 306; x++) R(x, y, 1, 1, 'I');      // cross-country tracks
    const r = seeded(5); for (let j = 0; j < 22; j++) R(r() * W, 160 + r() * 50, 5 + r() * 12, 1, 'i');
  },
  draw(dt) {
    const t = this.t;
    g.drawImage(this.bg, 0, 0); twinkle(t, 110, 14);
    xmasTree(38, 192, t);
    // the learners
    this.duo.forEach((d, j) => {
      const x = this.px(j), f = j ? buddy : nini, y = 170, s = Math.sin(t * 6 + j * 1.5), o = { skis: 'side', step: s > 0 ? 1 : -1, look: this.dir, sway: -this.dir * 3 + Math.sin(t * 3), wob: t * 3, poles: 'back', arms: s > 0 ? [-13, -9, 11, -14] : [-11, -14, 13, -9] };
      let rot = 0, yy = y; const flip = this.dir < 0; o.look = 1; o.sway = -Math.abs(o.sway);
      if (d.st === 'wobble') { const w = Math.sin(t * 30); o.arms = [-14, -20 + ro(w * 7), 14, -20 - ro(w * 7)]; o.face = 'wow'; o.lean = w * .5; o.step = w > 0 ? 3 : 0; o.poles = null; }
      if (d.st === 'down') { rot = 1; o.face = 'x'; o.poles = null; o.arms = [-13, -24, 12, -24]; yy = y + 1; }
      if (d.st === 'up') { o.face = 'happy'; o.arms = [-13, -28, 12, -28]; o.poles = null; yy -= Math.abs(Math.sin(d.st_t * 8)) * 6; }
      const other = this.duo[1 - j]; if (d.st === 'go' && other.st === 'down') { o.face = 'happy'; o.step = 0; o.poles = null; o.arms = [-5, -19, 4, -19]; yy -= Math.abs(Math.sin(t * 9)) * 2; }
      else if (d.st === 'go') o.face = (t + j) % 3 < .12 ? 'blink' : o.face || 'open';
      R(x - 14, y + 2, 28, 2, 'I');
      actor(x, yy, () => f(o), { rot, flip, cy: -12 });
      if (d.st === 'down') for (let q = 0; q < 3; q++) R(x + 24 + Math.cos(t * 6 + q * 2.1) * 9, y - 24 + Math.sin(t * 6 + q * 2.1) * 3, 2, 2, 'y');
      const lab = j ? (GIVER || 'ME') : 'NINI', ly = (d.st === 'down' ? y - 40 : yy - 54);
      txt(lab, x, ly, j ? 'l' : 'm', { al: 'c', out: 'k' });
    });
    // Santa and the sign committee
    const h = Math.abs(Math.sin(t * 3));
    R(292, 171, 38, 3, 'I'); actor(311, 171 - h * 2, () => santa({ face: 'happy', arms: [-22, -40 + ro(Math.sin(t * 7) * 3), 20, -18], poles: 'one', wob: t * 4, talk: t > 2 }));
    for (const [k, x, s, y] of [[0, 74, "LET'S SKI!", 184], [1, 356, 'GOOD LUCK!', 176]]) { const q = Math.abs(Math.sin(t * 5 + k)) * 4; R(x - 8, y, 16, 2, 'I'); actor(x, y - q, () => elf(k, { face: 'happy', arms: [-9, -21, 9, -21] })); }
    this.parts.draw(); Flakes.draw(dt, 0, t);
    sign("LET'S SKI!", 74, 184 - Math.abs(Math.sin(t * 5)) * 4 - 30, 'Y', 6); sign(['GOOD', 'LUCK!'], 354, 176 - Math.abs(Math.sin(t * 5 + 1)) * 4 - 30, 'w', 6);

    // greeting
    waveTxt('MERRY CHRISTMAS,', W / 2, 17, t, 1.4, ['r', 'w'], { sc: 3, out: 'k', th: 2, snow: 1 }, t > .5 ? (t - .5) * 16 : 0);
    waveTxt('NINI!', W / 2, 45, t, 2, ['y'], { sc: 3, c2: 'o', out: 'k', th: 2, snow: 1 }, t > 1.6 ? (t - 1.6) * 10 : 0);
    if (t > 2.3) waveTxt("LET'S LEARN TO SKI TOGETHER!", W / 2, 74, t, .8, ['w'], { sc: 2, c2: 't', out: 'U', th: 1, sh: 'k' }, (t - 2.3) * 20);
    if (t > 4) bubble2(['HO HO HO!', 'SEE YOU ON', 'THE SNOW!'], 254, 93, 284);
    if (t > 3) this.btn.draw();
    this.border(t);
  },
  border() {
    for (const [x, y, w, h] of [[0, 0, W, 10], [0, H - 10, W, 10], [0, 0, 10, H], [W - 10, 0, 10, H]]) R(x, y, w, h, 'k');
    for (let j = 0; j < 100; j++) for (let k = 0; k < 7; k++) { const c = j % 2 ? 'r' : 'w', a = j * 8 + k; R(a, 1 + k, 8, 1, c); R(a, H - 8 + k, 8, 1, c); if (a < H - 1) { R(1 + k, a, 1, Math.min(8, H - 1 - a), c); R(W - 8 + k, a, 1, Math.min(8, H - 1 - a), c); } }
    R(0, 0, W, 1, 'k'); R(0, H - 1, W, 1, 'k'); R(0, 0, 1, H, 'k'); R(W - 1, 0, 1, H, 'k');
    for (const [x, y] of [[9, 9], [W - 9, 9], [9, H - 9], [W - 9, H - 9]]) { blob(x, y, 9, 8, 'k'); blob(x - 4, y + 2, 4, 3, 'g'); blob(x + 4, y + 2, 4, 3, 'G'); blob(x, y - 4, 3, 4, 'l'); blob(x, y + 1, 3, 2, 'r'); R(x - 1, y, 1, 1, 'w'); }
  }
};
function bubble2(lines, cx, y, tail) {
  const w = Math.max(...lines.map(l => txtW(l))) + 12, h = lines.length * 9 + 7, x = ro(cx - w / 2);
  R(x, y - 1, w, h + 2, 'k'); R(x - 1, y, w + 2, h, 'k'); R(x + 1, y, w - 2, h, 'w'); R(x, y + 1, w, h - 2, 'w');
  for (let j = 0; j < 5; j++) { R(tail - 5 + j, y + h + j, 8 - j, 1, 'k'); R(tail - 4 + j, y + h - 1 + j, 6 - j, 1, 'w'); }
  lines.forEach((l, j) => txt(l, cx, y + 4 + j * 9, j ? 'k' : 'R', { al: 'c' }));
}
