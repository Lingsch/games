// THE GUILD STREET: the guild as a row of buildings at night. Swipe along it; tap a building and your wizard walks to its door.
// Everything on it comes from Wayfarer: the houses (art/t.bin) and the people (art/c.bin). The street changes with the guild and with how the story ended.
import * as RD from './render.js';
import { THREE, R } from './render.js';
import { groundMat } from './ground.js';
import { S } from './state.js';
const GAP = 11.6, TAU = Math.PI * 2, cc = RD.cc, fx = RD.fx, ease = (a, b, k) => a + (b - a) * k;
export const PLACES = [
  { k: 'rewind', name: 'The Rewind Chamber', say: 'Where the guild brings you back.' }, { k: 'board', name: 'The Contract Hall', say: 'Work, posted by the guild.' }, { k: 'records', name: 'The Hall of Records', say: 'Every death, written down.' }, { k: 'vault', name: 'The Vault', say: 'Your gear and the guild bank.' }, { k: 'apoth', name: 'The Apothecary', say: 'Potions for your belt.' },
  { k: 'count', name: 'The Counting House', say: 'Loans at fifty percent.' }, { k: 'archive', name: 'The Archive', say: 'Shelving and research.' }, { k: 'merchant', name: 'The Merchant', say: 'New stock after every return.' }, { k: 'hire', name: "The Debtors' Yard", say: 'Wizards for rent.' }, { k: 'gate', name: 'The Gate & Map Room', say: 'Travel to the regions.' } ];
PLACES.forEach((p, i) => { p.x = i * GAP; }); const LAST = PLACES[PLACES.length - 1].x, at = Object.fromEntries(PLACES.map(p => [p.k, p]));
// who stands at each door (x, z), what they do while they wait, and where you stop to talk
const WHO = { rewind: [-2.9, 1.7, 'work'], board: [2.1, 1.5, 'work'], records: [2.3, 1.5, 'work'], vault: [-2.0, 1.4, 'idle'], apoth: [2.3, 1.5, 'work'], count: [-1.9, 1.5, 'work'], archive: [2.2, 1.6, 'work'], merchant: [1.7, 2.3, 'idle'], hire: [-2.1, 1.7, 'work'], gate: [-2.4, 1.8, 'idle'] }, STOP = { rewind: 0, board: .2, records: .3, vault: .3, apoth: .2, count: .4, archive: .2, merchant: -.6, hire: .3, gate: .4 };
// what stands in front of each house: piece, x, z, turn, size
const YARD = { rewind: [['y_circle', 0, 3.5, .524, .82], ['y_brazier', -4.4, 1.3, 0, 1.1], ['y_brazier', 4.2, 1.3, 0, 1.1]],
  board: [['y_board', -3.3, 1.5, .15, 1.05], ['y_board', -5.0, 1.8, .45, .9], ['y_barrel', 4.3, .9, 0, 1], ['y_barrel', 4.8, 1.5, 1, .9], ['y_bench', .2, 1.0, 0, 1]],
  records: [['y_head', -3.6, 1.6, .2, 1], ['y_head', -4.6, 2.3, -.3, 1.1], ['y_head', -4.4, .9, .1, .9], ['y_lectern', 3.4, 1.7, -.4, 1.1], ['y_birch', 5.0, -.6, 0, .75]],
  vault: [['y_sack', 3.0, 1.2, 0, 1.1], ['y_sack', 3.5, 1.6, 2, .9], ['y_crate', 4.1, 1.1, .3, 1], ['y_crate', 4.0, 1.1, .7, .7, .82], ['y_pillar', -4.4, 1.0, 0, .8]],
  apoth: [['y_cauldron', -2.7, 1.8, 0, 1.2], ['y_alch', 3.9, 1.3, -.3, 1], ['y_mush', -4.4, 1.5, 0, 1], ['y_mush', 4.9, 2.3, 2, .8], ['y_mush', -3.6, .8, 4, .7]],
  count: [['y_desk', 3.2, 1.6, -.15, .9], ['y_sack', -3.6, 1.2, 1, 1], ['y_sack', -4.1, 1.6, 2, .85], ['y_bench', -4.9, 1.0, 0, 1]],
  archive: [['y_shelf', -3.2, .9, 0, 1.05], ['y_shelf', -4.7, .9, 0, 1.05], ['y_lectern', 3.6, 1.7, -.4, 1.1], ['y_birch', 5.1, -.4, 2, .7]],
  merchant: [['y_stall', 2.9, 1.5, -.1, 1], ['y_wagon', -4.2, 1.9, .4, .9], ['y_crate', 4.8, 1.9, .3, 1], ['y_barrel', -1.9, 1.0, 0, 1], ['y_barrel', 5.2, 1.0, 1, .9]],
  hire: [['y_cage', 3.6, .9, -.2, .92], ['y_bars', -4.4, 1.0, 0, 1], ['y_bars', -4.4, 2.4, 0, 1, 0, 1.571], ['y_bench', 1.2, 1.1, 0, .9]],
  gate: [['y_sign', 4.6, 2.2, -.3, 1.1], ['y_cart', -5.2, 2.1, .9, 1], ['y_crate', 5.6, 1.2, .3, 1], ['y_brazier', -1.4, 1.7, 0, 1.2], ['y_brazier', 3.8, 1.7, 0, 1.2]] };
