// Stars Beneath: everyone in the world, in their new bodies. main.js hands over each entity it is about to draw; if it is a person (or a
// creature that has a model of its own) this file gives it one, dresses it, moves it and says so. Anything else is drawn the old way.
import * as THREE from '../js/three.js';
import { G, X as LX, clamp, strSeed } from './core.js';
import { person, dress, letGo, tidy, makeSkin, skinOf, LOOKS as SKINS } from './people.js';
import { animate } from './moves.js';
import { lookFrom, variety } from './wear.js';
import { figOf } from '../js/render.js';
import { wear as beastFor, moveBeast, letBeast, isBeast } from './beasts.js';

const LK = new Map(), wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
export const hooks = { look: null, crew: null, talk: null, clip: null };      // the game's own say in how someone looks (race, colours, a crew member's people)
let frame = 0, now = 0, dt = 1 / 60, built = 0, cx = 0, cz = 0, near = 14, seen = new Set(), all = new Set();
export function begin(t, d, cam) { frame++; now = t; dt = d; built = 0; cx = cam.position.x; cz = cam.position.z; near = G.touch ? 10 : (G.quality ?? 1) < 1 ? 11 : 17; }
// what this one looks like: the same object for everybody who looks the same, so that they share one skin
function lookOf(e, kind, fig) { const own = hooks.look?.(e, kind) || null, id = variety(kind) > 1 ? ((e.lookId ??= e.name && !e.mob ? strSeed(e.name) : e.id) % variety(kind)) : 0, key = kind + '|' + id + (own ? '|' + (own.key || (own.key = JSON.stringify(own))) : ''); let L = LK.get(key); if (!L) { L = lookFrom(kind, fig, id); if (own) { const { key: _, suit, ...rest } = own; if (rest.people && rest.people !== L.people) { L.skin = L.hair = L.hs = L.bd = L.h = undefined; } Object.assign(L, rest); if (suit) for (const k in suit) L.suit[k] = suit[k] ? { ...(L.suit[k] || L.suit.chest), ...suit[k] } : null; } LK.set(key, L); if (LK.size > 600) LK.clear(); } return L; }
const free = a => { a.beast ? letBeast(a) : letGo(a); all.delete(a); };
export function drop(e) { if (e.model) { free(e.model); e.model = null; } }
// draw one; true if it has been taken care of
export function draw(e, kind, x, y, z, yaw, gone) {
  let a = e.model; if (a && a.kindKey !== kind || a && hooks.stale?.(e, a)) { drop(e); a = null; }
  if (!a) { const fig = figOf(kind); if (fig) { a = person(lookOf(e, kind, fig)); a.root.visible = false; } else if (isBeast(kind)) { a = beastFor(kind, e); if (!a) return false; } else return false; a.kindKey = kind; a.st = { speed: 0 }; a.px = x; a.pz = z; e.model = a; all.add(a); G.scene.add(a.root); a.ent = e; }
  a.used = frame; const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz, d = Math.sqrt(d2), lod = d < (a.lod === 1 ? near + 3 : near);
  if (!a.beast) { if (a.lod !== (lod ? 1 : 0)) { const E = a.e, ready = E && E.st >= 1 && (lod ? E.full : E.far); if (ready || built < (a.lod < 0 ? 2 : 1)) { if (!ready && E?.st >= 1) built++; dress(a, lod); } } if (a.lod < 0) { a.root.visible = false; return false; } } else if (!a.ready) { a.root.visible = false; return false; }
  // how fast it is really going, on the ground as drawn
  const vx = (x - a.px) / Math.max(dt, .001), vz = (z - a.pz) / Math.max(dt, .001); a.px = x; a.pz = z; let v = Math.hypot(vx, vz); if (v > 40) v = 0; const st = a.st; st.speed += (v - st.speed) * Math.min(1, dt * 12);
  const r = a.root, sc = (a.scale || 1) * (e.scale || 1); r.position.set(x, y, z); r.rotation.y = yaw; r.scale.setScalar(sc); r.visible = true; r.matrixAutoUpdate = true;
  // what it is doing
  const A = e.anim, flash = A.flash || 0; if (flash > (a.wasFlash || 0) + .2) { st.hurt = 1; a.fightT = now + 5; } a.wasFlash = flash; st.hurt = Math.max(0, (st.hurt || 0) - dt * 4.5); if (a.mat.uniforms.uFlash) a.mat.uniforms.uFlash.value = flash * .55;
  if (A.atk > (a.wasAtk || 0) + .3 && !e.casting && !e.mcast) { a.fightT = now + 5; if (!a.act || now - a.act.t0 > .12) begun(a, e); } a.wasAtk = A.atk; const C = e.casting || e.mcast; if (C) a.fightT = now + 4;
  st.fight = !e.dead && now < (a.fightT || 0); st.dead = e.dead && !e.corpse ? clamp((G.gameTime - e.deadT) / .75, .02, 1) : 0; st.sit = false; st.work = e.sit ? 'ground' : e.work || (e.anim.mv >= 1.5 ? 'ground' : null); st.ride = e.mountEnt ? e.rideY || .8 : 0; st.swim = !!e.swim; st.talk = hooks.talk?.(e) || false; st.sneak = !!e.sneaking;
  if (e.cower) { st.work = 'pray'; } a.mat.uniforms.uAlpha && (a.mat.uniforms.uAlpha.value = e.fade ?? 1);
  // an ability being called up, a blow, a shot
  if (C && !e.dead) { const q = clamp(C.t / Math.max(.2, C.total), 0, 1), k = a.cast || (a.cast = { name: 'cast', hk: [.62] }); k.c = 'cast.' + (hooks.clip?.(e, C) || 'Gather'); if (a.castOf !== C) { a.castOf = C; } k.u = Math.min(.58, q * .58); st.act = k; a.castOn = k; }
  else if (a.castOn) { a.act = { ...a.castOn, t0: now - .02, dur: .55, u0: .56 }; a.castOn = null; st.act = null; }
  if (!C) { const q = a.act; if (q) { const u = q.u0 + (now - q.t0) / q.dur; if (u >= 1 || e.dead) { a.act = null; st.act = null; } else { q.u = u; st.act = q; } } else st.act = null; }
  // everybody near looks round at you, or at whoever they are fighting
  const T = e.isHero ? (G.gameTarget !== e ? G.gameTarget : null) : st.fight ? e.target : d < 30 && !e.mob ? G.player : null; let want = 0; if (T && T !== e && !e.dead) { const tx = T.x - x, tz = T.z - z, td = Math.hypot(tx, tz); if (td < (st.fight ? 30 : 6) && td > .3) { const w = wrap(Math.atan2(tx, tz) - yaw); if (Math.abs(w) < 1.9) want = w; } } st.look = (st.look || 0) + (want - (st.look || 0)) * Math.min(1, dt * 5); if (Math.abs(st.look) < .01) st.look = 0;
  if (st.fight && T) { const td = Math.hypot(T.x - x, T.z - z); st.pitch = clamp(((T.y || 0) - y + (T.scale || 1) * .4 - .4) / Math.max(2, td), -.6, .6); } else st.pitch = 0;
  // those far off move less often
  const every = d < 24 ? 1 : d < 45 ? 2 : d < 80 ? 4 : 8; a.wait = (a.wait || 0) + dt; if (every === 1 || (frame + (a.id || 0)) % every === 0 || st.dead) { a.beast ? moveBeast(a, a.wait, st, e) : animate(a, Math.min(.2, a.wait), st); a.wait = 0; }
  return true; }
