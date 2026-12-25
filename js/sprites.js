'use strict';
/* ------------------------------------------------------------------
   sprites.js - the cast and the props.
   Characters are drawn standing on (0,0), y goes up as negative.
   ------------------------------------------------------------------ */

/* ================= NINI =================
   Very dark black hair, icy platinum-blonde ends. Always.            */
const NINI_HEAD = art([
  '.......KKKK',
  '.....KKKhhh',
  '...KKKhhhKK',
  '..KKKhhKKKK',
  '..mmmmmmmmm',
  '.Kmwwtttttt',
  '.Kmwttttttt',
  '.KmtttttTmm',
  '.KKmmmmmmKK',
  '.KKKKKKKsKK',
  '.KKKKKssssK',
  '.KKKsssssss',
  '.KKssssssss',
  '.KKssssssss',
  '.KKssssssss',
  '.KKsssssssS',
  '..KKsssssss',
  '....SSsssss'
], true);
const NINI_LOCK = art([
  '..KKKK..',
  '.KKKKKK.',
  '.KKhKKK.',
  'KKKhKKKK',
  'KKhKKKKK',
  'KKhKKKhK',
  'KKKKKKhK',
  'KKKKKhKK',
  'KKhKKhKK',
  'KpKKKKKK',
  'KpKKpKKp',
  'KppKpKpp',
  'pppKppKp',
  'ppwppppp',
  'ppwppqpp',
  'pwppppqp',
  'pppppwqp',
  '.ppqppqp',
  '.pppqpp.',
  '..ppqpp.',
  '..pq.pq.',
  '...p..p.'
]);
const NINI_BODY = art([
  '..wwwww',
  '.mmmmmw',
  'mmmmmmw',
  'mmmmmmy',
  'tttttty',
  'wwwwwwy',
  'mmmmmmw',
  'mmmmmmw',
  'Mmmmmmw',
  'MMmmmmM',
  '.MMMMMM'
], true);

/* shared little face. x offsets are measured from the centre of the head */
function face(mode, y, look = 0, big = false) {
  const lx = -6 + look, rx = 4 + look;
  if (mode === 'happy') for (const x of [lx - 1, rx - 1]) { R(x, y + 1, 1, 2, 'K'); R(x + 1, y, 2, 1, 'K'); R(x + 3, y + 1, 1, 2, 'K'); }
  else if (mode === 'x') for (const x of [lx - 1, rx]) { R(x, y, 1, 1, 'K'); R(x + 2, y, 1, 1, 'K'); R(x + 1, y + 1, 1, 1, 'K'); R(x, y + 2, 1, 1, 'K'); R(x + 2, y + 2, 1, 1, 'K'); }
  else if (mode === 'blink') { R(lx - 1, y + 2, 3, 1, 'K'); R(rx, y + 2, 3, 1, 'K'); }
  else if (mode === 'wow') for (const x of [lx - 1, rx]) { R(x, y - 1, 3, 4, 'K'); R(x, y - 1, 2, 2, 'w'); R(x + 2, y + 2, 1, 1, 'w'); }
  else { R(lx, y, 2, 3, 'K'); R(rx, y, 2, 3, 'K'); R(lx, y, 1, 1, 'w'); R(rx, y, 1, 1, 'w'); R(lx - 1, y, 1, 1, 'K'); R(rx + 2, y, 1, 1, 'K'); }
  R(lx - 2, y + 3, 2, 2, 'f'); R(rx + 2, y + 3, 2, 2, 'f');
  const mx = look;
  if (mode === 'wow') { R(mx - 2, y + 4, 4, 3, 'R'); R(mx - 1, y + 6, 2, 1, 'f'); }
  else if (mode === 'x') { R(mx - 2, y + 5, 1, 1, 'R'); R(mx - 1, y + 4, 1, 1, 'R'); R(mx, y + 5, 1, 1, 'R'); R(mx + 1, y + 4, 1, 1, 'R'); }
  else if (mode === 'happy' || big) { R(mx - 3, y + 4, 6, 1, 'R'); R(mx - 2, y + 5, 4, 1, 'r'); }
  else { R(mx - 3, y + 4, 1, 1, 'R'); R(mx - 2, y + 5, 4, 1, 'R'); R(mx + 2, y + 4, 1, 1, 'R'); }
}