const FIRES = [[0, -4.4, 1.3, '#5affd8'], [0, 4.2, 1.3, '#5affd8'], [9, -1.4, 1.7, '#ff9a40'], [9, 3.8, 1.7, '#ff9a40']];
// roofs behind the street
const FAR = []; { const K = ['f_house', 'f_inn', 'f_hall', 'f_chapel', 'f_house', 'f_tower', 'f_inn', 'f_market', 'f_house', 'f_hall', 'f_river', 'f_inn', 'f_house', 'f_mill', 'f_chapel', 'f_peaks'], GREAT = ['f_dream', 'f_clock', 'f_river', 'f_market', 'f_peaks']; let x = -34; for (let i = 0; x < LAST + 40; i++) { const a = Math.sin(i * 12.9) * .5 + .5; FAR.push([K[i % K.length], x, -15 - a * 7, (a - .5) * .7, .95 + a * .4]); x += 7.5 + a * 4; } for (let i = 0; i < 9; i++) FAR.push([GREAT[i % 5], -28 + i * 20.5, -36 - (i % 3) * 5, i, 1.5 + (i % 2) * .35]); }

const TW = { on: false, built: false, camX: 0, tgtX: 0, hx: 0, hrest: 0, hsp: 7, hph: 0, place: null, zoom: 0, create: false, locked: {}, objs: [], tilt: 0 }, folk = []; let L0 = 0;
export const streetReady = () => RD.readyPacks(['c', 't', 'fx', 's0']);
export const fetchStreet = () => RD.wantPacks(['c', 't', 'fx', 's0']);

