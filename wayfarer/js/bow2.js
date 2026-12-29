// Wayfarer: the bow, again, and a first-person view (Build 11.6). Rod: "bow combat kind of sucks; look up the best
// 3D archery and add first person to see if it is any better." What the best ones share (Horizon, Breath of the
// Wild, Kingdom Come, Skyrim): you aim it yourself at a crosshair; drawing to full feels and sounds different from a
// snap shot; arrows fly fast and drop a little, never float or home; a hit is unmistakable (a thunk, a marker, the
// arrow left standing in what it hit); you can slow the world down to line up a hard shot; holding a full draw costs
// you; a head is worth more than a body.
//   Aiming: drawing pulls the camera in over your right shoulder and narrows the view; a crosshair shows where the
//     arrow will go (a ring that tightens as the draw fills, and widens if you move). The arrow flies to what is under
//     the crosshair, so you can hit what you point at, on the ground, on a wall, or a head.
//   The draw: a creak as it comes back and a click at full. Let go within a breath of the click for a clean release
//     (more harm, dead straight). Hold a full draw too long and the bow starts to shake and eats stamina.
//   Focus: hold block (right mouse) while drawing to slow the world down, for as long as stamina lasts. Drawing in
//     the air does it on its own, and you hang in the air while you aim.
//   Hits: a thunk, a mark on the crosshair (red for a head), and the arrow stays standing in what it hit for a while.
//   First person: B (or System, View) switches it. You see your bow (or your weapon) in your hands, and the arrow come
//     back on the string.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import * as R from './rules.js';
import { ITEMS } from './data.js';
import { M } from './toon.js';
import { weaponMesh } from './chars.js';
import { GB } from './geo.js';

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const fp = () => !!S.opts?.fp && !G.creator && !G.titleCam;
const bowOut = () => { const w = ITEMS[S.eq?.weapon]; return w?.wtype === 'bow'; };
X.fpToggle = () => { S.opts = S.opts || {}; S.opts.fp = !S.opts.fp; R.keepOpts?.(); X.toast?.(S.opts.fp ? 'First person. Switch view again to go back.' : 'Third person.'); };

// ---------- the crosshair ----------
let xh = null, hitT = 0, hitHead = false, cleanT = 0;
function cross() { if (xh) return xh; xh = document.createElement('div'); xh.id = 'xhair';
  xh.style.cssText = 'position:fixed;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:5;display:none';
  xh.innerHTML = '<div class="xr" style="position:absolute;border:2px solid rgba(255,255,255,.9);border-radius:50%;box-shadow:0 0 2px rgba(0,0,0,.7)"></div><div class="xd" style="position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 2px #000"></div><div class="xh" style="position:absolute;left:-9px;top:-9px;width:18px;height:18px;opacity:0;font:bold 18px/18px sans-serif;text-align:center;color:#fff;text-shadow:0 0 3px #000">✕</div>';
  document.body.appendChild(xh); return xh; }
X.hitMark = head => { hitT = .35; hitHead = !!head; X.sfx?.('thunk'); };
// how wide the shot will scatter now (radians)
export function spread() { const p = G.player; if (!p) return 0; const a = p.aim || 0, sk = R.sk('archery') || 5, mv = Math.hypot(p.vx || 0, p.vz || 0);
  let s = (.05 * (1 - a) + .004) * (1.25 - sk * .008) + Math.min(.04, mv * .006) * (p.sneak ? .5 : 1) + (p.fullT > 2.2 ? Math.min(.05, (p.fullT - 2.2) * .02) : 0); if (!p.grounded && !p.swim) s += .01; return Math.max(0, s); }
X.bowSpread = spread;

// ---------- where the crosshair points ----------
const _o = new THREE.Vector3(), _f = new THREE.Vector3();
X.aimPoint = () => { const c = G.cam, cell = G.cell, p = G.player; if (!c || !cell || !p) return null; c.getWorldDirection(_f); _o.copy(c.position);
  let best = 1e9, pt = null;
  for (const e of G.ents) { if (e === p || e.dead || e.gone || e.team === 'summon' || e.follower) continue; const h = e.h || 1.6, rr = Math.max(.35, e.r || .4) + .05;
    for (const [cy, r] of [[e.y + h * .5, rr * 1.05], [e.y + h * .88, rr * .7]]) { const ox = _o.x - e.x, oy = _o.y - cy, oz = _o.z - e.z, b = ox * _f.x + oy * _f.y + oz * _f.z, cc = ox * ox + oy * oy + oz * oz - r * r, d = b * b - cc; if (d < 0) continue; const t = -b - Math.sqrt(d); if (t > 1 && t < best && t < 140) { best = t; pt = new THREE.Vector3(_o.x + _f.x * t, _o.y + _f.y * t, _o.z + _f.z * t); } } }
  if (cell.hgt) for (let t = 1.5; t < Math.min(best, 160); t += .6) { const x = _o.x + _f.x * t, y = _o.y + _f.y * t, z = _o.z + _f.z * t; if (y < cell.hgt(x, z)) { pt = new THREE.Vector3(x, y, z); break; } }
  return pt || new THREE.Vector3(_o.x + _f.x * 120, _o.y + _f.y * 120, _o.z + _f.z * 120); };

