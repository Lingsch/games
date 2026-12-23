// Recording moves: step Wayfarer's own animator and note where every joint is.
import * as THREE from '/games/wayfarer/js/three.js';
import { capture, snap, reduce, weld, slim, packMesh, packClips } from './core.js';
import { animate } from '/games/wayfarer/js/chars.js';
import { animateBeast } from '/games/wayfarer/js/creatures.js';
const mixF = (a, b, k) => a.map((x, i) => ({ p: x.p.clone().lerp(b[i].p, k), q: x.q.clone().slerp(b[i].q, k) }));
export const settle = (m) => { m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); };
// a stretch of time that joins up with its own start
export function loop(cap, step, { warm = 2, dur = 3, n = 14, fade = .3 } = {}) { const dt = 1 / 60; for (let t = 0; t < warm; t += dt) step(dt); const F = [], ex = Math.max(1, Math.round(n * fade)), gap = dur / n, sub = Math.max(1, Math.round(gap / dt)); for (let i = 0; i < n + ex; i++) { F.push(snap(cap)); for (let k = 0; k < sub; k++) step(gap / sub); }
  const out = F.slice(0, n); for (let i = 0; i < ex; i++) { const k = (i + .5) / ex; out[i] = mixF(F[n + i], F[i], k); } return out; }
// one whole stride, started when the left foot does
export function stride(cap, step, cyc, period, { warm = 2.5, n = 12, max = 6 } = {}) { const dt = 1 / 60, fine = 1 / 480; for (let t = 0; t < warm; t += dt) step(dt); const F = []; let c0 = cyc(), base = Math.ceil(c0 / period) * period, i = 0, t = 0; const tstart = [];
  while (i < n && t < max) { step(fine); t += fine; const c = cyc(); let cc = c; if (cc < c0 - period * .5) cc += Math.ceil((c0 - cc) / period) * period; if (cc >= base + period * i / n) { F.push(snap(cap)); tstart.push(t); i++; } } return { F, dur: (tstart[n - 1] - tstart[0]) * n / (n - 1) }; }
export function once(cap, step, { warm = 1, dur = .7, n = 10, pre = null, hold = 0 } = {}) { const dt = 1 / 60; for (let t = 0; t < warm; t += dt) pre ? pre(dt) : step(dt, 0); const F = [], sub = Math.max(1, Math.round(dur / (n - 1) / dt)), d = dur / (n - 1) / sub; F.push(snap(cap)); for (let i = 1; i < n; i++) { for (let k = 0; k < sub; k++) step(d, Math.min(1, ((i - 1) + (k + 1) / sub) / (n - 1))); F.push(snap(cap)); } return F; }
// ---------- a whole creature: what it looks like, and its idle, walk, blow and fall
export function beastClips(m, cap, o = {}) { const a = (dt, st) => { settleKeep(m); animateBeast(m, dt, st); }, sp = o.speed ?? 3, clips = {}, meta = {};
  clips.idle = loop(cap, dt => a(dt, { speed: 0, ...(o.st || {}) }), { warm: 1.5, dur: o.idle ?? 3, n: o.nIdle ?? 12 }); meta.idle = { d: o.idle ?? 3 };
  if (o.air) { clips.walk = loop(cap, dt => a(dt, { speed: sp, air: 1, ...(o.st || {}) }), { warm: 2, dur: o.flap ?? .8, n: o.nWalk ?? 12, fade: .2 }); meta.walk = { d: o.flap ?? .8 }; }
  else { const c0 = m.pose.cyc; for (let i = 0; i < 90; i++) a(1 / 60, { speed: sp }); const moved = Math.abs(m.pose.cyc - c0) > .05; const per = m.anim && m.art && !o.radians ? 1 : Math.PI * 2;
    if (moved && !o.noStride) { const r = stride(cap, dt => a(dt, { speed: sp, ...(o.st || {}) }), () => m.pose.cyc, o.period ?? per, { n: o.nWalk ?? 12 }); clips.walk = r.F; meta.walk = { d: +r.dur.toFixed(3), sp }; } else { clips.walk = loop(cap, dt => a(dt, { speed: sp, ...(o.st || {}) }), { warm: 2, dur: o.walk ?? 1.2, n: o.nWalk ?? 12 }); meta.walk = { d: o.walk ?? 1.2 }; } }
  const h = .5; clips.attack = once(cap, (dt, u) => a(dt, { speed: 0, act: { name: 'bite', u, h, k: 1 }, ...(o.st || {}) }), { warm: 1.5, dur: o.blow ?? .7, n: o.nBlow ?? 10, pre: dt => a(dt, { speed: 0, ...(o.st || {}) }) }); meta.attack = { d: o.blow ?? .7, h };
  let dead = 0; clips.die = once(cap, (dt, u) => a(dt, { speed: 0, dead: Math.min(1, u * 1.5) }), { warm: 1, dur: o.fall ?? .9, n: o.nFall ?? 8, pre: dt => a(dt, { speed: 0, ...(o.st || {}) }) }); meta.die = { d: o.fall ?? .9 };
  return { clips, meta }; }
