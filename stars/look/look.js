// Stars Beneath: the look of the world you stand in. enter() is told when a world has been built; light() works out sky, sun, shade and haze
// from the hour; present() works out the shadows and draws. The rest of the game still sets R.sun and R.scene.fog here and there: those no
// longer mean anything, and this file has the last word.
import * as THREE from '../js/three.js';
import { G, S as LS, X as LX, clamp, lerp, WIND } from './core.js';
import { U, M, charLight, clearLights, addLight } from './toon.js';
import { env } from './lume.js';
import { sky, SKY, setBodies } from './sky.js';
import { present as post, POST } from './post.js';
import { setGround } from './ground.js';
import { WORLDS, SPACE_NEB, AIR } from './worlds.js';
export { WORLDS, AIR, U, M, SKY, POST, LX, G };
const C = h => new THREE.Color(h), c1 = new THREE.Color(), c2 = new THREE.Color(), sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const T3 = t => ({ top: C(t[0]), mid: C(t[1]), bot: C(t[2]), sun: t[3], shade: t[4], fog: C(t[5]) }), blank = () => ({ top: C(0), mid: C(0), bot: C(0), sun: [0, 0, 0], shade: [0, 0, 0], fog: C(0) });
const PAL = new Map(), pal = (w, k) => { const key = w.key + k; let p = PAL.get(key); if (!p) PAL.set(key, p = T3(w[k] || w.day)); return p; };
const mix = (o, a, b, k) => { o.top.lerpColors(a.top, b.top, k); o.mid.lerpColors(a.mid, b.mid, k); o.bot.lerpColors(a.bot, b.bot, k); o.fog.lerpColors(a.fog, b.fog, k); for (let i = 0; i < 3; i++) { o.sun[i] = lerp(a.sun[i], b.sun[i], k); o.shade[i] = lerp(a.shade[i], b.shade[i], k); } return o; };
for (const k in WORLDS) WORLDS[k].key = k;
const st = { w: WORLDS.moon, p: blank(), day: 1, night: 0, land: 'moon', cell: null, space: false }; export const LOOK = st;
// ---------- a world has been built ----------
// o: { zone, land (which row of WORLDS), inside, tint, walls, hgt, ground (mesh), spec (overrides) }
export function enter(o) { const base = WORLDS[o.land] || WORLDS.moon, w = st.w = { ...base, ...(o.spec || {}), key: (o.spec?.key || base.key) }; st.land = o.land; st.o = o; st.space = false; for (const k of ['day', 'dusk', 'night']) PAL.delete(w.key + k);
  if (o.fog) { const f = c1.set(o.fog); w.key += o.fog; const g = '#' + f.getHexString(); w.day = [g, g, g, w.day[3].map((v, i) => v * [.94 + f.r * .3, .94 + f.g * .3, .94 + f.b * .3][i]), w.day[4].map((v, i) => v * .72 + [f.r, f.g, f.b][i] * .85), g]; PAL.delete(w.key + 'day'); }
  const cell = st.cell = G.cell = { outdoor: !w.inside, group: o.group, dark: !!w.inside, lit: w.lit, gcol: o.gcol || null, hgt: o.hgt, col: { m: grid(o.walls || []), _cells: (x0, z0, x1, z1, f) => { for (let i = Math.floor(x0 / 8); i <= Math.floor(x1 / 8); i++) for (let j = Math.floor(z0 / 8); j <= Math.floor(z1 / 8); j++) f(i + ',' + j); } } };
  setBodies(w.bodies || []); setGround(w.ground); LX.lumeAgain?.(); U.uBounce.value.set(.9, .9, .9); return cell; }