/* o: lean -1..1, face, look, sway, arms [lx,ly,rx,ry], skis 'down'|'side', poles, step, wob */
function nini(o = {}) {
  const L = o.lean || 0, hx = ro(L * 4), bx = ro(L * 2), sw = o.sway || 0, st = o.step || 0;
  let [alx, aly, arx, ary] = o.arms || [-10, -10, 9, -10];
  if (aly < -20) { alx -= 5; aly -= 2; } if (ary < -20) { arx += 5; ary -= 2; }          // raised hands clear the hair
  if (o.skis === 'down') {
    const dx = L * 13, dy = 13 - Math.abs(L) * 6;
    for (const s of [-5, 4]) {
      limb(s - dx * .5, -1 - dy * .45, s + dx, dy, 'o', 4); limb(s - dx * .5, -2 - dy * .45, s + dx, dy - 1, 'y', 3);
      R(s + dx - 2, dy - 2, 4, 3, 'r');
    }
  } else if (o.skis === 'side') { R(-17, 0, 34, 2, 'y'); R(-17, 1, 34, 1, 'o'); R(17, -1, 2, 2, 'r'); R(19, -3, 1, 2, 'r'); R(-12, 2, 30, 1, 'o'); }
  if (o.poles) {
    const pd = o.poles === 'up' ? -1 : 1;
    for (const [x, y, s] of [[alx, aly, -1], [arx, ary, 1]]) {
      const ex = x + (o.poles === 'up' ? s * 5 : -L * 8 + s * 5), ey = pd < 0 ? y - 16 : o.poles === 'down' ? 1 : y + 11;
      limb(x + bx, y, ex + bx, ey, 'a', 1); limb(x + bx - s * 2, y - pd * 3, x + bx, y, 'A', 1);
      const bk = .82; R(lerp(x, ex, bk) + bx - 1, lerp(y, ey, bk), 3, 1, 'r');
    }
  }
  // hair at the back
  R(-9 + hx, -30, 18, 11, 'K');
  // legs
  R(-5, -10 - Math.max(0, st), 4, 8, 'T'); R(1, -10 - Math.max(0, -st), 4, 8, 'T');
  R(-2, -9 - Math.max(0, st), 1, 6, 'G'); R(4, -9 - Math.max(0, -st), 1, 6, 'G');
  R(-6, -3 - Math.max(0, st), 5, 3, 'w'); R(1, -3 - Math.max(0, -st), 5, 3, 'w');
  R(-6, -1 - Math.max(0, st), 5, 1, 'I'); R(1, -1 - Math.max(0, -st), 5, 1, 'I');
  // arms and body
  limb(-6 + bx, -17, alx + bx, aly, 'M', 4); limb(5 + bx, -17, arx + bx, ary, 'M', 4);
  limb(-6 + bx, -18, alx + bx, aly - 1, 'm', 3); limb(5 + bx, -18, arx + bx, ary - 1, 'm', 3);
  R(alx + bx - 2, aly - 2, 4, 4, 'y'); R(arx + bx - 2, ary - 2, 4, 4, 'y');
  img(NINI_BODY, -7 + bx, -21);
  // long two-tone hair falls in front of the shoulders
  const top = -39 + (o.nod || 0);
  swayArt(NINI_LOCK, -15 + hx, top + 11, sw, false, o.wob || 0);
  swayArt(NINI_LOCK, 7 + hx, top + 11, sw, true, (o.wob || 0) + 1);
  img(NINI_HEAD, -11 + hx, top);
  face(o.face || 'open', top + 11, hx + (o.look || 0), o.grin);
}

/* the funny part: Nini as a rolling snowball */
function niniBall() {
  for (const [x, d] of [[-9, -1], [-3, 0], [4, 1]]) {
    limb(x, -24, x + d * 3, -33, 'K', 4); limb(x + d * 3, -33, x + d * 6, -40, 'p', 4); R(x + d * 6 - 1, -42, 2, 2, 'q');
  }
  limb(-20, 2, 18, -10, 'o', 3); limb(-18, -10, 20, 3, 'y', 3); R(17, 2, 4, 3, 'r'); R(-20, -11, 3, 3, 'r');
  blob(0, -14, 14, 13, (x, y) => x + y > 11 ? 'I' : x + y > 5 ? 'i' : 'w');
  R(-7, -20, 3, 1, 'I'); R(3, -10, 4, 1, 'I'); R(-4, -7, 3, 1, 'I'); R(5, -20, 2, 1, 'I');
  R(-14, -16, 4, 4, 'y'); R(11, -18, 4, 4, 'y');
}

/* the mystery second skier: bundled up so they could be anyone who loves Nini */
function buddy(o = {}) {
  const st = o.step || 0, [alx, aly, arx, ary] = o.arms || [-10, -10, 9, -10];
  if (o.skis) { R(-17, 0, 34, 2, 'r'); R(-17, 1, 34, 1, 'R'); R(17, -1, 2, 2, 'y'); R(19, -3, 1, 2, 'y'); R(-12, 2, 30, 1, 'R'); }
  if (o.poles) for (const [x, y, s] of [[alx, aly, -1], [arx, ary, 1]]) { limb(x, y - 2, x - 5, 1, 'a', 1); R(x - 5, -2, 3, 1, 'y'); }
  R(-5, -10 - Math.max(0, st), 4, 8, 'U'); R(1, -10 - Math.max(0, -st), 4, 8, 'U');
  R(-6, -3 - Math.max(0, st), 5, 3, 'B'); R(1, -3 - Math.max(0, -st), 5, 3, 'B');
  limb(-7, -17, alx, aly, 'G', 4); limb(6, -17, arx, ary, 'G', 4);
  R(alx - 2, aly - 2, 4, 4, 'r'); R(arx - 2, ary - 2, 4, 4, 'r');
  R(-8, -20, 16, 11, 'g'); R(-8, -15, 16, 2, 'Y'); R(-8, -10, 16, 1, 'G'); R(-1, -20, 2, 11, 'G');
  blob(0, -29, 10, 9, 's');
  R(-10, -39, 20, 9, 'g'); R(-8, -41, 16, 2, 'g'); R(-11, -33, 22, 4, 'l'); for (let x = -10; x < 11; x += 3) R(x, -33, 1, 4, 'g');
  blob(0, -43, 3, 3, 'w');
  face(o.face || 'open', -28, o.look || 0, o.grin);
  R(-10, -21, 20, 4, 'r'); R(-10, -18, 20, 1, 'R'); R(4, -18, 5, 9, 'r'); R(4, -12, 5, 1, 'w'); R(4, -10, 5, 1, 'w');
}

/* ================= SANTA =================
   classic = the one standing on the slope. Otherwise: SKI SANTA.      */
