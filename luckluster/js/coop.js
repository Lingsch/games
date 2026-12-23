// What two machines tell each other while two wizards are out together. The host runs the foes; everyone runs their own wizard, their own spells and their own loot.
import { S, save, toast, wearing } from './state.js';
import { G, HK, CO, build } from './game.js';
import { NET, listen, send, bye } from './net.js';
import * as RD from './render.js';
import * as VFX from './vfx.js';
import { sfx } from './audio.js';
import { RUNES, REGIONS } from './data.js';
let ui = {}; export const coopUI = o => { ui = o; };           // what the screens do when something happens
const R1 = v => Math.round(v * 10) / 10, R2 = v => Math.round(v * 100) / 100;
let nid = 0, tS = 0, tM = 0, hold = null, heard = 0;
export const together = () => NET.on && HK.on;
// ---- setting out: the host names the land; both load it; both go when both are ready
export function askOut(region, tier, horde) { NET.go = { region, tier, horde: !!horde, seed: (Math.random() * 1e9) | 0 }; NET.mine = NET.theirs = false; send({ k: 'go', ...NET.go, look: wearing() }); }
export function imReady() { if (!NET.go) return; NET.mine = true; send({ k: 'ready', look: wearing() }); maybe(); }
// thought better of it, or too busy to come
export function stay(busy) { const was = !!NET.go; NET.go = null; NET.mine = NET.theirs = false; if (NET.on && was) send({ k: 'stop', busy: busy ? 1 : 0 }); }
// the host says when, so that somebody who thinks better of it at the last moment does not leave the other standing out there
function maybe() { if (!NET.host || !NET.mine || !NET.theirs || !NET.go) return; send({ k: 'begin' }); begin(); }
function begin() { if (!NET.f) return; const g = NET.go; NET.go = null; nid = 0; Object.assign(NET.f, { seen: 0, hp: 1, out: 0, quiet: 0, burn: null, cast: null, cycR: 0, wardR: 0, skinR: 0, cds: {}, atk: {}, hH: [] }); HK.on = 1; HK.host = NET.host ? 1 : 0; HK.f = NET.f; HK.out = []; HK.room = -1; HK.wave = 0; HK.tick = tick; tS = tM = 0; hold = null; heard = performance.now(); ui.start(g); }
export function alone(say) { const was = HK.on; HK.on = 0; HK.f = null; HK.tick = null; HK.out = []; if (was && G.on && S.run) { delete S.run.coop; for (const e of G.foes) { e.act = null; e.wind = null; e.cd = 1; e.charge = e.dive = e.breath = null; if (e.sink) { e.sink = 0; e.hidden = 0; } } if (G.active) { G.active.budget = 0; G.active.waveT = 0; G.active.bossT = 0; } G.horde = null; if (say) toast(say); } }
// ---- every frame
function tick(dt) { const P = G.P, f = HK.f; if (!P || !f) return;
  // a phone that has been put away says nothing. Wait a little for it, then go on without it
  { const q = performance.now() - heard; if (q > 14000) { const n = f.name; bye(); alone(`Nothing has been heard from ${n} for a while. You are on your own.`); ui.left && ui.left(); return; } if (q > 3500 && !f.quiet) { f.quiet = 1; toast(`${f.name} has gone quiet.`); } else if (q < 600) f.quiet = 0; }
  if (f.seen) { const k = 1 - Math.exp(-dt * 14); f.x += (f.tx - f.x) * k; f.z += (f.tz - f.z) * k; if (Math.hypot(f.tx - f.x, f.tz - f.z) > 6) { f.x = f.tx; f.z = f.tz; } }
  if (HK.host) { const N = [], E = [], T = [], H = [], B = [];
    for (const e of G.foes) if (!e.nid && !e.dead) { e.nid = ++nid; N.push([e.nid, e.type, R1(e.x), R1(e.z), Math.round(e.hp), Math.round(e.max), e.aff || 0, e.v, R2(Math.max(0, e.rise || 0)), e.room ?? -1, e.kid ? 1 : 0, e.elite ? 1 : 0, Math.round(e.dmg)]); }
    for (const s of G.shots) if (s.enemy && !s.net) { s.net = 1; E.push([R1(s.x), R1(s.z), R1(s.vx), R1(s.vz), R2(s.r), R1(s.dmg), R1(s.life), s.col, R2(s.size), s.slows ? 1 : 0, s.puddle ? 1 : 0, s.wave ? 1 : 0, s.src || 0]); }
    for (const q of G.tele) if (!q.net) { q.net = 1; T.push({ ...q, x: R2(q.x), z: R2(q.z), net: undefined }); }
    for (const h of G.hz) if (h.edps && !h.net) { h.net = 1; H.push({ x: R1(h.x), z: R1(h.z), r: h.r, t: R1(h.t), edps: R1(h.edps), col: h.col }); }
    for (const b of G.beams) if (!b.net) { b.net = 1; B.push({ ...b, net: undefined }); }
    if (N.length || E.length || T.length || H.length || B.length) send({ k: 'new', N, E, T, H, B });
    if ((tS -= dt) <= 0) { tS = .08; const L = []; for (const e of G.foes) { if (e.dead) continue; const fl = (e.mv > 0 ? 1 : 0) | (e.wind != null ? 2 : 0) | (e.stun > 0 ? 4 : 0) | (e.slowT > 0 ? 8 : 0) | (e.hidden ? 16 : 0) | (e.aggro ? 32 : 0) | (e.at > .8 ? 64 : 0) | (e.charge || e.breath ? 128 : 0); const sig = `${R1(e.x)},${R1(e.z)},${Math.round(e.hp)},${fl}`; if (sig === e.sig && !e.act) continue; e.sig = sig; L.push([e.nid, R1(e.x), R1(e.z), R2(e.face || 0), Math.round(e.hp), fl, e.act ? e.act.k : 0, e.act ? R2(e.act.t) : 0, e.y ? R1(e.y) : 0, e.sink ? R2(e.sink) : 0]); } if (L.length) send({ k: 's', L }); }
    const a = G.active ? G.map.rooms.indexOf(G.active) : -1; if (a !== HK.room) { const was = HK.room; HK.room = a; send(a >= 0 ? { k: 'room', i: a, on: 1 } : { k: 'room', i: was, on: 0 }); if (a >= 0 && !CO.within(P, G.active)) { P.x = f.x; P.z = f.z; } }
    if (S.run.horde && S.run.wave !== HK.wave) { HK.wave = S.run.wave; send({ k: 'wave', n: S.run.wave }); }
  } else if (HK.out.length) { send({ k: 'hits', L: HK.out }); HK.out = []; }
  if (f.burn) { send({ k: 'burn', b: f.burn }); f.burn = null; }
  if ((tM -= dt) <= 0) { tM = .06; send({ k: 'me', a: [R2(P.x), R2(P.z), R2(P.face), R2(P.mv), R2(P.moveA || 0), R2(Math.max(0, P.hp / G.st.hp)), P.dash ? 1 : 0, P.recall ? 1 : 0, P.focus ? 1 : 0], w: P.ward ? P.ward.rune : 0, s: P.skin > 0 ? P.skinRune || 'stone' : 0, c: P.cyc ? [P.cyc.n, P.cyc.rune] : 0, st: G.onStair ? 1 : 0 }); }
}
// ---- on the guest's machine, foes go where they are told
HK.foes = dt => { const k = 1 - Math.exp(-dt * 13); for (const e of G.foes) { if (e.dead) continue; e.fl = Math.max(0, e.fl - dt); e.at = Math.max(0, e.at - dt * 2); if (e.rise > 0) e.rise -= dt; if (e.tx != null) { e.x += (e.tx - e.x) * k; e.z += (e.tz - e.z) * k; const d = Math.atan2(Math.sin(e.tf - e.face), Math.cos(e.tf - e.face)); e.face += d * k; if (e.ty != null) e.y = (e.y || 0) + (e.ty - (e.y || 0)) * k; } if (e.wind != null) e.wind = Math.max(0, e.wind - dt); if (e.act) e.act.t -= dt; if (e.stun > 0) e.stun -= dt; if (e.slowT > 0) e.slowT -= dt; if (e.mv) e.ph += dt * 8;
    if (e.type === 'wyrm') { e.hist = e.hist || []; const lp = e.hist[e.hist.length - 1]; if (!lp || Math.hypot(lp.x - e.x, lp.z - e.z) > .35 || Math.abs(lp.y - (e.y || 0)) > .3) { e.hist.push({ x: e.x, z: e.z, y: e.y || 0 }); if (e.hist.length > 40) e.hist.shift(); } e.parts = [{ x: e.x, z: e.z, y: e.y || 0, r: 1 }]; for (let i = 1; i <= 9; i++) { const p = e.hist[e.hist.length - 1 - i * 3]; if (!p) break; e.parts.push({ x: p.x, z: p.z, y: p.y, r: .8 - i * .04 }); } } }
  G.foes = G.foes.filter(e => !e.dead); };