// walls, as boxes the lamps can see
function grid(W) { const m = new Map(); for (const w of W) { const L = Math.hypot(w.dx, w.dz) / 2, o = { x: (w.x1 + w.x2) / 2, z: (w.z1 + w.z2) / 2, hw: L, hd: Math.max(.12, w.th * .4), yaw: -Math.atan2(w.dz, w.dx) }, r = L + 1; for (let i = Math.floor((o.x - r) / 8); i <= Math.floor((o.x + r) / 8); i++) for (let j = Math.floor((o.z - r) / 8); j <= Math.floor((o.z + r) / 8); j++) { const k = i + ',' + j; let q = m.get(k); if (!q) m.set(k, q = []); q.push(o); } } return m; }
export function space(sys) { if (st.space === sys) return; st.space = sys; st.w = WORLDS.space; setBodies([]); G.cell = { outdoor: true, group: null, col: null }; st.cell = G.cell; }
export const leaveSpace = () => { if (st.space) { st.space = false; if (st.o) enter(st.o); } };
// ---------- the hour ----------
const _d = new THREE.Vector3();
export function light(time) { const w = st.w, p = st.p; let ph = ((time / 1440) + .3) % 1; if (ph < 0) ph += 1; let day = 1, night = 0, dusk = 0;      // a 24-minute day, as it always was
  if (w.inside || st.space) mix(p, pal(w, 'day'), pal(w, 'day'), 0);
  else { const D = pal(w, 'day'), K = pal(w, 'dusk'), N = pal(w, 'night'); if (ph < .15) { dusk = 1 - ph / .15; mix(p, K, D, sm(ph / .15)); } else if (ph < .5) mix(p, D, D, 0); else if (ph < .62) { dusk = (ph - .5) / .12; mix(p, D, K, sm(dusk)); } else if (ph < .70) { night = (ph - .62) / .08; dusk = 1 - night; mix(p, K, N, sm(night)); } else if (ph < .92) { night = 1; mix(p, N, N, 0); } else { night = 1 - (ph - .92) / .08; dusk = 1 - night; mix(p, N, K, sm(1 - night)); } }
  // where the sun stands; by night the light comes from whatever hangs highest
  const nn = sm((night - .35) / .3); if (st.space) _d.set(.52, .46, .72).normalize(); else if (w.inside) _d.set(.32, .86, .40).normalize(); else { const u = clamp((ph + .06) / .74, 0, 1), el = .16 + Math.sin(u * Math.PI) * .86, az = -1.75 + u * 3.5; const b = w.bodies?.find(q => q.kind !== 'burnt'); const el2 = b ? Math.max(.62, b.el) : .85, az2 = b ? b.az : .6; const E = lerp(el, el2, nn), A = lerp(az, az2, nn); _d.set(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)); }
  if (w.inside || st.space || U.uSunDir.value.dot(_d) < .99999) U.uSunDir.value.copy(_d);
  env.day = w.inside ? 0 : lerp(1, .55, night); env.night = night; st.day = 1 - night; st.night = night; st.dusk = dusk; env.rain = st.rain || 0; env.mist = w.mist && !st.space ? w.mist : null; const k = 1 - .35 * (st.rain || 0);
  U.uSunCol.value.setRGB(p.sun[0] * k, p.sun[1] * k, p.sun[2] * k); U.uShade.value.setRGB(p.shade[0], p.shade[1], p.shade[2]); U.uFogCol.value.copy(p.fog); U.uFogNear.value = w.see[0] * (st.low ? .8 : 1); U.uFogFar.value = w.see[1] * (st.low ? .85 : 1); U.uFogMax.value = w.inside ? .97 : .90; U.uGlow.value = w.inside ? 1 : clamp(Math.max(night, dusk * .8), 0, 1);
  SKY.uTop.value.copy(p.top); SKY.uMid.value.copy(p.mid); SKY.uBot.value.copy(p.bot); SKY.uSunC.value.setRGB(Math.min(1.1, p.sun[0]), Math.min(1.1, p.sun[1]), Math.min(1.1, p.sun[2])); const S3 = w.stars || [0, .3, 1], tri = v => night > 0 ? lerp(v[1], v[2], night) : lerp(v[0], v[1], dusk); SKY.uStars.value = tri(S3); SKY.uSunS.value = st.space || w.inside || night > .5 ? .0001 : .042;
  if (w.sun2 && night < .5) { const v = _d.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), w.sun2[0]); v.y += .06; v.normalize(); SKY.uSun2.value.set(v.x, v.y, v.z, w.sun2[1] * 1.6); } else SKY.uSun2.value.w = 0;
  const nb = st.space ? SPACE_NEB[st.space] || w.neb : w.neb; if (nb) { SKY.uNeb1.value.set(nb[0]); SKY.uNeb2.value.set(nb[1]); SKY.uNebK.value = tri(st.space ? w.neb[2] : nb[2]); } else SKY.uNebK.value = 0;
  if (w.cloud && !st.space) { SKY.uCloud.value.set(w.cloud[0]).multiply(c1.setRGB(Math.min(1, p.sun[0]), Math.min(1, p.sun[1]), Math.min(1, p.sun[2]))); SKY.uCloudK.value.set(w.cloud[1], w.cloud[2], 1, 0); } else SKY.uCloudK.value.x = 0;
  POST.k = .95 * (w.glow || 1); POST.vig = w.inside ? .30 : .20; LS.clock = time; }
// ---------- lamps ----------
let lampList = []; export function lamps(list) { lampList = list; }      // [{x, y, z, r, c:[r,g,b], night}] fixed in this world
const near = []; export function pickLamps(x, y, z, extra = []) { clearLights(); near.length = 0; const on = U.uGlow.value; for (const L of extra) near.push(L); if (on > .05 || st.w.inside) for (const L of lampList) { const d = (L.x - x) ** 2 + (L.z - z) ** 2; if (d < (L.r + 26) ** 2) { L.d = d; near.push(L); } } near.sort((a, b) => (a.d || 0) - (b.d || 0)); for (let i = 0; i < near.length && i < 8; i++) { const L = near[i], k = (L.k ?? 1) * (L.night ? on : 1); addLight(L.x, L.y, L.z, L.r, L.c[0] * k, L.c[1] * k, L.c[2] * k); } }
// ---------- once a frame ----------
export const see = (x, y, z, r) => U.uSee.value.set(x, y, z, r);
export function present(renderer, scene, cam, now, low) { U.uTime.value = now; G.time = now; G.renderer = renderer; G.scene = scene; G.cam = cam; st.low = low; U.uCamPos.value.copy(cam.position); charLight(cam); if (!low && !st.space) LX.lume?.(); else { U.uShP.value.x = 0; U.uTopP.value.w = 0; U.uNL.value = Math.min(U.uNL.value, 5); for (let i = 0; i < 8; i++) U.uPLc.value[i].w = 0; } post(renderer, scene, cam, low); }
export { sky };