// ---------- the draw: called every frame from playerCombat while a bow is out ----------
// returns extra for the shot: { perfect } or null
let drawSnd = 0;
X.bowTick = (p, dt, I, drawing) => { const st0 = p.st;
  if (drawing) { if (!drawSnd) { drawSnd = 1; X.sfx?.('bowdraw'); if (S.sheathed) { S.sheathed = false; X.regear?.(); } }
    if (p.aim >= 1) { const was = p.fullT || 0; p.fullT = was + dt; if (!was) { X.sfx?.('bowfull'); cleanT = .3; }
      if (p.fullT > 2.2) { p.st = Math.max(0, p.st - dt * (6 + (p.fullT - 2.2) * 6)); const k = Math.min(1, (p.fullT - 2.2) * .5) * .5; G.camYaw += Math.sin(G.time * 3.1) * dt * k; G.camPitch += Math.sin(G.time * 2.3 + 1) * dt * k * .6; if (p.st <= 0) p.aim = .7; } }
    else p.fullT = 0;
    // focus: slow the world down
    const air = !p.grounded && !p.swim && !p.ride;
    if ((I.alt || air) && p.st > 2) { G.slowT = Math.max(G.slowT || 0, .12); G.focus2 = 1; p.st -= dt * (air ? 10 : 14); if (air) p.vy = Math.max(p.vy, -1.2); } else G.focus2 = 0;
  } else { drawSnd = 0; G.focus2 = 0; }
  return st0; };
X.bowRelease = p => { const perfect = (p.fullT || 0) > 0 && (p.fullT || 0) <= .3; p.fullT = 0; drawSnd = 0; G.focus2 = 0; return { perfect }; };

// ---------- arrows that stay where they struck ----------
const stuck = []; let aGeo = null;
const geo = () => { if (aGeo) return aGeo; aGeo = new THREE.CylinderGeometry(.013, .013, .75, 4).rotateX(Math.PI / 2); const n = aGeo.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const z = aGeo.attributes.position.getZ(i); const f = z > .3; c[i * 3] = f ? .9 : .78; c[i * 3 + 1] = f ? .9 : .64; c[i * 3 + 2] = f ? .86 : .46; } aGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return aGeo; };
X.arrowStick = (s, hit) => { const cell = G.cell; if (!cell?.group) return; const m = new THREE.Mesh(geo(), M.char), sp = Math.hypot(s.vx, s.vy, s.vz) || 1, dx = s.vx / sp, dy = s.vy / sp, dz = s.vz / sp;
  const x = s.x - dx * .25, y = s.y - dy * .25, z = s.z - dz * .25; m.position.set(x, y, z); m.lookAt(x + dx, y + dy, z + dz); cell.group.add(m);
  const o = { m, cell, t: hit ? 8 : 24, e: hit || null }; if (hit) { const c = Math.cos(-hit.yaw), sn = Math.sin(-hit.yaw); o.lx = (x - hit.x) * c + (z - hit.z) * sn; o.lz = -(x - hit.x) * sn + (z - hit.z) * c; o.ly = y - hit.y; o.yaw0 = hit.yaw; o.q = m.quaternion.clone(); }
  stuck.push(o); if (stuck.length > 40) { const a = stuck.shift(); a.cell.group.remove(a.m); } };
const _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
function stuckTick(dt) { for (let i = stuck.length - 1; i >= 0; i--) { const o = stuck[i]; o.t -= dt; if (o.t <= 0 || o.cell !== G.cell || (o.e && o.e.gone)) { o.cell.group.remove(o.m); stuck.splice(i, 1); continue; }
    if (o.e) { const e = o.e, c = Math.cos(e.yaw), s = Math.sin(e.yaw); o.m.position.set(e.x + o.lx * c + o.lz * s, e.y + o.ly + (e.dead ? -.3 : 0), e.z - o.lx * s + o.lz * c); _q.setFromAxisAngle(_up, e.yaw - o.yaw0); o.m.quaternion.copy(_q).multiply(o.q); } } }