function santa(o = {}) {
  const cl = o.classic, L = o.lean || 0, hx = ro(L * 5), bx = ro(L * 3), lk = o.look || 0, up = o.kick || 0;
  const [alx, aly, arx, ary] = o.arms || [-20, -18, 19, -18];
  // boots
  const bc = cl ? 'K' : 't', bd = cl ? 'K' : 'T';
  for (const s of [-1, 1]) {
    const k = s === Math.sign(up) ? Math.abs(up) : 0, x0 = s < 0 ? -13 - k : 2 + k;
    R(s < 0 ? -10 - k : 1 + k, -14 - k, 9, 11, cl ? 'R' : 'U');
    if (!cl) R(s < 0 ? -10 - k : 9 + k, -14 - k, 1, 9, 'y');
    R(x0, -6 - k, 11, 6, bc); R(x0, -2 - k, 11, 2, bd);
    if (!cl) { R(x0 + 2, -5 - k, 7, 1, 'w'); R(x0 + 2, -3 - k, 7, 1, 'y'); } else R(x0, -7 - k, 11, 2, 'w');
  }
  // poles (behind)
  const pole = (x, y, s) => {
    if (!o.poles) return;
    const a = o.poleA === undefined ? 0 : o.poleA * s, len = 25, dx = Math.sin(a) * len, dy = Math.cos(a) * len, dn = Math.max(-aly - 1, 10);
    if (o.poles === 'up') { limb(x - dx * .25, y + dy * .3, x + dx, y - dy, 'y', 2); R(x + dx * .85 - 2, y - dy * .85, 5, 1, 'r'); }
    else { limb(x + s, y - 4, x + s * 3, -1, 'y', 2); R(x + s * 3 - 2, -5, 5, 1, 'r'); }
  };
  if (o.poles !== 'one') { pole(alx + bx, aly, -1); }
  pole(arx + bx, ary, 1);
  // arms
  for (const [sx, x, y] of [[-12, alx, aly], [11, arx, ary]]) {
    limb(sx + bx, -28, x + bx, y, 'R', 7); limb(sx + bx, -29, x + bx, y - 1, 'r', 6);
    if (!cl) limb(lerp(sx, x, .35) + bx, lerp(-29, y, .35), lerp(sx, x, .5) + bx, lerp(-29, y, .5), 'y', 6);
    R(x + bx - 4, y - 2, 8, 3, 'w'); R(x + bx - 3, y + (y < -29 ? -6 : 1), 6, 5, cl ? 'K' : 'g');
  }
  if (o.thumb) { R(arx + bx - 4, ary - 9, 3, 6, 'K'); R(arx + bx - 4, ary - 9, 1, 5, 'A'); }
  // round tummy; the ski jacket has loud 1980s chevrons
  blob(bx, -23, 16, 13, (x, y) => {
    if (cl) return y > 3 && y < 7 ? (Math.abs(x) < 3 ? 'y' : 'K') : Math.abs(x) < 2 ? 'w' : x > 10 ? 'R' : 'r';
    const v = y - Math.abs(x) * .45 + 4;
    if (y > 10) return 'w';
    if (v > -3 && v <= 0) return 't'; if (v > 0 && v <= 3) return 'y'; if (v > 3 && v <= 5) return 'm';
    return x > 11 ? 'R' : 'r';
  });
  if (!cl) R(bx, -14, 1, 4, 'a');
  // head
  const hy = -42 + (o.nod || 0);
  g.save(); g.translate(hx, hy);
  blob(0, 0, 11, 10, 's');
  // beard with curls
  blob(0, 9, 13, 10, (x, y) => (y > 5 && (x + 20 | 0) % 5 === 0) || (x > 9) ? 'i' : 'w', -4, 10);
  R(-13, 0, 4, 9, 'w'); R(9, 0, 4, 9, 'w'); R(-8, 18, 5, 2, 'w'); R(3, 18, 5, 2, 'w'); R(-2, 19, 4, 2, 'w');
  // face
  const m = o.face || 'open', ex = -5 + lk * 2, ex2 = 4 + lk * 2;
  if (m === 'happy') for (const x of [ex - 2, ex2 - 1]) { R(x, -1, 1, 2, 'K'); R(x + 1, -2, 2, 1, 'K'); R(x + 3, -1, 1, 2, 'K'); }
  else if (m === 'blink') { R(ex - 1, 0, 3, 1, 'K'); R(ex2 - 1, 0, 3, 1, 'K'); }
  else if (m === 'x') for (const x of [ex - 1, ex2 - 1]) { R(x, -2, 1, 1, 'K'); R(x + 2, -2, 1, 1, 'K'); R(x + 1, -1, 1, 1, 'K'); R(x, 0, 1, 1, 'K'); R(x + 2, 0, 1, 1, 'K'); }
  else { const e = m === 'wow' ? 4 : 3; R(ex, -2, 2, e, 'K'); R(ex2, -2, 2, e, 'K'); R(ex, -2, 1, 1, 'w'); R(ex2, -2, 1, 1, 'w'); }
  const br = m === 'wow' || m === 'happy' ? -5 : -4;
  if (cl) { R(ex - 2, br, 4, 1, 'w'); R(ex2 - 1, br, 4, 1, 'w'); }
  R(-9 + lk, 1, 3, 2, 'f'); R(6 + lk, 1, 3, 2, 'f');
  if (o.talk || m === 'happy' || m === 'wow') { R(-3 + lk, 7, 6, 4, 'R'); R(-2 + lk, 9, 4, 2, 'f'); } else R(-2 + lk, 7, 4, 1, 'I');
  R(-8 + lk, 4, 7, 3, 'w'); R(1 + lk, 4, 7, 3, 'w'); R(-10 + lk, 3, 3, 2, 'w'); R(7 + lk, 3, 3, 2, 'w'); R(-8 + lk, 7, 5, 1, 'i'); R(3 + lk, 7, 5, 1, 'i');
  R(-2 + lk, 0, 5, 4, 'r'); R(-1 + lk, 0, 2, 1, 'f');
  if (cl) {
    for (let j = 0; j < 11; j++) R(-10 + j * .8 + j * j * .05, -8 - j, 20 - j * 1.7, 1, j < 3 ? 'R' : 'r');
    blob(5, -19, 3, 3, 'w'); R(-12, -9, 24, 5, 'w'); R(-11, -5, 22, 1, 'i');
  } else {
    // one slightly ridiculous helmet: racing stripes, goggles, antlers and a pompom on a spring
    const w = ro(Math.sin(o.wob || 0) * 2);
    for (const s of [-1, 1]) {
      limb(s * 9, -13, s * 14, -21, 'c', 2); limb(s * 12, -17, s * 18, -18, 'c', 2); limb(s * 13, -20, s * 11, -25, 'c', 2);
    }
    R(0 + ro(w * .3), -19, 1, 1, 'a'); R(-1 + ro(w * .5), -20, 3, 1, 'a'); R(0 + ro(w * .7), -21, 1, 1, 'a'); blob(w, -24, 3, 3, 'w');
    blob(0, -5, 13, 13, (x) => Math.abs(x) < 3 ? 'y' : Math.abs(x) < 5 ? 'w' : x > 9 ? 'G' : 'g', -13, 0);
    R(-14, -5, 3, 7, 'G'); R(11, -5, 3, 7, 'G');
    R(-12, -11, 24, 8, 'k'); R(-11, -10, 22, 6, 'o'); R(-11, -10, 22, 2, 'y'); R(-8, -9, 3, 3, 'w'); R(-4, -8, 1, 2, 'w'); R(4, -6, 5, 1, 'r');
  }
  g.restore();
}

