'use strict';
/* ------------------------------------------------------------------
   gfx.js - the tiny pixel engine.
   Everything is drawn on one 384x216 canvas with whole pixels only.
   ------------------------------------------------------------------ */
const W = 384, H = 216;

/* One limited palette for the whole game. Sprites use the letters. */
const P = {
  k: '#1a1428',                                             // outline
  K: '#17131f', h: '#4a4570',                               // Nini's black hair + sheen
  p: '#f9f5e3', q: '#c2d2f0',                               // platinum ends + icy shade
  s: '#fbd0a8', S: '#e09a78', f: '#f48c86',                 // skin
  r: '#e03a3e', R: '#9c2038',                               // Christmas red
  g: '#38a058', G: '#1e6a48', D: '#123f3a', l: '#8ad860',   // pine greens
  w: '#ffffff', i: '#dcedfa', I: '#a9cdea',                 // snow
  u: '#5a92d4', U: '#2c4c94', n: '#18204c', N: '#0e1230',   // icy blue to night
  y: '#ffd24a', Y: '#fff3b0', o: '#f2903a',                 // warm yellows
  t: '#3cd0cc', T: '#1e8a98',                               // teal
  m: '#f4629c', M: '#b4386f',                               // Nini's jacket pink
  b: '#96592f', B: '#5f361f', c: '#d09458', C: '#3d2118',   // wood
  v: '#7a58b8', V: '#4a3480', a: '#98a0b8', A: '#5c6480'
};

const screenCv = document.getElementById('game');
const screenG = screenCv.getContext('2d');
let g = screenG;                      // the context everything draws to

function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  return [c, x];
}
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const ro = Math.round;
/* small seeded random so the scenery is the same every time */
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- primitives ---------- */
function R(x, y, w, h, c) { g.fillStyle = P[c] || c; g.fillRect(ro(x), ro(y), w, h); }

function limb(x0, y0, x1, y1, c, t = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (t / 2) | 0;
  for (let j = 0; j <= n; j++) R(ro(lerp(x0, x1, j / n)) - o, ro(lerp(y0, y1, j / n)) - o, t, t, c);
}
/* pixel ellipse, even width, c may be a colour or a function(dx,dy) */
function blob(cx, cy, rx, ry, c, from = -99, to = 99) {
  cx = ro(cx); cy = ro(cy);
  for (let d = -ry; d <= ry; d++) {
    if (d < from || d > to) continue;
    const hw = ro(rx * Math.sqrt(Math.max(0, 1 - (d / (ry + .5)) ** 2)));
    if (typeof c === 'function') { for (let x = -hw; x < hw; x++) R(cx + x, cy + d, 1, 1, c(x + .5, d)); }
    else R(cx - hw, cy + d, hw * 2, 1, c);
  }
}
/* ASCII art -> sprite. mirror=true means the rows are only the left half */
function art(rows, mirror) {
  const w0 = Math.max(...rows.map(r => r.length)), w = mirror ? w0 * 2 : w0;
  const [c, x] = mk(w, rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, j) => {
    if (!P[ch]) return;
    x.fillStyle = P[ch]; x.fillRect(j, y, 1, 1);
    if (mirror) x.fillRect(w - 1 - j, y, 1, 1);
  }));
  return c;
}
function img(c, x, y, flip) {
  x = ro(x); y = ro(y);
  if (!flip) return g.drawImage(c, x, y);
  g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
/* draw a sprite whose rows swing further the lower they are (hair!) */
function swayArt(c, x, y, sway, flip, wob = 0) {
  g.save();
  if (flip) { g.translate(ro(x) + c.width, ro(y)); g.scale(-1, 1); sway = -sway; } else g.translate(ro(x), ro(y));
  for (let r = 0; r < c.height; r++) {
    const k = r / c.height;
    g.drawImage(c, 0, r, c.width, 1, ro(sway * k ** 1.5 + Math.sin(wob + r * .45) * k * .8), r, c.width, 1);
  }
  g.restore();
}

/* ---------- actors: compose parts, then get a clean 1px outline ---------- */
const [acA, agA] = mk(176, 176), [acB, agB] = mk(176, 176);
const AX = 88, AY = 128;
function actor(x, y, fn, o = {}) {
  const dst = g;
  agA.clearRect(0, 0, 176, 176);
  agA.save(); agA.translate(AX, AY);
  g = agA; fn(); g = dst; agA.restore();
  agB.globalCompositeOperation = 'source-over';
  agB.clearRect(0, 0, 176, 176);
  agB.drawImage(acA, 0, 0);
  agB.globalCompositeOperation = 'source-in';
  agB.fillStyle = P[o.out || 'k']; agB.fillRect(0, 0, 176, 176);
  dst.save();
  dst.translate(ro(x), ro(y));
  if (o.rot) { const cy = o.cy || -14; dst.translate(0, cy); dst.rotate(o.rot * Math.PI / 2); dst.translate(0, -cy); }
  if (o.flip) dst.scale(-1, 1);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dst.drawImage(acB, dx - AX, dy - AY);
  dst.drawImage(acA, -AX, -AY);
  dst.restore();
}
/* same idea, but baked once for things that never move */
function bake(w, h, ox, oy, fn, out = 'k') {
  const [c, x] = mk(w + 2, h + 2), [t, tx] = mk(w + 2, h + 2);
  const old = g; g = tx; tx.translate(ox + 1, oy + 1); fn(); g = old;
  if (out) {
    const [m, mx] = mk(w + 2, h + 2);
    mx.drawImage(t, 0, 0); mx.globalCompositeOperation = 'source-in';
    mx.fillStyle = P[out] || out; mx.fillRect(0, 0, w + 2, h + 2);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) x.drawImage(m, dx, dy);
  }
  x.drawImage(t, 0, 0);
  return { c, ox: ox + 1, oy: oy + 1 };
}
function put(b, x, y, flip) { img(b.c, flip ? x - (b.c.width - b.ox) : x - b.ox, y - b.oy, flip); }
/* bake a full-screen background */
function bakeBg(w, h, fn) { const [c, x] = mk(w, h), old = g; g = x; fn(); g = old; return c; }

