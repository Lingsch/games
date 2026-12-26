// Wayfarer: what you see of a fight at close quarters (Build 16.46). Two things. The view: seen from straight behind and level, your own head hides whoever you are
// fighting, so with a foe close ahead it lifts a little and looks at a point between the two of you; it goes back by itself. The mark: a ring on the ground
// under whoever your next blow will go to, so that you can see where you are aiming. Both can be switched off in Settings.
import * as THREE from './three.js';
import { G, S, X, clamp, damp, dist, angDiff } from './core.js';
import { ITEMS } from './data.js';
import * as C from './combat.js';

const N = 40; let k = 0, fx = 0, fz = 0, pit = .54, ring = null, who = null, show = 0, tick = 0, idle = 9, lookWas = 0;
const armed = p => !p.bound && S.sheathed ? null : ITEMS[p.bound?.id || S.eq.weapon] || 'fist';
// pulling the attack button (ui.js) turns the view with a bow, a staff that casts, or in first person; with anything else it says which way to strike
X.pullsView = () => { const w = armed(G.player || {}); return !!S.opts?.fp || w?.wtype === 'bow' || !!w?.staff; };
const busy = p => p.dead || p.swim || p.ride || p.boat || p.barrel || p.seat || p.glide || G.cut || G.crow || G.menu || p.carry;
// Who the next blow goes to: the lock, or whoever stands nearest the line you are aiming along
export const mark = () => who; X.fightMark = mark;
X.fightView = dt => { const p = G.player, w = p && armed(p), melee = !!w && w.wtype !== 'bow', hot = p && (G.combatT > 0 || p.readyT > 0 || p.act?.swing || G.threat); let t = null;
  if (p && melee && !busy(p)) { const f = C.foeAhead(p, (w.reach || 1.25) + 3.2); if (f && (hot || f.ai?.tgt === p || p.act?.swing)) t = f; }
  who = t && dist(t, p) - (t.r || .4) < (w.reach || 1.25) + 2.4 ? t : null; let want = 0; if (t && S.opts?.fightCam !== false && !S.opts?.fp && !(p.aim > 0)) { const d = dist(t, p), look = G.camYaw + Math.PI, off = Math.abs(angDiff(look, Math.atan2(t.x - p.x, t.z - p.z))); want = clamp((8 - d) / 3, 0, 1) * clamp((1.9 - off) / .7, 0, 1); }
  // high enough to see the middle of him over your own head: a man a little, a rat at your feet a good deal
  if (t && want > 0) pit = damp(pit, clamp(Math.atan2(1.74 * (p.model.L?.h || 1) - ((t.y || 0) - p.y) - Math.min((t.h || 1.6) * .5, 1.1), Math.max(1, dist(t, p))) + .05, .54, .84), 4, dt);
  k = damp(k, want, want > k ? 3.2 : 1.6, dt); if (k < .002) k = 0; if (t) { fx = damp(fx, clamp((t.x - p.x) * .34, -1.3, 1.3), 6, dt); fz = damp(fz, clamp((t.z - p.z) * .34, -1.3, 1.3), 6, dt); } else { fx = damp(fx, 0, 2, dt); fz = damp(fz, 0, 2, dt); }
  drift(want > 0 ? t : null, dt); drawRing(p, dt); drawArrow(p); return k; };