/* ================= ELVES ================= */
const ELVES = [
  { c: 'g', d: 'G', hat: 'r', hd: 'R', hair: 'o' },
  { c: 'r', d: 'R', hat: 'g', hd: 'G', hair: 'B' },
  { c: 't', d: 'T', hat: 'y', hd: 'o', hair: 'r' },
  { c: 'v', d: 'V', hat: 'l', hd: 'g', hair: 'y' },
  { c: 'y', d: 'o', hat: 't', hd: 'T', hair: 'K' }
];
function elf(k, o = {}) {
  const e = ELVES[k % 5], [alx, aly, arx, ary] = o.arms || [-8, -7, 7, -7], st = o.step || 0, sL = Math.max(0, st), sR = Math.max(0, -st);
  R(-5, -7 - sL, 3, 5, 'w'); R(2, -7 - sR, 3, 5, 'w'); for (const y of [-6, -4]) { R(-5, y - sL, 3, 1, 'r'); R(2, y - sR, 3, 1, 'r'); }
  R(-6, -2 - sL, 5, 2, e.d); R(1, -2 - sR, 5, 2, e.d); R(-7, -4 - sL, 1, 2, e.d); R(6, -4 - sR, 1, 2, e.d);
  limb(-4, -13, alx, aly, e.d, 3); limb(4, -13, arx, ary, e.d, 3); R(alx - 1, aly - 1, 3, 3, 'w'); R(arx - 1, ary - 1, 3, 3, 'w');
  R(-5, -15, 10, 8, e.c); R(-6, -8, 12, 2, e.c); for (let x = -6; x < 6; x += 3) R(x, -6, 2, 1, e.c);
  R(-5, -10, 10, 1, 'k'); R(-1, -11, 2, 3, 'y'); R(-4, -15, 8, 1, 'w'); R(-1, -14, 2, 1, 'w');
  const hy = o.nod || 0;
  g.save(); g.translate(0, hy);
  R(-10, -23, 3, 3, 's'); R(-12, -24, 2, 2, 's'); R(7, -23, 3, 3, 's'); R(10, -24, 2, 2, 's'); R(-9, -21, 2, 1, 'S'); R(7, -21, 2, 1, 'S');
  if (o.back) blob(0, -20, 8, 6, e.hair); else {
    blob(0, -20, 8, 6, 's');
    R(-7, -25, 3, 3, e.hair); R(4, -25, 3, 3, e.hair); R(-4, -25, 8, 2, e.hair);
    const lk = o.look || 0, f = o.face || 'open';
    if (f === 'happy') for (const x of [-5 + lk, 2 + lk]) { R(x, -21, 1, 1, 'K'); R(x + 1, -22, 1, 1, 'K'); R(x + 2, -21, 1, 1, 'K'); }
    else if (f === 'x') for (const x of [-5 + lk, 2 + lk]) { R(x, -22, 1, 1, 'K'); R(x + 2, -22, 1, 1, 'K'); R(x + 1, -21, 1, 1, 'K'); R(x, -20, 1, 1, 'K'); R(x + 2, -20, 1, 1, 'K'); }
    else if (f === 'blink') { R(-4 + lk, -20, 2, 1, 'K'); R(2 + lk, -20, 2, 1, 'K'); }
    else { R(-4 + lk, -22, 2, 3, 'K'); R(2 + lk, -22, 2, 3, 'K'); R(-4 + lk, -22, 1, 1, 'w'); R(2 + lk, -22, 1, 1, 'w'); }
    R(-6 + lk, -19, 2, 1, 'f'); R(4 + lk, -19, 2, 1, 'f'); R(-1 + lk, -19, 2, 1, 'S');
    if (f === 'happy' || f === 'wow') { R(-2 + lk, -17, 4, 2, 'R'); } else R(-1 + lk, -17, 2, 1, 'R');
  }
  const fl = o.flop === undefined ? 1 : o.flop;
  for (let j = 0; j < 10; j++) R(-7 + j * .75 + fl * j * j * .06, -27 - j, 14 - j * 1.35, 1, j > 6 ? e.hd : e.hat);
  R(-8, -27, 16, 3, 'w'); R(-8, -25, 16, 1, 'i');
  const tx = ro(1 + fl * 6); R(tx - 1, -39, 3, 3, 'y'); R(tx, -37, 1, 1, 'o');
  g.restore();
}