// ---- the night above it: a deep sky with stars, a moon behind thin cloud
const SKY = `uniform float uT; uniform float uDawn; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 p = vUv * vec2(8., 2.6); float y = vUv.y; vec3 c = mix(vec3(.060, .050, .115), vec3(.008, .012, .034), smoothstep(.12, .75, y)); c = mix(vec3(.16, .085, .10), c, smoothstep(.02, .34, y));
  vec2 g = p * 26., id = floor(g), f = fract(g) - .5; float s = h(id); c += step(.955, s) * exp(-dot(f, f) * 60.) * (.55 + .45 * sin(uT * (1. + s * 3.) + s * 90.)) * smoothstep(.2, .5, y) * vec3(.9, .95, 1.2);
  vec2 m = p - vec2(4.95, 1.72); float d = length(m); float cr = n(m * 11.) * .5 + n(m * 26.) * .3; c = mix(c, vec3(.92, .90, .80) * (.74 + .3 * cr), smoothstep(.205, .198, d)); c += vec3(.34, .34, .46) * exp(-d * 3.2) * .55;
  float cl = n(p * vec2(1.1, 3.) + vec2(uT * .012, 0.)) * .6 + n(p * vec2(2.7, 7.) - vec2(uT * .018, 0.)) * .4; cl = smoothstep(.46, .82, cl) * smoothstep(.1, .5, y); c = mix(c, vec3(.085, .085, .15) + vec3(.20, .19, .24) * exp(-d * 2.2), cl * .62);
  // the first morning, once the mark is broken: gold low down, rose above it, the last stars going out
  if (uDawn > .001) { float hz = .19, up = max(0., y - hz); vec3 a = mix(vec3(1., .60, .30), vec3(.86, .46, .46), smoothstep(0., .13, up)); a = mix(a, vec3(.40, .36, .60), smoothstep(.08, .34, up)); a = mix(a, vec3(.17, .24, .46), smoothstep(.28, .62, up)); a += vec3(1., .62, .28) * exp(-length((vUv - vec2(.53, hz)) * vec2(7., 9.)) * 1.5) * .9;
    float c2 = n(p * vec2(1.3, 5.) + vec2(uT * .010, 3.)) * .6 + n(p * vec2(3.1, 12.) - vec2(uT * .014, 0.)) * .4; a = mix(a, mix(vec3(1., .70, .52), vec3(.92, .62, .68), smoothstep(0., .3, up)), smoothstep(.50, .80, c2) * smoothstep(.02, .10, up) * (1. - smoothstep(.35, .6, up)) * .75); a += step(.985, s) * exp(-dot(f, f) * 60.) * smoothstep(.45, .7, y) * .5; c = mix(c, pow(a, vec3(1.9)) * 1.05, uDawn); }
  gl_FragColor = vec4(c, 1.); }`;
function build() { TW.built = true;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(260, 84), new THREE.ShaderMaterial({ uniforms: { uT: R.time, uDawn: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: SKY, depthWrite: false, fog: false })); sky.position.set(0, 26, -74); sky.renderOrder = -10; TW.sky = sky;
  // cobbles, with the flagged walk under the houses
  const n = 32, M = new Uint8Array(2 * n * 2 * 4); for (let j = 0; j < n * 2; j++) for (let i = 0; i < 2; i++) { const o = (j * 2 + i) * 4, z = j / 2; M[o] = 255; M[o + 1] = z < 2.4 ? 255 : 0; M[o + 2] = z >= 2 && z < 2.6 ? 150 : z < .5 ? 90 : 0; M[o + 3] = 255; } const mask = new THREE.DataTexture(M, 2, n * 2, THREE.RGBAFormat); mask.minFilter = mask.magFilter = THREE.NearestFilter; mask.needsUpdate = true;
  const g = new THREE.PlaneGeometry(LAST + 160, 60); g.rotateX(-Math.PI / 2); const road = new THREE.Mesh(g, groundMat({ a: ['flags', 4.2, '#74727e'], b: ['slabs', 4.4, '#8c8896'], c: ['slabs', 5, '#5a5a66'], kind: 0, wet: .95, built: 1, ao: '#0a0a12' }, mask, 1, n)); road.position.set(LAST / 2, 0, -8); road.receiveShadow = true;
  TW.objs.push(sky, road); for (const o of TW.objs) { o.visible = false; R.scene.add(o); }
  for (let i = 0; i < 8; i++) folk.push({ id: 'tf' + i, k: 'p_w' + i, x: -6 + Math.random() * (LAST + 12), z: 4.6 + (i % 4) * .72, dir: i % 2 ? 1 : -1, spd: [1.15, 1.35, 1.0, 1.05, .75, 1.0, .8, .95][i], wait: 0, ph: i * .13, look: 0, mv: 0, do: 'work', ry: 0 });
  folk.push({ id: 'cat', k: 'p_cat', x: 20, z: 3.0, dir: 1, spd: 1.6, wait: 0, ph: 0, look: 0, mv: 0, do: 'idle', ry: 0, quiet: 1 }); }