X.fightAt = () => [fx * k, fz * k];
// The view also takes a step to the side, so that he is not hidden behind your own back: as far as it takes to see past your shoulder, and less the further off
// he is. To your right as a rule, since that is where the weapon is. With somebody locked it holds there; otherwise it drifts there by itself, unless you have just turned the view.
const room = d => Math.min(.40, .70 / Math.max(1, d));
X.fightSide = t => { const p = G.player; if (S.opts?.fightCam === false || !p || !armed(p) || busy(p) || p.aim > 0) return 0; const b = Math.atan2(t.x - p.x, t.z - p.z) + Math.PI, d = dist(t, p); return d > 9 ? 0 : room(d) * (angDiff(b, G.camYaw) < -.06 ? -1 : 1) * clamp((9 - d) / 3, 0, 1); };
function drift(t, dt) { const moved = Math.abs((G.lookT || 0) - lookWas) > 1e-4; lookWas = G.lookT || 0; idle = moved ? 0 : idle + dt; if (!t || G.lockOn || k < .15 || idle < .7) return; const p = G.player, cur = angDiff(Math.atan2(t.x - p.x, t.z - p.z) + Math.PI, G.camYaw), want = X.fightSide(t); if (!want || Math.abs(cur) >= Math.abs(want)) return; G.camYaw += (want - cur) * (1 - Math.exp(-dt * 2.4)) * k; }
X.fightPitch = () => pit;
// The radius closes on contact. Width changes convey the timing without relying on colour.
function cue(e) {
  if (!e || e.dead || e.gone || e.yielded) return 'none';
  if (e.stun > 0) return 'open';
  const a = e.act;
  if (!a || a.tgt !== G.player || a.done || a.shot || !a.dmg) return 'normal';
  if (a.dur * a.hitU - a.t <= .15) return 'imminent';
  return a.heavy ? 'heavy' : 'windup';
}
function drawRing(p, dt) { const on = who && S.opts?.aimRing !== false && G.cell; show = damp(show, on ? 1 : 0, 12, dt); if (show < .02) { if (ring) ring.visible = false; return; }
  if (!ring) { const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } g.setIndex(ix); ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, depthWrite: false, opacity: .5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); ring.frustumCulled = false; ring.renderOrder = 3; }
  if (ring.parent !== G.cell.group) G.cell.group.add(ring); if (who) ring.userData.e = who; const e = ring.userData.e; if (!e) return; tick += dt;
  const state = cue(e), swing = state === 'windup' || state === 'heavy' || state === 'imminent';
  const closing = swing ? clamp(1 - e.act.t / (e.act.dur * e.act.hitU), 0, 1) : 0;
  const r = (e.r || .4) * 1.15 + .22 + (1 - show) * .5 + closing * .46;
  const w = state === 'open' ? .055 + .07 * clamp(e.stun, 0, 1) : swing ? .08 + .075 * (1 - closing) : .05 + Math.sin(tick * 5) * .006;
  const P = ring.geometry.attributes.position.array, c = G.cell, base = e.y || 0;
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, s = Math.sin(a), o = Math.cos(a); for (let j = 0; j < 2; j++) { const q = r + j * w, x = e.x + s * q, z = e.z + o * q, y = c.outdoor ? Math.max(c.hgt(x, z), base - .5) : base, n = (i * 2 + j) * 3; P[n] = x; P[n + 1] = Math.min(y, base + .7) + .045; P[n + 2] = z; } }
  ring.geometry.attributes.position.needsUpdate = true; ring.visible = true; ring.material.opacity = (swing || state === 'open' ? .94 : .62) * show;
  ring.material.color.setHex(state === 'open' ? 0x64ffce : state === 'imminent' ? 0xffffff : state === 'heavy' ? 0xff4935 : state === 'windup' ? 0xff973a : G.lockOn === e ? 0xffc04a : 0xfff0c8); }
// while the attack button is being pulled: an arrow on the ground, the way the blow will go
let arrow = null; const AR = [[-.05, .72], [.05, .72], [-.05, 1.42], [.05, 1.42], [-.19, 1.38], [.19, 1.38], [0, 1.86]];
function drawArrow(p) { const on = p && G.input.aim != null && !G.lockOn && !X.pullsView() && !busy(p) && S.opts?.aimRing !== false && G.cell; if (!on) { if (arrow) arrow.visible = false; return; }
  if (!arrow) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(AR.length * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex([0, 2, 1, 1, 2, 3, 4, 6, 5]); arrow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, depthWrite: false, opacity: .66, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); arrow.frustumCulled = false; arrow.renderOrder = 3; }
  if (arrow.parent !== G.cell.group) G.cell.group.add(arrow); const a = C.aimYaw(p), s = Math.sin(a), o = Math.cos(a), P = arrow.geometry.attributes.position.array, c = G.cell; AR.forEach(([x, z], i) => { const X0 = p.x + s * z + o * x, Z0 = p.z + o * z - s * x; P[i * 3] = X0; P[i * 3 + 1] = (c.outdoor ? Math.min(c.hgt(X0, Z0), p.y + .7) : p.y) + .05; P[i * 3 + 2] = Z0; }); arrow.geometry.attributes.position.needsUpdate = true; arrow.visible = true; }
X.meleeTest = { state: () => ({ k, fx, fz, pit, cue: cue(who), who: who?.name || who?.mk || null, ring: !!ring?.visible, arrow: !!arrow?.visible }) };