/* ================= FRIENDS ON THE SLOPE ================= */
function reindeer(t, o = {}) {
  const wv = o.wave ? ro(Math.sin(t * 11) * 3) : 0, bl = (t % 3) < .12;
  R(-9, -8, 6, 8, 'b'); R(3, -8, 6, 8, 'b'); R(-9, -2, 6, 2, 'C'); R(3, -2, 6, 2, 'C');
  blob(0, -14, 11, 9, 'b'); blob(0, -12, 6, 6, 'c');
  limb(-9, -17, -11, -9, 'b', 4); R(-13, -9, 4, 3, 'C');
  if (o.wave) { limb(9, -17, 15 + wv * .5, -28, 'b', 4); R(13 + wv, -32, 4, 4, 'C'); } else { limb(9, -17, 10, -9, 'b', 4); R(9, -9, 4, 3, 'C'); }
  R(-8, -23, 16, 4, 'g'); R(-8, -20, 16, 1, 'G'); R(3, -20, 4, 7, 'g'); R(3, -15, 4, 1, 'w');
  for (const s of [-1, 1]) { limb(s * 5, -38, s * 9, -47, 'B', 2); limb(s * 7, -43, s * 13, -46, 'B', 2); limb(s * 9, -47, s * 7, -51, 'B', 2); limb(s * 8, -36, s * 13, -37, 'b', 3); }
  blob(0, -32, 9, 8, 'b'); blob(0, -27, 8, 5, 'c');
  if (bl) { R(-6, -33, 3, 1, 'K'); R(3, -33, 3, 1, 'K'); } else { R(-6, -35, 3, 4, 'w'); R(3, -35, 3, 4, 'w'); R(-5, -34, 2, 3, 'K'); R(3, -34, 2, 3, 'K'); }
  blob(0, -28, 3, 2, 'r'); R(-2, -30, 2, 1, 'f'); R(-3, -24, 1, 1, 'B'); R(-2, -23, 4, 1, 'B'); R(2, -24, 1, 1, 'B');
}
function snowman(t, o = {}) {
  const b = ro(Math.sin(t * 3)), sh = (x, y) => x + y * .6 > 8 ? 'I' : x + y * .6 > 4 ? 'i' : 'w';
  blob(0, -9, 13, 9, sh); blob(0, -22, 9, 7, sh);
  limb(-8, -23, o.sign ? -12 : -17, o.sign ? -36 : -28 + b, 'B', 2); limb(8, -23, o.sign ? 12 : 17, o.sign ? -36 : -28 - b, 'B', 2);
  R(-1, -23, 2, 2, 'k'); R(-1, -18, 2, 2, 'k'); R(-1, -11, 2, 2, 'k');
  if (!o.headless) {
    g.save(); g.translate(o.sign ? 0 : b, 0);
    blob(0, -34, 8, 7, sh);
    R(-4, -36, 2, 2, 'k'); R(3, -36, 2, 2, 'k'); R(0, -34, 6, 2, 'o'); R(6, -34, 1, 1, 'o'); R(-4, -31, 1, 1, 'k'); R(-3, -30, 5, 1, 'k'); R(2, -31, 1, 1, 'k');
    if (!o.sign) { R(-9, -41, 18, 2, 'k'); R(-6, -49, 12, 8, 'k'); R(-6, -43, 12, 2, 'r'); R(-4, -48, 1, 4, 'A'); }
    else { R(-7, -41, 14, 3, 'r'); R(-5, -43, 10, 2, 'r'); blob(0, -45, 2, 2, 'w'); }
    g.restore();
  }
  R(-8, -29, 16, 3, 'r'); R(-8, -27, 16, 1, 'R'); R(-7, -26, 4, 8, 'r'); R(-7, -20, 4, 1, 'w');
}
/* the retired villain of every 1990s ski game */
function yeti(t) {
  const s = (t % 4) < 1.2;
  R(-15, -10, 30, 3, 'r'); R(-15, -26, 30, 16, 'w'); for (let x = -15; x < 15; x += 6) R(x, -26, 3, 18, 'r'); R(-15, -8, 2, 8, 'b'); R(13, -8, 2, 8, 'b');
  R(-10, -5, 7, 5, 'I'); R(3, -5, 7, 5, 'I'); blob(0, -15, 12, 10, (x, y) => (x * 3 + y * 5 | 0) % 7 === 0 ? 'u' : 'I');
  blob(0, -29, 10, 9, (x, y) => (x * 3 + y * 5 | 0) % 7 === 0 ? 'u' : 'I'); blob(0, -27, 7, 5, 'U');
  R(-6, -31, 5, 3, 'k'); R(1, -31, 5, 3, 'k'); R(-1, -31, 2, 1, 'k'); R(-5, -30, 1, 1, 'w'); R(2, -30, 1, 1, 'w');
  R(-3, -26, 6, 1, 'w'); R(-3, -25, 1, 1, 'w'); R(2, -25, 1, 1, 'w');
  limb(-10, -18, -14, -12, 'I', 5); limb(10, -18, s ? 8 : 14, s ? -24 : -15, 'I', 5);
  const cx = s ? 4 : 13, cy = s ? -28 : -20; R(cx, cy, 6, 6, 'r'); R(cx + 6, cy + 1, 2, 3, 'r'); R(cx, cy, 6, 1, 'w');
}
function sign(text, x, y, c = 'c', stick = 14) {
  const lines = [].concat(text), w = Math.max(...lines.map(l => txtW(l))) + 10, h = lines.length * 9 + 5;
  R(x - 2, y - stick, 4, stick, 'k'); R(x - 1, y - stick, 2, stick, 'b');
  x = ro(x - w / 2); y = ro(y - stick - h + 2);
  R(x - 1, y, w + 2, h, 'k'); R(x, y - 1, w, h + 2, 'k');
  R(x, y, w, h, c); R(x, y + h - 2, w, 2, c === 'w' ? 'I' : 'b'); R(x + 1, y + 1, 1, 1, 'k'); R(x + w - 2, y + 1, 1, 1, 'k');
  lines.forEach((l, j) => txt(l, x + w / 2 + .5, y + 3 + j * 9, 'k', { al: 'c' }));
}

/* ================= TREES AND THINGS ================= */
function pineArt(h, w, seed) {
  const r = seeded(seed), tiers = Math.max(3, h / 14 | 0), th = h / (tiers + .4);
  R(-3, -6, 6, 6, 'B'); R(1, -6, 2, 6, 'C');
  for (let k = tiers - 1; k >= 0; k--) {
    const top = -h + k * th * .92, hh = ro(th * 1.45), mw = w * (.4 + .6 * (k + 1) / tiers) / 2;
    for (let y = 0; y < hh; y++) {
      const hw = Math.max(1, ro(1 + mw * y / hh + (y % 4 === 3 ? 1 : 0))), yy = ro(top + y);
      R(-hw, yy, hw * 2, 1, 'G'); R(-hw, yy, ro(hw * .9), 1, 'g'); R(ro(hw * .45), yy, hw - ro(hw * .45), 1, 'D');
      const sn = hw * (1 - y / hh * .75);                              // snow lies on the left and top
      if (y < hh * .62) R(-hw, yy, ro(sn * (1.25 + r() * .3)), 1, 'w');
      if (y > 2 && y < hh * .62) R(-hw + ro(sn * 1.1), yy, 2, 1, 'i');
    }
    for (let x = -ro(mw); x < mw; x += 3) { const yy = ro(top + hh); R(x, yy, 2, 1, x < 0 ? 'g' : 'D'); if (r() < .4) R(x, yy - 1, 2, 1, 'i'); }
  }
}
const PINES = [[46, 32, 11], [58, 38, 23], [36, 26, 37], [70, 44, 51]].map(([h, w, s]) => bake(w + 8, h + 6, w / 2 + 4, h + 3, () => pineArt(h, w, s)));