/* ---------- ordered dithering, for shadows and fades ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dcache = {};
function dither(level, c, x = 0, y = 0, w = W, h = H) {
  level = clamp(ro(level), 0, 16);
  if (!level) return;
  const key = level + c;
  if (!dcache[key]) {
    const [cv, cx] = mk(4, 4);
    cx.fillStyle = P[c] || c;
    BAYER.forEach((b, j) => { if (b < level) cx.fillRect(j % 4, j / 4 | 0, 1, 1); });
    dcache[key] = screenG.createPattern(cv, 'repeat');
  }
  g.fillStyle = dcache[key]; g.fillRect(ro(x), ro(y), w, h);
}

/* ---------- the hand-made 5x7 font ---------- */
const FONT = {};
(`A040A11111F1111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101711110F
H1111111F111111 I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11111915131111 O0E11111111110E
P1E11111E101010 Q0E11111115120D R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V11111111110A04 W1111111515150A
X11110A040A1111 Y11110A04040404 Z1F01020408101F 00E11131519110E 1040C040404040E 20E11010204081F 31F02040201110E 402060A121F0202
51F101E0101110E 60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C !04040404040004 ?0E110102040004 .00000000000C0C
,000000000C0408 '0C040800000000 -0000000E000000 :000C0C000C0C00 /00010204081000 (02040808080402 )08040202020408 +0004041F040400
<0004081F080400 >0004021F020400 ♥000A1F1F0E0400 ♪04060505041C18 *00150E1F0E1500 =00001F001F0000 x00110A040A1100`
).split(/\s+/).forEach(e => {
  const ch = e[0], rows = [];
  for (let j = 0; j < 7; j++) rows.push(parseInt(e.substr(1 + j * 2, 2), 16));
  let all = rows.reduce((a, b) => a | b, 0), l = 0, r = 4;
  while (!(all & (16 >> l))) l++;
  while (!(all & (16 >> r))) r--;
  FONT[ch] = { rows, l, w: r - l + 1 };
});
FONT[' '] = { rows: [0, 0, 0, 0, 0, 0, 0], l: 0, w: 3 };
FONT['←'] = FONT['<']; FONT['→'] = FONT['>'];

const glyph = ch => FONT[ch] || FONT['?'];
function txtW(s, sc = 1) { let w = 0; for (const ch of s) w += (glyph(ch).w + 1) * sc + (sc > 1 ? 1 : 0); return w - sc; }