export function town(on, locked = {}) { if (!on) { if (TW.on) off(); return; } if (!TW.built) build(); TW.locked = locked; if (!TW.on) { RD.clearLevel(); TW.on = true; RD.menu(true); RD.setStreet(true, TW.dawn || 0); if (TW.dawn) R.scene.fog.color.set('#6a4a5c'); if (TW.sky) TW.sky.material.uniforms.uDawn.value = TW.dawn || 0; for (const o of TW.objs) o.visible = true; R.scene.background.set('#070812'); R.scene.fog.color.set('#0c0e1c'); } fetchStreet().catch(() => {}); }
function off() { TW.on = false; TW.create = false; TW.title = false; TW.place = null; R.cam.clearViewOffset(); RD.setStreet(false); for (const o of TW.objs) o.visible = false; }
export const leave = off;
const spot = P => P.x + (STOP[P.k] || 0);
export function townGo(place, snap) { TW.place = place; const P = at[place]; if (P) { TW.tgtX = P.x; TW.hsp = Math.max(6, Math.abs(spot(P) - TW.hx) / 1.1); if (snap) TW.hx = TW.hrest = spot(P); } if (snap) TW.camX = TW.tgtX; }
export function townWalk() { TW.tgtX = SX; TW.hsp = Math.max(6, Math.abs(SX - 1.3 - TW.hx) / 1.1); TW.hrest = SX - 1.3; }
export function townMood(k) { TW.end = k || null; const d = TW.end === 'broken' ? 1 : 0; TW.dawn = d; if (TW.sky) TW.sky.material.uniforms.uDawn.value = d; RD.setStreet(R.street, d); if (TW.on) R.scene.fog.color.set(d ? '#6a4a5c' : '#05070c'); }
export function townCreate(on) { TW.create = on; TW.turn = 0; if (on) { TW.place = null; TW.hx = TW.hrest = 0; TW.tgtX = TW.camX = 0; } }
export function townTitle(on) { TW.title = on; if (on) { TW.place = null; TW.create = false; } }
export const townTurn = d => { TW.turn = (TW.turn || 0) + d; };       // turn the wizard round while choosing clothes
export function townAct(act) { TW.act = { k: act, t: 0 }; }
export function townPoint(x, y, z) { const v = new THREE.Vector3(x, y, z).project(R.cam); return v.z > 1 ? null : [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }
export function townSpeakers() { const out = [], x = TW.camX; for (const P of PLACES) { const n = WHO[P.k]; if (n && !TW.locked[P.k] && Math.abs(P.x + n[0] - x) < 9) out.push({ id: P.k, x: P.x + n[0], y: 2.75, z: n[1] }); } for (const f of folk) if (!f.quiet && Math.abs(f.x - x) < 9) out.push({ id: f.id, x: f.x, y: 2.65, z: f.z }); if (strangerHere() && Math.abs(SX - x) < 9) out.push({ id: 'stranger', x: SX, y: 2.6, z: 1.6 }); return out; }
export function townScroll(dx) { TW.tgtX = Math.max(-2, Math.min(LAST + 2, TW.tgtX + dx)); }
export const townClose = d => { TW.close = d; };
export const townCam = () => TW.camX;
const rc = new THREE.Raycaster(), PL = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1), ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
export function townPick(sx, sy) { ndc.set(sx / innerWidth * 2 - 1, -sy / innerHeight * 2 + 1); rc.setFromCamera(ndc, R.cam); if (!rc.ray.intersectPlane(PL, hitP)) return null; if (hitP.y < -1.5 || hitP.y > 13) return null; if (strangerHere() && Math.abs(hitP.x - SX) < 1.3 && hitP.y < 3) return { k: 'stranger' }; return PLACES.find(p => Math.abs(hitP.x - p.x) < 4.9) || null; }
export function townLabel(P) { return townPoint(P.x, -.1, 4.0); }
// someone waits in the gap between two houses once you have seen enough to be worth talking to
const SX = GAP * 2.5, strangerHere = () => !!(S.meta && S.meta.stranger && !TW.create && !TW.title);

