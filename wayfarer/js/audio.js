// Wayfarer: every sound is made here from oscillators and noise. Nothing is downloaded.
import { X, S, mulberry32, clamp } from './core.js';
let ac = null, master = null, noiseBuf = null, amb = null, out = null, dull = 0;
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; out = ac.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = dull ? 620 : 20000; out.Q.value = .3; out.connect(ac.destination); master.connect(out); const n = ac.sampleRate; noiseBuf = ac.createBuffer(1, n, n); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, d, type = 'sine', v = .2, f2 = null, t0 = 0) { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
function noise(d, f = 1000, q = 1, v = .25, f2 = null, type = 'bandpass', t0 = 0) { const a = ctx(); if (!a) return; const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0; s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d); fl.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + d + .02); }
const SFX = {
  caw: () => { tone(560, .2, 'sawtooth', .05, 360); noise(.16, 900, 1.4, .05, 500); }, chirp: () => { tone(3400, .05, 'sine', .035, 4600); tone(3800, .05, 'sine', .03, 5000, .08); }, quack: () => { tone(330, .13, 'square', .04, 250); noise(.11, 700, 2, .04, 400); },
  clap: () => { const k = .8 + Math.random() * .5; for (let i = 0, t = 0; i < 3; i++, t += .19 + Math.random() * .05) noise(.05, 1500 * k, 1.1, .07 + Math.random() * .04, 900 * k, 'bandpass', t); },
  fiddle: () => { const sc = [294, 330, 370, 392, 440, 494, 554, 587]; for (let i = 0, t = 0; i < 3; i++, t += .15) { const f = sc[Math.floor(Math.random() * sc.length)]; tone(f, .16, 'sawtooth', .015, null, t); tone(f, .16, 'triangle', .03, null, t); } },
  reed: () => { tone(587, .26, 'triangle', .07); tone(784, .26, 'triangle', .07, null, .22); tone(988, .7, 'triangle', .07, 1175, .44); noise(1.1, 3200, 2.5, .025, 1800, 'bandpass'); },
  whiz: () => { noise(1.1, 900, 3, .05, 4200, 'bandpass'); }, bang: () => { noise(.7, 420, .6, .3, 70, 'lowpass'); for (let i = 0; i < 6; i++) noise(.05, 2600 + i * 300, 3, .06, null, 'bandpass', .25 + i * .09); },
  thunder: () => { noise(2.6, 170, .5, .6, 34, 'lowpass'); noise(.4, 900, .7, .32, 120, 'lowpass'); tone(46, 2, 'sine', .24, 26, .05); }, flap: () => { for (let i = 0; i < 5; i++) noise(.06, 520 + i * 70, .9, .11, 260, 'bandpass', i * .07); }, swing: () => noise(.16, 600, 1.2, .2, 2400), hit: () => { noise(.1, 900, .8, .32, 200, 'lowpass'); tone(160, .12, 'triangle', .25, 60); }, block: () => { tone(880, .12, 'square', .09, 620); noise(.08, 3000, 3, .2); }, hurt: () => { tone(220, .18, 'sawtooth', .16, 110); noise(.1, 500, 1, .2); },
  page: () => { noise(.09, 3400, .8, .07, 1900); noise(.14, 2300, .7, .06, 4200, 'bandpass', .07); }, chest: () => { tone(150, .18, 'triangle', .14, 210); noise(.16, 420, 1, .12, 240); tone(95, .08, 'triangle', .16, 60, .2); }, loot: () => { tone(560, .06, 'triangle', .11); tone(840, .08, 'triangle', .1, null, .05); noise(.07, 1500, 1.6, .08, 900, 'bandpass', .03); },
  step: () => noise(.05, 300 + Math.random() * 200, 1, .05, 120, 'lowpass'), jump: () => tone(300, .12, 'sine', .08, 520), land: () => noise(.09, 240, .7, .16, 80, 'lowpass'), splash: () => noise(.3, 1400, .6, .22, 300), plop: () => { tone(520, .13, 'sine', .11, 170); noise(.12, 900, .8, .07, 260); }, drip: () => tone(900, .06, 'sine', .04, 480), reel: () => noise(.025, 2600, 4, .05), bubble: () => { for (let i = 0, t = 0; i < 4; i++, t += .05 + Math.random() * .05) tone(260 + Math.random() * 260, .07, 'sine', .035, 620 + Math.random() * 400, t); },
  pick: () => { tone(660, .07, 'triangle', .14); tone(990, .09, 'triangle', .12, null, .06); }, coin: () => { tone(1400, .06, 'square', .06); tone(1900, .1, 'square', .06, null, .05); }, equip: () => noise(.12, 1800, 2, .14, 700), open: () => { tone(180, .14, 'triangle', .14, 240); noise(.12, 500, 1, .1); },
  door: () => { tone(120, .2, 'triangle', .18, 90); noise(.16, 300, 1, .14, 100, 'lowpass'); }, lock: () => { tone(1200, .04, 'square', .07); tone(900, .05, 'square', .07, null, .05); }, snap: () => noise(.07, 4000, 4, .25), ui: () => tone(520, .05, 'triangle', .08), deny: () => tone(170, .14, 'square', .07, 130),
  skill: () => { [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .13, null, i * .08)); }, level: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .32, 'triangle', .15, null, i * .11)); }, quest: () => { [587, 784].forEach((f, i) => tone(f, .25, 'sine', .14, null, i * .13)); },
  cast: () => { tone(400, .3, 'sine', .14, 1200); noise(.25, 2000, 2, .08, 6000); }, fire: () => noise(.35, 500, .6, .3, 1800), frost: () => { tone(1800, .22, 'sine', .08, 900); noise(.2, 5000, 3, .1); }, spark: () => noise(.12, 6000, 1, .25, 1500), heal: () => { [660, 880, 1320].forEach((f, i) => tone(f, .3, 'sine', .08, null, i * .07)); },
  bowdraw: () => { tone(140, .45, 'sawtooth', .025, 240); noise(.4, 600, 1.2, .025, 1200); }, bowfull: () => { tone(1250, .03, 'square', .05, 900); }, thunk: () => { tone(120, .09, 'sine', .22, 60); noise(.05, 700, 1.5, .1); },
  bow: () => { tone(200, .1, 'triangle', .14, 90); noise(.08, 2500, 2, .12); }, arrow: () => noise(.06, 1500, 2, .14, 400), eat: () => { noise(.06, 900, 1, .12); noise(.06, 800, 1, .12, null, 'bandpass', .12); }, drink: () => { tone(400, .08, 'sine', .08, 600); tone(450, .08, 'sine', .08, 650, .1); },
  anvil: () => { tone(1500, .18, 'triangle', .14, 1300); noise(.05, 3500, 2, .2); }, craft: () => { tone(500, .1, 'triangle', .1); tone(750, .14, 'triangle', .1, null, .09); }, die: () => { tone(300, .5, 'sawtooth', .12, 60); }, poof: () => noise(.3, 700, .5, .22, 150, 'lowpass'),
  alarm: () => { tone(700, .12, 'square', .08); tone(930, .16, 'square', .08, null, .12); }, growl: () => tone(90, .3, 'sawtooth', .14, 60), bell: () => { tone(660, 1.4, 'sine', .12); tone(1320, 1.0, 'sine', .05); }, sing: () => tone([196, 220, 247, 262][(Math.random() * 4) | 0], .9, 'sine', .04),
};
// the horn of the Brood-Herds (citylaw.js): one long note with a rasp in it; the other one, a third below, turns the young ones
X.hornSound = low => { if (S.opts?.mute) return; try { const f = low ? 82 : 104; tone(f, 2.6, 'sawtooth', .10, f * .985); tone(f * 1.5, 2.4, 'sawtooth', .04, f * 1.48, .05); tone(f * 2, 2.2, 'triangle', .07, f * 1.97, .1); noise(2.4, 300, .7, .05, 180, 'lowpass'); } catch (e) { /* no sound is fine */ } };
// Build 16.46: a maul does not sound like a dagger, going through the air or landing; nor does bone sound like mail
const AIR = { dagger: [.09, 1250, 1.6, .13, 3600], fist: [.09, 520, 1.1, .12, 1300], sword: [.16, 720, 1.3, .20, 2700], axe: [.19, 500, 1.1, .22, 1800], mace: [.2, 430, 1.0, .22, 1500], hammer: [.3, 250, .9, .30, 1050], great: [.28, 300, 1.0, .30, 1350], spear: [.12, 950, 2.0, .16, 2300], staff: [.17, 620, 1.7, .18, 1700] };
X.swingSound = (type, big) => { if (S.opts?.mute) return; try { const a = AIR[type] || AIR.sword, k = .92 + Math.random() * .16; noise(a[0] * (big ? 1.25 : 1), a[1] * k, a[2], a[3] * (big ? 1.25 : 1), a[4] * k); if (big) noise(a[0] * 1.5, a[1] * .45, .8, .12, a[4] * .4); } catch (e) { /* no sound is fine */ } };
const LANDS = {
  flesh: k => { noise(.1, 950 * k, .8, .32, 210, 'lowpass'); tone(158 * k, .13, 'triangle', .25, 56); },
  bone: k => { noise(.05, 2500 * k, 3.5, .26, 1300); tone(430 * k, .05, 'square', .06, 300); tone(610 * k, .04, 'square', .045, 420, .045); tone(150, .1, 'triangle', .2, 60); },
  metal: k => { tone(1180 * k, .2, 'square', .045, 940); tone(1790 * k, .14, 'sine', .06, 1650); noise(.07, 3200, 2.4, .17); tone(140, .1, 'triangle', .2, 60); },
  wood: k => { tone(236 * k, .08, 'triangle', .3, 140); noise(.06, 1300 * k, 2, .24, 600); tone(410 * k, .04, 'square', .04, 260, .03); },
  stone: k => { tone(96 * k, .12, 'triangle', .32, 52); noise(.09, 700 * k, 1.4, .3, 260); noise(.05, 2600, 3, .1, 1800, 'bandpass', .05); } };
