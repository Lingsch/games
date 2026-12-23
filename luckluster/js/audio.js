// Sound, made here in code with WebAudio: no recorded files. Effects for spells, hits, kills and pickups,
// and a quiet ambient track for the guild and each region. Browsers only allow sound after a tap or key press, so
// unlock() is called on the first one.
let ctx = null, master = null, sfxBus = null, musBus = null, noiseBuf = null;
const vol = { sfx: .7, music: .35 };
const last = {};
export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 6; comp.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = vol.sfx; sfxBus.connect(comp);
  musBus = ctx.createGain(); musBus.gain.value = vol.music; musBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (want) { const w = want; want = null; music(w); }
}
export function setVolume(kind, v) { vol[kind] = v; if (!ctx) return; (kind === 'sfx' ? sfxBus : musBus).gain.setTargetAtTime(v, ctx.currentTime, .05); }

// ---- building blocks
function tone(f, dur, { type = 'sine', gain = .2, to = null, at = 0, attack = .005, bus = sfxBus } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .05);
}
function noise(dur, { type = 'bandpass', f = 1000, to = null, q = 1, gain = .2, at = 0, attack = .004, bus = sfxBus } = {}) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
  fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
const LIMIT = { hit: .045, xp: .035, gold: .05, kill: .03, hurt: .12, cast: .03, loot: .1 };
const rnd = (a, b) => a + Math.random() * (b - a);