const by = id => G.foes.find(e => e.nid === id);
// ---- what the other machine says
const SAY = {
  me(m) { const f = NET.f; if (!f) return; const a = m.a; f.tx = a[0]; f.tz = a[1]; if (!f.seen) { f.seen = 1; f.x = a[0]; f.z = a[1]; } f.face = a[2]; f.mv = a[3]; f.moveA = a[4]; f.hp = a[5]; f.dashing = a[6]; f.recall = a[7]; f.focus = a[8]; f.wardR = m.w; f.skinR = m.s; f.cycR = m.c; f.onStair = m.st; },
  new(m) { if (HK.host) return; for (const n of m.N) { if (by(n[0])) continue; const e = CO.spawn(n[1], n[2], n[3], { nid: n[0], rise: n[8], room: n[9] < 0 ? null : n[9], kid: n[10], elite: n[11], aff: n[6] || undefined }); e.hp = n[4]; e.max = n[5]; e.v = n[7]; e.dmg = n[12]; e.tx = e.x; e.tz = e.z; e.tf = e.face; if (e.boss) G.boss = e; }
    HK.net = 1; for (const q of m.E) { const s = CO.eshot(q[0], q[1], 0, 0, q[5], q[7], q[8]); s.vx = q[2]; s.vz = q[3]; s.r = q[4]; s.life = q[6]; s.slows = q[9]; s.puddle = q[10]; s.wave = q[11]; s.src = q[12] || undefined; } HK.net = 0; G.tele.push(...m.T); G.hz.push(...m.H); G.beams.push(...m.B); },
  s(m) { if (HK.host) return; for (const q of m.L) { const e = by(q[0]); if (!e) continue; e.tx = q[1]; e.tz = q[2]; e.tf = q[3]; if (!(e.mine > G.t)) e.hp = q[4]; else e.hp = Math.min(e.hp, q[4]); const b = q[5]; e.mv = b & 1 ? 1 : 0; if (b & 2) { if (e.wind == null) { e.wind = .35; e.at = 1; } } else e.wind = null; if (b & 4) e.stun = Math.max(e.stun || 0, .2); if (b & 8) e.slowT = Math.max(e.slowT || 0, .3); e.hidden = b & 16 ? 1 : 0; e.aggro = b & 32 ? 1 : 0; if (b & 64 && !(e.at > .3)) e.at = 1; e.charge = b & 128 ? { a: q[3], t: 1 } : null; if (q[6]) { if (!e.act || e.act.k !== q[6]) e.act = { k: q[6], t: q[7] }; else e.act.t = q[7]; } else e.act = null; e.ty = q[8]; e.sink = q[9]; } },
  dead(m) { if (HK.host) return; const e = by(m.id); if (e) { e.sink = 0; e.hidden = 0; e.rise = 0; CO.kill(e, m.r); } },
  hits(m) { if (!HK.host) return; for (const h of m.L) { const e = by(h[0]); if (!e) continue; CO.hit(e, h[1], h[2], { net: 1, foe: 1, quiet: h[10], kb: h[3], burn: h[4], stun: h[5], bleed: h[6], slowT: 0, crush: h[8], fx: h[9] ? h[9][0] : undefined, fz: h[9] ? h[9][1] : undefined }); if (h[7]) e.slowT = Math.max(e.slowT || 0, h[7]); } },
  hurt(m) { CO.hurt(m.d, m.src, m.id ? by(m.id) : null); }, burn(m) { if (G.P) G.P.burn = m.b; },
  cast(m) { CO.ghost(m.id, m.a); }, wardrobe() {},
  fx(m) { const f = NET.f; if (f && G.on) { VFX.blast(f.x, f.z, m.r || 1.6, m.rune); f.cast = { act: m.act || 'ward', t: 0 }; sfx('defend', m.rune); } },
  room(m) { if (HK.host || !G.map) return; const rm = G.map.rooms[m.i]; if (!rm) return; if (m.on) { CO.shut(rm); if (!CO.within(G.P, rm)) { const f = NET.f; G.P.x = f.tx ?? rm.cx; G.P.z = f.tz ?? rm.cz; } } else CO.clear(rm); },
  wave(m) { if (S.run) { S.run.wave = m.n; G.events.push({ type: 'wave', n: m.n }); } }, ev(m) { if (m.e.type === 'boss') sfx('boss'); G.events.push(m.e); },
  down() { if (HK.host && G.stair && !G.stair.home) CO.descend(); },
  on(m) { if (HK.host) ui.press(m.to); },
  floor(m) { if (HK.host || !S.run) return; hold = []; const go = () => { if (m.press) CO.pressed(m.region, m.seed); else CO.toFloor(m.floor); const h = hold; hold = null; for (const x of h || []) hear(x); }; if (RD.readyFor(m.region)) go(); else ui.load(m.region, go); },
  go(m) { if (m.look && NET.f) NET.f.look = m.look; NET.go = { region: m.region, tier: m.tier, horde: m.horde, seed: m.seed }; NET.mine = NET.theirs = false; ui.asked(NET.go); }, ready(m) { const on = () => { NET.theirs = true; maybe(); }; if (m.look && NET.f && JSON.stringify(m.look) !== JSON.stringify(NET.f.look)) { NET.f.look = m.look; RD.setFriend(m.look).catch(() => {}).then(on); } else on(); },
  hi() { ui.met && ui.met(); },
  // one of you has gone home. The other goes on alone, and the two of you stay in touch until somebody parts ways
  home(m) { const f = NET.f, n = f ? f.name : 'Your friend', was = HK.on; if (f) f.out = 0; if (was) alone(m.kind === 'death' ? `${n} is dead, and has been rewound. The rest of this is yours.` : m.kind === 'finish' ? `${n} has gone home with the takings. You are on your own.` : `${n} asked to be fetched. You are on your own.`); else ui.back && ui.back(n); },
  begin() { if (NET.go && !HK.on) begin(); },
  stop(m) { const n = NET.f ? NET.f.name : 'Your friend'; NET.go = null; NET.mine = NET.theirs = false; if (HK.on) { NET.f.out = 0; if (G.t < 8 && S.run && S.run.floor === 1 && !S.run.kills && ui.undo) { HK.on = 0; HK.f = null; HK.tick = null; HK.out = []; ui.undo(`${n} has thought better of it.`); } else alone(`${n} stayed behind. You are on your own.`); } else ui.stopped && ui.stopped(m.busy ? `${n} is still settling up with the guild. Give them a moment.` : `${n} has thought better of it.`); },
  still() {}, bye() { SAY.gone({ was: 1 }); },
  gone(m) { if (HK.on) alone(`${NET.f ? NET.f.name : 'Your friend'} is no longer there. Everything else still is.`); NET.on = false; ui.left && ui.left(m); },
};
function hear(m) { heard = performance.now(); if (hold && !['me', 'gone', 'bye', 'home', 'stop', 'still'].includes(m.k)) { hold.push(m); return; } const f = SAY[m.k]; if (f) { try { f(m); } catch (e) { console.error('coop', m.k, e); } } }
listen(hear, (s, t) => ui.state && ui.state(s, t));
HK.say = send; HK.end = kind => { if (NET.on) { send({ k: 'home', kind }); if (NET.f) NET.f.out = HK.on ? 1 : 0; } HK.on = 0; HK.f = null; HK.tick = null; HK.out = []; };
addEventListener('pagehide', () => { if (NET.on) send({ k: 'bye' }); });