// ---- a frame of it
const O = {}; const who = (id, x, z, ry, t, o = {}) => { O.x = x; O.y = o.y || 0; O.z = z; O.ry = ry; O.t = t; O.seed = o.seed || 0; O.ph = o.ph || 0; O.mv = o.mv || 0; O.at = o.at ?? -1; O.act = o.act || 'attack'; O.idle = o.idle || 'idle'; O.turn = o.turn || 0; O.glow = 1.2; O.k = o.k; O.max = 2; RD.figure(id, O); };
const DARK = new THREE.Color('#5a5f72'), WHITE = null, BAN = { base: ['#7a1c2c', '#2a3a7a'], chair: ['#c8962a', '#5a1c6a'], broken: ['#2f7a48', '#c85a3a'] };
export function frameStreet(t) { if (!TW.on) return; R.time.value = t; const c = R.cam, w = innerWidth, h = innerHeight, por = h > w, inRoom = !!TW.place, dt = Math.min(.05, Math.max(0, t - L0)); L0 = t;
  if (TW.title) { TW.camX += dt * .55; if (TW.camX > LAST + 4) TW.camX = -4; TW.tgtX = TW.camX; } else TW.camX += (TW.tgtX - TW.camX) * Math.min(1, dt * 4); TW.zoom += ((inRoom ? 1 : 0) - TW.zoom) * Math.min(1, dt * 3.5); const z = TW.zoom, x = TW.camX;
  // the camera: a long look along the street, closer at a door, closest while you choose your clothes
  c.clearViewOffset(); if (inRoom || TW.create) { if (por) c.setViewOffset(w, h, 0, h * (TW.create ? (TW.close ? .0 : .30) : .345), w, h); else c.setViewOffset(w, h, w * (w > 900 ? .19 : .23), 0, w, h); }
  if (TW.create) { c.position.set(TW.hx, TW.close ? 2.2 : 2.5, TW.close || (por ? 12.4 : 10.4)); c.lookAt(TW.hx, 1.45, 4.4); } else { const far = por ? 25 : 19, near = por ? 14.5 : 15, d = ease(far, near, z); c.position.set(x, ease(TW.title ? 5.6 : 5.4, por ? 3.9 : 5.2, z), d); c.lookAt(x, ease(por ? 4.2 : 4.0, por ? 2.0 : 3.4, z), 0); }
  R.torch.position.set(TW.create ? TW.hx + 1.2 : x, TW.create ? 4.4 : 6.5, TW.create ? 7.2 : 8.5); R.torch.intensity = TW.create ? 8 : 9; R.torch.distance = 26; TW.sky.position.x = x; R.scene.fog.near = 26; R.scene.fog.far = 95;
  const vis = (X, r) => Math.abs(X - x) < (por ? 15 : 27) + r, ready = streetReady(), glvl = S.meta ? S.meta.glvl : 1, end = TW.end, bans = BAN[end] || BAN.base;
  if (ready) { for (const [k, X, Z, ry, s] of FAR) if (Math.abs(X - x) < 34 - Z * .9) RD.thing(k, X, -.5, Z, ry, s, null, .75 + .1 * Math.sin(X + t * .7));
    for (let i = 0; i < PLACES.length; i++) { const P = PLACES[i]; if (!vis(P.x, 6)) continue; const lock = TW.locked[P.k]; RD.thing('t_' + P.k, P.x, 0, 0, 0, 1, lock ? DARK : WHITE, lock ? 0 : .9 + .08 * Math.sin(t * 2.3 + i * 2));
      if (lock) { RD.thing('y_boards', P.x, .1, .55, 0, 1.05); } else { for (const q of YARD[P.k]) { const y = q[5] || 0; RD.thing(q[0], P.x + q[1], y, q[2], q[6] ?? q[3], q[4], WHITE, 1); } }
      if (P.k !== 'gate') { const bx = P.x + GAP / 2 - .1; if (glvl >= 2 || end) RD.thing('y_std', bx - 1.0, 0, 1.3, 0, 1, cc(bans[i % 2]), 0); }
      const n = WHO[P.k]; if (n && !lock) { const nx = P.x + n[0], near = Math.abs(TW.hx - nx) < 5 && !TW.title, here = TW.place === P.k, face = near ? Math.atan2(TW.hx - nx, 3.2 - n[1]) : Math.sin(t * .25 + P.x) * .35; P.ry = ease(P.ry ?? 0, face, Math.min(1, dt * 5)); who('p_' + P.k, nx, n[1], P.ry, t, { seed: i * .13, idle: here ? 'talk' : near ? 'idle' : n[2] }); }
      if (!lock) for (let j = 0; j < 3; j++) { const u = (t * .10 + j / 3 + P.x * .37) % 1; fx.smoke(P.x + 2.2 + u * 1.6, 7.4 + u * 3.6, -3, .9 + u * 1.9, '#3a3c4e', .30 * (1 - u) * Math.min(1, u * 6), j + P.x); } }
    // lamps, benches and trees in the gaps
    for (let i = -1; i < PLACES.length; i++) { const X = i * GAP + GAP / 2; if (!vis(X, 2)) continue; const lx = X + .1, lz = 2.9; RD.thing('y_lamp', lx, 0, lz, 1.571, 1.18, null, 1 + .12 * Math.sin(t * 13 + X) * Math.sin(t * 3.1)); const gx = lx + .02, gy = 3.35, gz = lz + .62, col = end === 'chair' ? '#ffe08a' : end === 'broken' ? '#ffd0a0' : '#ffb050'; light(gx, gy - .3, gz + .5, col, 11 + Math.sin(t * 13 + X)); fx.glow(gx, gy, gz, .95, col, .30); fx.mark(4, gx, gz + .4, 3.4, col, .16);
      const a = t * 2.3 + X; fx.glow(gx + Math.sin(a) * .35, gy + Math.cos(a * 1.3) * .25, gz + .15, .035, '#ffe6b0', .9);   // a moth at every lamp
      if (i >= 0 && i % 3 === 1) RD.thing('y_pine', X - .4, 0, -1.6, i, .9); else if (i >= 0 && i % 3 === 0) RD.thing('y_bench', X - 1.0, 0, 1.2, 0, 1); else if (glvl >= 3) RD.thing('y_well', X, 0, -.6, 0, .85);
      if (glvl >= 4 && i >= 0) RD.thing('y_pennant', X - .1, 1.9, 2.2, 0, 1.5); }
    for (const [i, dx, z0, col] of FIRES) { const X = PLACES[i].x + dx; if (vis(X, 1)) { const cl = i === 0 && end === 'chair' ? '#ffc040' : i === 0 && end === 'broken' ? '#ff9a50' : col; fx.flame(X, z0, .75 + .08 * Math.sin(t * 9 + X), cl, 1.05); light(X, 1.9, z0 + .4, cl, 7); if (Math.random() < dt * 5) RD.R.ember?.(X, 1.6, z0, col); } }
    if (vis(0, 6) && end !== 'broken') { const g = end === 'chair' ? '#ffd060' : '#5affd8'; fx.mark(1, 0, 3.5, 2.4, g, .30 + .10 * Math.sin(t * 1.4), 0, t * .25, 1, .24); light(0, 1.2, 4.2, g, 5); }
    // and what the ending did to the Rewind Chamber's own doorstep
    if (vis(0, 7) && !TW.create) { if (end === 'chair') { for (const q of [-1, 1]) { RD.thing('y_founder', q * 2.95, 0, 1.0, -q * .25, .62, cc('#ffcf50')); light(q * 2.95, 1.6, 2.6, '#ffcf60', 5); } }
      else if (end === 'guild') { who('p_vault', -2.7, 1.7, .25, t, { seed: .2 }); who('p_vault', 2.7, 1.7, -.25, t, { seed: .6 }); }
      else if (end === 'broken') { for (let i = 0; i < 9; i++) { const a = i * 2.4 + .5, q = 1.0 + (i % 3) * .72; RD.thing(i % 4 === 3 ? 'y_mush' : 'y_birch', Math.sin(a) * q * 1.2, 0, 3.5 + Math.cos(a) * q * .8, i, i % 4 === 3 ? .5 : .15 + (i % 3) * .035); } who('p_w2', -2.6, 2.6, .9, t, { seed: .3, idle: 'cheer' }); who('p_w3', 2.7, 2.7, -.9, t, { seed: .7, idle: 'talk' }); } }
    if (vis(at.apoth.x, 6) && !TW.locked.apoth) { light(at.apoth.x - 2.7, 1.8, 2.2, '#8aff5a', 4); const u = (t * .9) % 1; fx.glow(at.apoth.x - 2.7 + Math.sin(t * 3) * .2, 1.3 + u * .8, 1.8, .09, '#9aff6a', 1 - u); }
    // how it ended is standing in the street
    const MX = GAP * 4.5; if (vis(MX, 5)) { if (end === 'chair') { RD.thing('y_throne', MX, 0, .9, 0, .95); light(MX, 3.4, 3.2, '#ffcf60', 12); fx.mark(1, MX, 2.6, 2.6, '#ffcf60', .4, 0, t * .2); who('p_vault', MX - 2.5, 2.2, .2, t, { seed: .5 }); who('p_vault', MX + 2.5, 2.2, -.2, t, { seed: .8 }); }
      else if (end === 'broken') { RD.thing('y_bonfire', MX, 0, 2.4, 0, 1); RD.thing('y_chains', MX + 2.6, 0, 3.2, 0, 1); VF(MX, 2.4, t); light(MX, 1.8, 3.2, '#ff9a40', 15 + 2 * Math.sin(t * 11)); for (let i = 0; i < 4; i++) { const a = -2.1 + i * 1.4; who('p_w' + [0, 2, 3, 7][i], MX + Math.sin(a) * 2.7, 2.4 + Math.cos(a) * 2.1 * .7, a + Math.PI, t, { seed: i * .3, idle: i % 2 ? 'cheer' : 'talk', k: 1.2 }); } }
      else { RD.thing('y_founder', MX, 0, .2, 0, end === 'guild' ? 1.15 : .95); if (end === 'guild') { light(MX, 2.6, 2.6, '#ffcf60', 8); RD.thing('y_banner', MX - 1.9, 0, .6, .15, 1, cc('#7a1c2c')); RD.thing('y_banner', MX + 1.9, 0, .6, -.15, 1, cc('#7a1c2c')); } } }
    if (strangerHere() && vis(SX, 2)) { const near = Math.abs(TW.hx - SX) < 5; TW.sry = ease(TW.sry ?? .4, near ? Math.atan2(TW.hx - SX, 1.6) : .4 + Math.sin(t * .3) * .3, Math.min(1, dt * 4)); who('p_stranger', SX, 1.6, TW.sry, t, { idle: 'idle' }); light(SX + .4, 1.4, 2.1, '#ffbe5a', 4); }
    // people going about their business
    if (!TW.create) for (const f of folk) { if (f.wait > 0) f.wait -= dt; else { f.x += f.dir * f.spd * dt; if (f.x < -9) f.dir = 1; if (f.x > LAST + 8) f.dir = -1; if (Math.random() < dt * .09) { f.wait = 2.5 + Math.random() * 5; f.look = Math.random() < .5 ? Math.PI : Math.random() < .5 ? 0 : f.dir * 1.2; f.do = Math.random() < .55 ? 'work' : 'idle'; } if (end === 'broken' && [0, 2, 3, 7].includes(+f.k.slice(3))) continue; }
      const go = f.wait > 0 ? 0 : 1; f.mv = ease(f.mv, go, Math.min(1, dt * 6)); f.ph = (f.ph + dt * RD.stride(f.k, f.spd)) % 64; const want = go ? f.dir * 1.5708 : f.look; let da = want - f.ry; da = Math.atan2(Math.sin(da), Math.cos(da)); f.ry += da * Math.min(1, dt * 7); if (vis(f.x, 1)) { who(f.k, f.x, f.z, f.ry, t, { seed: f.ph * .1, ph: f.ph, mv: f.mv < .02 ? 0 : f.mv, idle: f.mv < .3 ? f.do : 'idle' }); if (f.k === 'p_w4') light(f.x + f.dir * .4, 1.3, f.z + .3, '#ffbe5a', 4); } }
    for (let i = 0; i < 4; i++) { const cx = x - 30 + ((t * (2.1 + i * .4) + i * 23) % 60); who('p_crow', cx, -5 - i * 2, 1.5708, t, { y: 9 + i * 1.2 + Math.sin(t * 1.3 + i) * .6, ph: t * 2 + i * .3, mv: 1, k: 1.6 }); } }
  // the wizard walks to wherever you tapped
  if (!TW.title) { const P = at[TW.place], tgt = P ? spot(P) : TW.hrest, d = tgt - TW.hx, walk = Math.abs(d) > .05; if (walk) { TW.hx += Math.sign(d) * Math.min(Math.abs(d), TW.hsp * dt); TW.hph = (TW.hph + dt * RD.stride('hero', TW.hsp)) % 64; } else TW.hrest = TW.hx; TW.hmv = ease(TW.hmv || 0, walk ? 1 : 0, Math.min(1, dt * 9)); const want = TW.create ? Math.sin(t * .45) * .22 + (TW.turn || 0) : walk ? Math.sign(d) * 1.5708 : P ? Math.atan2((WHO[P.k] ? WHO[P.k][0] : 0) + P.x - TW.hx, -1.6) * .0 + (P.k === 'rewind' ? -.2 : -.15) : -.1; let da = want - (TW.hry || 0); if (!TW.create) da = Math.atan2(Math.sin(da), Math.cos(da)); TW.hry = (TW.hry || 0) + da * Math.min(1, dt * 9);
    const A = TW.act; let act = null, u = -1; if (A) { A.t += dt; const D = RD.lenOf('hero', A.k); u = A.t / D; if (u >= 1) { TW.act = null; u = -1; } act = A.k; } const T = RD.hero({ x: TW.hx, z: TW.create ? 4.4 : 3.5, y: TW.create ? .22 : 0, ry: TW.hry, t, ph: TW.hph, mv: TW.hmv < .02 ? 0 : TW.hmv, at: u, act }); fx.glow(T[0], T[1], T[2], .26, '#ffb868', .5); fx.glow(T[0], T[1], T[2], .09, '#ffffff', .6); light(T[0], T[1] + .3, T[2] + .9, '#ffb868', 2.2); }
  RD.shoot(c, x, 2, 0); }
const light = (x, y, z, col, p) => fx.light(x, y, z, col, p);
const VF = (x, z, t) => { fx.flame(x, z, 1.5 + .15 * Math.sin(t * 9), '#ff8a30', .3); fx.flame(x + .3, z + .1, 1.1 + .15 * Math.sin(t * 11), '#ffb040', .3); };