// ---------- camera: over the shoulder while drawing, or first person ----------
let ak = 0;
X.aimK = dt => { const p = G.player; const want = p && (p.aim || 0) > 0 && bowOut() && !fp() ? 1 : 0; ak = damp(ak, want, want ? 9 : 6, dt); return ak; };
const _d = new THREE.Vector3();
// Build 16.46: with anything but a bow you see your own arms and what is in them, moved by the same blows as everybody else sees (swing.js), and not a
// weapon hung in front of the lens. The body is brought up a little under the eye and leans as you look; only the head is left out.
const headless = (m, on) => { const h = m?.B?.head; if (h && !!m.fpNoHead !== on) { m.fpNoHead = on; h.scale.setScalar(on ? .001 : 1); } };
const _bodyE = new THREE.Euler(0, 0, 0, 'YXZ'), _bodyO = new THREE.Vector3();
function bodyUnder(p, cam, yaw, pit) { const m = p.model, k = m.root.scale.x; headless(m, true); m.root.visible = true; _bodyE.set(pit * .9, yaw + Math.PI, 0); m.root.rotation.order = 'YXZ'; m.root.rotation.copy(_bodyE); _bodyO.set(0, -1.33 * k, -.10).applyEuler(_bodyE); m.root.position.copy(cam.position).add(_bodyO); m.fpX = Math.max(.35, Math.min(1, cam.aspect / 1.35)); p.fpBody = 1; }
X.camMode = (dt, cam) => { const p = G.player; if (!fp() || !p || p.dead || !p.model) { if (p?.model?.root && p.fpHid) { p.model.root.visible = true; p.fpHid = 0; } if (p?.fpBody) { p.fpBody = 0; headless(p.model, false); p.model.root.rotation.set(0, p.yaw, 0); } vm(false); return false; }
  const own = p.model.kind === 'human' && !bowOut() && !p.ride && !p.swim && !p.seat; if (!own) { headless(p.model, false); p.fpBody = 0; } if (!own && p.model.root.visible) { p.model.root.visible = false; p.fpHid = 1; } const yaw = G.camYaw, pit = G.camPitch, h = (p.model.L?.h || 1) * (p.sneak ? 1.12 : 1.58) + (p.swim ? .3 : p.ride ? .5 : 0);
  _d.set(-Math.sin(yaw) * Math.cos(pit), -Math.sin(pit), -Math.cos(yaw) * Math.cos(pit));
  cam.position.set(p.x - Math.sin(yaw) * .12, p.y + h, p.z - Math.cos(yaw) * .12); cam.lookAt(cam.position.x + _d.x, cam.position.y + _d.y, cam.position.z + _d.z);
  if (!p.act?.roll && !p.ride && !p.seat) p.yaw = yaw + Math.PI;
  const zoom = (p.aim || 0) > 0 && bowOut() ? (p.aim || 0) : 0, f = 68 - zoom * 20; if (Math.abs(cam.fov - f) > .05) { cam.fov = damp(cam.fov, f, 8, dt); cam.updateProjectionMatrix(); }
  if (cam.near !== .05) { cam.near = .05; cam.updateProjectionMatrix(); }
  if (own) { vm(false); if (cam.near !== .05) { cam.near = .05; cam.updateProjectionMatrix(); } bodyUnder(p, cam, yaw, pit); } else vm(true, dt); return true; };
X.fpPitch = () => fp();