const PAPER = [['r', 'R', 'w'], ['g', 'G', 'y'], ['v', 'V', 'l'], ['y', 'o', 'r'], ['t', 'T', 'm'], ['m', 'M', 'Y']];
function giftArt(w, h, k) {
  const [a, b, c] = PAPER[k % PAPER.length], x = -w / 2;
  R(x, -h, w, h, a); R(x + w - 3, -h, 3, h, b);
  if (k % 2) for (let y = -h + 6; y < -1; y += 4) for (let j = 2 + (y & 4 ? 2 : 0); j < w - 2; j += 5) R(x + j, y, 1, 1, 'w');
  else for (let j = 3; j < w; j += 5) R(x + j, -h, 1, h, b);
  R(x - 1, -h, w + 2, 4, a); R(x - 1, -h + 4, w + 2, 1, b);
  R(-2, -h, 4, h, c); R(-6, -h - 4, 5, 4, c); R(1, -h - 4, 5, 4, c); R(-4, -h - 3, 2, 2, b); R(2, -h - 3, 2, 2, b); R(-1, -h - 2, 2, 2, c);
}
const GIFTS = [[16, 13], [13, 16], [19, 12], [14, 12], [17, 15], [12, 11]].map(([w, h], k) => bake(w + 6, h + 8, w / 2 + 3, h + 6, () => giftArt(w, h, k)));
const CANE = bake(20, 36, 10, 34, () => {
  const p = []; for (let y = 0; y < 22; y++) p.push([-4, -y - 2]);
  for (let a = 0; a <= 12; a++) p.push([1 - Math.cos(a / 12 * Math.PI) * 5, -24 - Math.sin(a / 12 * Math.PI) * 6]);
  for (let y = 0; y < 3; y++) p.push([6, -24 + y]);
  p.forEach(([x, y], j) => R(x - 2, y - 1, 4, 3, (j / 4 | 0) % 2 ? 'r' : 'w'));
  R(-9, -2, 11, 2, 'w'); R(-11, -1, 15, 1, 'i');
});
const ORNAMENT = bake(24, 28, 12, 24, () => { blob(0, -10, 10, 10, (x, y) => Math.abs(y + 1) < 3 ? ((x + 30 | 0) % 4 < 2 ? 'y' : 'w') : x + y > 8 ? 'M' : 'm'); R(-6, -17, 3, 3, 'w'); R(-3, -22, 6, 3, 'y'); R(-1, -24, 2, 2, 'o'); });
const COOKIE = bake(14, 16, 7, 14, () => { blob(0, -10, 4, 4, 'c'); R(-6, -7, 12, 3, 'c'); R(-3, -5, 6, 3, 'c'); R(-4, -3, 3, 3, 'c'); R(1, -3, 3, 3, 'c'); R(-2, -11, 1, 1, 'k'); R(1, -11, 1, 1, 'k'); R(-1, -9, 2, 1, 'w'); R(0, -6, 1, 1, 'r'); R(0, -4, 1, 1, 'r'); R(-6, -6, 1, 1, 'w'); R(5, -6, 1, 1, 'w'); }, 'B');

/* a decorated Christmas tree with twinkling lights */
const XTREE = bake(70, 104, 35, 100, () => { pineArt(92, 60, 77); R(-8, -7, 16, 7, 'r'); R(-8, -7, 16, 2, 'y'); });
function xmasTree(x, y, t) {
  put(XTREE, x, y);
  for (let k = 0; k < 6; k++) {
    const yy = -18 - k * 12, hw = 25 - k * 3.9;
    for (let j = -hw; j <= hw; j += 7) {
      const on = (t * 2.4 + j + k * 1.7 | 0) % 3, c = ['r', 'y', 't', 'm', 'l'][Math.abs(ro(j) + k * 2) % 5], py = yy + (1 - (j / hw) ** 2) * 5;
      R(x + j, y + py, 2, 2, on ? c : 'D'); if (on === 1) R(x + j, y + py, 1, 1, 'w');
    }
  }
  for (const [ox, oy, c] of [[-14, -20, 'r'], [10, -26, 'y'], [-6, -40, 'm'], [12, -44, 't'], [-10, -58, 'y'], [3, -68, 'r'], [2, -12, 't']]) { R(x + ox, y + oy, 4, 4, 'k'); R(x + ox, y + oy, 3, 3, c); R(x + ox, y + oy, 1, 1, 'w'); }
  const s = (t * 3 | 0) % 2, sy = y - 97;
  R(x - 1, sy - 6 - s, 2, 13 + s, 'y'); R(x - 6 - s, sy - 1, 12 + s * 2, 2, 'y'); R(x - 3, sy - 3, 6, 6, 'y'); R(x - 1, sy - 2, 2, 3, 'w');
}