X.hitSound = (stuff, big, edge) => { if (S.opts?.mute) return; try { (LANDS[stuff] || LANDS.flesh)(.92 + Math.random() * .16); if (edge) noise(.07, 4600, 1.6, .09, 2300); if (big) { tone(76, .24, 'sine', .42, 36); noise(.18, 280, .8, .26, 85, 'lowpass'); } } catch (e) { /* no sound is fine */ } };
// the player's fiddle: a sawtooth for the bow and a triangle for the body; a scrape for a missed note, a squeak for a wrong one
X.fidNote = (f, d = .3) => { if (S.opts?.mute) return; try { tone(f, d, 'sawtooth', .03); tone(f, d, 'triangle', .06); tone(f * 2, d * .6, 'sine', .015); } catch (e) { /* no sound is fine */ } };
X.fidScrape = () => { if (S.opts?.mute) return; try { noise(.16, 700, 1.4, .035, 420, 'bandpass'); } catch (e) { /* no sound is fine */ } };
X.fidSqueak = () => { if (S.opts?.mute) return; try { tone(1400, .12, 'sawtooth', .025, 1900); } catch (e) { /* no sound is fine */ } };
X.sfx = (n) => { if (S.opts?.mute) return; if ((n === 'quest' || n === 'level') && X.musicSting?.(n === 'quest' ? 'quest' : 'level')) return; try { SFX[n]?.(); } catch (e) { /* no sound is fine */ } };
// birds by day, crickets by night: a few quiet chirps on a timer
let at = 3; X.ambient = (dt, night, outdoor) => { if (S.opts?.mute || !ac) return; at -= dt; if (at > 0) return; at = 1.5 + Math.random() * 4; if (!outdoor) return;
  if (night) { const f = 3800 + Math.random() * 600; for (let i = 0; i < 4; i++) tone(f, .04, 'sine', .018, null, i * .07); } else { const f = 1800 + Math.random() * 1600; tone(f, .09, 'sine', .028, f * 1.3); if (Math.random() < .6) tone(f * 1.2, .1, 'sine', .026, f * .9, .13); } };
