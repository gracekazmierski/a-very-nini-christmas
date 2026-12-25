'use strict';
/* ------------------------------------------------------------------
   scene-ski.js - the boot screen, the title screen and the ski run.
   ------------------------------------------------------------------ */
const Boot = {
  enter() { this.t = 0; },
  key() { this.t = Math.max(this.t, 2.3); }, click() { this.key(); },
  update(dt) { this.t += dt; if (this.t > 2.6) go('ski'); },
  draw() {
    R(0, 0, W, H, 'N');
    const t = this.t, jobs = ['WAXING SKIS...', 'UNTANGLING LIGHTS...', 'WAKING UP ELVES...', 'FLUFFING SNOW...', 'READY!'];
    waveTxt('NORTH POLE', W / 2, 62, t, 1, ['w', 'i'], { sc: 3, c2: 'I', out: 'U', th: 2, snow: 1 }, t * 16 | 0);
    txt('ENTERTAINMENT SYSTEM', W / 2, 94, 'y', { al: 'c' });
    frame(112, 122, 160, 16, 'N', 'I', 'U');
    const n = clamp(t / 2.2, 0, 1) * 15 | 0;
    for (let j = 0; j < n; j++) { R(118 + j * 10, 128, 8, 4, j % 2 ? 'g' : 'r'); R(118 + j * 10, 128, 8, 1, j % 2 ? 'l' : 'f'); }
    txt(jobs[Math.min(4, t / 2.2 * 4 | 0)], W / 2, 146, 'I', { al: 'c' });
    txt('© 1994-ISH  SANTA & SONS'.replace('©', '(C)').replace('&', '+'), W / 2, 192, 'u', { al: 'c' });
  }
};