const tcache = new Map();
/* o: sc scale, c top colour, c2 lower colour, out outline colour, th outline thickness, sh shadow colour, snow */
function bakeText(s, o) {
  const key = s + '|' + o.sc + o.c + (o.c2 || '') + (o.out || '') + (o.th || '') + (o.sh || '') + (o.snow || '');
  let b = tcache.get(key);
  if (b) return b;
  if (tcache.size > 700) tcache.clear();
  const sc = o.sc, pad = (o.th || 1) + 3, bold = sc > 1 ? 1 : 0;
  const w = txtW(s, sc) + pad * 2 + 2, h = 7 * sc + pad * 2 + 2;
  const [t, tx] = mk(w, h), [c, x] = mk(w, h);
  let px = pad;
  for (const ch of s) {
    const gl = glyph(ch);
    for (let r = 0; r < 7; r++) for (let j = 0; j < gl.w; j++) if (gl.rows[r] & (16 >> (j + gl.l))) {
      tx.fillStyle = P[(o.c2 && r > 3) ? o.c2 : o.c] || o.c;
      tx.fillRect(px + j * sc, pad + r * sc, sc + bold, sc);
      if (o.snow && r === 0) {                                     // little snow caps
        tx.fillStyle = P.w; tx.fillRect(px + j * sc, pad - 1, sc + bold, 2 + ((j * 7 + px) % 2));
      }
    }
    px += (gl.w + 1) * sc + bold;
  }
  const sil = col => { const [m, mx] = mk(w, h); mx.drawImage(t, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = P[col] || col; mx.fillRect(0, 0, w, h); return m; };
  if (o.out) {
    const th = o.th || 1, m = sil(o.out);
    if (o.sh) { const m2 = sil(o.sh); for (let a = -th; a <= th; a++) for (let d = 0; d <= th + 2; d++) x.drawImage(m2, a, d); }
    for (let a = -th; a <= th; a++) for (let d = -th; d <= th; d++) if (Math.abs(a) + Math.abs(d) <= th * 1.5) x.drawImage(m, a, d);
  } else if (o.sh) x.drawImage(sil(o.sh), 1, 1);
  x.drawImage(t, 0, 0);
  b = { c, pad };
  tcache.set(key, b);
  return b;
}
function txt(s, x, y, c = 'w', o = {}) {
  s = String(s).toUpperCase();
  const op = Object.assign({ sc: 1, c }, o), b = bakeText(s, op);
  if (o.al === 'c') x -= txtW(s, op.sc) / 2; else if (o.al === 'r') x -= txtW(s, op.sc);
  g.drawImage(b.c, ro(x) - b.pad, ro(y) - b.pad);
}
/* centred text where each letter bobs; n limits the number of letters shown */
function waveTxt(s, cx, y, t, amp, colours, o = {}, n = 99) {
  s = s.toUpperCase();
  const sc = o.sc || 1; let x = cx - txtW(s, sc) / 2, j = 0;
  for (const ch of s) {
    if (j >= n) break;
    if (ch !== ' ') txt(ch, x, y + ro(Math.sin(t * 6 + j * .6) * amp), colours[(j + (o.cyc ? (t * 6 | 0) : 0)) % colours.length], o);
    x += (glyph(ch).w + 1) * sc + (sc > 1 ? 1 : 0); j++;
  }
}

/* ---------- particles ---------- */
class Parts {
  constructor() { this.a = []; }
  add(p) { if (this.a.length < 420) this.a.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 1, t: 0, c: 'w', k: 'px', s: 1 }, p)); }
  update(dt) {
    for (const p of this.a) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'conf') p.x += Math.sin(p.t * 5 + p.s) * 14 * dt; }
    this.a = this.a.filter(p => p.t < p.life && p.y < H + 12);
  }
  draw() {
    for (const p of this.a) {
      const x = ro(p.x), y = ro(p.y), old = p.t / p.life;
      if (p.k === 'px') R(x, y, p.s, p.s, p.c);
      else if (p.k === 'puff') { const s = old < .5 ? p.s : p.s - 1; if (s > 0) { R(x - s, y - s + 1, s * 2, s * 2 - 2, p.c); R(x - s + 1, y - s, s * 2 - 2, s * 2, p.c); } }
      else if (p.k === 'conf') { const f = (p.t * 9 + p.s | 0) % 3; R(x, y, f === 0 ? 3 : f === 1 ? 2 : 1, f === 0 ? 2 : f === 1 ? 3 : 3, p.c); }
      else if (p.k === 'star') { const f = (p.t * 8 | 0) % 3; R(x, y, 1, 1, 'w'); if (f) { R(x - f, y, f, 1, p.c); R(x + 1, y, f, 1, p.c); R(x, y - f, 1, f, p.c); R(x, y + 1, 1, f, p.c); } }
      else txt(p.k, x, y, p.c, { out: 'k', sc: p.s });
    }
  }
}
const CONF = ['r', 'y', 'l', 't', 'm', 'w', 'o'];