// everything goes out by one door, so that it can all be made dull at once: under the water (under.js)
X.soundOut = () => (ctx(), out); X.muffle = on => { dull = on ? 1 : 0; if (out) out.frequency.setTargetAtTime(on ? 620 : 20000, ac.currentTime, on ? .08 : .16); };
export const wake = () => { const a = ctx(); if (a) X.musicUnlock?.(a); return a; };
// rain on the roof, or on you: one long hiss whose loudness follows the weather
let rainG = null, rainA = -1;
X.rain = a => { if (!ac || ac.state !== 'running') return; if (S.opts?.mute) a = 0; if (Math.abs(a - rainA) < .01) return; rainA = a; if (!rainG) { if (a <= 0) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .4; rainG = ac.createGain(); rainG.gain.value = 0; s.connect(f); f.connect(rainG); rainG.connect(master); s.start(); } rainG.gain.setTargetAtTime(a * .1, ac.currentTime, .6); };

// ---------- music: a handful of small tunes, written here as rules and played on three oscillators ----------
// Each place has its own key, pace and seed, so its tune is always the same tune. Nothing is recorded or downloaded.
const TUNES = {
  day: { bpm: 92, root: 62, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], seed: 11, lead: 'triangle', lilt: .22 },
  town: { bpm: 108, root: 60, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], seed: 23, lead: 'triangle', lilt: .12 },
  night: { bpm: 64, root: 57, scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [7, 10, 14]], seed: 37, lead: 'sine', rest: .6 },
  inside: { bpm: 80, root: 60, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], seed: 41, lead: 'sine', rest: .5 },
  deep: { bpm: 52, root: 50, scale: [0, 1, 5, 7, 8], chords: [[0, 7, 12], [1, 8, 13], [0, 7, 12], [-2, 5, 10]], seed: 53, lead: 'sine', rest: .72, noHarp: 1 },
  fight: { bpm: 150, root: 57, scale: [0, 2, 3, 7, 8], chords: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [7, 11, 14]], seed: 67, lead: 'sawtooth', rest: .3, drum: 1 },
};
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
function compose(m) {
  const r = mulberry32(m.seed), n = m.scale.length; let deg = n;
  const motif = () => { const a = []; for (let i = 0; i < 8; i++) { if (i % 4 && r() < (m.rest ?? .42)) { a.push(null); continue; } deg = clamp(deg + [-2, -1, -1, 0, 1, 1, 2][(r() * 7) | 0], n - 2, n * 2 - 1); a.push(deg); } return a; };
  const A = motif().concat(motif()), B = motif().concat(motif()), A2 = A.slice(); A2[13] = A2[12]; A2[14] = n; A2[15] = null;
  return [...A, ...A2, ...B, ...A.slice(0, 12), n, null, null, null];
}
let mus = null, tune = null, seq = null, want = '', step = 0, nextT = 0, swapAt = 0;
function voice(f, t, d, type, v, pluck) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t);
  if (pluck) { g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); } else { g.gain.linearRampToValueAtTime(v, t + .035); g.gain.setValueAtTime(v * .8, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); }
  o.connect(g); g.connect(mus); o.start(t); o.stop(t + d + .03); }