// ---- effects
export function sfx(name, a, b) {
  if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime, key = name + (a || '');
  if (last[key] && now - last[key] < (LIMIT[name] || .02)) return; last[key] = now;
  switch (name) {
    case 'cast': castSound(a, .6); break;
    case 'defend': castSound(a, 1.4); break;
    case 'hit': { const f = { flame: 900, wind: 2400, stone: 400, blood: 700, star: 3000, storm: 3800, frost: 4200, echo: 1200, script: 2000, ink: 320, brass: 2700, debt: 800, gold: 3400, hour: 1700 }[a] || 1500; noise(.05, { f: f * rnd(.85, 1.15), q: 3, gain: .09 }); break; }
    case 'kill': if (a === '#9ae8f0' || a === '#c8f4ff' || a === '#e8dcff') { noise(.18, { type: 'highpass', f: 3500, gain: .12 }); tone(rnd(1800, 2600), .12, { type: 'triangle', gain: .04 }); }
      else { noise(.12, { type: 'lowpass', f: 900, to: 300, gain: .14 }); tone(rnd(120, 160), .1, { to: 60, gain: .1 }); } break;
    case 'bossdie': noise(1.4, { type: 'lowpass', f: 1500, to: 80, gain: .35, attack: .02 }); tone(70, 1.2, { type: 'sawtooth', to: 30, gain: .18 }); break;
    case 'hurt': tone(190, .18, { type: 'square', to: 90, gain: .09 }); noise(.08, { type: 'lowpass', f: 600, gain: .12 }); break;
    case 'gold': tone(1320, .07, { type: 'triangle', gain: .05 }); tone(1760, .09, { type: 'triangle', gain: .05, at: .05 }); break;
    case 'xp': tone(rnd(820, 1100), .05, { gain: .025 }); break;
    case 'level': [523, 659, 784, 1046].forEach((f, i) => tone(f, .25, { type: 'triangle', gain: .09, at: i * .08 })); break;
    case 'chest': noise(.2, { type: 'lowpass', f: 700, gain: .12 }); tone(988, .3, { type: 'triangle', gain: .06, at: .12 }); tone(1318, .4, { type: 'triangle', gain: .06, at: .2 }); break;
    case 'loot': { const f = [700, 880, 1046, 1318, 1175][a || 0]; tone(f, .25, { type: 'triangle', gain: .06 }); if (a >= 2) tone(f * 1.5, .4, { type: 'sine', gain: .05, at: .1 }); break; }
    case 'seal': tone(55, .9, { type: 'sawtooth', gain: .08, attack: .05 }); noise(.6, { type: 'lowpass', f: 300, gain: .1 }); tone(110, .6, { type: 'sine', gain: .06, at: .1 }); break;
    case 'boss': tone(70, 1.1, { type: 'sawtooth', to: 45, gain: .14, attack: .1 }); noise(1, { type: 'lowpass', f: 400, to: 120, gain: .15, attack: .1 }); break;
    case 'potion': tone(420, .1, { to: 220, gain: .08 }); tone(380, .1, { to: 200, gain: .08, at: .12 }); break;
    case 'thunder': noise(.06, { type: 'highpass', f: 3000, gain: .2 }); noise(1.1, { type: 'lowpass', f: 900, to: 90, gain: .28, attack: .02, at: .03 }); tone(60, .8, { type: 'sawtooth', to: 35, gain: .1, at: .03 }); break;
    case 'ui': tone(660, .05, { type: 'triangle', gain: .04 }); break;
  }
}
function castSound(rune, k) {
  switch (rune) {
    case 'flame': noise(.2 * k, { f: 1000, to: 300, q: 1.2, gain: .1 * k }); tone(130, .12 * k, { to: 80, gain: .05 * k }); break;
    case 'wind': noise(.18 * k, { type: 'highpass', f: 1200, to: 3500, gain: .08 * k }); break;
    case 'stone': tone(95, .16 * k, { to: 50, gain: .14 * k }); noise(.08 * k, { type: 'lowpass', f: 500, gain: .1 * k }); break;
    case 'blood': tone(320, .14 * k, { type: 'triangle', to: 150, gain: .08 * k }); noise(.1 * k, { f: 600, q: 4, gain: .06 * k }); break;
    case 'star': tone(1200, .22 * k, { to: 1800, gain: .05 * k }); tone(2400, .3 * k, { type: 'triangle', gain: .03 * k, at: .03 }); break;
    case 'storm': noise(.05, { type: 'highpass', f: 4200, gain: .13 * k }); tone(rnd(180, 220), .14 * k, { type: 'square', to: 60, gain: .05 * k }); for (let i = 1; i < 4; i++) noise(.03, { type: 'highpass', f: 5200, gain: .05 * k, at: i * .028 }); break;
    case 'frost': tone(rnd(1900, 2100), .16 * k, { type: 'triangle', to: 2900, gain: .035 * k }); noise(.12 * k, { type: 'highpass', f: 4500, to: 7000, gain: .05 * k }); tone(3300, .22 * k, { gain: .018 * k, at: .05 }); break;
    case 'echo': for (let i = 0; i < 3; i++) tone(rnd(430, 450) * (1 + i * .5), .30 * k, { gain: .05 * k / (i + 1), at: i * .085, attack: .02 }); break;
    case 'script': noise(.06, { f: 2600, to: 1500, q: 5, gain: .07 * k }); tone(587, .2 * k, { type: 'triangle', gain: .035 * k, at: .03 }); tone(880, .24 * k, { type: 'triangle', gain: .03 * k, at: .09 }); break;
    case 'ink': noise(.16 * k, { type: 'lowpass', f: 420, to: 140, gain: .16 * k }); tone(150, .16 * k, { to: 70, gain: .09 * k }); tone(260, .06, { to: 420, gain: .04 * k, at: .09 }); break;
    case 'brass': tone(rnd(820, 860), .12 * k, { type: 'square', gain: .03 * k }); tone(1270, .22 * k, { type: 'triangle', gain: .04 * k }); noise(.03, { f: 3000, q: 6, gain: .10 * k }); break;
    case 'debt': tone(rnd(205, 215), .2 * k, { type: 'sawtooth', to: 130, gain: .05 * k }); noise(.05, { f: 2400, q: 8, gain: .08 * k, at: .02 }); noise(.05, { f: 1900, q: 8, gain: .07 * k, at: .08 }); break;
    case 'gold': tone(1568, .12 * k, { type: 'triangle', gain: .045 * k }); tone(2093, .16 * k, { type: 'triangle', gain: .04 * k, at: .045 }); tone(2637, .2 * k, { gain: .02 * k, at: .09 }); break;
    case 'hour': tone(1100, .04, { type: 'square', gain: .03 * k }); tone(740, .04, { type: 'square', gain: .03 * k, at: .1 }); tone(330, .32 * k, { to: 660, gain: .05 * k, attack: .08 }); break;
    default: noise(.1, { f: 1500, gain: .06 });
  }
}

