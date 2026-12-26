// All sound is made here, live: struck skins, plucked strings, reeds, stone. No recordings.
import { allowEffect, contextAction, level, volume, peakCurve } from './mix.js';
import { set, setPlayer, onSetting } from '../ui/core.js';

const N = (m) => 440 * 2 ** ((m - 69) / 12); // midi note to pitch
export class Audio {
  constructor() {
    this.on = false;
    this.last = Object.create(null);
    const wake = () => {
      if (document.hidden) return;
      this.start();
      if (this.ctx && this.ctx.state !== 'running') this.music('wake');
    };
    for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, wake, { passive:true, capture:true });
    addEventListener('pagehide', () => this.music('hush'));
    addEventListener('pageshow', () => { if (!document.hidden) this.music('wake'); });
    onSetting(k => {
      if (k !== 'sound' && k !== 'music') return;
      this.levels();
      if (k === 'sound') this.play('sample');
    });
  }
  start(given) {
    if (this.on && this.ctx.state !== 'closed') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !given) return;
    clearInterval(this.tm);
    this.on = false;
    this.key = null;
    this.str = null;
    this.ctx = null;
    try {
      const c = this.ctx = given || new AC({ latencyHint:'interactive' });
      this.buildGraph(c);
      this.on = true;
      this.levels(true);
      if (this.want) this.music(...this.want);
      c.onstatechange = () => {
        if (this.ctx !== c) return;
        if (c.state === 'closed') {
          clearInterval(this.tm);
          this.on = false;
        } else if (c.state === 'running' && this.hidden) contextAction(c, 'suspend');
      };
    } catch {
      this.on = false;
      if (!given) contextAction(this.ctx, 'close');
      this.ctx = null;
    }
  }
  buildGraph(c) {
    this.out = c.createDynamicsCompressor();
    this.out.threshold.value = -14;
    this.out.ratio.value = 5;
    const trim = c.createGain(), limit = c.createWaveShaper();
    trim.gain.value = .25;
    limit.curve = peakCurve();
    this.out.connect(trim);
    trim.connect(limit);
    limit.connect(c.destination);
    this.fxG = c.createGain();
    this.fxG.connect(this.out);
    this.muG = c.createGain();
    this.muF = c.createBiquadFilter();
    this.muF.type = 'lowpass';
    this.muF.frequency.value = 18000;
    this.muG.connect(this.muF);
    this.muF.connect(this.out);
    const len = c.sampleRate * 2, nb = this.noise = c.createBuffer(1, len, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // Wet returns sit upstream of their volume sliders, including the tails
    // of sounds already in flight. Keep only one long convolution on mobile.
    const rl = Math.floor(c.sampleRate * 1.7), rb = c.createBuffer(2, rl, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const q = rb.getChannelData(ch);
      for (let i = 0; i < rl; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / rl) ** 3.4 * Math.min(1, i / 900);
    }
    this.rev = c.createConvolver();
    this.rev.buffer = rb;
    const rg = c.createGain();
    rg.gain.value = .5;
    this.rev.connect(rg);
    rg.connect(this.muG);
    this.reflection = c.createDelay(.1);
    this.reflection.delayTime.value = .031;
    const soft = c.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 3100;
    this.reflection.connect(soft);
    soft.connect(this.fxG);
  }
  levels(initial = false) {
    if (!this.on) return;
    const t = this.ctx.currentTime;
    volume(this.fxG.gain, level(set.sound), t, initial);
    volume(this.muG.gain, level(set.music) * .62, t, initial);
  }
  // --- voices
  env(g, t, a, peak, d, end = .0001) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); }
  tone(f, t, d, o = {}) { if (![f,t,d].every(Number.isFinite)) return; const c = this.ctx, s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.bend || d)); if (o.det) s.detune.value = o.det; this.env(g, t, o.a || .003, o.v ?? .3, d); let n = g; if (o.lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f2.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); f2.Q.value = o.q || .7; g.connect(f2); n = f2; } s.connect(g); this.send(n, o); s.start(t); s.stop(t + d + (o.a || 0) + .06); }
  hiss(t, d, o = {}) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 2000, t); if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + d); f.Q.value = o.q ?? 1; this.env(g, t, o.a || .001, (o.v ?? .3) * (o.bus === this.muG ? 1 : 2.3), d); s.connect(f); f.connect(g); this.send(g, o); s.start(t, Math.random() * 1.5); s.stop(t + d + (o.a || 0) + .05); }
  send(n, o) {
    const bus = o.bus || this.fxG;
    if (o.pan && this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = o.pan;
      n.connect(p);
      n = p;
    }
    n.connect(bus);
    if (o.rev) {
      const g = this.ctx.createGain();
      g.gain.value = o.rev * (bus === this.muG ? 1 : .34);
      n.connect(g);
      g.connect(bus === this.muG ? this.rev : this.reflection);
    }
  }
  // plucked string, worked out once per note and kept
  string(m, bright = .5) { const k = m + '|' + bright; this.str ||= new Map(); if (this.str.has(k)) return this.str.get(k); const sr = this.ctx.sampleRate, L = sr * 1.9 | 0, b = this.ctx.createBuffer(1, L, sr), d = b.getChannelData(0), p = sr / N(m), n = Math.floor(p), z = new Float32Array(n + 2); let lp = 0; for (let i = 0; i < n + 1; i++) { const r = Math.random() * 2 - 1; lp += (r - lp) * (bright * .8 + .2); z[i] = lp; } let j = 0; const dk = .9965 - (m - 40) * .00006, mix = .5 - bright * .06; for (let i = 0; i < L; i++) { const a = z[j], e = z[(j + 1) % n]; d[i] = a; z[j] = (a * (1 - mix) + e * mix) * dk; j = (j + 1) % n; } for (let i = 0; i < 400; i++) d[L - 1 - i] *= i / 400; // Bound sample memory even across many runs and pitch changes.
    if (this.str.size >= 48) this.str.delete(this.str.keys().next().value);
    this.str.set(k, b); return b; }
  pluck(m, t, o = {}) { if (![m,t].every(Number.isFinite)) return; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.string(m, o.bright ?? .5); g.gain.setValueAtTime(o.v ?? .4, t); if (o.d) g.gain.setTargetAtTime(.0001, t + o.d, .06); s.connect(g); this.send(g, { rev: .25, ...o }); s.start(t); s.stop(t + (o.d ? o.d + .4 : 1.9)); }
  dum(t, v = .7, o = {}) { this.tone(118, t, .26, { to: 54, bend: .09, v, ...o }); this.hiss(t, .03, { f: 700, v: v * .34, ...o }); }
  tek(t, v = .3, o = {}) { this.hiss(t, .055, { f: 3400, q: 1.6, v, ...o }); this.tone(520, t, .05, { to: 330, v: v * .4, ...o }); }
  ka(t, v = .2, o = {}) { this.hiss(t, .035, { f: 5200, q: 2.2, v, ...o }); }
  jingle(t, v = .12, o = {}) { for (const f of [5230, 6420, 7710, 9040]) this.tone(f, t + Math.random() * .012, .16, { v: v * .3, type: 'triangle', ...o }); this.hiss(t, .1, { f: 8200, type: 'highpass', v: v * .5, ...o }); }
  reed(m, t, d, o = {}) { if (![m,t,d].every(Number.isFinite)) return; const c = this.ctx, s = c.createOscillator(), s2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), l = c.createOscillator(), lg = c.createGain(); s.type = 'triangle'; s2.type = 'sine'; const q = N(m); s.frequency.setValueAtTime(q * .985, t); s.frequency.exponentialRampToValueAtTime(q, t + .07); s2.frequency.value = q * 2; l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(q * .008, t + d * .6); l.connect(lg); lg.connect(s.frequency); f.type = 'lowpass'; f.frequency.value = 2100; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v ?? .12, t + .06); g.gain.setValueAtTime(o.v ?? .12, t + Math.max(.07, d - .1)); g.gain.exponentialRampToValueAtTime(.0001, t + d + .08); const h = c.createGain(); h.gain.value = .22; s2.connect(h); h.connect(g); s.connect(g); g.connect(f); this.send(f, { rev: .5, ...o }); this.hiss(t, d, { f: q * 2.2, q: 3, v: (o.v ?? .12) * .22, a: .05, ...o }); for (const x of [s, s2, l]) { x.start(t); x.stop(t + d + .12); } }
  // --- one-shots
  play(id, o = {}) {
    if (!this.on || this.hidden || this.ctx.state !== 'running' || !level(set.sound)) return;
    const f = S[id];
    if (f && allowEffect(this.last, id, performance.now())) f(this, this.ctx.currentTime + .001, o);
  }
  // --- music
  music(id, o = {}) {
    if (id === 'hush') {
      this.hidden = true;
      if (this.ctx?.state === 'running') contextAction(this.ctx, 'suspend');
      return;
    }
    if (id === 'wake') {
      const hidden = this.hidden;
      this.hidden = false;
      if (this.on && (hidden || this.ctx.state !== 'running')) contextAction(this.ctx, 'resume');
      return;
    }
    this.want = [id, o];
    this.gate = o.gate || 1;
    if (!this.on) return;
    const key = [id, o.mode, !!o.boss].join(); if (this.key === key) return; this.key = key; this.song = TUNES[id === 'table' ? (o.boss ? 'boss' : 'table') : id in TUNES ? id : 'menu']; this.mode = o.mode || 'slap'; this.step = 0; this.next = this.ctx.currentTime + .12; this.heat = 0; this.root = this.mode === 'lie' ? 47 : 50; clearInterval(this.tm); if (this.song) this.tm = setInterval(() => this.pump(), 40);
  }
  pump() { const c = this.ctx; if (this.hidden || c.state !== 'running' || !level(set.music)) { this.next = Math.max(this.next, c.currentTime + .1); return; } if (this.next < c.currentTime - .4) this.next = c.currentTime + .06; while (this.next < c.currentTime + .14) { const s = this.song, bpm = Math.min(200, s.bpm + (s.climb || 0) * (this.gate - 1)), d = 60 / bpm / 4; try { s.play(this, this.next + (this.step % 2 ? d * (s.swing || 0) : 0), this.step, d); } catch (e) { console.error(e); } this.next += d; this.step++; } this.heat *= .9995; }
  beat(o) { if (o.n) this.heat = Math.min(1, o.n / 14); }
  duck(on) { if (this.on) this.muF.frequency.setTargetAtTime(on ? 620 : 18000, this.ctx.currentTime, .12); }
}
// Table surfaces color the same light paper slide and scoring tap.
// No pitch or timing depends on unrevealed cards.
const surfaces = {
  lie:   { edge:1750, release:2800, body:270, decay:.095, tap:1550 },
  cheat: { edge:1180, release:2250, body:145, decay:.055, tap:2850 },
  slap:  { edge:2670, release:4600, body:410, decay:.073, tap:2180 },
};
const surface = a => surfaces[a.mode] || surfaces.slap;
function slide(a,t) {
  const {edge, release, body, decay} = surface(a);
  a.hiss(t, decay, { f:edge, fTo:release, q:.85, v:.23, a:.005 });
  a.hiss(t+.029, .038, { f:release, fTo:edge, q:2, v:.1 });
  a.tone(body, t+.037, .047, { to:body*.62, v:.09, type:'triangle' });
}
function chip(a,t) {
  const {tap, body} = surface(a);
  a.hiss(t,.029, { f:tap, q:3, v:.21 });
  a.tone(body*1.5, t+.002, .047, { v:.12, to:body*.93, type:'triangle' });
}

