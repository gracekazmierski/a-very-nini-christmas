'use strict';
/* ------------------------------------------------------------------
   scene-workshop.js - Santa, the dance, and THE BIG PRESENT.
   The whole thing is one timed script (see script() below). There is
   deliberately no skip button: this is the moment the game is for.
   ------------------------------------------------------------------ */
const GIVER = (CONFIG.YOUR_NAME || '').trim().toUpperCase().slice(0, 10);

const Workshop = {
  irisX: 60, irisY: 140,
  enter() {
    Object.assign(this, {
      t: 0, dlg: null, big: null, dark: 0, cam: 0, beat: 0, bpmRate: 1, dancing: false, party: false, shake: 0, rays: 0, flash: 0, jig: 0,
      nn: { x: -24, y: 160, face: 'open', look: 1, walk: false, hop: 0, arms: null, bang: 0 },
      sn: { x: 192, y: 156, face: 'open', look: 1, arms: [-20, -18, 19, -18], poles: 'down', poleA: .3, bang: 0, talk: false, hop: 0, walk: false },
      el: [{ x: 116, y: 144 }, { x: 152, y: 138 }, { x: 236, y: 138 }, { x: 274, y: 144 }, { x: 312, y: 158 }].map((e, k) => Object.assign(e, { k, x0: e.x, y0: e.y, look: 0, work: true })),
      bx: null, lid: null, skis: null
    });
    this.parts = new Parts(); this.tweens = [];
    AU.play('cozy');
    if (!this.bg) this.bg = bakeBg(W, H + 20, () => this.paint());
    this.run = this.script(); this.wait = 0;
  },
  key(k) { if (this.dancing && (k === 'left' || k === 'right')) { this.jig = k === 'left' ? -1 : 1; this.jigT = .45; AU.sfx('hover'); } },
  sides: true,

  /* ---------- little helpers for the script ---------- */
  tw(o, p, to, dur, ease) { this.tweens.push({ o, p, a: o[p], to, dur, t: 0, ease }); },
  *say(who, text, { sc = 2, hold = 1.6, pos = 'bottom', name, cheer, speed = 21 } = {}) {
    const wide = 364 - 70, lines = []; let line = '';
    for (const w of text.split(' ')) { const s = line ? line + ' ' + w : w; if (txtW(s, sc) > wide || w === '|') { lines.push(line); line = w === '|' ? '' : w; } else line = s; }
    lines.push(line);
    const d = this.dlg = { who, lines, sc, n: 0, total: lines.join('').length, pos, name, cheer, talk: true, t: 0 };
    document.getElementById('speech').textContent = text.replace('|', '');
    if (who === 'santa') this.sn.talk = true;
    const flat = lines.join('');
    while (d.n < d.total) {
      const ch = flat[d.n++];
      if (ch !== ' ' && d.n % 2) AU.sfx('blip', who === 'santa' ? 190 + (d.n * 37) % 50 : who === 'nini' ? 520 + (d.n * 37) % 90 : 400 + (d.n * 37) % 60);
      yield (1 / speed) + ('.!?'.includes(ch) ? .16 : ch === ',' ? .22 : 0);
    }
    d.talk = false; this.sn.talk = false;
    yield hold;
    this.dlg = null;
  },
  burst(x, y, n, k = 'conf') { for (let j = 0; j < n; j++) this.parts.add({ k, x, y, vx: rnd(-120, 120), vy: rnd(-170, -20), g: k === 'star' ? 60 : 110, life: rnd(1, 2.4), c: pick(CONF), s: j }); },

  *script() {
    const { nn, sn, el } = this;
    // --- Nini walks in ---
    yield .7; nn.walk = true; this.tw(nn, 'x', 74, 2); yield 2; nn.walk = false;
    yield .5; sn.bang = 1; sn.look = -1; sn.face = 'wow'; AU.sfx('wow'); el.forEach(e => { e.look = -2; e.work = false; });
    yield 1.1; sn.face = 'happy'; sn.arms = [-22, -36, 20, -18]; nn.face = 'happy'; nn.arms = [-10, -10, 13, -27];
    yield .7;
    // --- the greeting ---
    const greet = this.say('santa', 'MERRY CHRISTMAS | NINI!', { sc: 3, hold: 3, pos: 'top', cheer: true, speed: 13 });
    let boom = false;
    for (let v = greet.next(); !v.done; v = greet.next()) {
      if (!boom && this.dlg && !this.dlg.talk) { boom = true; AU.sfx('fanfare'); AU.sfx('cheer'); this.burst(192, 60, 60); this.burst(90, 60, 25, 'star'); this.burst(300, 60, 25, 'star'); el.forEach(e => e.cheer = 1); }
      yield v.value;
    }
    el.forEach(e => e.cheer = 0);
    nn.arms = null; sn.arms = [-20, -18, 19, -18]; sn.look = 0; sn.face = 'open';
    yield .5; sn.look = -1; yield .35; sn.look = 1; yield .35; sn.look = 0; sn.face = 'happy'; yield .3;
    // --- the dance ---
    AU.play('dance'); this.dancing = true; this.beat = 0; this.bpmRate = 1; nn.face = 'happy';
    yield () => this.beat >= 40;
    // --- music winds down ---
    for (let r = 1; r > .3; r -= .035) { this.bpmRate = r; AU.rate(r); yield .1; }
    AU.stop(); this.dancing = false; this.beat = 0; sn.face = 'open'; sn.arms = [-20, -18, 19, -18]; sn.poles = 'down'; sn.look = 0; sn.bang = 1; AU.sfx('wow');
    el.forEach(e => { e.x = e.x0; e.y = e.y0; });
    yield 1.1; sn.look = -1; nn.look = 1; nn.face = 'open'; el.forEach(e => e.look = -2);
    yield .9;
    // --- one enormous present ---
    sn.walk = true; this.tw(sn, 'x', 146, 1); this.tw(nn, 'x', 74, .6);
    this.tw(el[1], 'x', 108, 1); this.tw(el[0], 'x', 40, 1); this.tw(el[0], 'y', 148, 1); this.tw(el[2], 'x', 336, 1.2); this.tw(el[2], 'y', 153, 1.2); this.tw(el[3], 'x', 292, 1); el.forEach(e => e.stepping = 1); yield 1; sn.walk = false; el.forEach(e => e.stepping = 0);
    this.bx = { x: 450, y: 160, sh: 0, roll: true }; this.lid = { dx: 0, dy: 0, rot: 0, gone: 0 }; el[4].x = 510; el[4].push = 1; el[4].y = 161; el[4].look = -2;
    this.tw(this.bx, 'x', 238, 3.6); this.tw(el[4], 'x', 300, 3.6);
    el.forEach(e => e.look = 2); sn.look = 1;
    for (let j = 0; j < 12; j++) { AU.sfx('squeak'); yield .3; }
    this.bx.roll = false; el[4].push = 0; el[4].puffed = 1; this.shake = .25; AU.sfx('roll', 1);
    yield .7; sn.arms = [-20, -18, 24, -28]; sn.face = 'happy'; sn.poles = 'one'; sn.poleA = 1.25; sn.up = true; yield .5; sn.look = -1; yield .4;
    yield* this.say('santa', "WAIT, NINI... THERE'S ONE MORE PRESENT!", { hold: 1.8 });
    nn.face = 'wow'; nn.bang = 1; AU.sfx('wow'); yield 1.3; el[4].puffed = 0;
    // elves gather round
    el.forEach(e => e.stepping = 1); this.tw(el[3], 'x', 284, .8); this.tw(el[4], 'x', 306, .8); this.tw(el[4], 'y', 164, .8); this.tw(el[1], 'x', 112, .8); yield .9; el.forEach(e => { e.stepping = 0; e.look = e.x < 238 ? 2 : -2; });
    // the ski pole becomes a magic wand
    sn.look = 1; this.wave = 1; for (let j = 0; j < 5; j++) { AU.sfx('magic'); for (let q = 0; q < 6; q++) this.parts.add({ k: 'star', x: sn.x + 45 + rnd(-12, 12), y: 108 + rnd(-14, 14), vx: rnd(20, 60), vy: rnd(-10, 25), life: 1, c: pick(['y', 't', 'w']) }); yield .32; }
    this.wave = 0;
    // shake... shake... SHAKE
    for (const [v, d, gap] of [[.25, 4, .6], [.55, 6, .5], [1, 16, 0]]) {
      this.bx.sh = v; for (let j = 0; j < d; j++) { AU.sfx('rattle', v); AU.sfx('roll', v); if (v > .5) this.parts.add({ k: 'star', x: this.bx.x + rnd(-44, 44), y: this.bx.y - rnd(60), vy: -rnd(10, 40), life: .8, c: pick(['y', 't', 'm', 'w']) }); yield .095; }
      this.bx.sh = 0; if (gap) yield gap;
    }
    // POP!
    AU.sfx('pop'); this.shake = .5; this.lid.gone = .001; this.rays = .01; this.tw(this, 'rays', 1, .5); this.burst(238, 112, 70); this.burst(238, 112, 26, 'star');
    this.skis = { y: 0 }; this.tw(this.skis, 'y', 1, 1.1, 'back'); nn.face = 'wow'; sn.face = 'wow'; el.forEach(e => e.cheer = 1); nn.arms = [-9, -19, 8, -19];
    yield 2.8; el.forEach(e => e.cheer = 0);
    // --- the actual surprise ---
    this.tw(this, 'dark', 9, .5); this.big = { a: 'YOUR PRESENT IS...', t: 0, mode: 'ask' }; document.getElementById('speech').textContent = 'YOUR PRESENT IS...';
    for (let j = 0; j < 18; j++) { AU.sfx('blip', 260 + j * 8); yield j > 14 ? .34 : .075; }
    for (let j = 0; j < 20; j++) { AU.sfx('roll', j / 20); yield .08; }
    yield .35;
    this.big = { mode: 'answer', t: 0 }; this.shake = .5; AU.sfx('fanfare'); AU.sfx('cheer'); this.tw(this, 'dark', 5, .4); document.getElementById('speech').textContent = 'CROSS-COUNTRY SKIING LESSONS!';
    this.burst(100, 70, 50); this.burst(284, 70, 50); this.burst(192, 60, 30, 'star'); el.forEach(e => e.cheer = 1); sn.face = 'happy';
    yield 2; AU.play('cozy'); yield 1.6; el.forEach(e => e.cheer = 0);
    // --- with ME ---
    this.tag = .01; AU.sfx('heart');
    yield* this.say('tag', 'WITH ME!', { sc: 3, hold: 2.6, name: GIVER ? 'GIFT TAG: FROM ' + GIVER : 'THE GIFT TAG SAYS', speed: 9, cheer: true });
    this.tag = 0; for (let j = 0; j < 12; j++) this.parts.add({ k: '♥', x: nn.x + rnd(-26, 20), y: nn.y - rnd(30, 60), vy: -rnd(12, 26), life: rnd(1, 2), c: pick(['r', 'm']), s: 1 });
    nn.look = 0; yield .5; sn.look = -1; sn.face = 'open';
    yield* this.say('santa', GIVER ? `NOT ME, SANTA! ${GIVER}!` : "NOT ME, SANTA! THE ONE WHO GAVE YOU THIS GAME!", { hold: 2.1 });
    yield .3; sn.face = 'happy'; nn.look = 1;
    yield* this.say('santa', 'SO YOU TWO CAN ACTUALLY LEARN HOW TO DO IT TOGETHER!', { hold: 3.4 });
    nn.face = 'happy';
    yield* this.say('nini', "WE'RE GOING TO FALL OVER SO MUCH!", { hold: 1.8 });
    // --- party ---
    this.big = { mode: 'party', t: 0 }; this.tw(this, 'dark', 0, .4); AU.play('finale'); AU.sfx('cheer'); this.party = true; this.dancing = false; this.beat = 0; this.bpmRate = 152 / 132;
    this.polesUp = { t: 0 }; this.burst(192, 70, 80); document.getElementById('speech').textContent = "MERRY CHRISTMAS, NINI! LET'S LEARN TO SKI TOGETHER!";
    yield 11;
    go('card', 238, 110);
  },

  update(dt) {
    this.t += dt;
    if (this.dancing || this.party) this.beat += dt * AU.bpm('dance') / 60 * this.bpmRate;
    if (this.run && !(trans && !trans.out && trans.t < .3)) {
      let guard = 0;
      if (typeof this.wait === 'function') { if (this.wait()) this.wait = 0; } else this.wait -= dt;
      while (typeof this.wait === 'number' && this.wait <= 0 && guard++ < 20) { const v = this.run.next(); if (v.done) { this.run = null; break; } this.wait = typeof v.value === 'function' ? v.value : this.wait + v.value; }
    }
    for (const w of this.tweens) { w.t += dt; let k = clamp(w.t / w.dur, 0, 1); if (w.ease === 'back') k = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; w.o[w.p] = lerp(w.a, w.to, k); }
    this.tweens = this.tweens.filter(w => w.t < w.dur);
    for (const a of [this.nn, this.sn]) if (a.bang) { a.bang += dt; if (a.bang > 2) a.bang = 0; }
    if (this.shake > 0) this.shake -= dt; if (this.tag) this.tag += dt; if (this.big) this.big.t += dt; if (this.dlg) this.dlg.t += dt; if (this.polesUp) this.polesUp.t += dt;
    if (this.lid && this.lid.gone) this.lid.gone += dt;
    if (this.jigT > 0) { this.jigT -= dt; if (this.jigT <= 0) this.jig = 0; }
    this.cam = lerp(this.cam, this.dlg && this.dlg.pos === 'bottom' ? 1 : 0, 1 - Math.exp(-dt * 6));
    if (this.dancing || this.party) {
      if (rnd() < dt * 7) this.parts.add({ k: pick(['♪', '♪', '*']), x: rnd(20, 360), y: rnd(70, 130), vx: rnd(-10, 10), vy: -rnd(14, 28), life: 1.8, c: pick(['y', 't', 'm', 'l']), s: 1 });
      if (rnd() < dt * (this.party ? 40 : 14)) this.parts.add({ k: 'conf', x: rnd(W), y: -4, vy: rnd(28, 55), life: 7, c: pick(CONF), s: rnd(9) });
      if (rnd() < dt * (this.party ? 9 : 3)) this.parts.add({ k: 'star', x: rnd(W), y: rnd(10, 130), life: .7, c: pick(['y', 'w', 't']) });
    }
    if (this.bx && rnd() < dt * 7) this.parts.add({ k: 'star', x: this.bx.x + rnd(-42, 42), y: this.bx.y - rnd(8, 70), life: .6, c: pick(['y', 'w', 'Y']) });
    this.parts.update(dt);
  },

  /* ---------- the room ---------- */
  paint() {
    const r = seeded(44);
    for (let y = 0; y < 120; y += 10) { R(0, y, W, 10, 'b'); R(0, y, W, 1, 'c'); R(0, y + 8, W, 2, 'B'); for (let j = 0; j < 9; j++) R(r() * W, y + 3 + r() * 4, 6 + r() * 16, 1, '#86492a'); for (let j = 0; j < 2; j++) { const x = r() * W; R(x, y + 4, 4, 2, 'B'); R(x + 1, y + 4, 2, 1, 'C'); } }
    R(0, 0, W, 9, 'C'); R(0, 9, W, 2, 'B'); for (const x of [92, 218, 308]) { R(x - 4, 0, 9, 120, 'k'); R(x - 3, 0, 7, 120, 'B'); R(x - 3, 0, 2, 120, 'b'); }
    // floor
    let y = 118, h = 6, n = 0; while (y < 240) { R(0, y, W, h, n % 2 ? '#b8743e' : '#c07c44'); R(0, y, W, 1, 'c'); R(0, y + h - 1, W, 1, 'b'); for (let j = 0; j < 5; j++) R((r() * W), y, 1, h, 'b'); for (let j = 0; j < 6; j++) R(r() * W, y + 2 + r() * (h - 4), 8 + r() * 12, 1, 'b'); y += h; h += 2; n++; }
    R(0, 116, W, 3, 'C'); R(0, 115, W, 1, 'B');
    // rug
    blob(192, 162, 124, 26, 'k'); blob(192, 162, 122, 25, 'R'); blob(192, 162, 114, 22, 'Y'); blob(192, 162, 111, 21, 'r'); blob(192, 162, 84, 14, 'G'); blob(192, 162, 81, 13, 'g');
    for (let a = 0; a < 30; a++) { const q = a / 30 * 6.283; R(192 + Math.cos(q) * 98 - 1, 162 + Math.sin(q) * 17.5, 3, 2, a % 2 ? 'w' : 'y'); }
    for (let x = 76; x < 308; x += 5) { const e = 26 * Math.sqrt(1 - ((x - 192) / 124) ** 2); if (e > 0) R(x, 162 + e, 2, 3, 'Y'); }
    // fireplace
    R(8, 11, 72, 110, 'k'); for (let yy = 11; yy < 120; yy += 6) for (let x = (yy / 6 | 0) % 2 ? 4 : 9; x < 79; x += 10) { const x0 = Math.max(9, x), x1 = Math.min(79, x + 9); R(x0, yy, x1 - x0, 5, r() < .3 ? '#b03040' : 'R'); R(x0, yy, x1 - x0, 1, 'r'); }
    R(20, 72, 48, 49, 'k'); for (let q = 0; q < 6; q++) R(22 + q, 72 - q, 44 - q * 2, 1, 'k'); R(3, 54, 82, 9, 'k'); R(4, 55, 80, 7, 'b'); R(4, 55, 80, 2, 'c'); R(4, 60, 80, 1, 'B'); R(10, 119, 68, 4, 'A'); R(10, 119, 68, 1, 'a');
    // mantelpiece bits: candles, a clock, holly
    for (const x of [10, 74]) { R(x - 1, 45, 6, 10, 'k'); R(x, 46, 4, 9, 'Y'); } blob(44, 44, 9, 9, 'k'); blob(44, 44, 8, 8, 'y'); blob(44, 44, 6, 6, 'w'); R(43, 39, 2, 6, 'k'); R(44, 44, 4, 1, 'k');
    for (let x = 6; x < 84; x += 4) { if (Math.abs(x - 44) < 0) continue; R(x, 61 + (x % 8 ? 1 : 0), 4, 3, x % 8 ? 'G' : 'g'); if (x % 12 === 6) R(x + 1, 63, 2, 2, 'r'); }
    // shelves of toys
    const shelf = (x, yy, w) => { R(x - 1, yy, w + 2, 5, 'k'); R(x, yy + 1, w, 3, 'c'); R(x, yy + 3, w, 1, 'b'); R(x + 4, yy + 5, 3, 4, 'B'); R(x + w - 7, yy + 5, 3, 4, 'B'); };
    shelf(100, 48, 60); shelf(226, 48, 74); shelf(226, 76, 74);
    const toy = (x, yy, f) => put(bake(26, 26, 13, 24, f), x, yy);
    toy(110, 48, () => { blob(0, -5, 5, 5, 'c'); blob(0, -12, 4, 4, 'c'); R(-5, -17, 3, 3, 'c'); R(2, -17, 3, 3, 'c'); R(-2, -13, 1, 1, 'k'); R(1, -13, 1, 1, 'k'); R(-1, -11, 2, 1, 'k'); R(-3, -9, 6, 2, 'r'); });
    toy(128, 48, () => { blob(0, -6, 6, 6, (x, z) => ((Math.atan2(z, x) + 3.15) * 3 / 3.14 | 0) % 2 ? 'r' : 'w'); });
    toy(147, 48, () => { R(-5, -7, 10, 7, 'a'); R(-4, -14, 8, 6, 'a'); R(-3, -12, 2, 2, 't'); R(1, -12, 2, 2, 't'); R(0, -17, 1, 3, 'r'); R(-3, -5, 6, 3, 'y'); R(-7, -6, 2, 4, 'A'); R(5, -6, 2, 4, 'A'); });
    toy(236, 48, () => { R(-3, -8, 6, 8, 'r'); R(-3, -8, 6, 2, 'y'); R(-2, -13, 4, 5, 's'); R(-3, -18, 6, 5, 'k'); R(-1, -11, 1, 1, 'k'); R(1, -11, 1, 1, 'k'); R(-3, -2, 6, 2, 'k'); });
    toy(253, 48, () => { blob(0, -4, 7, 4, 'y'); blob(4, -10, 4, 4, 'y'); R(8, -10, 3, 2, 'o'); R(5, -12, 1, 1, 'k'); });
    toy(271, 48, () => { R(-6, -9, 12, 9, 'm'); for (let j = 0; j < 6; j++) R(-7 + j, -10 - j, 14 - j * 2, 1, 'v'); R(-4, -6, 3, 3, 'Y'); R(1, -6, 3, 6, 'M'); });
    toy(289, 48, () => { for (let j = 0; j < 4; j++) R(-6 + j * 1.5, -3 - j * 4, 12 - j * 3, 3, ['r', 'y', 'g', 't'][j]); blob(0, -17, 2, 2, 'r'); });
    R(250, 76 - 9, 0, 0, 'k');
    for (const [x, k] of [[238, 5], [287, 3]]) put(GIFTS[k], x, 76);
    // important workplace safety notice
    R(99, 62, 64, 40, 'k'); R(100, 63, 62, 38, 'w'); R(100, 63, 62, 3, 'y'); txt('DAYS SINCE', 131, 68, 'k', { al: 'c' }); txt('ELF FELL', 131, 77, 'k', { al: 'c' }); txt('OVER:', 121, 88, 'k', { al: 'c' }); R(139, 86, 10, 12, 'R'); txt('0', 144, 88, 'w', { al: 'c' });
    // window frame
    R(166, 24, 48, 52, 'k'); R(167, 25, 46, 50, 'c'); R(164, 74, 52, 5, 'k'); R(165, 75, 50, 3, 'c');
    // workbench
    R(226, 96, 76, 6, 'k'); R(227, 97, 74, 4, 'c'); R(227, 100, 74, 1, 'B'); for (const x of [230, 292]) { R(x, 102, 7, 22, 'k'); R(x + 1, 102, 5, 21, 'b'); } R(238, 112, 54, 4, 'k'); R(238, 113, 54, 2, 'b');
    toy(240, 96, () => { R(-6, -5, 12, 5, 'A'); R(-6, -8, 4, 3, 'a'); R(2, -8, 4, 3, 'a'); R(-9, -4, 3, 1, 'a'); });
    toy(262, 96, () => { R(-8, -4, 16, 3, 'r'); R(-6, -8, 7, 4, 'r'); R(-4, -7, 3, 2, 't'); blob(-4, -1, 2, 1, 'k'); blob(5, -1, 2, 1, 'k'); });
    toy(285, 96, () => { R(-7, -2, 10, 2, 'b'); R(3, -4, 4, 6, 'a'); R(-3, -9, 7, 7, 'l'); R(-1, -9, 2, 7, 'g'); });
    toy(265, 122, () => { R(-9, -10, 18, 10, 'b'); R(-9, -10, 18, 2, 'c'); R(-6, -13, 4, 3, 'r'); R(1, -14, 5, 4, 't'); });
  },
  drawRoom(t) {
    g.drawImage(this.bg, 0, 0);
    // window: a snowy night outside
    R(169, 27, 42, 46, 'n'); R(169, 27, 42, 14, 'N'); blob(202, 36, 4, 4, 'Y'); for (let x = 0; x < 42; x++) R(169 + x, 62 - Math.abs((x + 9) % 26 - 13) * .8, 1, 14, x % 26 < 15 ? 'u' : 'U'); R(169, 67, 42, 6, 'w');
    for (let j = 0; j < 12; j++) R(169 + (j * 17 + t * 4) % 41, 27 + (j * 23 + t * (9 + j % 3 * 3)) % 45, 1, 1, 'w');
    R(189, 27, 2, 46, 'c'); R(169, 48, 42, 2, 'c'); R(169, 71, 42, 2, 'w'); for (const x of [166, 206]) for (let y = 0; y < 48; y++) { const w = y < 26 ? 8 - y * .12 : 5; R(x === 166 ? x : 214 - w, 25 + y, w, 1, y === 26 ? 'y' : (y % 3 ? 'r' : 'R')); }
    // stockings
    [['r', 14, 'S'], ['g', 36, 'N'], ['m', 58, 'ME']].forEach(([c, x, l], j) => { const s = ro(Math.sin(t * 2 + j)); R(x + s - 1, 63, 14, 7, 'k'); R(x + s, 63, 12, 6, 'w'); R(x + s + 1, 69, 10, 12, 'k'); R(x + s + 2, 69, 8, 10, c); R(x + s + 2, 78, 13, 7, 'k'); R(x + s + 2, 78, 12, 6, c); R(x + s + 10, 80, 4, 4, 'w'); });
    // fire
    R(24, 113, 40, 5, 'C'); R(26, 111, 36, 4, 'b'); R(28, 112, 8, 1, 'c');
    for (let x = 0; x < 34; x += 2) { const q = Math.sin(t * 9 + x * .8) + Math.sin(t * 14 + x * 1.7), hh = (1 - Math.abs(x - 16) / 19) * 20 + q * 4; [['r', 1], ['o', .74], ['y', .48], ['Y', .22]].forEach(([c, k]) => R(27 + x, 112 - hh * k, 2, Math.max(1, hh * k), c)); }
    for (let j = 0; j < 5; j++) { const q = (t * .7 + j * .21) % 1; R(32 + j * 6 + Math.sin(t * 5 + j) * 2, 100 - q * 24, 1, 1, q < .5 ? 'y' : 'o'); }
    for (let k = 0; k < 3; k++) { const w = 60 + k * 20 + (Math.sin(t * 10) > 0 ? 2 : 0); if (k === 0) dither(4, 'y', 44 - w / 2, 122, w, 10); else dither(2, 'y', 44 - w / 2, 122 + k * 7, w, 7); }
    for (const x of [10, 74]) { R(x + 1, 41 + ((t * 7 + x | 0) % 2), 2, 4, 'y'); R(x + 1, 43, 1, 2, 'o'); }
    // toy train runs along the lower shelf
    const tx = 250 + (Math.sin(t * .6) * .5 + .5) * 14; R(tx - 1, 65, 26, 10, 'k'); R(tx, 69, 10, 5, 'r'); R(tx, 66, 4, 4, 'r'); R(tx + 7, 66, 2, 3, 'y'); R(tx + 13, 68, 10, 6, 'g'); for (const q of [1, 6, 14, 20]) R(tx + q, 73, 3, 2, (t * 6 | 0) % 2 ? 'a' : 'w');
    const pq = (t * 1.2) % 1; R(tx + 8 + pq * 3, 62 - pq * 6, 2, 2, 'i');
    // fairy lights
    for (let j = 0; j < 49; j++) { const x = j * 8, y = 13 + Math.sin((j % 8) / 8 * Math.PI) * 7; R(x, y - 1, 4, 1, 'G'); R(x + 4, y, 4, 1, 'G'); if (j % 2) { const b = this.dancing || this.party ? this.beat * 2 : t * 2.4, on = (b + j | 0) % 4 > 1; R(x + 1, y, 3, 4, on ? ['r', 'y', 't', 'm', 'l'][(j >> 1) % 5] : 'B'); if (on) R(x + 1, y + 1, 1, 1, 'w'); } }
    xmasTree(344, 136, t);
    for (const [x, y, k] of [[318, 139, 1], [334, 143, 0], [352, 142, 4], [368, 140, 2], [374, 148, 3], [324, 146, 5], [97, 126, 4], [14, 134, 2]]) put(GIFTS[k], x, y);
    // the workshop cat, off duty
    const br = Math.sin(t * 2) > 0 ? 1 : 0; actor(60, 136, () => { blob(0, -4 - br, 10, 4 + br, 'o'); blob(-8, -6, 5, 4, 'o'); R(-12, -12, 2, 3, 'o'); R(-6, -12, 2, 3, 'o'); R(-11, -6, 2, 1, 'k'); R(-7, -6, 2, 1, 'k'); R(0, -9 - br, 2, 4, 'c'); R(4, -9 - br, 2, 4, 'c'); limb(9, -2, 0, 0, 'o', 3); });
    if ((t % 4) < 2.6) txt('Z', 50 - (t % 4) * 3, 122 - (t % 4) * 5, 'w', { out: 'k' });
  },

  /* ---------- dance steps ---------- */
  santaMove() {
    const b = this.beat, s = this.sn, sec = (b / 8 | 0) % 5, w = Math.sin(b * Math.PI), hop = Math.abs(w), q = (b | 0) % 2 ? 1 : -1, o = { face: 'happy', wob: b * 6 };
    let x = 0, y = 0, flip = false;
    if (sec === 0 || sec === 3) { x = Math.sin(b * Math.PI / 2) * 17; y = -hop * 6; o.lean = Math.sin(b * Math.PI / 2) * .7; o.arms = q > 0 ? [-20, -18, 18, -46] : [-18, -46, 20, -18]; o.poles = q > 0 ? 'down' : 'down'; }
    else if (sec === 1) { y = -hop * 9; const u = hop > .5 ? -50 : -42; o.arms = [-18, u, 18, u]; o.poles = 'up'; o.poleA = .5 + Math.sin(b * Math.PI) * .3; }
    else if (sec === 2) { x = q * 4; o.kick = q * (3 + hop * 6); y = -hop * 3; o.lean = -q * .5; o.arms = [-22, -28 - q * 7, 22, -28 + q * 7]; o.poles = 'up'; o.poleA = .75; }
    else { flip = (b * 2 | 0) % 2 === 0; y = -hop * 5; x = Math.sin(b * Math.PI / 4) * 24; o.arms = [-14, -44, 22, -14]; o.lean = .5; o.poles = 'up'; o.poleA = .2; }
    return { x: s.x + x, y: s.y + y, o, flip };
  },
  elfMove(e) {
    const b = this.beat, sec = (b / 8 | 0) % 5, hop = Math.abs(Math.sin(b * Math.PI)), q = (b | 0) % 2 ? 1 : -1, o = { face: 'happy' }; let x = 0, y = 0, rot = 0, flip = false;
    if (sec === 0) { y = -hop * 8; x = Math.sin(b * Math.PI / 2) * 7; o.arms = q > 0 ? [-9, -22, 8, -7] : [-8, -7, 9, -22]; o.flop = q; }
    else if (sec === 1) { y = -hop * 14; o.arms = [-10, -23, 10, -23]; o.step = hop * 2; o.flop = Math.sin(b * Math.PI) }
    else if (sec === 2) {                                                // spin! (one of them is not cut out for this)
      const p = (b * 4 + e.k | 0) % 4, lb = b % 8;
      if (e.k === 2 && lb > 3) {
        if (lb < 6) { rot = 1; o.face = 'x'; y = 2; o.arms = [-9, -21, 9, -21]; o.dizzy = 1; if (!e.fell) { e.fell = 1; AU.sfx('fall'); this.shake = .15; } }
        else { y = -Math.sin((lb - 6) / 2 * Math.PI) * 16; o.arms = [-10, -23, 10, -23]; }
      } else { e.fell = 0; o.back = p === 2; flip = p === 3; o.look = p % 2 ? 3 : 0; o.flop = p % 2 ? -1.4 : 0; o.arms = p % 2 ? [-4, -12, 4, -12] : [-12, -15, 12, -15]; y = -hop * 3; }
    } else if (sec === 3) { x = q * 6; y = -hop * 6; o.arms = [q * 9 - 2, -20, q * 9 + 2, -16]; o.step = q * 2.5; o.look = q * 2; o.flop = -q; }
    else { x = Math.sin(b * Math.PI / 4 + e.k) * 10; y = -Math.abs(Math.sin(b * Math.PI + e.k * .6)) * 12; o.arms = [-10, -20 + q * 4, 10, -20 - q * 4]; flip = q > 0; }
    return { x: e.x + x, y: e.y + y, o, rot, flip };
  },
  draw(dt) {
    const t = this.t, sk = this.shake > 0 ? ro(Math.sin(t * 90) * 2) : 0, { nn, sn, el } = this, b = this.beat, on = this.dancing || this.party;
    g.save(); g.translate(sk, -ro(this.cam * 16));
    this.drawRoom(t);
    const cast = [], shadow = (x, y, w) => dither(9, 'C', x - w, y - 1, w * 2, 3);
    // Nini
    cast.push([nn.y + .5, () => {
      let o = { face: nn.face === 'open' && (t % 3.2) < .12 ? 'blink' : nn.face, look: nn.look, sway: Math.sin(t * 2), wob: t * 3, arms: nn.arms || undefined }, x = nn.x, y = nn.y, flip = false;
      if (nn.walk) { o.step = Math.sin(t * 13) > 0 ? 2 : -2; y -= o.step > 0 ? 1 : 0; o.sway = -3; }
      if (on) {
        const q = (b | 0) % 2 ? 1 : -1, h = Math.abs(Math.sin(b * Math.PI));
        if (this.party) { y -= h * 13; o.arms = [-12, -29, 11, -29]; o.sway = Math.cos(b * 6.28) * 4; o.face = (b / 6 | 0) % 2 ? 'happy' : 'wow'; o.look = 0; }
        else if (this.jig) { x += this.jig * 9; o.lean = this.jig * .8; o.arms = this.jig > 0 ? [-10, -10, 13, -30] : [-13, -30, 10, -10]; o.sway = -this.jig * 7; y -= Math.sin(this.jigT / .45 * Math.PI) * 9; o.face = 'happy'; }
        else { y -= h * 4; o.lean = q * .3 * h; o.sway = -q * 4 * h; o.arms = q > 0 ? [-11, -14, 10, -22] : [-10, -22, 11, -14]; o.face = 'happy'; o.look = 0; }
      }
      if (nn.bang && nn.bang < 1.35) y -= Math.max(0, Math.sin((nn.bang - 1) * 9)) * 8;
      shadow(x, nn.y, 11); actor(x, y, () => nini(o), { flip });
      if (nn.bang) { frame(x - 6, y - 60, 13, 17, 'w', 'w', 'w'); txt('!', x + .5, y - 55, 'r', { al: 'c' }); }
    }]);
    // Santa
    cast.push([sn.y, () => {
      let x = sn.x, y = sn.y, flip = false, o = { face: sn.face === 'open' && (t % 2.9) < .12 ? 'blink' : sn.face, look: sn.look, arms: sn.arms, poles: sn.poles === 'one' ? 'up' : sn.poles, poleA: sn.poleA, talk: sn.talk && (t * 9 | 0) % 2 === 0, wob: t * 3, nod: Math.sin(t * 2) > 0 ? 0 : 1 };
      if (sn.walk) o.kick = Math.sin(t * 14) > 0 ? 2 : -2;
      if (this.wave) { o.arms = [-20, -18, 24, -30 + ro(Math.sin(t * 14) * 5)]; o.poleA = .9 + Math.sin(t * 14) * .5; }
      if (this.dancing) { const m = this.santaMove(); x = m.x; y = m.y; o = m.o; flip = m.flip; }
      if (this.party) { const h = Math.abs(Math.sin(b * Math.PI)); y -= h * 8; o = { face: 'happy', arms: [-18, -47 + h * 4, 18, -47 + h * 4], lean: Math.sin(b * Math.PI / 2) * .5, wob: b * 6 }; x += Math.sin(b * Math.PI / 2) * 8; }
      const one = sn.poles === 'one' && !on;
      shadow(x, sn.y, 17);
      actor(x, y, () => { santa(Object.assign({}, o, one ? { poles: null } : {})); if (one) { const [ , , ax, ay] = o.arms, a = o.poleA; limb(ax - Math.sin(a) * 6, ay + Math.cos(a) * 6, ax + Math.sin(a) * 30, ay - Math.cos(a) * 30, 'y', 2); R(ax + Math.sin(a) * 25 - 2, ay - Math.cos(a) * 25, 5, 2, 'r'); R(ax - 3, ay - 3, 6, 6, 'g'); } }, { flip });
      if (sn.bang) { frame(x + 12, y - 78, 13, 17, 'w', 'w', 'w'); txt('!', x + 18.5, y - 73, 'r', { al: 'c' }); }
    }]);
    // Santa's own skis, leaning by the bench
    cast.push([125, () => { for (const [x, c, d] of [[307, 'm', 'M'], [314, 't', 'T']]) { limb(x, 124, x - 5, 66, 'k', 6); limb(x, 123, x - 5, 67, d, 4); limb(x, 123, x - 5, 67, c, 3); R(x - 6, 64, 4, 4, 'y'); } }]);
    // elves
    for (const e of el) cast.push([e.y, () => {
      let x = e.x, y = e.y, rot = 0, flip = false, o = { look: e.look, face: ((t + e.k) % 3.3) < .12 ? 'blink' : 'open', nod: Math.sin(t * 2 + e.k) > 0 ? 0 : 1 };
      if (this.dancing) { const m = this.elfMove(e); ({ x, y, rot, flip } = m); o = m.o; }
      else if (this.party) {
        const h = Math.abs(Math.sin(b * Math.PI + e.k * .7)); y -= h * 13; o = { face: 'happy', arms: [-10, -23, 10, -23], step: h * 2, flop: Math.sin(b * 3 + e.k) };
      } else if (e.cheer) { y -= Math.abs(Math.sin(t * 9 + e.k)) * 9; o = { face: 'happy', arms: [-10, -23, 10, -23], look: e.look }; }
      else if (e.push) { o.arms = [-12, -13, -12, -9]; o.step = Math.sin(t * 14) > 0 ? 2 : -2; o.look = -2; o.face = 'x'; }
      else if (e.puffed) { o.nod = Math.sin(t * 8) > 0 ? 2 : 0; o.arms = [-7, -5, 6, -5]; if ((t * 4 | 0) % 2) { R(x + 9, y - 30, 2, 3, 't'); R(x - 11, y - 28, 2, 3, 't'); } }
      else if (e.stepping) o.step = Math.sin(t * 14) > 0 ? 2 : -2;
      else if (e.work && e.k !== 4) { o.arms = [-8, -8, 8, -13 + ro(Math.sin(t * 9 + e.k) * 4)]; if (e.k === 1) { o.look = 2; } }
      else if (e.work) { x = e.x0 + Math.sin(t * .7) * 14; o.step = Math.sin(t * 12) > 0 ? 1.5 : -1.5; o.look = Math.cos(t * .7) > 0 ? 2 : -2; o.arms = [-8, -13, 8, -13]; }
      shadow(x, e.y, 7);
      if (this.party && (e.k === 0 || e.k === 4)) { const s = e.k === 0 ? "LET'S SKI!" : 'GOOD LUCK!'; actor(x, y, () => elf(e.k, o)); sign(s, x, y - 30, e.k === 0 ? 'Y' : 'w', 12); }
      else actor(x, y, () => elf(e.k, o), { rot, flip, cy: -10 });
      if (e.work && e.k === 4) put(GIFTS[4], x, y - 5);
      if (e.work && e.k === 1) put(GIFTS[1], x + 14, y + 2);
      if (o.dizzy) for (let j = 0; j < 3; j++) R(x + Math.cos(t * 6 + j * 2.1) * 12, y - 22 + Math.sin(t * 6 + j * 2.1) * 3, 2, 2, 'y');
    }]);
    if (this.bx) { cast.push([this.bx.y, () => this.drawBox(t)]); if (this.rays > 0) cast.push([120, () => this.drawRays(t)]); }
    cast.sort((p, q) => p[0] - q[0]);
    for (const c of cast) c[1]();
    if (this.polesUp) for (const s of [-1, 1]) {                         // poles go flying
      const q = this.polesUp.t * .55 % 1.5; if (this.polesUp.t > 9) break;
      const px = sn.x + s * (20 + q * 14), py = 92 - Math.sin(Math.min(1, q / 1.5) * Math.PI) * 78, a = this.polesUp.t * 7 * s;
      limb(px - Math.cos(a) * 15, py - Math.sin(a) * 15, px + Math.cos(a) * 15, py + Math.sin(a) * 15, 'k', 4); limb(px - Math.cos(a) * 14, py - Math.sin(a) * 14, px + Math.cos(a) * 14, py + Math.sin(a) * 14, 'y', 2);
    }
    this.parts.draw();
    g.restore();
    if (this.party) Flakes.draw(dt, 0, t);
    if (this.dancing && this.beat > 4 && this.beat < 34) txt('← →  NINI, JOIN IN!', W / 2, 200, (t * 3 | 0) % 2 ? 'y' : 'w', { al: 'c', out: 'k' });
    this.drawBig(t); this.drawDlg(t);
  },
  drawRays(t) {                                                           // flat, hard-edged light rays
    const x = this.bx.x, yy = this.bx.y - 50;
    for (let j = 0; j < 9; j++) { const a = -Math.PI / 2 + (j - 4) * .28 + Math.sin(t * .7) * .06, len = 120 * this.rays; for (let r = 8; r < len; r += 2) { const w = r * .075 + 1; if ((r / 2 | 0) % 2 || r < len * .6) R(x + Math.cos(a) * r - w, yy + Math.sin(a) * r, w * 2, 2, j % 2 ? 'Y' : 'y'); } }
  },
  drawBox(t) {
    const B = this.bx, sx = B.sh ? ro(Math.sin(t * 70) * 3 * B.sh) : 0, sy = B.sh ? -Math.abs(ro(Math.sin(t * 50) * 4 * B.sh)) : 0, x = B.x + sx, y = B.y - 6;
    if (this.skis) { const k = this.skis.y, yy = y - 2 - k * 40 + Math.sin(t * 2.4) * 2; g.save(); g.beginPath(); g.rect(0, 0, W, y - 42); g.clip(); put(XC_SKIS, x, yy); g.restore(); }
    R(x - 40, y - 1, 80, 5, 'k'); R(x - 39, y, 78, 3, 'c'); for (const w of [-28, 28]) { blob(x + w, y + 5, 5, 4, 'k'); blob(x + w, y + 5, 3, 3, 'r'); const q = B.roll ? t * 8 : 0; R(x + w + Math.cos(q) * 2 - 1, y + 5 + Math.sin(q) * 2, 2, 1, 'w'); }
    put(BIG_BOX, x, y + sy);
    if (this.rays > 0) { R(x - 33, y - 46, 66, 3, 'k'); R(x - 32, y - 45, 64, 2, 'y'); }
    const L = this.lid;
    if (!L.gone) put(BIG_LID, x, y - 42 + sy * 1.6);
    else if (L.gone < 2.4) { const q = L.gone, lx = x + q * 62, ly = y - 42 - q * 190 + q * q * 160; g.save(); g.translate(ro(lx), ro(ly - 14)); g.rotate((q * 7 | 0) * Math.PI / 2); put(BIG_LID, 0, 14); g.restore(); }
  },
  drawBig(t) {
    if (!this.big) { if (this.dark > 0) dither(this.dark, 'N'); return; }
    const B = this.big;
    if (this.dark > 0) dither(this.dark, 'N', 0, 0, W, B.mode === 'answer' ? 84 : 90);
    if (B.mode === 'ask') waveTxt(B.a, W / 2, 34, t, 1, ['w'], { sc: 3, out: 'U', th: 2, sh: 'k', c2: 'i' }, B.t < 1.13 ? B.t / .075 : 15 + (B.t - 1.13) / .34);
    if (B.mode === 'answer') {
      const sc = B.t < .07 ? 1 : B.t < .14 ? 2 : B.t < .2 ? 3 : 4, am = B.t < .3 ? 0 : 1.6;
      waveTxt('CROSS-COUNTRY', W / 2, 10, t, am, ['y'], { sc, c2: 'o', out: 'R', th: 2, sh: 'k', snow: 1 });
      waveTxt('SKIING LESSONS!', W / 2, 46, t + .4, am, ['w'], { sc, c2: 't', out: 'R', th: 2, sh: 'k', snow: 1 });
    }
    if (B.mode === 'party') {
      waveTxt('MERRY CHRISTMAS,', W / 2, 12, t, 2, ['r', 'w', 'l', 'w'], { sc: 3, out: 'k', th: 2, cyc: 1 });
      waveTxt('NINI!', W / 2, 42, t, 3, ['y', 'm', 't'], { sc: 4, out: 'k', th: 2, cyc: 1, snow: 1 });
    }
    if (this.tag) for (let j = 0; j < 9; j++) { const q = (t * .5 + j / 9) % 1; txt('♥', 112 + j * 27 + Math.sin(t * 3 + j) * 6, 150 - q * 60, j % 2 ? 'r' : 'm', { out: 'k', sc: j % 3 ? 1 : 2 }); }
  },
  drawDlg(t) {
    const d = this.dlg; if (!d) return;
    const lh = 7 * d.sc + 4, h = Math.max(62, d.lines.length * lh + 18), open = Math.min(1, d.t / .12), y = d.pos === 'top' ? 21 : H - h - 5;
    if (open < 1) return frame(10, y + h / 2 - h * open / 2, 364, Math.max(12, h * open));
    frame(10, y, 364, h, d.cheer ? 'R' : 'n', 'w', d.cheer ? 'y' : 'r');
    for (const [x, yy] of [[13, y + 3], [363, y + 3], [13, y + h - 9], [363, y + h - 9]]) { R(x, yy, 8, 6, 'k'); R(x + 1, yy + 1, 3, 3, 'g'); R(x + 4, yy + 2, 3, 3, 'l'); R(x + 3, yy + 2, 2, 2, 'r'); }
    const py = y + (h - 48) / 2; R(19, py - 2, 52, 52, 'w'); R(20, py - 1, 50, 50, 'k'); portrait(d.who, 21, py, t, d.talk);
    const name = d.name || { santa: 'SANTA', nini: 'NINI' }[d.who], nw = txtW(name) + 12;
    const ny = d.pos === 'top' ? y + h - 5 : y - 6; R(80, ny, nw, 13, 'k'); R(81, ny + 1, nw - 2, 11, 'y'); txt(name, 86, ny + 3, 'k');
    let n = d.n, yy = y + (h - d.lines.length * lh) / 2 + 2;
    for (const l of d.lines) {
      const part = l.slice(0, Math.max(0, n)); n -= l.length;
      if (d.cheer) { const cx = 78 + 290 / 2; let x = cx - txtW(l, d.sc) / 2; [...part].forEach((ch, j) => { if (ch !== ' ') txt(ch, x, yy + (d.talk ? 0 : ro(Math.sin(t * 7 + j * .6) * 2)), d.talk ? 'w' : ['y', 'w', 'l', 'w'][(j + (t * 5 | 0)) % 4], { sc: d.sc, out: 'k', th: 1 }); x += (glyph(ch).w + 1) * d.sc + 1; }); }
      else txt(part, 80, yy, 'w', { sc: d.sc, sh: 'k' });
      yy += lh;
    }
    if (!d.talk && (t * 3 | 0) % 2) { R(355, y + h - 14, 7, 2, 'y'); R(357, y + h - 12, 3, 2, 'y'); }
  }
};