const hash = k => { const s = Math.sin(k * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const pisteX = w => 192 + 34 * Math.sin(w / 260) + 13 * Math.sin(w / 103 + 1);
const pisteW = w => 116 + 9 * Math.sin(w / 330);

const OUCH = ['OOF!', "I'M FINE!", 'MEANT TO DO THAT!', 'WORTH IT!', 'NAILED IT!', 'SNOW: TASTY!'];
const HITSAY = { snowman: 'MY HEAD!', santa: 'HO HO OWW!', reindeer: 'EXCUSE ME!', pine: null, gift: 'FRAGILE!', cane: 'MINTY!', elf: 'TWINS!', bauble: 'SHINY!' };
const HALF = { snowman: 11, santa: 13, reindeer: 11, pine: 9, gift: 9, cane: 5, elf: 11, bauble: 9 };

const Ski = {
  LEN: 4150, sides: true,
  enter() {
    Object.assign(this, { t: 0, dist: 0, base: 0, mode: 'title', ridge: 92, ny: 152, x: 192, vx: 0, lean: 0, crash: 0, inv: 0, score: 0, bonus: 0, tumbles: 0, objs: [], tracks: [], say: null, wasLean: 0, finT: 0, sm: .3, shown: 1 });
    this.parts = new Parts(); this.floats = [];
    AU.play('ski');
    if (!this.far) {
      this.sky = bakeBg(W, 100, () => { nightSky(130, 90); moon(34, 24, 11); });
      this.far = bakeBg(W + 40, 90, () => {
        [[30, 40, .9, 1, 3], [95, 14, .8, .9, 9], [160, 34, 1, .8, 4], [235, 6, .85, .8, 12], [300, 30, .9, .9, 8], [365, 16, .8, 1, 6], [420, 36, 1, 1, 2]].forEach(([x, y, a, b, s]) => peak(x, y, 90, a, b, 'u', 'U', s));
      });
      this.near = bakeBg(W + 80, 50, () => {
        [[10, 22, 1.4, 1.5, 21], [90, 10, 1.6, 1.3, 22], [180, 24, 1.4, 1.7, 23], [262, 12, 1.5, 1.5, 24], [350, 20, 1.6, 1.4, 25], [440, 8, 1.4, 1.5, 26]].forEach(([x, y, a, b, s]) => peak(x, y, 50, a, b, 'U', 'n', s));
      });
    }
  },
  start() {
    if (this.mode !== 'title') return;
    this.mode = 'play'; this.t0 = this.t; this.base = this.dist; AU.sfx('start');
    this.build();
    this.say = { s: 'WHEEE!', t: 1.4 };
  },
  key(k) { if (k !== 'any' || this.mode === 'title') this.start(); },
  /* the whole course is laid out up front: always a clear way through */
  build() {
    const b = this.base + 100, r = seeded(20241225 % 9973), o = this.objs = [];
    const add = (k, at, x, e) => o.push(Object.assign({ k, wy: b + at, x, hw: HALF[k] || 0, t: rnd(3), v: r() * 6 | 0 }, e));
    const at = f => 100 + f * (this.LEN - 100);
    const lane = (w, u) => pisteX(b + w) + (u * 2 - 1) * (pisteW(b + w) - 24);
    const special = [
      [.09, 'reindeer', .78, { wave: 1, sp: 'HI NINI!' }], [.21, 'snowman', .24, { sign: ['NICE', 'SHREDDING!'] }],
      [.33, 'santa', .74, { sp: "LOOKIN' GOOD!" }], [.45, 'elf', .12, { skis: 1 }], [.57, 'yeti', 0, { out: 1, sign: ['YETI', '(RETIRED)'] }],
      [.66, 'reindeer', .2, { wave: 1, sp: 'GO NINI GO!' }], [.77, 'elf', .88, { skis: 1, dir: -1 }], [.88, 'snowman', .8, { sign: ['ALMOST', 'THERE!'] }]
    ];
    special.forEach(([f, k, u, e]) => add(k, at(f), k === 'yeti' ? pisteX(b + at(f)) - pisteW(b + at(f)) + 2 : lane(at(f), u), Object.assign({ special: 1 }, e)));
    add('post', 330, pisteX(b + 330) + pisteW(b + 330) + 14, { sign: ['SLOW!', 'ELVES'] });
    add('post', at(.515), pisteX(b + at(.515)) + pisteW(b + at(.515)) + 10, { sign: ['NO SNOWBALL', 'FIGHTS (HA!)'] });
    add('post', at(.95), pisteX(b + at(.95)) - pisteW(b + at(.95)) - 6, { sign: ['COCOA', 'AHEAD'] });
    const kinds = ['pine', 'snowman', 'gift', 'cane', 'pine', 'gift', 'reindeer', 'bauble', 'cane', 'snowman', 'pine'];
    let w = 290, u = .5, n = 0;
    while (w < this.LEN - 190) {
      const near = special.some(s => Math.abs(at(s[0]) - w) < 74);
      if (!near) {
        const nu = (u + .28 + r() * .44) % 1; u = nu;
        const k = kinds[(n * 7 + (r() * 3 | 0)) % kinds.length];
        add(k, w, lane(w, u));
        if (n > 7 && r() < .42) add(pick2(r, ['gift', 'cane', 'pine', 'bauble']), w + r() * 14, lane(w, (u + .45 + r() * .1) % 1));
        if (n % 2 === 0) add('cookie', w + 34, lane(w + 34, (u + .3 + r() * .4) % 1));
      }
      w += lerp(78, 62, w / this.LEN) + r() * 10; n++;
    }
    function pick2(r, a) { return a[r() * a.length | 0]; }
  },
  bump(o) {
    this.crash = 1.75; this.tumbles++; o.hit = .001; AU.sfx('hit'); this.vx *= .2;
    for (let j = 0; j < 22; j++) this.parts.add({ x: this.x + rnd(-8, 8), y: this.ny - rnd(20), vx: rnd(-70, 70), vy: rnd(-90, 10), g: 170, life: rnd(.4, .9), c: pick(['w', 'i', 'I']), s: rnd() < .4 ? 3 : 2 });
    if (o.k === 'pine') for (let j = 0; j < 10; j++) this.parts.add({ x: o.x + rnd(-12, 12), y: this.sy(o) - rnd(20, 45), vy: 20, g: 120, life: .8, c: 'w', s: 3, k: 'puff' });
    if (o.k === 'gift') for (let j = 0; j < 14; j++) this.parts.add({ k: 'conf', x: o.x, y: this.sy(o) - 10, vx: rnd(-60, 60), vy: rnd(-110, -30), g: 140, life: 1.2, c: pick(CONF), s: j });
    const s = HITSAY[o.k]; if (s) { o.sp = s; o.spT = 1.6; }
  },
  sy(o) { return o.wy - this.dist; },
  float(s, x, y, c) { this.floats.push({ s, x, y, c, t: 0 }); },
  update(dt) {
    this.t += dt;
    const playing = this.mode !== 'title', prog = playing ? clamp((this.dist - this.base) / this.LEN, 0, 1) : 0;
    const k = 1 - Math.exp(-dt * 3.2);
    this.ridge = lerp(this.ridge, playing ? 46 : 92, k); this.ny = lerp(this.ny, playing ? 100 : 152, k); this.shown = lerp(this.shown, playing ? 0 : 1, k);
    let target = !playing ? 46 : lerp(94, 122, prog);
    if (this.crash > 0) target = this.crash > .85 ? 58 : 12;
    if (this.mode === 'finish') target = 130;
    this.sp = lerp(this.sp || 46, target, 1 - Math.exp(-dt * 4));
    this.dist += this.sp * dt;
    const wy = this.dist + this.ny;

    // steering
    let dir = (input.r ? 1 : 0) - (input.l ? 1 : 0);
    if (!playing) { this.vx = Math.sin(this.t * 1.1) * 34; dir = 0; }
    else if (this.mode === 'finish') { this.vx = lerp(this.vx, (pisteX(wy) - this.x) * 2, .1); dir = 0; }
    else if (this.crash > 0) { this.vx *= Math.exp(-dt * 5); dir = 0; }
    else this.vx = lerp(this.vx, dir * 138, 1 - Math.exp(-dt * (dir ? 8 : 6)));
    this.x += this.vx * dt;
    const px = pisteX(wy), pw = pisteW(wy) - 12;
    if (this.x < px - pw || this.x > px + pw) {                         // soft powder at the edges
      this.x = clamp(this.x, px - pw, px + pw);
      if (playing && rnd() < .4) this.parts.add({ x: this.x + Math.sign(this.x - px) * 8, y: this.ny, vx: rnd(-20, 20), vy: rnd(-50, -20), g: 130, life: .5, c: 'w', s: 2 });
    }
    this.lean = lerp(this.lean, clamp(this.vx / 125, -1, 1), 1 - Math.exp(-dt * 14));
    if (playing && dir && dir !== this.wasLean && !this.crash) AU.sfx('turn');
    this.wasLean = dir;
    if (Math.abs(this.lean) > .3 && !(this.crash > 0)) for (let j = 0; j < 2; j++)
      this.parts.add({ x: this.x - this.lean * rnd(4, 16), y: this.ny + rnd(-2, 5), vx: -this.lean * rnd(20, 75), vy: -rnd(25, 85), g: 90, life: rnd(.25, .6), c: pick(['w', 'i', 'I', 'w']), s: rnd() < .35 ? 3 : 2 });
    else if (rnd() < .25) this.parts.add({ x: this.x + pick([-5, 5]), y: this.ny, vx: rnd(-9, 9), vy: -rnd(40, 70), life: .35, c: 'I', s: 1 });
    const lt = this.tracks[this.tracks.length - 1];
    if (!lt || wy - lt.wy > 3) { this.tracks.push({ x: this.x, wy, a: this.crash > .85 }); if (this.tracks.length > 60) this.tracks.shift(); }

    if (this.crash > 0) { this.crash -= dt; if (this.crash <= 0) { this.crash = 0; this.inv = 1.3; AU.sfx('up'); this.say = { s: OUCH[(this.tumbles - 1) % OUCH.length], t: 1.3 }; } }
    if (this.inv > 0) this.inv -= dt;
    if (this.say) { this.say.t -= dt; if (this.say.t <= 0) this.say = null; }

    // everybody on the slope
    for (const o of this.objs) {
      o.t += dt; if (o.hit) o.hit += dt; if (o.spT > 0) o.spT -= dt;
      const y = this.sy(o);
      if (o.skis && !o.hit && y < 225) {
        const d = o.dir || 1; o.run = (o.run || 0) + dt;
        if (!o.fell) { o.x += d * 52 * dt; if (o.run > .85) { o.fell = .001; AU.sfx('fall'); for (let j = 0; j < 12; j++) this.parts.add({ x: o.x, y: y - 4, vx: rnd(-50, 50), vy: rnd(-70, -10), g: 150, life: .7, c: 'w', s: 2 }); } }
        else { o.fell += dt; if (o.fell > .5 && !o.said) { o.said = 1; o.sp = "I'M OK!"; o.spT = 2; } }
      }
      if (this.mode !== 'play') continue;
      const dx = Math.abs(o.x - this.x), dy = o.wy - wy;
      if (o.k === 'cookie') { if (!o.got && dx < 14 && Math.abs(dy) < 11 && !this.crash) { o.got = 1; this.bonus += 100; AU.sfx('cookie'); this.float('+100', o.x, y - 14, 'y'); for (let j = 0; j < 6; j++) this.parts.add({ k: 'star', x: o.x + rnd(-8, 8), y: y - rnd(16), vy: -20, life: .5, c: 'y' }); } continue; }
      if (!o.hw || o.hit || o.passed) continue;
      if (Math.abs(dy) < 6 && dx < o.hw + 6 && !this.crash && this.inv <= 0) this.bump(o);
      else if (dy < -7) { o.passed = 1; if (dx < o.hw + 17 && !this.crash) { this.bonus += 50; AU.sfx('close'); this.float('CLOSE! +50', this.x, this.ny - 46, 't'); } }
    }
    this.score = playing ? (Math.min(this.dist - this.base, this.LEN) / 10 | 0) * 10 + this.bonus : 0;
    for (const f of this.floats) { f.t += dt; f.y -= 22 * dt; }
    this.floats = this.floats.filter(f => f.t < .9);
    this.parts.update(dt);
    for (const p of this.parts.a) p.y -= this.sp * dt * .5;

    if (this.mode === 'play' && this.dist - this.base >= this.LEN) {
      this.mode = 'finish'; this.finT = 0; this.crash = 0; AU.sfx('arrive'); AU.sfx('cheer'); this.say = { s: 'WOOHOO!', t: 2 };
      for (let j = 0; j < 60; j++) this.parts.add({ k: 'conf', x: this.x + rnd(-90, 90), y: this.ny - rnd(30, 60), vx: rnd(-30, 30), vy: rnd(-90, 60), g: 50, life: rnd(1.5, 2.6), c: pick(CONF), s: j });
    }
    if (this.mode === 'finish') { this.finT += dt; if (this.finT > 2.1) { Ski.result = { score: this.score, tumbles: this.tumbles }; go('village', this.x, this.ny - 20); } }
  },

  drawObj(o, y) {
    const x = o.x, t = o.t, hop = Math.abs(Math.sin(t * 5)) * 2;
    if (['pine', 'gift', 'cane', 'bauble', 'snowman', 'santa', 'reindeer'].includes(o.k)) { const w = (o.hw + 5) | 0; R(x - w, y - 1, w * 2, 3, 'I'); R(x - w + 3, y + 2, w * 2 - 6, 1, 'I'); }
    switch (o.k) {
      case 'pine': put(PINES[o.v % 3], x + (o.hit && o.hit < .4 ? ro(Math.sin(o.hit * 50) * 2) : 0), y + 1); break;
      case 'gift': if (!o.hit) { put(GIFTS[o.v % 6], x, y - hop); if (hop < .6) R(x - 9, y, 18, 1, 'i'); } else { R(x - 8, y - 5, 16, 5, 'k'); R(x - 7, y - 4, 14, 4, PAPER[o.v % 6][0]); R(x - 6, y - 8, 4, 5, 'c'); } break;
      case 'cane': put(CANE, x, y); break;
      case 'bauble': put(ORNAMENT, x + Math.sin(t * 2.4) * 2, y - (o.hit ? Math.abs(Math.sin(o.hit * 8)) * 10 / (1 + o.hit) : 0)); break;
      case 'cookie': if (!o.got) { put(COOKIE, x, y - 2 - Math.abs(Math.sin(t * 3)) * 3); if ((t * 2 | 0) % 3 === 0) { R(x + 6, y - 15, 1, 3, 'w'); R(x + 5, y - 14, 3, 1, 'w'); } } break;
      case 'snowman':
        actor(x, y, () => snowman(t, { headless: o.hit && !o.sign, sign: o.sign }));
        if (o.hit && !o.sign) { const h = Math.min(o.hit, 1.2); actor(x + h * 26, y - Math.abs(Math.sin(h * 6)) * 18 / (1 + h * 2), () => { blob(0, -7, 8, 7, 'w'); R(-4, -9, 2, 2, 'k'); R(3, -9, 2, 2, 'k'); blob(0, -4, 2, 2, 'k'); R(0, -7, 5, 2, 'o'); R(-9, -14, 18, 2, 'k'); R(-6, -20, 12, 7, 'k'); R(-6, -16, 12, 2, 'r'); }); }
        if (o.sign) sign(o.sign, x, y - 34, 'c', 4);
        break;
      case 'santa': actor(x, y, () => santa({ classic: 1, face: o.hit ? 'x' : (t % 2.6) < .5 ? 'happy' : 'open', arms: [-19, -17, 19, -30 + ro(Math.sin(t * 5))], thumb: 1, nod: ro(Math.sin(t * 5) * .6) })); break;
      case 'reindeer': actor(x, y, () => reindeer(t, { wave: o.wave })); break;
      case 'yeti': actor(x, y, () => yeti(t)); sign(o.sign, x - 6, y - 38, 'w', 4); break;
      case 'post': sign(o.sign, x, y, 'c', 14); break;
      case 'elf':
        if (o.hit || o.fell) {
          const fl = o.fell || o.hit;
          actor(x, y, () => { g.save(); g.translate(0, -2); limb(-15, -8, 12, 3, 'y', 2); limb(-12, 4, 14, -9, 'y', 2); g.restore(); });
          if (fl < 1.4) actor(x, y + 2, () => elf(o.v, { face: 'x', arms: [-9, -20, 9, -20] }), { rot: o.dir || 1, cy: -10 });
          else actor(x, y, () => elf(o.v, { face: 'happy', arms: [-8, -7, 10, -26 + ro(Math.sin(t * 12) * 2)] }));
          for (let j = 0; j < 3; j++) if (fl < 2.4) R(x + Math.cos(t * 6 + j * 2.1) * 11, y - (fl < 1.4 ? 20 : 42) + Math.sin(t * 6 + j * 2.1) * 3, 2, 2, 'y');
        } else actor(x, y, () => { R(-14, 0, 28, 2, 'y'); R(14, -2, 2, 2, 'y'); elf(o.v, { face: 'wow', arms: [-11, -18 + ro(Math.sin(t * 22) * 4), 11, -18 - ro(Math.sin(t * 22) * 4)], nod: 0 }); }, { flip: o.dir < 0 });
        break;
    }
  },
  drawNini(y) {
    const t = this.t, x = this.x;
    if (this.crash > .85) {
      const a = 1.75 - this.crash;
      R(x - 14, y, 28, 3, 'I');
      return actor(x, y - Math.abs(Math.sin(a * 7)) * 9, niniBall, { rot: (a * 11 | 0) % 4 });
    }
    if (this.crash > 0) {
      const sh = ro(Math.sin(t * 40));
      actor(x + sh, y + 3, () => { limb(-20, 0, 14, 5, 'y', 3); limb(-14, 6, 20, -2, 'y', 3); nini({ face: 'x', arms: [-13, -5, 12, -5], sway: sh * 2 }); R(-6, -41, 12, 3, 'w'); R(-3, -43, 6, 3, 'w'); });
      for (let j = 0; j < 4; j++) { const q = t * 7 + j * 1.57; R(x + Math.cos(q) * 16 - 1, y - 42 + Math.sin(q) * 4, 3, 3, 'k'); R(x + Math.cos(q) * 16, y - 41 + Math.sin(q) * 4, 1, 1, 'y'); }
      return;
    }
    if (this.inv > 0 && (t * 14 | 0) % 3 === 0) return;
    const L = this.lean, s = Math.sin(t * 7), pose = s > 0 ? 1 : 0, b = Math.abs(L) > .3;
    R(x - 11, y + 2, 22, 3, 'I');
    actor(x, y - (pose && !b ? 1 : 0), () => nini({
      lean: L, skis: 'down', poles: 'back', sway: -L * 7 + Math.sin(t * 5) * 1.5, wob: t * 6,
      arms: b ? (L > 0 ? [-14, -17, 11, -8] : [-12, -8, 13, -17]) : pose ? [-12, -12, 10, -8] : [-11, -8, 11, -12],
      step: b ? 0 : pose ? 1 : -1, face: this.mode === 'finish' || this.say ? 'happy' : (t % 3.4) < .12 ? 'blink' : 'open', look: ro(L)
    }));
  },
  draw(dt) {
    const t = this.t, rg = ro(this.ridge), y0 = this.dist, px = (this.x - 192) * -.06;
    g.drawImage(this.sky, 0, 0); twinkle(t, 60);
    g.drawImage(this.far, ro(-20 + px), rg - 78 + ro((1 - this.shown) * 22));
    g.drawImage(this.near, ro(-40 + px * 2), rg - 40 + ro((1 - this.shown) * 8));

    // collect scenery: woods either side of the piste
    const list = [];
    const k0 = Math.floor((y0 + rg - 70) / 17), k1 = Math.ceil((y0 + H + 80) / 17);
    for (let k = k0; k <= k1; k++) for (let s = 0; s < 6; s++) {
      const h = hash(k * 6 + s), h2 = hash(k * 11 + s * 5 + 400), wy = k * 17 + h2 * 14, side = s % 2 ? 1 : -1;
      const x = pisteX(wy) + side * (pisteW(wy) + 15 + (s >> 1) * 38 + h * 30);
      if (x < -24 || x > W + 24) continue;
      if (this.objs.some(o => (o.k === 'yeti' || o.k === 'post') && Math.abs(o.x - x) < 48 && wy - o.wy > -12 && wy - o.wy < 62)) continue;
      list.push({ y: wy - y0, tree: PINES[h2 * 4 | 0], x });
    }
    for (const o of this.objs) { const y = this.sy(o); if (y > rg - 60 && y < H + 75) list.push({ y, o }); }
    list.sort((a, b) => a.y - b.y);
    // things that slipped over the crest behind us sink out of sight
    g.save(); g.beginPath(); g.rect(0, 0, W, rg); g.clip();
    for (const e of list) if (e.y < rg) { const y = rg + (rg - e.y); e.tree ? put(e.tree, e.x, y) : this.drawObj(e.o, y); }
    g.restore();

    // snow
    for (let y = rg; y < H; y++) {
      const w = y + y0, c = pisteX(w), hw = pisteW(w) + Math.sin(w * .35) * 1.6;
      R(0, y, W, 1, y < rg + 2 ? 'I' : 'i');
      R(c - hw - 3, y, hw * 2 + 6, 1, 'I'); R(c - hw, y, hw * 2, 1, y < rg + 2 ? 'i' : 'w');
    }
    for (let k = Math.floor((y0 + rg) / 9); k < (y0 + H) / 9; k++) {
      const y = k * 9 - y0; if (y < rg + 2) continue;
      const h = hash(k + 900), x = pisteX(k * 9) + (h * 2 - 1) * 100;
      R(x, y, 9 + h * 12, 1, 'i'); R(x + 2, y + 1, 5 + h * 9, 1, 'I'); R(x - 60 * (h > .5 ? 1 : -1), y + 4, 7, 1, 'i');
      const x2 = (h * 977) % W; if (Math.abs(x2 - pisteX(k * 9)) > pisteW(k * 9) + 6) { R(x2, y, 8, 1, 'I'); R(x2 + 2, y - 1, 5, 1, 'w'); }
    }
    for (let j = 1; j < this.tracks.length; j++) {
      const a = this.tracks[j], b = this.tracks[j - 1], y = b.wy - y0; if (y < rg + 1) continue;
      const h = Math.max(1, ro(a.wy - b.wy));
      if (a.a) R(b.x - 9, y, 18, h, 'I'); else { R(b.x - 6, y, 2, h, 'I'); R(b.x + 4, y, 2, h, 'I'); }
    }

    // finish banner
    const fy = this.base + 100 + this.LEN + 20 - y0, drawn = { n: false };
    const banner = () => {
      if (this.mode === 'title' || fy > H + 90 || fy < rg) return;
      const c = pisteX(fy + y0);
      for (const s of [-1, 1]) { const x = c + s * 88; R(x - 4, fy - 66, 8, 66, 'k'); for (let y = 0; y < 65; y++) R(x - 3, fy - 65 + y, 6, 1, (y / 5 | 0) % 2 ? 'r' : 'w'); blob(x, fy - 69, 5, 5, 'y'); }
      R(c - 86, fy - 62, 172, 22, 'k'); R(c - 86, fy - 61, 172, 20, 'r'); R(c - 86, fy - 61, 172, 2, 'f'); R(c - 86, fy - 43, 172, 2, 'R');
      txt("SANTA'S WORKSHOP", c, fy - 58, 'w', { al: 'c', out: 'R', sc: 1 }); txt('> THIS WAY! <', c, fy - 49, 'y', { al: 'c' });
      for (let j = 0; j < 12; j++) R(c - 82 + j * 15, fy - 39, 3, 3, ['y', 't', 'm', 'l'][(j + (t * 5 | 0)) % 4]);
      for (const [j, x] of [[0, -112], [1, -64], [2, 64], [3, 112]]) { const h = Math.abs(Math.sin(t * 7 + j)); actor(c + x, fy + 4 - h * 7, () => elf(j, { face: 'happy', arms: [-10, -24, 10, -24] })); }
    };
    let bDone = false;
    for (const e of list) {
      if (e.y < rg) continue;
      if (!bDone && fy < Math.min(e.y, this.ny)) { banner(); bDone = true; }
      if (!drawn.n && e.y > this.ny) { this.drawNini(this.ny); drawn.n = true; if (!bDone && fy < e.y) { banner(); bDone = true; } }
      e.tree ? put(e.tree, e.x, e.y) : this.drawObj(e.o, e.y);
    }
    if (!drawn.n) this.drawNini(this.ny);
    if (!bDone) banner();
    this.parts.draw();

    for (const o of this.objs) { const y = this.sy(o); if (o.sp && y > rg + 8 && y < H + 30 && (o.spT > 0 || (o.special && !o.hit && !o.skis && y < 190))) bubble(o.sp, o.x, Math.max(24, y - { reindeer: 70, santa: 84, elf: 46, snowman: 66, gift: 34, cane: 48, bauble: 40 }[o.k])); }
    if (this.say) bubble(this.say.s, this.x, this.ny - 60);
    for (const f of this.floats) txt(f.s, f.x, f.y, f.c, { al: 'c', out: 'k' });
    Flakes.draw(dt, this.sp * .8, t);
    this.hud(t);
  },
  hud(t) {
    if (this.mode === 'title' || this.shown > .02) this.title(t);
    if (this.mode === 'title') return;
    const o = -ro((this.shown + Math.min(1, this.finT * 2.5)) * 40);
    R(5, 4 + o, 92, 13, 'k'); R(4, 5 + o, 94, 11, 'k'); txt('SCORE', 9, 7 + o, 'y'); txt(String(this.score).padStart(6, '0'), 43, 7 + o, 'w');
    const p = clamp((this.dist - this.base) / this.LEN, 0, 1), x0 = 128, w = 168;
    R(x0 - 2, 8 + o, w + 4, 6, 'k'); R(x0, 10 + o, w, 2, 'U'); R(x0, 10 + o, w * p, 2, 'y');
    for (let j = 1; j < 8; j++) R(x0 + j * w / 8, 9 + o, 1, 4, 'u');
    const hx = x0 + w * p, hy = 3 + o;                                  // Nini-sized marker, two-tone hair included
    R(hx - 7, hy, 14, 14, 'w'); R(hx - 6, hy - 1, 12, 16, 'w'); R(hx - 6, hy + 1, 12, 9, 'K'); R(hx - 5, hy, 10, 1, 'K'); R(hx - 6, hy + 10, 3, 4, 'p'); R(hx + 3, hy + 10, 3, 4, 'p');
    R(hx - 3, hy + 7, 6, 5, 's'); R(hx - 2, hy + 8, 1, 2, 'K'); R(hx + 1, hy + 8, 1, 2, 'K'); R(hx - 4, hy + 3, 8, 3, 'm'); R(hx - 3, hy + 4, 6, 1, 't');
    const bx = x0 + w + 10; R(bx, 5 + o, 13, 11, 'k'); R(bx + 1, 10 + o, 11, 5, 'b'); R(bx + 2, 7 + o, 9, 3, 'w'); R(bx + 4, 6 + o, 5, 1, 'w'); R(bx + 5, 11 + o, 3, 4, 'y');
    if (input.touch && this.mode === 'play') for (const s of [-1, 1]) {
      const x = s < 0 ? 24 : W - 24, on = s < 0 ? input.l : input.r;
      R(x - 15, 182, 30, 26, 'k'); R(x - 13, 184, 26, 22, on ? 'y' : 'U'); for (let j = 0; j < 8; j++) R(x + s * (6 - j), 195 - j, 1, j * 2 + 1, on ? 'k' : 'w');
    }
  },
  /* a quiet start screen: small title, Nini skiing, two short lines */
  title(t) {
    const s = 1 - this.shown, up = -ro(s * 70), dn = ro(s * 60);
    txt('A VERY NINI CHRISTMAS', W / 2, 9 + up, 'w', { al: 'c', sc: 2, out: 'n', th: 1 });
    txt(input.touch ? 'HOLD A SIDE TO SKI' : '← → TO SKI', W / 2, 184 + dn, 'U', { al: 'c' });
    if ((t * 1.2 | 0) % 3 < 2) txt('PRESS START', W / 2, 197 + dn, 'R', { al: 'c' });
  }
};
