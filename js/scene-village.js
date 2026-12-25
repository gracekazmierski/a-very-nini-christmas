'use strict';
/* ------------------------------------------------------------------
   scene-village.js - Nini arrives at Santa's Workshop.
   ------------------------------------------------------------------ */
const Village = {
  irisX: 60, irisY: 140,
  enter() {
    Object.assign(this, { t: 0, x: -30, y: 170, mode: 'glide', smoke: 0, door: 0, skisOff: false, mt: 0 });
    this.parts = new Parts();
    this.btn = new Button('ENTER', 192, 191, 3, () => this.goIn());
    this.elves = [{ k: 0, x: 40, d: 1, a: 20, b: 176, y: 158, gift: 1 }, { k: 2, x: 330, d: -1, a: 214, b: 366, y: 160, gift: 0 }, { k: 3, x: 150, d: -1, a: 96, b: 224, y: 151, gift: 3 }];
    AU.play('cozy');
    if (!this.bg) this.bg = bakeBg(W, H, () => this.paint());
  },
  key(k) { if (k === 'go' && this.mode === 'ready') this.btn.press(); },
  click(x, y) { if (this.mode === 'ready' && this.btn.hit(x, y)) this.btn.press(); },
  goIn() { this.mode = 'walk'; this.mt = 0; this.skisOff = true; AU.sfx('door'); },
  update(dt) {
    this.t += dt; this.mt += dt;
    const t = this.t;
    if (this.mode === 'glide') {
      const k = clamp(t / 2.7, 0, 1); this.x = lerp(-30, 200, 1 - (1 - k) ** 2);
      if (rnd() < .5) this.parts.add({ x: this.x - 16, y: this.y, vx: -rnd(10, 40), vy: -rnd(10, 40), g: 90, life: .4, c: 'w', s: 2 });
      if (k > .8 && !this.brake) {
        this.brake = true; AU.sfx('slide');
        for (let j = 0; j < 40; j++) this.parts.add({ x: this.x + rnd(0, 20), y: this.y, vx: rnd(20, 120), vy: -rnd(20, 100), g: 190, life: rnd(.4, .9), c: pick(['w', 'i', 'I']), s: pick([2, 3]) });
      }
      if (k >= 1) { this.mode = 'cheer'; this.mt = 0; AU.sfx('arrive'); }
    } else if (this.mode === 'cheer' && this.mt > 2.2) { this.mode = 'ready'; this.brake = false; }
    else if (this.mode === 'ready') this.btn.update(dt);
    else if (this.mode === 'walk') {
      this.door = clamp(this.mt / .4, 0, 1);
      const k = clamp((this.mt - .3) / 1.5, 0, 1); this.x = lerp(200, 262, k); this.y = lerp(170, 151, k);
      if (k >= 1 && !this.left) { this.left = true; go('workshop', 262, 132); }
    }
    if (this.mode === 'glide') this.left = false;
    this.smoke -= dt;
    if (this.smoke < 0) { this.smoke = .28; this.parts.add({ k: 'puff', x: 311 + rnd(-1, 2), y: 40, vx: rnd(3, 9), vy: -rnd(9, 14), life: 3, c: pick(['i', 'I', 'a']), s: pick([3, 4, 5]) }); }
    for (const e of this.elves) {
      if (e.wait > 0) { e.wait -= dt; continue; }
      e.x += e.d * 17 * dt;
      if (e.x > e.b || e.x < e.a) { e.d *= -1; e.x = clamp(e.x, e.a, e.b); e.wait = rnd(.4, 1.6); }
    }
    this.parts.update(dt);
  },
  paint() {
    nightSky(140, 110, 17); moon(52, 30, 12);
    // aurora: three flat bands of dots
    [['G', 0], ['g', 5], ['T', 11]].forEach(([c, o]) => { for (let x = 0; x < W; x += 2) { const y = 44 + o + Math.sin(x / 38) * 9 + Math.sin(x / 13) * 2; for (let j = 0; j < 9; j += 3) R(x + (j % 2), y - j, 1, 2, c); } });
    [[20, 62, 1, 1.1, 31], [86, 46, .9, 1, 32], [150, 66, 1, .9, 33], [214, 50, 1, 1, 34], [340, 40, .9, 1.1, 35], [392, 60, 1, 1, 36]].forEach(([x, y, a, b, s]) => peak(x, y, 130, a, b, 'u', 'U', s));
    // snowy hills and the village further down the valley
    for (let x = 0; x < W; x++) { const y = 108 + Math.sin(x / 40) * 7 + Math.sin(x / 17) * 2; R(x, y, 1, 60, 'I'); R(x, y, 1, 2, 'w'); if (x % 3 === 0) R(x, y + 4 + (x % 5), 1, 2, 'u'); }
    const r = seeded(8);
    const house = (x, y, w, c) => {
      R(x, y - 9, w, 9, c); R(x + w - 3, y - 9, 3, 9, 'B'); for (let j = 0; j < 6; j++) R(x - 3 + j, y - 10 - j, w + 6 - j * 2, 1, 'w'); R(x - 3, y - 9, w + 6, 1, 'I');
      R(x + 3, y - 6, 3, 3, 'y'); if (w > 13) R(x + 9, y - 6, 3, 3, 'y'); R(x + w - 5, y - 18, 3, 5, 'B'); R(x + w - 6, y - 19, 5, 1, 'w');
    };
    [[8, 114, 13, 'R'], [28, 121, 16, 'b'], [106, 118, 14, 'G'], [128, 112, 12, 'b'], [146, 121, 17, 'R'], [172, 114, 13, 'U'], [363, 116, 15, 'b']].forEach(a => house(...a));
    for (const [x, y, k] of [[50, 124, 2], [92, 120, 2], [186, 124, 2], [2, 130, 2], [370, 138, 0]]) put(PINES[k], x, y);
    // foreground snow
    for (let x = 0; x < W; x++) { const y = 131 + Math.sin(x / 60 + 2) * 4; R(x, y, 1, H, 'i'); R(x, y, 1, 2, 'w'); }
    R(0, 162, W, 54, 'w'); for (let x = 0; x < W; x++) { const y = 160 + Math.sin(x / 24) * 2; R(x, y, 1, 4, 'w'); }
    for (let j = 0; j < 46; j++) { const x = r() * W, y = 140 + r() * 74, w = 5 + r() * 16; R(x, y, w, 1, y > 162 ? 'i' : 'I'); R(x + 2, y + 1, w * .6, 1, 'I'); }

    // ---- the workshop: log walls ----
    const X = 196, B = 152, T = 88, w = 150;
    R(X - 2, B - 2, w + 4, 6, 'I'); R(X - 1, T - 1, w + 2, B - T + 2, 'k');
    for (let y = T; y < B; y += 6) { R(X, y, w, 6, 'b'); R(X, y, w, 1, 'c'); R(X, y + 5, w, 1, 'B'); for (let j = 0; j < 7; j++) R(X + r() * (w - 12), y + 2 + r() * 2, 3 + r() * 8, 1, 'B'); }
    for (const cx of [X - 4, X + w - 3]) for (let y = T; y < B; y += 6) { blob(cx + 3, y + 3, 4, 3, 'k'); blob(cx + 3, y + 3, 3, 2, 'c'); R(cx + 2, y + 2, 2, 2, 'B'); }
    // chimney
    R(302, 40, 20, 36, 'k'); R(303, 41, 18, 34, 'R'); for (let y = 42; y < 74; y += 4) for (let x = 304 + (y % 8 ? 0 : 3); x < 320; x += 6) R(x, y, 5, 3, 'r'); R(300, 38, 24, 5, 'k'); R(301, 37, 22, 4, 'w'); R(301, 40, 22, 1, 'I');
    // big snowy roof
    for (let j = 0; j < 40; j++) { const y = 91 - j, hw = 88 - j * 1.18; R(271 - hw - 1, y, hw * 2 + 2, 1, 'k'); R(271 - hw, y, hw * 2, 1, j < 3 ? 'I' : (j % 13 < 1) ? 'I' : 'w'); if (j > 3) R(271 + hw * .55, y, hw * .45, 1, 'i'); }
    R(271 - 41, 50, 82, 2, 'k'); R(271 - 41, 51, 82, 3, 'w');
    for (let x = 186; x < 356; x += 4) { const h = 2 + r() * 6 | 0; R(x, 92, 3, h, 'w'); R(x + 1, 92 + h, 1, 2, 'I'); }
    // attic window
    R(259, 62, 24, 20, 'k'); R(260, 63, 22, 18, 'c'); R(262, 65, 18, 14, 'y'); R(262, 65, 18, 4, 'Y'); R(270, 65, 2, 14, 'b'); R(262, 71, 18, 1, 'b'); R(257, 80, 28, 3, 'w');
    // sign
    R(209, 98, 0, 0, 'k');
    // porch lamp glow steps on snow
    for (const [a, c] of [[34, 'Y'], [22, 'w']]) for (let y = 0; y < 9; y++) R(262 - a / 2 - y, 153 + y, a + y * 2, 1, (y % 2) ? c : 'Y');
  },
  draw(dt) {
    const t = this.t;
    g.drawImage(this.bg, 0, 0); twinkle(t, 90, 12);
    // glowing windows with elf silhouettes
    for (const [x, k] of [[204, 0], [306, 1]]) {
      R(x - 2, 103, 36, 32, 'k'); R(x - 1, 104, 34, 30, 'c'); const f = (t * 6 + k * 2 | 0) % 5 === 0;
      R(x + 1, 106, 30, 26, f ? '#ffc63c' : 'y'); R(x + 1, 106, 30, 9, 'Y'); R(x + 4, 107, 6, 3, 'w');
      const ex = x + 16 + Math.sin(t * .8 + k * 2) * 9; R(ex - 3, 121, 7, 11, 'o'); for (let j = 0; j < 7; j++) R(ex - 3 + j * .5, 120 - j, 7 - j, 1, 'o');
      R(x + 15, 106, 2, 26, 'b'); R(x + 1, 118, 30, 2, 'b'); R(x - 3, 133, 38, 4, 'k'); R(x - 2, 132, 36, 4, 'w');
      R(x - 2, 138, 36, 6, 'k'); R(x - 1, 138, 34, 5, 'r'); for (let j = 0; j < 5; j++) { R(x + 1 + j * 7, 134, 4, 4, 'g'); R(x + 2 + j * 7, 133, 2, 1, 'l'); }
    }
    // door
    R(246, 106, 32, 46, 'k'); R(247, 107, 30, 45, 'c');
    if (this.door > 0) { R(249, 109, 26, 43, 'Y'); R(249, 122, 26, 30, 'y'); const w = 26 * (1 - this.door * .8); R(249, 109, w, 43, 'R'); }
    else {
      R(249, 109, 26, 43, 'r'); R(249, 109, 26, 1, 'f'); R(261, 109, 2, 43, 'R'); R(271, 131, 2, 3, 'y');
      for (let a = 0; a < 12; a++) { const q = a / 12 * 6.28; R(261 + Math.cos(q) * 6, 119 + Math.sin(q) * 6, 3, 3, a % 2 ? 'g' : 'l'); if (a % 3 === 0) R(262 + Math.cos(q) * 6, 120 + Math.sin(q) * 6, 1, 1, 'r'); }
      R(259, 125, 3, 4, 'r'); R(263, 125, 3, 4, 'r');
    }
    // name board and lights
    R(214, 92, 97, 13, 'k'); R(215, 93, 95, 11, 'G'); R(215, 93, 95, 1, 'g'); txt("SANTA'S WORKSHOP", 263, 95, 'y', { al: 'c' });
    for (let j = 0; j < 27; j++) {
      const x = 184 + j * 6.6, y = 94 + Math.sin(j * 1.05) * 2, on = (t * 3 + j | 0) % 4;
      if (x > 210 && x < 312) continue; R(x, y, 2, 3, on ? ['r', 'y', 'l', 't', 'm'][j % 5] : 'B'); if (on === 1) R(x, y, 1, 1, 'w');
    }
    for (let j = 0; j < 13; j++) for (const s of [-1, 1]) { const on = (t * 3 + j | 0) % 3; R(271 + s * (41 + j * 3.6), 54 + j * 3, 2, 2, on ? ['r', 'y', 't', 'm', 'l'][j % 5] : 'I'); }
    for (const x of [236, 288]) put(CANE, x, 154, x < 262);

    xmasTree(74, 158, t);
    for (const [x, y, k] of [[44, 160, 0], [58, 164, 3], [98, 162, 4], [112, 166, 5], [88, 167, 1], [340, 164, 2], [358, 170, 0], [30, 169, 2]]) { R(x - 9, y, 19, 2, 'I'); put(GIFTS[k], x, y); }
    actor(26, 206, () => snowman(t)); sign(['NORTH POLE', 'ELVES: 412'], 146, 150, 'c', 12);

    const cast = this.elves.map(e => [e.y, () => {
      const st = e.wait > 0 ? 0 : Math.sin(t * 13); R(e.x - 7, e.y, 14, 2, 'I');
      actor(e.x, e.y, () => elf(e.k, { step: st > 0 ? 1.5 : -1.5, look: e.wait > 0 ? 0 : e.d * 2, flop: -e.d, nod: st > 0 ? 0 : 1, arms: e.gift ? [-8, -13, 8, -13] : e.wait > 0 ? [-8, -7, 10, -22 + ro(Math.sin(t * 10) * 2)] : undefined, face: e.wait > 0 ? 'happy' : 'open' }));
      if (e.gift) put(GIFTS[e.gift], e.x, e.y - 5 + (st > 0 ? 0 : 1));
    }]);
    cast.push([this.y, () => this.nini(t)]);
    cast.sort((a, b) => a[0] - b[0]).forEach(c => c[1]());
    this.parts.draw(); Flakes.draw(dt, 0, t);

    if (this.mode === 'cheer' || this.mode === 'ready') {
      const n = this.mode === 'cheer' ? this.mt * 14 | 0 : 99;
      waveTxt('YOU MADE IT, NINI!', W / 2, 12, t, 1.6, ['y', 'w'], { sc: 3, out: 'R', th: 2, sh: 'k' }, n);
      const r = Ski.result || { score: 0, tumbles: 0 };
      if (this.mode === 'ready' || this.mt > 1.6) {
        const s = r.tumbles === 0 ? 'ZERO TUMBLES? SUSPICIOUSLY GOOD!' : r.tumbles === 1 ? '1 TUMBLE, VERY GRACEFUL' : r.tumbles + ' TUMBLES, ALL ON PURPOSE';
        txt('SCORE ' + r.score + '  -  ' + s, W / 2, 39, 'w', { al: 'c', out: 'n' });
      }
      if (this.mode === 'ready') this.btn.draw();
    }
  },
  nini(t) {
    const x = this.x, y = this.y; R(x - 12, y + 1, 24, 2, 'I');
    if (this.skisOff) { for (const s of [0, 6]) { limb(176 + s, 172, 173 + s * 1.6, 138, 'k', 5); limb(176 + s, 171, 173 + s * 1.6, 139, 'y', 3); R(172 + s * 1.6, 136, 3, 5, 'r'); } }
    const o = { sway: Math.sin(t * 2) * 1.5, wob: t * 3, face: (t % 3) < .12 ? 'blink' : 'open' };
    let hop = 0;
    if (this.mode === 'glide') Object.assign(o, { skis: 'side', poles: 'back', lean: .5, look: 1, sway: -7, arms: Math.sin(t * 7) > 0 ? [-13, -8, 12, -15] : [-10, -12, 14, -9] });
    else if (this.mode === 'cheer') { hop = Math.abs(Math.sin(this.mt * 8)) * 7; Object.assign(o, { skis: 'side', face: 'happy', arms: [-13, -27, 12, -27], poles: 'up', sway: Math.cos(this.mt * 16) * 2 }); }
    else if (this.mode === 'ready') Object.assign(o, { skis: 'side', poles: 'down', arms: [-12, -10, 12, -10], look: (t % 6) < 3 ? 1 : 0, grin: true });
    else Object.assign(o, { step: Math.sin(t * 14) > 0 ? 2 : -2, arms: [-9, -9, 9, -9], look: 1, face: 'happy' });
    actor(x, y - hop, () => nini(o));
  }
};