/* ================= THE BIG ONE ================= */
const BIG_BOX = bake(84, 62, 42, 54, () => {
  R(-34, -44, 68, 44, 'u'); R(26, -44, 8, 44, 'U'); R(-34, -4, 68, 4, 'U');
  const fl = (x, y) => { R(x - 2, y, 5, 1, 'w'); R(x, y - 2, 1, 5, 'w'); R(x - 1, y - 1, 1, 1, 'i'); R(x + 1, y + 1, 1, 1, 'i'); };
  for (const [x, y] of [[-26, -36], [-14, -28], [-27, -20], [-15, -11], [-28, -7], [14, -36], [25, -28], [13, -20], [26, -12], [15, -7]]) fl(x, y);
  R(-6, -44, 12, 44, 'r'); R(-6, -44, 2, 44, 'f'); R(4, -44, 2, 44, 'R'); R(-34, -25, 68, 8, 'r'); R(-34, -25, 68, 1, 'f'); R(-34, -18, 68, 1, 'R');
  R(9, -33, 26, 13, 'Y'); R(7, -29, 2, 5, 'Y'); R(9, -28, 1, 2, 'k'); R(9, -21, 26, 1, 'c'); txt('NINI', 12, -30, 'R');
});
const BIG_LID = bake(96, 44, 48, 40, () => {
  R(-38, -12, 76, 12, 'u'); R(-38, -12, 76, 2, 'I'); R(-38, -3, 76, 3, 'U'); R(-7, -12, 14, 12, 'r'); R(-7, -12, 2, 12, 'f');
  for (const s of [-1, 1]) {
    blob(s * 13, -21, 12, 9, 'r'); blob(s * 14, -20, 6, 4, 'R'); limb(s * 4, -15, s * 20, -12, 'r', 4);
    R(s * 13 - 6, -28, 10, 1, 'f');
  }
  R(-5, -25, 10, 13, 'r'); R(-5, -25, 10, 2, 'f'); R(-5, -14, 10, 2, 'R');
});
/* the surprise inside: long skinny cross-country skis, bindings and tall poles */
const XC_SKIS = bake(70, 92, 35, 88, () => {
  for (const s of [-1, 1]) {
    limb(s * 24, -2, s * 14, -78, 'A', 2); R(s * 24 - 4, -10, 8, 2, 'r'); R(s * 14 - 2, -84, 4, 9, 'k'); R(s * 14 - 1, -83, 2, 7, 'm');
  }
  for (const s of [-1, 1]) {
    const x0 = s * 9, x1 = -s * 9;
    limb(x0, -2, x1, -76, s < 0 ? 'T' : 'M', 6); limb(x0, -2, x1, -76, s < 0 ? 't' : 'm', 4);
    limb(x1, -76, x1 - s, -84, 'y', 4); limb(lerp(x0, x1, .15), -13, lerp(x0, x1, .22), -18, 'w', 4); limb(lerp(x0, x1, .72), -55, lerp(x0, x1, .8), -61, 'w', 4);
    R(lerp(x0, x1, .4) - 4, -34, 8, 6, 'k'); R(lerp(x0, x1, .4) - 3, -33, 6, 2, 'a');
  }
});

