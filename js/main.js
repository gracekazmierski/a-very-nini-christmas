'use strict';
/* ------------------------------------------------------------------
   main.js - the loop, input, screen scaling and scene changes.
   ------------------------------------------------------------------ */
const mouse = { x: -99, y: -99 };
const input = { l: false, r: false, touch: false };
let wantHand = false, clock = 0;

const SCENES = { boot: Boot, ski: Ski, village: Village, workshop: Workshop, card: Card };
let scene = null, trans = null;

/* iris wipe, the way all good cartridges did it */
function go(name, cx = W / 2, cy = H / 2) {
  if (trans) return;
  trans = { name, cx, cy, t: 0, out: true };
}
function iris(cx, cy, r) {
  g.fillStyle = P.N;
  for (let y = 0; y < H; y += 2) {
    const d = r * r - (y - cy) ** 2, hw = d > 0 ? ro(Math.sqrt(d) / 2) * 2 : 0;
    if (!hw) g.fillRect(0, y, W, 2);
    else { if (cx - hw > 0) g.fillRect(0, y, ro(cx - hw), 2); if (cx + hw < W) g.fillRect(ro(cx + hw), y, W - ro(cx + hw), 2); }
  }
}

const muteBtn = { x: 372, y: 11 };
function drawMute() {
  const { x, y } = muteBtn, hov = Math.abs(mouse.x - x) < 9 && Math.abs(mouse.y - y) < 9;
  if (hov) wantHand = true;
  R(x - 8, y - 7, 16, 14, 'k'); R(x - 7, y - 8, 14, 16, 'k'); R(x - 7, y - 7, 14, 14, hov ? 'y' : 'U');
  const c = hov ? 'k' : 'w';
  R(x - 5, y - 1, 2, 3, c); R(x - 3, y - 2, 1, 5, c); R(x - 2, y - 3, 1, 7, c); R(x - 1, y - 4, 1, 9, c);
  if (AU.muted) for (let j = 0; j < 4; j++) { R(x + 2 + j, y - 1 + j - 1, 1, 1, 'r'); R(x + 5 - j, y - 1 + j - 1, 1, 1, 'r'); }
  else { R(x + 1, y - 1, 1, 3, c); R(x + 3, y - 3, 1, 7, c); R(x + 5, y - 5, 1, 11, c); }
}

function step(dt) {
  clock += dt; wantHand = false;
  if (trans) {
    trans.t += dt;
    if (trans.out && trans.t > .62) {
      trans.out = false; trans.t = 0;
      scene = SCENES[trans.name]; scene.enter();
      trans.cx = scene.irisX || W / 2; trans.cy = scene.irisY || H / 2;
    } else if (!trans.out && trans.t > .7) trans = null;
  }
  scene.update(dt);
  g = screenG;
  scene.draw(dt);
  if (trans) {
    const k = trans.out ? 1 - trans.t / .55 : trans.t / .65;
    iris(trans.cx, trans.cy, Math.max(0, k) ** 1.4 * 240);
  }
  if (scene !== Boot) drawMute();
  screenCv.style.cursor = wantHand ? 'pointer' : 'default';
}

let last = 0;
function frameLoop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now;
  step(dt);
  requestAnimationFrame(frameLoop);
}

/* ---------- keyboard ---------- */
const LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], GO = ['Space', 'Enter', 'NumpadEnter'];
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (LEFT.includes(e.code)) input.l = true;
  if (RIGHT.includes(e.code)) input.r = true;
  if (e.repeat) return;
  AU.init();
  if (e.code === 'KeyM') return AU.toggle();
  if (!trans && scene.key) scene.key(GO.includes(e.code) ? 'go' : LEFT.includes(e.code) ? 'left' : RIGHT.includes(e.code) ? 'right' : 'any');
});
addEventListener('keyup', e => { if (LEFT.includes(e.code)) input.l = false; if (RIGHT.includes(e.code)) input.r = false; });
addEventListener('blur', () => { input.l = input.r = false; fingers.clear(); });

/* ---------- mouse and touch: hold the left or right side to steer ---------- */
const fingers = new Map();
function toGame(e) { const b = screenCv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }
function steer() { input.l = input.r = false; for (const s of fingers.values()) s < 0 ? input.l = true : input.r = true; }
addEventListener('pointerdown', e => {
  AU.init();
  if (e.pointerType === 'touch') input.touch = true;
  const [x, y] = toGame(e); mouse.x = x; mouse.y = y;
  if (Math.abs(x - muteBtn.x) < 12 && Math.abs(y - muteBtn.y) < 12) return AU.toggle();
  if (trans) return;
  const side = x < W / 2 ? -1 : 1;
  fingers.set(e.pointerId, side); steer();
  if (scene.click) scene.click(x, y);
  if (scene.key && scene.sides) scene.key(side < 0 ? 'left' : 'right');
});
addEventListener('pointermove', e => {
  [mouse.x, mouse.y] = toGame(e);
  if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, mouse.x < W / 2 ? -1 : 1); steer(); }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId)) steer(); if (e.pointerType === 'touch') mouse.x = mouse.y = -99; });
addEventListener('contextmenu', e => { if (input.touch) e.preventDefault(); });
document.addEventListener('visibilitychange', () => AU.pause(document.hidden));

/* ---------- scaling: whole pixels whenever that does not waste much screen ---------- */
function fit() {
  const dpr = devicePixelRatio || 1, m = innerWidth < 700 || innerHeight < 420 ? 0 : 28;
  const raw = Math.min((innerWidth - m) * dpr / W, (innerHeight - m) * dpr / H), whole = Math.floor(raw);
  const s = (whole >= 1 && whole / raw > .8 ? whole : raw) / dpr;
  screenCv.style.width = W * s + 'px'; screenCv.style.height = H * s + 'px';
}
addEventListener('resize', fit); fit();

scene = Boot; Boot.enter();
requestAnimationFrame(frameLoop);
