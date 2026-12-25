'use strict';
/* ------------------------------------------------------------------
   audio.js - a little chiptune synth. All tunes are original and
   written out below, one token per eighth note ( - holds, . rests ).
   ------------------------------------------------------------------ */
const AU = (() => {
  let ctx, master, music, fx, noiseBuf, pulse;
  let muted = false;
  try { muted = localStorage.getItem('nini-muted') === '1'; } catch (e) { }

  const SONGS = {
    ski: {
      bpm: 158, chords: 'G C G D G C D G Em C G D Em C D D', bells: 1,
      lead: `D5 . B4 D5 G5 . D5 .    E5 . C5 E5 G5 - E5 .    D5 . B4 D5 G5 . B5 .    A5 - F#5 . D5 - - .
             D5 . B4 D5 G5 . D5 .    E5 . G5 . C6 - B5 A5    F#5 . A5 . D5 E5 F#5 .  G5 . D5 . G5 - - .
             B5 . G5 . E5 . G5 .     C6 - B5 . G5 - - .      B5 . A5 G5 D5 . G5 .    A5 - - . F#5 . A5 .
             B5 . G5 . E5 . G5 .     C6 . D6 . E6 - C6 .     D6 . C6 B5 A5 . F#5 .   D5 E5 F#5 A5 D6 - . .`
    },
    cozy: {
      bpm: 96, soft: 1, chords: 'F Dm Bb C F Dm Gm C', arp: 1,
      lead: `A5 - - G5 F5 - C5 -     D5 - F5 - A5 - - .      Bb5 - A5 - G5 - F5 -    G5 - - - . . C5 .
             A5 - - Bb5 C6 - A5 -    F5 - D5 - F5 - - .      G5 - Bb5 - A5 - G5 -    E5 - - - C5 - - .`
    },
    dance: {
      bpm: 132, chords: 'C F C G C F G C Am F C G Am F G G', bells: 1, drums: 1,
      lead: `G4 . C5 . E5 . C5 E5    F5 . A5 . F5 - . .      E5 . G5 . E5 . C5 .     D5 D5 . D5 D5 . G4 .
             G4 . C5 . E5 . G5 .     A5 . F5 A5 C6 - A5 .    G5 . F5 . D5 . B4 .     C5 . C5 . C5 - . .
             A5 . E5 . A5 . B5 .     C6 - A5 . F5 - . .      G5 . E5 . C5 . E5 .     G5 G5 . G5 G5 . F5 .
             E5 . A5 . C6 . A5 .     F5 . A5 . C6 - D6 .     B5 . G5 . A5 . B5 .     G5 A5 B5 C6 D6 . G4 .`
    },
    finale: {
      bpm: 152, chords: 'D G D A D G A D Bm G D A Bm G A D', bells: 1, drums: 1, harm: 1, arp: 1,
      lead: `A4 . D5 . F#5 . A5 .    B5 - A5 . G5 - . .      F#5 . A5 . D6 . A5 .    E5 E5 . E5 A5 . A4 .
             A4 . D5 . F#5 . A5 .    B5 . G5 B5 D6 - B5 .    C#6 . B5 . A5 . E5 .    D5 . F#5 . D5 - . .
             D6 . B5 . F#5 . B5 .    D6 - B5 . G5 - . .      A5 . F#5 . D5 . F#5 .   E5 . A5 . C#6 - . .
             D6 . B5 . D6 . F#6 .    G6 - D6 . B5 - . .      C#6 . D6 . E6 . C#6 .   D6 . A5 . D6 - . .`
    }
  };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { let s = SEMI[n[0]], j = 1; if (n[1] === '#') { s++; j++; } if (n[1] === 'b') { s--; j++; } return s + 12 * (+n.slice(j) + 1); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  for (const s of Object.values(SONGS)) {
    s.tok = s.lead.trim().split(/\s+/);
    s.ch = s.chords.split(' ').map(c => { const min = c.endsWith('m'), r = midi((min ? c.slice(0, -1) : c) + '3'); return [r, r + (min ? 3 : 4), r + 7]; });
  }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ctx.destination);
    music = ctx.createGain(); music.gain.value = .55; music.connect(master);
    fx = ctx.createGain(); fx.gain.value = .8; fx.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); let v = 0;
    for (let j = 0; j < d.length; j++) { if (j % 3 === 0) v = Math.random() * 2 - 1; d[j] = v; }
    const n = 24, re = new Float32Array(n), im = new Float32Array(n);     // 25% pulse, like an NES
    for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(Math.PI * k * .25);
    pulse = ctx.createPeriodicWave(re, im);
    setInterval(tick, 25);
    if (want) api.play(want);
  }
  function tone(f, t, len, vol, type = 'pulse', to, out) {
    if (!ctx) return;
    const o = ctx.createOscillator(), a = ctx.createGain();
    if (type === 'pulse') o.setPeriodicWave(pulse); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    a.gain.setValueAtTime(vol, t); a.gain.setValueAtTime(vol, t + len * .5); a.gain.linearRampToValueAtTime(0, t + len);
    o.connect(a); a.connect(out || fx); o.start(t); o.stop(t + len + .02);
  }
  function noise(t, len, vol, freq = 4000, type = 'highpass', out) {
    if (!ctx) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq;
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f); f.connect(a); a.connect(out || fx); s.start(t, Math.random() * .5); s.stop(t + len + .02);
  }

  /* ----- sequencer ----- */
  let want = null, song = null, step = 0, next = 0, rate = 1;
  function tick() {
    if (!song || ctx.state !== 'running') return;
    if (next < ctx.currentTime - .3) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .13) { const d = 30 / song.bpm / rate; playStep(next, d); next += d; step++; }
  }
  function playStep(t, d) {
    const n = song.tok.length, s = step % n, bar = (s / 8 | 0) % song.ch.length, b = s % 8, ch = song.ch[bar];
    const bend = rate < 1 ? (1 - rate) * 5 : 0;                          // the tape-slowing-down trick
    const tk = song.tok[s];
    if (tk !== '-' && tk !== '.') {
      let len = 1; while (song.tok[(s + len) % n] === '-') len++;
      const m = midi(tk) - bend;
      tone(hz(m), t, d * len * .92, song.soft ? .1 : .16, song.soft ? 'triangle' : 'pulse', 0, music);
      if (song.soft) tone(hz(m + 12), t, d * len * .5, .025, 'square', 0, music);
      if (song.harm) { let hN = m - 3; const pcs = ch.map(x => x % 12); while (!pcs.includes(((ro(hN) % 12) + 12) % 12)) hN--; tone(hz(hN), t, d * len * .85, .08, 'square', 0, music); }
    }
    if (b % 4 === 0) tone(hz((b ? ch[2] - 12 : ch[0] - 12) - bend), t, d * 1.6, .28, 'triangle', 0, music);
    else if (b % 2 === 0 && !song.soft) for (const c of ch) tone(hz(c + 12 - bend), t, d * .5, .032, 'square', 0, music);
    if (song.arp) tone(hz(ch[s % 3] + 24 - bend), t, d * .5, song.soft ? .022 : .035, 'square', 0, music);
    if (song.bells) { noise(t, .05, b % 2 ? .05 : .09, 8000, 'highpass', music); tone(3100 + (b % 2) * 260, t, .04, .012, 'square', 0, music); }
    if (song.drums) { if (b % 4 === 0) tone(150, t, .11, .35, 'triangle', 45, music); if (b % 4 === 2) noise(t, .1, .16, 1800, 'bandpass', music); }
  }

  const seq = (notes, gap, len, vol, type) => { const t = ctx.currentTime; notes.forEach((n, j) => tone(hz(midi(n)), t + j * gap, len, vol, type)); };
  const FX = {
    blip: p => tone(p || 330, ctx.currentTime, .035, .1, 'square'),
    turn: () => noise(ctx.currentTime, .13, .13, 2600, 'bandpass'),
    hit: () => { const t = ctx.currentTime; tone(420, t, .3, .22, 'pulse', 70); noise(t, .35, .3, 900, 'lowpass'); [0, .12, .24].forEach(d => tone(200 - d * 300, t + .3 + d, .08, .12, 'square', 90)); },
    up: () => seq(['G4', 'C5', 'E5'], .06, .09, .12),
    cookie: () => seq(['B5', 'E6'], .07, .12, .13),
    close: () => seq(['E6', 'G6'], .04, .05, .07, 'square'),
    hover: () => tone(660, ctx.currentTime, .04, .07, 'square'),
    enter: () => seq(['C5', 'G5', 'C6', 'E6'], .06, .12, .15),
    start: () => seq(['G4', 'B4', 'D5', 'G5', 'B5', 'G6'], .07, .13, .16),
    wow: () => tone(500, ctx.currentTime, .16, .12, 'square', 1100),
    fall: () => { const t = ctx.currentTime; tone(900, t, .35, .09, 'square', 200); noise(t + .35, .15, .2, 700, 'lowpass'); },
    slide: () => noise(ctx.currentTime, .6, .28, 2200, 'bandpass'),
    door: () => { const t = ctx.currentTime; for (let j = 0; j < 5; j++) tone(110 + j * 14, t + j * .06, .06, .1, 'sawtooth'); },
    arrive: () => seq(['C5', 'E5', 'G5', 'C6', 'G5', 'C6'], .1, .16, .15),
    squeak: () => tone(rnd(900, 1200), ctx.currentTime, .06, .03, 'square', 1500),
    rattle: v => { const t = ctx.currentTime; noise(t, .06, .1 + v * .14, 1500, 'bandpass'); tone(130 + v * 260, t, .06, .12, 'triangle'); },
    roll: v => noise(ctx.currentTime, .07, .05 + v * .12, 1600, 'bandpass'),
    magic: () => seq(['E6', 'G6', 'B6', 'D7'], .05, .09, .06, 'square'),
    pop: () => { const t = ctx.currentTime; tone(160, t, .16, .35, 'triangle', 900); noise(t + .02, .3, .3, 1000, 'highpass'); ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'].forEach((n, j) => tone(hz(midi(n)), t + .08 + j * .05, .16, .11)); },
    fanfare: () => {
      const t = ctx.currentTime, q = .13;
      [['G4', 0, 1], ['G4', 1, 1], ['G4', 2, 1], ['C5', 3, 3], ['E5', 6, 1.5], ['D5', 7.5, 1.5], ['E5', 9, 1], ['G5', 10, 6]].forEach(([n, a, l]) => {
        const m = midi(n); tone(hz(m), t + a * q, l * q * .95, .2); tone(hz(m - 5), t + a * q, l * q * .95, .09, 'square'); tone(hz(m - 12), t + a * q, l * q, .2, 'triangle');
      });
      for (let j = 0; j < 14; j++) noise(t + j * q, .05, .1, 7000);
    },
    cheer: () => { const t = ctx.currentTime; noise(t, .9, .12, 1300, 'bandpass'); for (let j = 0; j < 7; j++) tone(rnd(500, 1000), t + rnd(.4), .22, .035, 'square', rnd(900, 1600)); },
    heart: () => seq(['E5', 'G#5', 'B5', 'E6'], .09, .22, .13, 'triangle')
  };
  const api = {
    init, sfx(n, a) { if (ctx && !document.hidden) FX[n](a); },
    play(n) { want = n; if (!ctx) return; const s = SONGS[n]; if (song === s) return; song = s; step = 0; rate = 1; next = ctx.currentTime + .06; },
    stop() { song = null; want = null; }, rate(r) { rate = r; },
    get muted() { return muted; },
    toggle() { muted = !muted; init(); if (master) master.gain.value = muted ? 0 : .5; try { localStorage.setItem('nini-muted', muted ? '1' : '0'); } catch (e) { } },
    pause(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); },
    bpm: n => SONGS[n].bpm, state: () => ({ ctx: ctx && ctx.state, song: Object.keys(SONGS).find(k => SONGS[k] === song), step, rate })
  };
  return api;
})();