// a blow or a shot: which, by what is in the hand
const pick = a => a[Math.random() * a.length | 0], SW = { sword: ['sword.slash', 'sword.backhand', 'sword.thrust'], dagger: ['dagger.slash', 'dagger.backhand', 'dagger.short'], mace: ['mace.chop', 'mace.backhand', 'mace.uppercut'], axe: ['axe.chop', 'axe.wide-slash'], hammer: ['hammer.wide-sweep', 'hammer.ground-slam'], spear: ['spear.thrust', 'spear.sweep', 'spear.quick'], staff: ['staff.strike', 'staff.back'], fist: ['fist.jab', 'fist.cross', 'fist.elbow', 'fist.upper'], lantern: ['cast.Flick', 'cast.Snap'], orb: ['cast.Flick', 'cast.Snap', 'cast.Clasp'] }, BIG = { sword: 'sword.spin', dagger: 'dagger.lunge', mace: 'mace.charged-uppercut', axe: 'axe.overhead-slam', hammer: 'hammer.charged-slam', spear: 'spear.lunge', fist: 'fist.haymaker', staff: 'staff.whirl' };
function begun(a, e) { if (a.beast) { a.act = { name: 'bite', t0: now, dur: .55, u0: .12, h: .30 }; return; } const w = a.gear.weapon?.type || 'fist', u = LX.used?.get(e); LX.used?.delete(e); if (u?.clip) { a.act = { name: 'cast', c: 'cast.' + u.clip, hk: [.4], t0: now, dur: .62, u0: .16 }; return; }
  if (w === 'pistol' || w === 'rifle' || w === 'cannon') { a.act = { name: 'shot', h: .14, t0: now, dur: w === 'cannon' ? .6 : .42, u0: .10, both: a.gear.offhand?.type === 'pistol' && (a.alt = !a.alt) }; return; }
  const c = u?.big && BIG[w] ? BIG[w] : pick(SW[w] || SW.fist); a.act = { name: 'swing', c, hk: [.36], t0: now, dur: w === 'hammer' ? .72 : .56, u0: .14 }; }
export function act(e, q) { const a = e.model; if (a) a.act = { t0: now, u0: 0, dur: .7, ...q }; }
// done for this picture: whoever was not asked for is put away
export function end() { for (const a of all) if (a.used !== frame) { if (a.root.visible) a.root.visible = false; if (!a.ent || a.ent.remove || frame - a.used > 240) { if (a.ent?.model === a) a.ent.model = null; free(a); } } if (frame % 120 === 0) tidy(now); }
export function clear() { for (const a of [...all]) { if (a.ent?.model === a) a.ent.model = null; free(a); } }
export const count = () => all.size;
// where a weapon's far end is, for whatever comes out of it
const _v = new THREE.Vector3(); export function muzzle(e, out, hand = 'R', far) { const a = e.model; if (!a || a.beast || !a.B || !a.root.visible) return null; const w = a.gear.weapon?.type, l = far ?? (w === 'rifle' ? .48 : w === 'pistol' ? .26 : w === 'cannon' ? .46 : w === 'sword' ? .5 : w === 'lantern' ? .06 : .16); const b = hand === 'L' ? a.B.wL : a.B.wR; b.updateWorldMatrix(true, false); return out.set(0, l, w === 'lantern' ? .1 : -.03).applyMatrix4(b.matrixWorld); }
LX.actors = { all, begin, draw, end };