// ---------- what you see in your hands in first person ----------
let VM = null, vmId = null, vArrow = null, vString = null;
function vm(on, dt = 0) { const cam = G.cam; if (!cam) return; if (!on) { if (VM) VM.visible = false; if (cam.near !== .2 && !fp()) { cam.near = .2; cam.updateProjectionMatrix(); } return; }
  if (!cam.parent) G.scene.add(cam); const id = S.eq?.weapon || null;
  if (!VM || vmId !== id) { if (VM) cam.remove(VM); VM = new THREE.Group(); vmId = id; vArrow = vString = null; const it = ITEMS[id];
    if (it?.wtype === 'bow') { const b = weaponMesh(it.look, M.char); b.rotation.set(-Math.PI / 2, 0, .1); b.position.set(-.13, -.1, -.62); b.scale.setScalar(.9); VM.add(b); VM.userData.bow = b;
      vArrow = new THREE.Mesh(geo(), M.char); vArrow.scale.set(.42, .42, .78); vArrow.position.set(-.1, -.085, -1.2); VM.add(vArrow);
      // Build 12.3: hands. The bow hand closes round the grip; the string hand holds the nock and comes back with the draw
      const sk = G.player?.model?.L?.skin ?? 0xd8a07a, hand = (w, cuff) => { const g = new GB(); g.box(.04, .046, .05, { col: sk }); g.box(.016, .02, .036, { p: [.024, .012, -.006], col: sk }); g.box(.046, .03, .05, { p: [0, -.004, .045], col: cuff }); return g.mesh(M.char); };
      const cuff = G.player?.model?.L?.top ?? 0x7a4a2a; VM.userData.hL = hand(1, cuff); VM.userData.hL.position.set(-.13, -.1, -.6); VM.userData.hL.rotation.set(0, .2, 0); VM.add(VM.userData.hL); VM.userData.hR = hand(1, cuff); VM.add(VM.userData.hR);
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); vString = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xe8e0c8 })); VM.add(vString); }
    else if (it) { const w = weaponMesh(it.look, M.char); w.position.set(.26, -.3, -.55); w.rotation.set(-.4, .2, -.15); VM.add(w); VM.userData.w = w; }
    cam.add(VM); }
  VM.visible = true; const p = G.player, a = p.aim || 0, bob = Math.sin(G.time * 9) * Math.min(1, Math.hypot(p.vx || 0, p.vz || 0) / 5) * .012;
  VM.position.set(0, bob, 0);
  if (vArrow) { vArrow.visible = a > 0 || !p.act; const pull = a * .2; vArrow.position.set(-.1 + a * .02, -.085 + a * .01, -1.2 + pull); const by = .5; const pos = vString.geometry.attributes.position.array, nz = -.64 + pull;
    pos.set([-.13, -.1 + by * .9, -.6, -.1 + a * .02, -.085, a > 0 ? nz - .03 : -.58, -.13, -.1 - by * .9, -.6]); if (VM.userData.hR) { VM.userData.hR.position.set(-.1 + a * .02, -.1, (a > 0 ? nz - .03 : -.58) + .02); VM.userData.hR.rotation.set(.3, -.3, 0); } vString.geometry.attributes.position.needsUpdate = true; vString.geometry.computeBoundingSphere();
    VM.position.x = -a * .03; }
  if (VM.userData.w) { const w = VM.userData.w, act = p.act, u = act && act.dur ? Math.min(1, act.t / act.dur) : 0; const sw = act && !act.roll ? Math.sin(u * Math.PI) : 0; w.rotation.set(-.4 - sw * 1.3, .2 + sw * .9, -.15 - sw * .5); w.position.set(.26 - sw * .2, -.3 + sw * .08, -.55 - sw * .12); if (p.blocking) { w.rotation.set(.1, .9, -1.2); w.position.set(.05, -.18, -.5); } } }

// ---------- every frame ----------
X.bowFrame = dt => { const p = G.player; stuckTick(dt); const el = cross(), aiming = p && (p.aim || 0) > 0 && bowOut();
  const show = !!p && !G.menu && !p.dead && (aiming || fp()); el.style.display = show ? 'block' : 'none'; if (!show) return;
  const s = aiming ? spread() : 0, px = Math.max(8, Math.min(60, s * (innerHeight / ((G.cam?.fov || 52) * Math.PI / 180)))), r = el.querySelector('.xr');
  r.style.width = r.style.height = px * 2 + 'px'; r.style.left = r.style.top = -px + 'px'; r.style.display = aiming ? 'block' : 'none'; r.style.borderColor = (p.fullT > 0 && p.fullT <= .3) ? 'rgba(255,220,120,.95)' : p.fullT > 2.2 ? 'rgba(255,140,120,.9)' : 'rgba(255,255,255,.85)';
  const h = el.querySelector('.xh'); hitT = Math.max(0, hitT - dt); h.style.opacity = hitT > 0 ? Math.min(1, hitT * 4) : 0; h.style.color = hitHead ? '#ff5040' : '#fff';
  let v = document.getElementById('focusVeil'); if (!v) { v = document.createElement('div'); v.id = 'focusVeil'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(20,30,40,.55) 100%)'; document.body.appendChild(v); }
  v.style.opacity = G.focus2 ? 1 : 0; };