// ---- music: a slow pad of two detuned voices per note, chords that drift, and the odd plucked note
const SCORES = {
  guild: { root: 146.8, scale: [0, 2, 3, 5, 7, 9, 10], chords: [[0, 4, 7], [3, 7, 10], [5, 9, 12], [4, 7, 11]], wave: 'triangle', cut: 900, pluck: 'triangle' },
  duhrmarrow: { root: 110, scale: [0, 2, 3, 5, 7, 8, 10], chords: [[0, 3, 7], [5, 8, 12], [3, 7, 10], [-2, 2, 5]], wave: 'sawtooth', cut: 500, pluck: 'sine' },
  brannoch: { root: 82.4, scale: [0, 1, 3, 5, 7, 8, 10], chords: [[0, 3, 7], [1, 5, 8], [-2, 1, 5], [0, 3, 8]], wave: 'sawtooth', cut: 420, pluck: 'triangle', crackle: 1 },
  vhalkenn: { root: 98, scale: [0, 2, 3, 7, 8, 10], chords: [[0, 7, 12], [-4, 3, 8], [-2, 5, 10], [0, 3, 7]], wave: 'sawtooth', cut: 700, pluck: 'sine', high: 1, crackle: 1 },
  teskaroth: { root: 130.8, scale: [0, 1, 4, 5, 7, 8, 11], chords: [[0, 4, 7], [1, 5, 8], [-1, 4, 8], [0, 5, 7]], wave: 'triangle', cut: 1100, pluck: 'triangle', high: 1 },
  aurmouth: { root: 73.4, scale: [0, 1, 3, 6, 7, 8, 10], chords: [[0, 3, 6], [1, 5, 8], [-2, 3, 7], [0, 6, 10]], wave: 'sawtooth', cut: 380, pluck: 'triangle' },
  vale: { root: 196, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [5, 9, 12], [-3, 4, 9], [2, 7, 11]], wave: 'triangle', cut: 1300, pluck: 'sine', high: 1 },
  shore: { root: 123.5, scale: [0, 2, 3, 7, 9, 10], chords: [[0, 7, 14], [-2, 5, 10], [3, 7, 12], [0, 5, 9]], wave: 'triangle', cut: 800, pluck: 'sine', high: 1, crackle: 1 },
  tally: { root: 65.4, scale: [0, 2, 7, 9, 14], chords: [[0, 7, 14], [0, 7, 12], [2, 9, 14], [0, 7, 14]], wave: 'sawtooth', cut: 340, pluck: 'square' },
  glasmuir: { root: 185, scale: [0, 2, 4, 6, 7, 9, 11], chords: [[0, 4, 7], [2, 6, 9], [-1, 2, 7], [4, 7, 11]], wave: 'triangle', cut: 1600, pluck: 'sine', high: 1 },
};
let cur = null, want = null;
export function music(key) {
  if (!ctx) { want = key; return; }
  if (cur && cur.key === key) return;
  if (cur) { const c = cur; c.out.gain.setTargetAtTime(0, ctx.currentTime, .8); clearInterval(c.timer); setTimeout(() => { c.voices.forEach(v => { try { v.stop(); } catch (e) {} }); c.out.disconnect(); }, 4000); cur = null; }
  const S = SCORES[key]; if (!S) return;
  const out = ctx.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(.5, ctx.currentTime, 1.5); out.connect(musBus);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = S.cut; lp.Q.value = .7; lp.connect(out);
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = .07; lfoG.gain.value = S.cut * .35; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
  const voices = [lfo], oscs = [];
  for (let i = 0; i < 3; i++) for (const det of [-6, 6]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = S.wave; o.detune.value = det; g.gain.value = .06; o.connect(g); g.connect(lp); o.start(); voices.push(o); oscs.push({ o, i }); }
  if (S.crackle) { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 2; g.gain.value = .02; n.connect(f); f.connect(g); g.connect(out); n.start(); voices.push(n); }
  const st = { key, out, voices, timer: 0, n: 0 };
  const step = () => { const ch = S.chords[st.n++ % S.chords.length], t = ctx.currentTime;
    for (const { o, i } of oscs) o.frequency.setTargetAtTime(S.root * Math.pow(2, ch[i] / 12), t, 1.2);
    // a few plucked notes over the chord
    const nP = 1 + Math.floor(Math.random() * 3); for (let k = 0; k < nP; k++) { const deg = S.scale[Math.floor(Math.random() * S.scale.length)], oct = S.high ? 4 : 2, f = S.root * oct * Math.pow(2, deg / 12);
      const at = 1 + Math.random() * 5, o = ctx.createOscillator(), g = ctx.createGain(); o.type = S.pluck; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(.05, t + at + .01); g.gain.exponentialRampToValueAtTime(.0005, t + at + 2.5);
      o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + 2.6); } };
  step(); st.timer = setInterval(step, 7000); cur = st;
}