const settleKeep = m => { m.root.position.x = m.root.position.z = 0; };
// ---------- a person: the same, with the art chat's recorded blows
export function humanClips(m, cap, o = {}) { const base = { ...(o.st || {}) }, a = (dt, st) => { settleKeep(m); animate(m, dt, { ...base, ...st }); }, sp = o.speed ?? 2.6, clips = {}, meta = {}; m.pose.idT = 1e9; m.pose.w0 = 0;
  const idle = st => dt => { m.pose.idT = 1e9; m.pose.blink = 9; a(dt, { speed: 0, ...st }); };
  clips.idle = loop(cap, idle(o.idleSt || {}), { warm: 2, dur: o.idle ?? 3.7, n: o.nIdle ?? 12 }); meta.idle = { d: o.idle ?? 3.7 };
  { const r = stride(cap, dt => { m.pose.blink = 9; a(dt, { speed: sp, ...(o.walkSt || {}) }); }, () => m.pose.cyc, Math.PI * 2, { n: o.nWalk ?? 12 }); clips.walk = r.F; meta.walk = { d: +r.dur.toFixed(3), sp }; }
  const blow = (c, d, n, key) => { const act = typeof c === 'string' && c.includes('.') ? u => ({ name: c.startsWith('cast.') ? 'cast' : 'slash1', c, u, h: .5 }) : u => ({ name: c, u, h: .5 }); clips[key] = once(cap, (dt, u) => { m.pose.blink = 9; a(dt, { speed: 0, act: act(u) }); }, { warm: 1.2, dur: d, n, pre: idle(o.idleSt || {}) }); meta[key] = { d, h: .5 }; };
  blow(o.blow ?? 'slash1', o.blowDur ?? .75, o.nBlow ?? 11, 'attack'); for (const [k, c, d, n] of o.more || []) blow(c, d ?? .75, n ?? 11, k);
  clips.die = once(cap, (dt, u) => a(dt, { speed: 0, dead: Math.min(1, u * 1.35) }), { warm: 1, dur: o.fall ?? .9, n: o.nFall ?? 8, pre: idle({}) }); meta.die = { d: o.fall ?? .9 };
  for (const [k, st, d, n] of o.poses || []) { clips[k] = loop(cap, dt => { m.pose.blink = 9; a(dt, { speed: 0, ...st }); }, { warm: 2, dur: d ?? 3, n: n ?? 10 }); meta[k] = { d: d ?? 3 }; }
  return { clips, meta }; }
// any other thing made here by hand: give it a step(dt, state) of its own
export function thingClips(cap, step, o = {}) { const clips = {}, meta = {}; const A = (st, dur, n) => loop(cap, dt => step(dt, st), { warm: 1, dur, n, fade: .25 }); clips.idle = A({ speed: 0 }, o.idle ?? 2.4, o.nIdle ?? 12); meta.idle = { d: o.idle ?? 2.4 }; clips.walk = A({ speed: 1 }, o.walk ?? .8, o.nWalk ?? 12); meta.walk = { d: o.walk ?? .8 };
  clips.attack = once(cap, (dt, u) => step(dt, { speed: 0, act: { u, h: .5 } }), { warm: 1, dur: o.blow ?? .7, n: o.nBlow ?? 10, pre: dt => step(dt, { speed: 0 }) }); meta.attack = { d: o.blow ?? .7, h: .5 }; clips.die = once(cap, (dt, u) => step(dt, { speed: 0, dead: Math.min(1, u * 1.3) }), { warm: 1, dur: o.fall ?? .8, n: o.nFall ?? 8, pre: dt => step(dt, { speed: 0 }) }); meta.die = { d: o.fall ?? .8 }; return { clips, meta }; }
// ---------- everything about one figure into the pack
export async function add(out, id, m, cap, { clips, meta }, o = {}) { if (o.glow) for (let i = 0; i < cap.A.length; i++) { const g = o.glow(cap.C[i * 3], cap.C[i * 3 + 1], cap.C[i * 3 + 2], cap.P[i * 3], cap.P[i * 3 + 1], cap.P[i * 3 + 2]); if (g) { cap.G[i] = g === true ? 1 : g; } }
  if (o.paint) for (let i = 0; i < cap.A.length; i++) { const c = o.paint(cap.C[i * 3], cap.C[i * 3 + 1], cap.C[i * 3 + 2], cap.P[i * 3], cap.P[i * 3 + 1], cap.P[i * 3 + 2], cap.N[i * 3 + 1], cap.G[i]); if (c) { cap.C[i * 3] = c[0]; cap.C[i * 3 + 1] = c[1]; cap.C[i * 3 + 2] = c[2]; if (c.length > 3) cap.G[i] = c[3]; } }
  const src = cap.I.length / 3, rig = reduce(cap, clips), g = await weld(cap), lod = []; for (const t of o.tris || [3000]) lod.push(packMesh(out, await slim(g, t, o)));
  let top = 0; for (let i = 1; i < g.P.length; i += 3) top = Math.max(top, g.P[i]); const h = { lod, ...packClips(out, rig, meta), h: +top.toFixed(3) }; if (o.extra) h.x = o.extra(rig, m); return { id, h, src, tri: lod.map(l => l.ni / 3), v: lod.map(l => l.nv), nj: h.nj }; }
export { capture };