/* foreground snowfall, shared by the outdoor scenes */
const Flakes = {
  a: Array.from({ length: 64 }, (_, j) => ({ x: rnd(W), y: rnd(H), z: j < 8 ? 3 : j < 28 ? 2 : 1, p: rnd(6) })),
  draw(dt, up = 0, t = 0) {
    for (const f of this.a) {
      f.y += (12 + f.z * 13 - up * f.z * .35) * dt; f.x += Math.sin(t * 1.3 + f.p) * 9 * dt - 4 * dt;
      if (f.y > H) { f.y = -3; f.x = rnd(W); } if (f.y < -4) { f.y = H; f.x = rnd(W); }
      if (f.x < -3) f.x = W; if (f.x > W + 3) f.x = 0;
      if (f.z === 3) { R(f.x, f.y - 1, 1, 3, 'w'); R(f.x - 1, f.y, 3, 1, 'w'); }
      else R(f.x, f.y, f.z, f.z, f.z === 2 ? 'w' : 'i');
    }
  }
};

/* ---------- boxes and buttons ---------- */
function frame(x, y, w, h, fill = 'n', a = 'w', b = 'r') {
  R(x + 2, y, w - 4, h, 'k'); R(x, y + 2, w, h - 4, 'k'); R(x + 1, y + 1, w - 2, h - 2, 'k');
  R(x + 3, y + 1, w - 6, h - 2, a); R(x + 1, y + 3, w - 2, h - 6, a); R(x + 2, y + 2, w - 4, h - 4, a);
  R(x + 3, y + 3, w - 6, h - 6, b); R(x + 4, y + 4, w - 8, h - 8, 'k'); R(x + 5, y + 5, w - 10, h - 10, fill);
}
function bubble(s, x, y) {
  const w = txtW(s) + 9; x = clamp(ro(x - w / 2), 3, W - w - 3); y = ro(y);
  R(x + 1, y - 1, w - 2, 15, 'k'); R(x - 1, y + 1, w + 2, 11, 'k'); R(x, y, w, 13, 'k');
  R(x + 1, y, w - 2, 13, 'w'); R(x, y + 1, w, 11, 'w');
  R(x + w / 2 - 3, y + 13, 6, 1, 'k'); R(x + w / 2 - 2, y + 12, 4, 2, 'w'); R(x + w / 2 - 2, y + 14, 3, 1, 'k'); R(x + w / 2 - 1, y + 14, 1, 1, 'w');
  txt(s, x + 5, y + 3, 'k');
}
class Button {
  constructor(label, x, y, sc, cb) { Object.assign(this, { label, x, y, sc, cb, w: txtW(label, sc) + 26, h: 7 * sc + 10, down: 0, was: false, t: 0 }); }
  hit(x, y) { return Math.abs(x - this.x) < this.w / 2 + 5 && Math.abs(y - this.y) < this.h / 2 + 5; }
  press() { if (this.down) return; this.down = .001; AU.sfx('enter'); }
  update(dt) {
    this.t += dt;
    const hov = this.hit(mouse.x, mouse.y);
    if (hov && !this.was) AU.sfx('hover');
    this.was = hov;
    if (hov) wantHand = true;
    if (this.down) { this.down += dt; if (this.down > .32 && !this.done) { this.done = true; this.cb(); } }
  }
  draw() {
    const pulse = !this.down && Math.sin(this.t * 5) > 0 ? 1 : 0, hov = this.was && !this.down;
    const w = this.w + pulse * 2, h = this.h + pulse * 2, d = this.down ? 4 : 0;
    const x = ro(this.x - w / 2), y = ro(this.y - h / 2) + d;
    R(x - 1, y + 1, w + 2, h + 4 - d, 'k'); R(x + 1, y - 1, w - 2, h + 8 - d, 'k');
    R(x + 1, y + 3, w - 2, h + 2 - d, 'R');
    R(x, y + 1, w, h - 2, hov ? 'y' : 'r'); R(x + 1, y, w - 2, h, hov ? 'y' : 'r');
    R(x + 2, y + 1, w - 4, 2, hov ? 'w' : 'f'); R(x + 1, y + 2, 2, h - 5, hov ? 'w' : 'f');
    R(x + 2, y + h - 3, w - 4, 2, hov ? 'o' : 'R');
    txt(this.label, this.x, y + (h - 7 * this.sc) / 2, hov ? 'k' : 'w', { sc: this.sc, al: 'c', out: hov ? null : 'k' });
    const a = ro(Math.sin(this.t * 7)) - 3;                         // little pointing arrows
    for (let j = 0; j < 4; j++) { R(x - 10 + a + j, y + h / 2 - 4 + j, 1, 8 - j * 2, 'y'); R(x + w + 9 - a - j, y + h / 2 - 4 + j, 1, 8 - j * 2, 'y'); }
  }
}
