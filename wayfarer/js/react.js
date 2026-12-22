// Wayfarer: how people take a blow (Build 16.37). The fight decides what happens and when (combat.js: a blow stopped by a shield, a
// guard broken, a stagger, a parry); this shows it, on the same clock. A stun is played as three things: the blow itself, a
// while of reeling for as long as there is time for it, and getting ready again so that the guard is back up as the stun runs out.
import { REACT_CLIPS } from './react-clips.js';
const LEN = c => REACT_CLIPS[c].n / 24, person = e => e.model?.kind === 'human';
// what: 'hit' a shield stopped it, 'break' the guard went, 'stagger' nothing stopped it, 'parry' the weapon was beaten away. from: the angle the blow came in at, from ahead
export function react(e, what, from = 0) { if (!person(e)) return; const old = e.rx;
  if (what === 'hit') { if (old && old.what !== 'hit') return; e.rxN = (e.rxN || 0) + 1; e.rx = { what, c: e.rxN % 2 ? 'guard.hit' : 'guard.hit2', t: 0, dur: LEN('guard.hit') }; return; }
  const D = e.stun || .7, c = what === 'break' ? 'guard.break' : what === 'parry' ? 'parried' : Math.abs(from) > 1.75 ? 'stagger.back' : 'stagger.front';
  e.rx = { what, c, t: 0, D, a: Math.min(LEN(c), D * .56), z: Math.min(.62, D * .36), end: e.model.gear?.shield && what !== 'parry' ? 'guard.ready' : 'ready' }; }
// what to show this frame, or null. A new act, a death or the end of the stun puts a stop to it.
export function reactNow(e, dt) { const r = e.rx; if (!r) { if (e.stun > .25 && person(e) && !e.dead && !e.act && !e.asleep && !e.frozenT) react(e, 'stagger', e.hurtA || 0); return null; }
  if (e.dead || e.act || e.asleep || e.yielded || e.swim || e.ride) { e.rx = null; return null; } r.t += dt;
  if (r.what === 'hit') { if (e.stun > 0 || r.t >= r.dur) { e.rx = null; return null; } return { c: r.c, u: r.t / r.dur, what: r.what }; }
  const left = e.stun || 0; if (left <= 0) { e.rx = null; return null; }
  if (left > r.D - r.t + .3) { r.D = r.t + left; r.z = Math.min(.62, left * .5); }      // struck again before he was over it: he reels for longer
  if (r.t < r.a) return { c: r.c, u: r.t / r.a, what: r.what }; if (left <= r.z) return { c: r.end, u: 1 - left / r.z, what: r.what };
  return { c: 'reel', u: (r.t - r.a) / LEN('reel') % 1, what: r.what }; }