const S = { // every sound effect in the game
  paper: (a,t) => { a.hiss(t,.105,{f:500,fTo:3200,v:.087}); a.hiss(t+.047,.15,{f:2200,fTo:570,v:.094}); },
  // Short nonmusical arrival sounds. All sources pass through the FX bus.
  legend(a, t, {mode,index=0}) {
    const k = 1 + (index - 4.5) * .029;
    const ring = (f,when,duration,level) => {
      for (const [partial,scale] of [[1,1],[1.48,.46],[2.63,.24],[3.56,.13]])
        a.tone(f*k*partial,t+when,duration/Math.sqrt(partial),{v:level*scale,rev:.23});
    };
    if (mode === 'lie') {
      // A barn door latch, fluttering wings and a cowbell.
      a.tek(t,.32); a.dum(t+.05,.38);
      for (let i=0;i<4;i++) a.hiss(t+.065+i*.082,.085,{a:.025,f:460+i*75,fTo:1700,v:.105-i*.014});
      ring(735,.36,.83,.28); ring(713,.46,.41,.11);
    } else if (mode === 'cheat') {
      // Two boot heels on timber and a pair of loose spurs.
      for (const d of [.01,.235]) {
        a.dum(t+d,.53); a.tek(t+d+.016,.36);
        a.hiss(t+d+.037,.13,{f:270,fTo:980,v:.18});
      }
      ring(1630,.31,.51,.17); ring(1813,.345,.62,.12);
      a.jingle(t+.43,.15);
    } else {
      // Stone doors slide open. A bronze disc rings in the chamber.
      a.hiss(t,.48,{f:180,fTo:1040,v:.23,a:.12});
      a.tone(67*k,t,.57,{v:.42,type:'triangle',to:42});
      a.hiss(t+.32,.24,{f:3200,fTo:380,v:.105});
      ring(314,.34,1.25,.36); ring(317,.35,1.19,.13);
    }
  },
  click: (a, t) => { a.ka(t, .3); a.tone(620, t, .05, { v: .12, type: 'triangle' }); }, no: (a, t) => { a.tone(150, t, .14, { to: 96, v: .34, type: 'triangle', lp: 700 }); a.tone(142, t + .09, .14, { to: 88, v: .28, type: 'triangle', lp: 600 }); },
  switch: (a, t) => { a.pluck(57, t, { v: .45 }); a.pluck(64, t + .06, { v: .4 }); a.tek(t, .2); },
  deal:slide,
  sample: (a,t) => { slide(a,t); chip(a,t+.11); },
  land: (a,t,o) => {
    const {edge,body} = surface(a);
    a.hiss(t,.035, { f:edge*.68, q:.8, v:.35 });
    a.tone(body*.5,t,.059,{to:body*.29,v:.2});
    if (o.face) a.tone(392,t,.22,{v:.1,type:'triangle',rev:.4});
  },
  // Crooked 21. All outcome sounds are short enough to start the next deal.
  swap: (a,t) => {
    a.hiss(t,.11,{ f:3600,fTo:850,q:1.2,v:.27,pan:-.18 });
    a.hiss(t+.057,.093,{ f:1050,fTo:3400,q:1,v:.23,pan:.18 });
    chip(a,t+.123);
  },
  stand: (a,t) => {
    a.hiss(t,.085,{ f:1200,fTo:4300,q:1,v:.21 });
    a.tone(209,t+.075,.096,{to:117,v:.21,type:'triangle'});
    a.hiss(t+.075,.047,{ f:940,q:1.7,v:.28 });
  },
  push: (a,t) => { chip(a,t); chip(a,t+.1); },
  bust: (a,t) => {
    a.hiss(t,.19,{ f:1800,fTo:480,q:.8,v:.34 });
    a.tone(159,t,.29,{to:53,v:.34,type:'triangle'});
  },
  caught: (a,t) => {
    a.hiss(t,.081,{f:1750,q:1.1,v:.38});
    a.tone(425,t,.115,{to:107,v:.19,type:'triangle'});
    a.hiss(t+.094,.067,{f:3600,q:2,v:.26});
    a.dum(t+.1,.48);
  },
  slap: (a, t, o) => { a.hiss(t, .09, { f: 1150, q: .6, v: 1 }); a.hiss(t, .03, { f: 3900, q: .7, v: .6 }); a.tone(150, t, .2, { to: 46, v: .69 + Math.min(12, o.big || 1) * .015, bend: .1 }); a.hiss(t + .02, .3, { f: 500, q: .5, v: .12, rev: .8 }); }, slapped: (a, t) => { a.hiss(t, .07, { f: 900, q: .7, v: .6 }); a.tone(120, t, .16, { to: 50, v: .5 }); a.tone(233, t + .05, .16, { to: 185, v: .1, type: 'triangle' }); },
  wrong: (a, t) => { a.hiss(t, .06, { f: 800, v: .45 }); a.tone(174, t + .03, .3, { to: 104, v: .32, type: 'sawtooth', lp: 620 }); a.tone(185, t + .03, .3, { to: 110, v: .22, type: 'sawtooth', lp: 620 }); }, late: (a, t) => { a.hiss(t, .05, { f: 620, v: .3 }); a.tone(300, t + .04, .16, { to: 190, v: .14, type: 'triangle' }); }, fake: (a, t) => a.hiss(t, .14, { f: 900, fTo: 2600, q: 1.4, v: .22 }),
  burn: (a, t) => { a.hiss(t, .28, { f: 1400, fTo: 420, q: .6, v: .34 }); for (let i = 0; i < 4; i++) a.ka(t + .03 + Math.random() * .2, .13); },
  combo: (a, t, o) => { const m = 62 + Math.min(6, o.n || 1) * 5; a.pluck(m, t, { v:.45, bright:.7, d:.24 }); a.pluck(m + 7, t + .03, { v:.34, bright:.7, d:.24 }); if (a.mode === 'slap') a.jingle(t,.14); else { chip(a,t); chip(a,t+.048); } }, tick: (a, t, o) => { const sc = [0, 2, 3, 7, 8, 12, 14, 15, 19, 20, 24], n = o.n || 0, m = 67 + sc[n % 11]; a.tone(N(m), t, .08, { v: .17, type: 'triangle' }); chip(a,t); },
  joker: (a, t, o) => { a.pluck(69 + ((o.n || 0) % 6) * 2, t, { v: .42, bright: .8, d: .3 }); a.tek(t, .16); }, xmult: (a, t, o) => { const m = 60 + ((o.n || 0) % 7) * 2; for (const k of [0, 7, 12]) a.pluck(m + k, t + k * .003, { v: .32, bright: .85, d:.21 }); a.dum(t, .44); a.jingle(t, .2); }, grade: (a, t) => { a.tone(1318, t, .16, { v: .19, type: 'triangle', rev: .4 }); a.tone(1976, t + .05, .2, { v: .15, type: 'triangle', rev: .4 }); },
  total: (a, t, o) => { const k = Math.min(12, (o.n || 1) * 2 | 0); a.dum(t, o.big ? .86 : .55); a.hiss(t, .12, { f: surface(a).edge, v: .26 }); for (const [i, m] of [50, 57, 62, 66].entries()) a.pluck(m + k, t + i * .018, { v: o.big ? .5 : .32, bright: .7 }); if (o.big) { a.jingle(t + .04, .24, { rev: .5 }); a.tone(62, t, .7, { to: 38, v: .7 }); } },
  sweep: (a, t) => a.hiss(t, .2, { f: 1300, fTo: 3600, q: .7, v: .26 }), lose: (a, t) => { a.hiss(t, .18, { f: 2600, fTo: 700, q: .7, v: .24 }); a.tone(220, t, .2, { to: 147, v: .12, type: 'triangle' }); }, won: (a, t) => { [62, 66, 69, 74].forEach((m, i) => a.pluck(m, t + i * .05, { v: .4, bright: .7 })); },
  challenge: (a, t, o) => { const m = { 11: 58, 12: 60, 13: 62, 1: 65 }[o.rank] || 60; a.dum(t, .7); a.reed(m, t, .22, { v: .16, bus: a.fxG }); a.reed(m + 7, t, .22, { v: .1, bus: a.fxG }); }, chance: (a, t, o) => { a.tek(t, .32); a.tone(N(74 - (o.left || 0) * 2), t, .08, { v: .12, type: 'triangle' }); },
  fire: (a, t) => { a.hiss(t, .55, { f: 420, fTo: 2400, q: .6, v: .32, a: .08 }); a.hiss(t + .1, .8, { f: 1200, fTo: 500, q: .5, v: .15, a: .1 }); for (let i = 0; i < 7; i++) a.hiss(t + .12 + i * .09 + Math.random() * .05, .02, { f: 2600 + Math.random() * 1800, q: 2, v: .12 }); a.tone(N(50), t, .5, { to: N(62), v: .12, type: 'sawtooth', lp: 500, lpTo: 1800 }); },
  suspense: (a, t, o = {}) => { const d = Math.max(.035, Math.min(1.4, (o.ms || 1100) / 1000) - .2); for (let i = 0; i < 10; i++) a.ka(t + .14 + d * (i / 10) ** .82, .05 + .13 * i / 10); a.tone(98, t + .1, d, { to: 131, v: .1, type: 'triangle', a: d * .8 }); },
  coin: (a, t) => { a.tone(2093, t, .09, { v: .22, type: 'triangle' }); a.tone(2794, t + .045, .24, { v: .2, type: 'triangle', rev: .3 }); a.tone(4186, t + .045, .1, { v: .04 }); }, level: (a, t) => [62, 67, 69, 74, 79].forEach((m, i) => a.pluck(m, t + i * .05, { v: .36, bright: .8 })), item: (a, t) => { a.pluck(74, t, { v: .36 }); a.pluck(81, t + .07, { v: .3 }); }, power: (a, t) => { a.tone(196, t, .5, { to: 784, v: .16, type: 'sawtooth', lp: 900, lpTo: 4200, rev: .5 }); a.jingle(t + .12, .3); a.dum(t, .6); },
  freeze: (a, t) => { for (let i = 0; i < 7; i++) a.tone(1800 + Math.random() * 3200, t + i * .022, .3, { v: .06, type: 'triangle', rev: .7 }); a.hiss(t, .4, { f: 6000, fTo: 9000, v: .1 }); }, slow: (a, t) => { a.tone(440, t, .8, { to: 110, v: .2, type: 'triangle', rev: .6 }); a.duck(true); setTimeout(() => a.duck(false), 3200); }, rewind: (a, t) => { a.hiss(t, .24, { f: 700, fTo: 5200, q: 2, v: .3 }); a.tone(220, t, .22, { to: 880, v: .14, type: 'triangle' }); }, steal: (a, t) => a.hiss(t, .16, { f: 3200, fTo: 1200, q: 1.2, v: .26 }),
  shatter: (a, t) => { for (let i = 0; i < 9; i++) a.tone(2200 + Math.random() * 4200, t + Math.random() * .1, .16, { v: .07, type: 'triangle' }); a.hiss(t, .16, { f: 6200, type: 'highpass', v: .34 }); }, crack: (a, t) => { a.hiss(t, .1, { f: 700, v: .6 }); a.hiss(t + .05, .2, { f: 380, v: .4 }); a.tone(90, t, .2, { to: 45, v: .5 }); }, eat: (a, t) => { for (let i = 0; i < 3; i++) { a.hiss(t + i * .09, .06, { f: 520, v: .5 }); a.tone(110, t + i * .09, .07, { to: 70, v: .4 }); } }, shuffle: (a, t) => { for (let i = 0; i < 9; i++) a.hiss(t + i * .028, .03, { f: 2200 + i * 160, v: .2 }); },
  knockout: (a, t) => { a.dum(t, 1); a.dum(t + .13, .8); a.hiss(t, .3, { f: 320, v: .4 }); [57, 53, 50].forEach((m, i) => a.reed(m, t + .05 + i * .11, .12, { v: .13, bus: a.fxG })); }, boss: (a, t) => { a.tone(55, t, 1.4, { to: 41, v: .7, type: 'sawtooth', lp: 260, rev: .7 }); a.dum(t, 1); a.dum(t + .22, 1); a.reed(50, t + .1, .9, { v: .17, bus: a.fxG }); a.reed(51, t + .1, .9, { v: .1, bus: a.fxG }); }, edge: (a, t) => { for (let i = 0; i < 3; i++) { a.dum(t + i * .17, .9); a.reed(62 - i, t + i * .17, .13, { v: .14, bus: a.fxG }); } }, saved: (a, t) => { [50, 57, 62, 66, 69, 74].forEach((m, i) => a.pluck(m, t + i * .045, { v: .42, bright: .75 })); a.jingle(t + .2, .4); }, faster: (a, t) => { for (let i = 0; i < 4; i++) a.tek(t + i * .06, .24 + i * .05); },
  buy: (a, t) => { S.coin(a, t, {}); a.tek(t, .3); a.pluck(69, t + .08, { v: .3 }); }, sell: (a, t) => { for (let i = 0; i < 4; i++) S.coin(a, t + i * .055, {}); }, jar: (a, t) => { a.hiss(t, .16, { f: 460, v: .5 }); a.tone(130, t, .3, { to: 78, v: .4 }); a.jingle(t + .16, .35); }, omen: (a, t) => { a.reed(59, t, .5, { v: .15, bus: a.fxG }); a.reed(65, t + .2, .6, { v: .12, bus: a.fxG }); }, start: (a, t) => { a.dum(t, .9); a.tek(t + .14, .3); a.dum(t + .28, .9); [50, 57, 62, 69].forEach((m, i) => a.pluck(m, t + .28 + i * .03, { v: .4 })); },
  victory: (a, t) => { [62, 66, 69, 74, 78, 81].forEach((m, i) => { a.pluck(m, t + i * .085, { v: .46, bright: .8 }); a.pluck(m - 12, t + i * .085, { v: .3 }); }); a.dum(t, 1); a.dum(t + .5, 1); a.jingle(t + .5, .5, { rev: .6 }); a.reed(74, t + .5, .7, { v: .14, bus: a.fxG }); a.reed(78, t + .5, .7, { v: .1, bus: a.fxG }); }, defeat: (a, t) => { [62, 61, 57, 50].forEach((m, i) => { a.reed(m, t + i * .26, .3, { v: .17, bus: a.fxG }); a.dum(t + i * .26, .7 - i * .08); }); a.tone(73, t + .8, 1.4, { to: 36, v: .5, rev: .6 }); },
  // the lying game
  claim: (a,t) => {
    chip(a,t);
    a.hiss(t,.07,{f:1250,fTo:640,v:.23});
    a.tone(237,t,.13,{v:.17,to:188,type:'triangle'});
  }, call: (a, t) => { a.dum(t, 1); a.reed(69, t, .2, { v: .24, bus: a.fxG }); a.reed(76, t, .2, { v: .15, bus: a.fxG }); a.hiss(t, .1, { f: 1700, v: .5 }); }, reveal: (a, t) => a.hiss(t, .07, { f: 2300, fTo: 3600, v: .3 }), liar: (a, t) => { [66, 65, 61].forEach((m, i) => a.reed(m, t + i * .1, .12, { v: .17, bus: a.fxG })); a.dum(t, .9); }, honest: (a, t) => { [62, 69, 74].forEach((m, i) => a.pluck(m, t + i * .05, { v: .46, bright: .7 })); }, passed: (a, t) => { a.pluck(67, t, { v: .3, d: .3 }); a.pluck(74, t + .05, { v: .26, d: .4 }); }, clock: (a, t) => a.ka(t, .3), wary: (a, t) => { a.tone(233, t, .34, { to: 247, v: .2, type: 'triangle', rev: .5 }); a.tone(349, t + .07, .26, { to: 370, v: .09, type: 'triangle', rev: .5 }); },
};
// --- tunes. Sixteen steps to the bar, a root that shifts, and strings that wander inside the scale.
const HIJAZ = [0, 1, 4, 5, 7, 8, 10], PHR = [0, 1, 3, 5, 7, 8, 10], deg = (sc, d) => sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
const rnd = (s) => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TUNES = {
  menu: { bpm: 76, swing: .08, play(a, t, i, d) { const lie = a.mode === 'lie', sc = lie ? PHR : HIJAZ, b = { bus: a.muG }, bar = i >> 4, s = i & 15, prog = [0, 0, 5, 4, 0, 3, 1, 0][bar & 7], r = a.root + deg(sc, prog) - (prog > 3 ? 12 : 0); if (s === 0) { a.tone(N(r - 12), t, d * 15, { v: .16, a: .4, type: 'triangle', lp: 420, ...b }); a.tone(N(r - 5), t, d * 15, { v: .07, a: .6, type: 'triangle', lp: 600, ...b }); a.dum(t, .34, b); } if (s === 10) a.dum(t, .2, b); if (s === 4 || s === 12) a.tek(t, .09, b); const arp = [0, 2, 4, 7, 4, 2, 6, 4]; if (s % 2 === 0) a.pluck(r + 12 + deg(sc, arp[s >> 1] + (bar % 2 ? 1 : 0)) - 0, t, { v: s === 0 ? .3 : .19, bright: .42, pan: (s / 16 - .5) * .7, ...b }); if ((bar & 3) === 2 && s === 0) a.reed(r + 12 + deg(sc, 4), t, d * 7, { v: .075, ...b }); if ((bar & 3) === 2 && s === 8) a.reed(r + 12 + deg(sc, 3), t, d * 6, { v: .07, ...b }); if ((bar & 3) === 3 && s === 0) a.reed(r + 12 + deg(sc, lie ? 1 : 2), t, d * 11, { v: .07, ...b }); } },
  gate: { bpm: 84, swing: .1, play(a, t, i, d) { TUNES.menu.play(a, t, i, d); const s = i & 15, b = { bus: a.muG }; if ([3, 6, 11, 14].includes(s)) a.ka(t, .07, b); if (s === 8) a.dum(t, .22, b); } },
  market: { bpm: 98, swing: .16, play(a, t, i, d) { const b = { bus: a.muG }, sc = HIJAZ, bar = i >> 4, s = i & 15, r = a.root + [0, 5, 0, 7, 3, 5, 1, 0][bar & 7] - ((bar & 7) === 3 ? 12 : 0); if ([0, 6, 10].includes(s)) a.dum(t, s ? .3 : .44, b); if ([3, 4, 12].includes(s)) a.tek(t, .16, b); if (s % 2) a.ka(t, .06, b); if (s === 8) a.jingle(t, .1, b); if ([0, 3, 6, 10, 13].includes(s)) a.pluck(r, t, { v: .32, bright: .3, d: .24, ...b }); const m = [[0, 7], [2, 8], [3, 9], [4, 8], [6, 7], [8, 9], [11, 10], [14, 8]].find(x => x[0] === s); if (m && rnd(bar * 9 + s) > .2) a.pluck(a.root + 12 + deg(sc, m[1] - 4 + ((bar & 3) === 3 ? -2 : bar & 1)), t, { v: .26, bright: .74, pan: .25, ...b }); } },
  table: { bpm: 104, climb: 3, swing: .06, play(a, t, i, d) { const lie = a.mode === 'lie', b = { bus: a.muG }, sc = lie ? PHR : HIJAZ, bar = i >> 4, s = i & 15, r = a.root + (lie ? [0, 0, 1, 0, 5, 3, 1, 0] : [0, 0, 5, 0, 1, 1, 3, 0])[bar & 7], h = a.heat;
      if (lie) { if (s === 0 || s === 10) a.dum(t, .3, b); if (s === 4 || s === 12) a.ka(t, .13, b); if ([0, 3, 6, 8, 11, 14].includes(s)) a.pluck(r + [0, 0, 7, 0, 3, 5][[0, 3, 6, 8, 11, 14].indexOf(s)] - 0, t, { v: .36, bright: .22, d: .2, ...b }); if ((bar & 1) && [4, 7, 10].includes(s)) a.pluck(r + 24 + deg(sc, [2, 1, 0][[4, 7, 10].indexOf(s)]), t, { v: .13, bright: .5, pan: .4, ...b }); if ((bar & 7) === 6 && s === 0) a.reed(r + 12, t, d * 12, { v: .06, ...b }); if (h > .3 && s % 4 === 2) a.ka(t, .1 * h, b); if (h > .55 && s % 2 === 0) a.tone(N(a.root - 12), t, d * 1.4, { v: .14 * h, type: 'triangle', lp: 260, ...b }); }
      else { if ([0, 7, 8].includes(s)) a.dum(t, s === 7 ? .26 : .46, b); if ([4, 12].includes(s)) a.tek(t, .24, b); if ([2, 6, 10, 14].includes(s)) a.ka(t, .1, b); if (h > .35 && s % 2) a.ka(t, .11 * h, b); if (h > .6 && [3, 11].includes(s)) a.tek(t, .18, b); if ([0, 3, 8, 11, 14].includes(s)) a.pluck(r - 0, t, { v: .36, bright: .26, d: .2, ...b }); const l = [0, 4, 3, 4, 7, 4, 3, 1]; if ((bar & 3) > 0 && s % 2 === 0 && rnd(bar * 17 + s) > .34) a.pluck(a.root + 12 + deg(sc, l[(s >> 1) + (bar & 1) & 7]), t, { v: .17, bright: .62, pan: s / 16 - .5, ...b }); if ((bar & 7) === 5 && s === 0) a.reed(r + 12 + deg(sc, 4), t, d * 8, { v: .07, ...b }); if ((bar & 7) === 5 && s === 10) a.reed(r + 12 + deg(sc, 2), t, d * 5, { v: .065, ...b }); if (s === 8 && bar & 1) a.jingle(t, .07, b); } } },
  boss: { bpm: 116, climb: 3, swing: .03, play(a, t, i, d) { const b = { bus: a.muG }, sc = PHR, bar = i >> 4, s = i & 15, r = a.root - 2 + [0, 0, 1, 1, 0, 0, 3, 1][bar & 7]; if ([0, 3, 6, 8, 11].includes(s)) a.dum(t, s % 8 ? .36 : .56, b); if ([4, 12, 14].includes(s)) a.tek(t, .26, b); if (s % 2) a.ka(t, .11, b); if (s % 4 === 0) a.tone(N(r - 12), t, d * 3.2, { v: .26, type: 'sawtooth', lp: 240, ...b }); if ([0, 2, 3, 6, 8, 10, 11, 14].includes(s)) a.pluck(r, t, { v: .36, bright: .36, d: .13, ...b }); if ((bar & 3) === 1 && [0, 6, 10].includes(s)) a.reed(r + 12 + deg(sc, [4, 3, 1][[0, 6, 10].indexOf(s)]), t, d * 4.4, { v: .1, ...b }); if ((bar & 3) === 3 && [0, 4, 8, 12].includes(s)) a.reed(r + 12 + deg(sc, [0, 1, 3, 1][s >> 2]), t, d * 3.2, { v: .1, ...b }); if (s === 0 && !(bar & 1)) a.jingle(t, .12, b); } },
  win: { bpm: 92, swing: .12, play(a, t, i, d) { TUNES.market.play(a, t, i, d); } }, lost: { bpm: 60, play(a, t, i, d) { const b = { bus: a.muG }, bar = i >> 4, s = i & 15, r = a.root - 2 + [0, 1, 0, -2][bar & 3]; if (s === 0) { a.tone(N(r - 12), t, d * 15, { v: .16, a: .5, type: 'triangle', lp: 380, ...b }); a.dum(t, .3, b); } if ([0, 6, 12].includes(s)) a.pluck(r + 12 + deg(PHR, [4, 2, 0][s / 6]), t, { v: .22, bright: .3, ...b }); if ((bar & 1) && s === 0) a.reed(r + 12 + deg(PHR, 1), t, d * 12, { v: .06, ...b }); } },
};
export { S as SOUNDS, TUNES };
export function startAudio() { try { navigator.audioSession.type = 'ambient'; } catch {} const a = new Audio(); setPlayer(a); return a; }