// called every frame with the name of the tune that fits where you are; changes tune at a soft fade
X.music = name => {
  if (!ac || ac.state !== 'running') return; const off = S.opts?.mute || S.opts?.music === false || X.musicTick;
  if (!mus) { mus = ac.createGain(); mus.gain.value = 0; mus.connect(master); }
  const now = ac.currentTime; if (off) { if (tune) { mus.gain.cancelScheduledValues(now); mus.gain.setTargetAtTime(0, now, .2); tune = null; want = ''; } return; }
  if (name !== want) { want = name; swapAt = now + (tune ? .7 : 0); mus.gain.cancelScheduledValues(now); mus.gain.setTargetAtTime(0, now, .2); }
  if (swapAt && now >= swapAt) { swapAt = 0; tune = TUNES[want]; seq = compose(tune); step = 0; nextT = now + .15; mus.gain.cancelScheduledValues(now); mus.gain.setTargetAtTime(want === 'fight' ? .5 : .62, now, .5); }
  if (!tune || swapAt) return; if (nextT < now - .5) nextT = now + .05;       // the tab was asleep: pick the beat up again
  const beat = 30 / tune.bpm;
  while (nextT < now + .22) { const i = step % 64, bar = (step >> 3) % 4, s8 = step % 8, ch = tune.chords[bar], n = tune.scale.length, d = seq[i], t = nextT;
    if (d != null) { let len = 1; while (len < 4 && seq[(i + len) % 64] == null) len++; voice(hz(tune.root + 12 * Math.floor(d / n) + tune.scale[d % n]), t, beat * len * .95, tune.lead, tune.lead === 'sine' ? .075 : tune.lead === 'sawtooth' ? .03 : .05); }
    if (!tune.noHarp && (tune.rest > .45 ? s8 % 2 === 0 : true)) voice(hz(tune.root - 12 + ch[[0, 1, 2, 1, 0, 2, 1, 2][s8]]), t, beat * 2.6, 'sine', .034, true);
    if (s8 === 0 || (s8 === 4 && !tune.noHarp)) voice(hz(tune.root - 24 + ch[0]), t, beat * (tune.noHarp ? 7.5 : 3.6), 'sine', tune.noHarp ? .07 : .06);
    if (tune.drum) { if (s8 % 4 === 0) noise(.09, 140, .8, .1, 60, 'lowpass', t - now); else if (s8 % 2 === 0) noise(.04, 5000, 2, .035, null, 'bandpass', t - now); }
    nextT += beat * (tune.lilt ? (step % 2 ? 1 - tune.lilt : 1 + tune.lilt) : 1); step++; }
};