/* ================= DIALOGUE PORTRAITS (48x48) ================= */
function portrait(who, x, y, t, talk) {
  g.save(); g.beginPath(); g.rect(x, y, 48, 48); g.clip(); g.translate(x, y);
  const blink = (t % 3.1) < .13;
  R(0, 0, 48, 48, who === 'santa' ? 'G' : who === 'nini' ? 'U' : who === 'tag' ? 'R' : 'V');
  for (let a = 0; a < 48; a += 8) for (let b = 0; b < 48; b += 8) R(a + (b & 8 ? 4 : 0), b + 2, 2, 2, who === 'santa' ? 'g' : who === 'nini' ? 'u' : who === 'tag' ? 'r' : 'v');
  if (who === 'santa') santaPort(t, talk, blink);
  else if (who === 'nini') niniPort(t, talk, blink);
  else if (who === 'tag') {
    const b = ro(Math.sin(t * 4));
    limb(24, 0, 24, 10 + b, 'y', 1); R(6, 11 + b, 36, 28, 'k'); R(7, 12 + b, 34, 26, 'Y'); R(7, 36 + b, 34, 2, 'c'); blob(24, 15 + b, 2, 1, 'k');
    txt('♥', 24, 20 + b, 'r', { sc: 2, al: 'c' });
  } else actor(24, 52, () => elf(who, { face: talk ? 'wow' : 'happy' }));
  g.restore();
}
function niniPort(t, talk, blink, wow) {
  const s = Math.sin(t * 1.8);
  blob(24, 21, 20, 19, 'K');
  // jacket
  blob(24, 50, 20, 9, 'm'); R(4, 46, 40, 2, 'M'); R(18, 38, 12, 6, 'S'); R(14, 42, 20, 5, 'w'); R(16, 45, 16, 2, 'i'); R(23, 44, 2, 6, 'y');
  // long locks: black roots, platinum ends
  for (const d of [-1, 1]) for (let y = 14; y < 48; y++) {
    const k = (y - 14) / 34, wv = ro(Math.sin(y * .33 + t * 2) * 1.2 * k + s * k), c = 24 + d * (17 + k * 1) + wv;
    for (let j = -6; j < 6; j++) {
      const edge = 30 + ((j * 5 + 30) % 7) - (Math.abs(j) % 3);
      R(c + j, y, 1, 1, y > edge ? ((j + 20 + (y >> 2)) % 5 === 0 ? 'q' : (j + 21 + (y >> 2)) % 5 === 0 ? 'w' : 'p') : (j === -2 || j === 3) && y % 11 > 2 ? 'h' : 'K');
    }
  }
  // face
  blob(24, 27, 12, 14, 's', -12, 14); blob(24, 38, 7, 3, 's'); R(20, 41, 8, 1, 'S');
  for (let j = 0; j < 12; j++) { R(12, 17 + j * .8, 11 - j, 1, 'K'); R(26 + j * .8, 17 + j * .6, 11 - j * .8, 1, 'K'); }
  R(11, 18, 2, 16, 'K'); R(35, 18, 2, 16, 'K');
  // goggles pushed up on her head
  R(5, 10, 38, 4, 'M'); R(9, 7, 30, 11, 'k'); R(10, 8, 28, 9, 'm'); R(12, 9, 24, 6, 't'); R(12, 13, 24, 2, 'T'); R(22, 15, 4, 2, 'K'); R(14, 9, 4, 3, 'w'); R(19, 9, 1, 3, 'w'); R(31, 10, 3, 1, 'w');
  blob(24, 4, 11, 3, 'K'); R(17, 3, 9, 1, 'h'); R(14, 5, 5, 1, 'h');
  // eyes, brows, nose, mouth
  if (blink) { R(15, 28, 6, 1, 'K'); R(28, 28, 6, 1, 'K'); }
  else for (const x of [15, 28]) { R(x, 25, 5, 6, 'K'); R(x + (x < 20 ? -1 : 5), 25, 1, 2, 'K'); R(x + 1, 26, 2, 2, 'w'); R(x + 3, 29, 1, 1, 'w'); R(x + 1, 30, 3, 1, 'B'); }
  R(15, wow ? 20 : 22, 5, 1, 'K'); R(28, wow ? 20 : 22, 5, 1, 'K');
  R(13, 32, 4, 2, 'f'); R(31, 32, 4, 2, 'f'); R(23, 31, 2, 1, 'S');
  if (wow || (talk && (t * 9 | 0) % 2)) { R(21, 34, 6, 4, 'R'); R(22, 36, 4, 2, 'f'); }
  else { R(19, 34, 1, 1, 'R'); R(20, 35, 8, 1, 'R'); R(28, 34, 1, 1, 'R'); R(22, 36, 4, 1, 'r'); }
}
function santaPort(t, talk, blink) {
  blob(24, 50, 24, 9, 'r'); R(0, 45, 48, 2, 'y'); R(0, 47, 48, 2, 't');
  for (const s of [-1, 1]) { limb(24 + s * 14, 10, 24 + s * 20, 1, 'c', 3); limb(24 + s * 17, 6, 24 + s * 23, 6, 'c', 2); }
  blob(24, 25, 15, 13, 's');
  blob(24, 14, 18, 14, (x) => Math.abs(x) < 4 ? 'y' : Math.abs(x) < 6 ? 'w' : x > 12 ? 'G' : 'g', -14, 3);
  R(5, 14, 4, 12, 'G'); R(39, 14, 4, 12, 'G');
  R(7, 7, 34, 12, 'k'); R(8, 8, 32, 10, 'o'); R(8, 8, 32, 4, 'y'); R(12, 9, 5, 5, 'w'); R(19, 9, 2, 5, 'w'); R(30, 15, 7, 1, 'r');
  blob(24, 36, 18, 13, (x, y) => (Math.sin(x * .9) * 2 + y) % 5 > 3.4 ? 'i' : 'w', -2, 13); R(6, 24, 5, 14, 'w'); R(37, 24, 5, 14, 'w');
  if (blink) { R(14, 25, 6, 1, 'K'); R(28, 25, 6, 1, 'K'); } else for (const x of [15, 29]) { R(x, 23, 4, 5, 'K'); R(x + 1, 23, 2, 2, 'w'); }
  R(13, 20, 7, 2, 'w'); R(28, 20, 7, 2, 'w'); R(11, 28, 4, 3, 'f'); R(33, 28, 4, 3, 'f');
  const op = talk && (t * 9 | 0) % 2;
  if (op) { R(19, 35, 10, 6, 'R'); R(21, 38, 6, 3, 'f'); } else R(20, 36, 8, 2, 'R');
  R(10, 32, 13, 4, 'w'); R(25, 32, 13, 4, 'w'); R(7, 30, 5, 4, 'w'); R(36, 30, 5, 4, 'w'); R(11, 36, 9, 1, 'I'); R(28, 36, 9, 1, 'I');
  blob(24, 29, 4, 3, 'r'); R(21, 27, 3, 2, 'f');
}

/* ================= SCENERY HELPERS ================= */
function nightSky(h, stars = 60, seed = 5) {
  const cols = ['N', '#141a48', 'n', '#20306a', 'U'], b = h / cols.length;
  cols.forEach((c, j) => { R(0, ro(j * b), W, Math.ceil(b) + 1, c); if (j) { for (let y = 0; y < 4; y++) for (let x = (y % 2) * (y > 1 ? 2 : 1); x < W; x += y < 2 ? 2 : 4) R(x, ro(j * b) + (y < 2 ? -1 - y + 2 : -y), 1, 1, y < 2 ? cols[j] : c); } });
  const r = seeded(seed); for (let j = 0; j < stars; j++) R(r() * W, r() * h * .75, 1, 1, r() < .3 ? 'w' : 'u');
}
function moon(x, y, r) { blob(x, y, r, r, 'Y'); blob(x - 1, y, r - 2, r - 2, 'Y'); R(x - r * .4, y - 3, 3, 2, 'y'); R(x + 2, y + 2, 4, 3, 'y'); R(x - 2, y + r * .5, 2, 1, 'y'); }
function peak(px, py, base, sl, sr, L, Rr, seed) {
  const r = seeded(seed); let zz = 0;
  for (let y = py; y < base; y++) {
    const d = y - py, a = ro(d * sl + r() * 1.5), b = ro(d * sr + r() * 1.5); zz += r() < .5 ? -1 : 1; zz = clamp(zz, -4 - d * .1, 3 + d * .1);
    R(px - a, y, a + b + 1, 1, L); R(px + zz, y, b - zz + 1, 1, Rr);
    const sn = (base - py) * .42 + Math.sin(d * 1.3) * 2;
    if (d < sn) { R(px - a, y, a + zz, 1, 'w'); R(px + zz, y, b - zz + 1, 1, 'I'); }
    else if (d < sn + 9) for (let x = px - a; x < px + b; x += 5 + (r() * 5 | 0)) R(x, y, 3 - ((d - sn) / 4 | 0), 1, x < px + zz ? 'i' : 'I');
  }
}
function twinkle(t, h, n = 9) { const r = seeded(99); for (let j = 0; j < n; j++) { const x = r() * W | 0, y = r() * h * .7 | 0, f = (t * 1.5 + j * 1.3) % 4; if (f < .4) { R(x - 1, y, 3, 1, 'w'); R(x, y - 1, 1, 3, 'w'); } else if (f < .8) R(x, y, 1, 1, 'w'); } }
