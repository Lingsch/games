// Wayfarer: weather, grass and the light of day in the Far Lands (Build 9.4). Until now a far land was lit like a
// room: the same noon whatever the clock said, bare ground, and never a drop of rain. Now the sun and moon light
// it as they light the Vale, fog and windows follow the hour, tufts grow on the ground in the ground's own colour,
// and every zone has weather of its own on a calendar of its own: rain, snow, ash, sand, mist, spores, pollen.
// Nothing here is saved; the day and the land's square on the planet decide the weather.
import * as THREE from './three.js';
import { G, S, X, clamp, lerp, hash2, hourOf, dayOf } from './core.js';
import { GB } from './geo.js';
import { M, U, SKY } from './toon.js';
import { env } from './world.js';
import { V } from './vfx.js';
import * as R from './rules.js';

// ---------- the kinds of weather ----------
// fall: paces a second (negative rises); drift: sideways; dir: the streak; px: width; wob: sway; n: share of the 900 specks;
// sky: what it turns the sky; fog: [colour, near, far] at full strength; dim: how much sun it takes; wet: sound of rain
const WX = {
  rain:   { fall: 19, drift: [2.6, 1.4], dir: [.13, -1, .07], px: 1.7, wob: 0, n: 1, col: [.9, .95, 1], a: .6, sky: [.6, .66, .72], fog: [[.66, .71, .76], 34, 150], dim: .26, wet: 1 },
  squall: { fall: 24, drift: [9, 4], dir: [.42, -1, .2], px: 1.9, wob: 0, n: 1, col: [.88, .93, 1], a: .7, sky: [.44, .5, .58], fog: [[.52, .58, .64], 22, 110], dim: .4, wet: 1 },
  bigrain:{ fall: 17, drift: [1.6, 1], dir: [.1, -1.5, .05], px: 3.2, wob: 0, n: .55, col: [.88, .94, 1], a: .6, sky: [.56, .62, .7], fog: [[.62, .68, .74], 34, 150], dim: .28, wet: 1 },
  acid:   { fall: 15, drift: [1.8, 1], dir: [.1, -.8, .05], px: 1.7, wob: 0, n: .8, col: [.8, .95, .5], a: .55, sky: [.5, .52, .36], fog: [[.56, .58, .4], 30, 130], dim: .3, wet: 1 },
  snow:   { fall: 2.2, drift: [1.1, .6], dir: [0, -.14, 0], px: 6, wob: .5, n: 1, col: [1, 1, 1], a: .95, sky: [.8, .83, .88], fog: [[.86, .89, .93], 22, 110], dim: .14 },
  ash:    { fall: 1.3, drift: [.7, .4], dir: [0, -.09, 0], px: 4.2, wob: .35, n: .6, col: [.34, .31, .3], a: .9, sky: [.4, .32, .3], fog: [[.44, .36, .33], 22, 105], dim: .36 },
  sand:   { fall: .5, drift: [15, 6], dir: [.6, -.03, .24], px: 2.6, wob: .2, n: 1, col: [.92, .78, .52], a: .6, sky: [.8, .66, .44], fog: [[.84, .7, .46], 9, 62], dim: .3 },
  bone:   { fall: .7, drift: [8, 3], dir: [.4, -.03, .15], px: 2.6, wob: .3, n: .7, col: [.95, .93, .86], a: .6, sky: [.82, .8, .74], fog: [[.86, .84, .78], 14, 80], dim: .22 },
  mist:   { fall: 0, drift: [0, 0], dir: [0, 0, 0], px: 1, wob: 0, n: 0, col: [1, 1, 1], a: 0, sky: [.76, .79, .8], fog: [null, 6, 52], dim: .2 },
  spore:  { fall: .5, drift: [.5, .3], dir: [0, -.08, 0], px: 3.6, wob: .8, n: .35, col: [.86, 1, .6], a: .8, sky: [.6, .72, .56], fog: [null, 30, 130], dim: .12 },
  pollen: { fall: .35, drift: [.6, .3], dir: [0, -.07, 0], px: 3.4, wob: .7, n: .4, col: [1, .86, .3], a: .85, sky: [.9, .8, .5], fog: [[.92, .82, .5], 26, 120], dim: .1 },
  petal:  { fall: .9, drift: [1.4, .5], dir: [.06, -.1, 0], px: 5, wob: .9, n: .3, col: [1, .7, .86], a: .9, sky: [.82, .7, .86], fog: [null, 34, 140], dim: .08 },
  ember:  { fall: -1.6, drift: [.9, .4], dir: [0, -.1, 0], px: 3, wob: .6, n: .3, col: [1, .55, .18], a: .95, sky: [.5, .3, .24], fog: [[.5, .32, .26], 24, 110], dim: .3 },
  steamv: { fall: -.8, drift: [.3, .2], dir: [0, -.14, 0], px: 6, wob: .5, n: .25, col: [1, 1, 1], a: .35, sky: [.7, .72, .74], fog: [null, 12, 70], dim: .16 }
};
// what each kind is called when you walk into it, and what is said
const SAY = {
  rain: ['It is raining here as well. The rain travels.', 'Rain. The locals have a word for it, and the word is rain.', 'It is raining. Nobody here looks surprised.'],
  squall: ['A squall is in. Hold on to your hat, and failing that, to something heavier.', 'The wind has brought the sea with it.', 'Sideways rain. The coast does it on purpose.'],
  bigrain: ['Rain, in drops the size of plums. Everything is bigger here, including the weather.', 'It is raining. Each drop can be heard coming.'],
  acid: ['The rain is yellow. Best not to drink it. Best not to wear anything you like.', 'It is raining something. The puddles are fizzing.'],
  snow: ['It is snowing. It has been snowing. It intends to go on.', 'Snow, coming down at no great speed, with all the time in the world.', 'More snow. They are not short of it.'],
  ash: ['Ash is falling. It is warm, which is the worrying part.', 'Grey flakes from a grey sky. Do not catch one on your tongue.', 'It is snowing ash. Someone upwind has had a bad day.'],
  sand: ['A sandstorm is up. Shut your mouth and squint.', 'The desert is on the move again, mostly into your boots.', 'Sand in the air. You can see about as far as you can throw a camel.'],
  bone: ['The wind is full of pale dust. It is best not to ask what it used to be.', 'Bone dust is blowing. Breathe through your sleeve and think of something else.'],
  mist: ['A mist is down. The far side of the road is a rumour.', 'Mist. The country has gone in for the day.', 'It is misty. Things in it are closer than they look, and so are you.'],
  spore: ['Spores are drifting. The trees are having a busy day.', 'The air is full of green dust. Try not to breathe in anything ambitious.'],
  pollen: ['The pollen is up. The whole country is gold and everyone is sneezing.', 'Pollen, thick as weather. The bees are delighted.'],
  petal: ['Petals are falling. Nobody can say from what.', 'It is raining petals, which is the sort of thing that happens here.'],
  ember: ['Embers are going up. The ground is making its feelings known.', 'Sparks on the wind. Keep your hair out of it.'],
  steamv: ['The vents are blowing. Everything is warm, damp, and hard to see.', 'Steam is up from the ground. It smells of old kettles.']
};
// ---------- the zones ----------
// w: weather kinds with a weight each; ch: share of days with weather; g: how thick the tufts grow (0 none, 1 meadow);
// gh: how tall; tint: what the tufts do to the ground's colour; fl: flowers per tuft, and their colours; fly: fireflies
const Z = {
  frost:   { w: [['snow', 4], ['mist', 1]], ch: .55, g: .22, gh: .7, tint: [.92, .97, 1.05], fl: 0 },
  storm:   { w: [['squall', 3], ['rain', 2], ['mist', 1]], ch: .6, g: .8, gh: 1.1, tint: [.95, 1.08, 1], fl: .03, fc: [0xffffff, 0xc8d8ff] },
  isles:   { w: [['rain', 3], ['mist', 2]], ch: .45, g: .7, gh: 1.2, tint: [.95, 1.1, 1], fl: .05, fc: [0xffffff, 0xff9040, 0xff7ab0], fly: 1 },
  plains:  { w: [['rain', 2], ['squall', 1]], ch: .28, g: 1, gh: 1.5, tint: [1.08, 1.1, .9], fl: .06, fc: [0xffe04a, 0xffffff, 0xff9040], fly: 1 },
  sands:   { w: [['sand', 1]], ch: .3, g: .1, gh: .8, tint: [1.05, 1, .8], fl: 0 },
  canyon:  { w: [['sand', 3], ['rain', 1]], ch: .26, g: .18, gh: .9, tint: [1.05, 1, .82], fl: .02, fc: [0xffe04a, 0xff5a3a] },
  jungle:  { w: [['rain', 4], ['mist', 2], ['spore', 1]], ch: .65, g: 1, gh: 1.8, tint: [.85, 1.12, .85], fl: .07, fc: [0xff5a3a, 0xff7ab0, 0xffe04a, 0xb48cff], fly: 1 },
  river:   { w: [['rain', 3], ['mist', 1]], ch: .38, g: .9, gh: 1.2, tint: [.95, 1.1, .92], fl: .08, fc: [0xffffff, 0xffe04a, 0x8ad8ff], fly: 1 },
  fen:     { w: [['mist', 4], ['rain', 2]], ch: .7, g: .9, gh: 1.6, tint: [.9, 1, .85], fl: .02, fc: [0xffffff, 0xb48cff], fly: 1 },
  peaks:   { w: [['snow', 3], ['mist', 2]], ch: .5, g: .35, gh: .7, tint: [.95, 1.02, 1], fl: .03, fc: [0xffffff, 0x8ad8ff, 0xb48cff] },
  fire:    { w: [['ash', 3], ['ember', 2]], ch: .6, g: .08, gh: .7, tint: [.8, .7, .6], fl: 0 },
  sky:     { w: [['mist', 3], ['snow', 1], ['rain', 1]], ch: .45, g: .6, gh: .9, tint: [.98, 1.08, 1.05], fl: .06, fc: [0xffffff, 0x8ad8ff] },
  elder:   { w: [['spore', 2], ['rain', 2], ['mist', 2]], ch: .5, g: 1, gh: 1.4, tint: [.88, 1.1, .88], fl: .06, fc: [0xffffff, 0xb48cff, 0x8ad8ff], fly: 1 },
  dead:    { w: [['mist', 3], ['ash', 1], ['rain', 1]], ch: .6, g: .3, gh: 1, tint: [.9, .9, .85], fl: 0 },
  machine: { w: [['acid', 2], ['ash', 2], ['steamv', 1]], ch: .5, g: .06, gh: .7, tint: [.85, .85, .8], fl: 0 },
  under:   { w: [], ch: 0, g: .3, gh: .8, tint: [.9, 1.1, 1.3], fl: 0 },
  shire:   { w: [['rain', 3], ['pollen', 1]], ch: .3, g: 1, gh: 1.2, tint: [1.02, 1.12, .88], fl: .12, fc: [0xffffff, 0xffe04a, 0xff7ab0, 0xb48cff, 0xff9040, 0x8ad8ff], fly: 1 },
  empire:  { w: [['rain', 2], ['mist', 2]], ch: .34, g: .7, gh: 1.3, tint: [.95, 1.02, .9], fl: .03, fc: [0xffffff, 0xff5a3a] },
  giant:   { w: [['bigrain', 3], ['mist', 1]], ch: .4, g: .9, gh: 2.4, tint: [.95, 1.08, .9], fl: .04, fc: [0xffe04a, 0xffffff], fly: 1 },
  bright:  { w: [['rain', 2], ['squall', 1]], ch: .22, g: .6, gh: 1, tint: [1, 1.1, .95], fl: .08, fc: [0xff7ab0, 0xff9040, 0xffffff] },
  market:  { w: [['rain', 2], ['sand', 1]], ch: .24, g: .4, gh: 1, tint: [1.02, 1.05, .88], fl: .04, fc: [0xffe04a, 0xff5a3a] },
  dream:   { w: [['petal', 3], ['mist', 2]], ch: .6, g: .9, gh: 1.3, tint: [1.05, 1, 1.15], fl: .14, fc: [0xff7ab0, 0xb48cff, 0x8ad8ff, 0xffffff], fly: 1 },
  godbones:{ w: [['bone', 3], ['mist', 1]], ch: .4, g: .2, gh: .9, tint: [1, 1, .95], fl: 0 },
  hive:    { w: [['pollen', 4], ['rain', 1]], ch: .5, g: 1, gh: 1.2, tint: [1.08, 1.1, .8], fl: .16, fc: [0xffe04a, 0xff9040, 0xffffff], fly: 1 }
};
const ZD = { w: [['rain', 1]], ch: .3, g: .6, gh: 1, tint: [1, 1.08, .95], fl: .04, fc: [0xffffff, 0xffe04a] };
const zoneOf = c => (c?.far && (Z[c.far.zone] || ZD)) || null;

// ---------- what the weather is, here and now ----------
let force = null;
// one spell of weather on a weather day: it comes in over half an hour, stays three to nine hours, and goes
export function weatherAt(L, d = dayOf(), h = hourOf()) {
  const z = Z[L?.zone] || ZD; if (!L || !z.w.length) return { kind: null, amt: 0 };
  const sd = (L.gx | 0) * 73 + (L.gy | 0) * 151 + 11; if (hash2(d, sd, 5) > z.ch) return { kind: null, amt: 0 };
  let tot = 0; for (const w of z.w) tot += w[1]; let r = hash2(d, sd, 23) * tot, kind = z.w[0][0]; for (const w of z.w) { r -= w[1]; if (r < 0) { kind = w[0]; break; } }
  const a = 1 + hash2(d, sd, 9) * 14, b = a + 3 + hash2(d, sd, 2) * 6; return { kind, amt: clamp(Math.min(h - a, b - h) * 2, 0, 1), from: a, to: b };
}
const now = c => force || (c?.far && !c.dark ? weatherAt(c.far) : { kind: null, amt: 0 });

// ---------- the specks: one mesh, in a box that follows the camera; the shader does the falling ----------
let fx = null;
function speckMesh() {
  const N = 900, g = new THREE.BufferGeometry(), base = new Float32Array(N * 12), cor = new Float32Array(N * 8), idx = []; let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < N; i++) { const x = rnd(), y = rnd(), z = rnd(); for (let k = 0; k < 4; k++) { base.set([x, y, z], (i * 4 + k) * 3); cor.set([k % 2 ? 1 : -1, k < 2 ? 0 : 1], (i * 4 + k) * 2); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('aCor', new THREE.BufferAttribute(cor, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: U.uTime, uAmt: { value: 0 }, uPx: { value: .002 }, uFall: { value: 19 }, uWob: { value: 0 }, uDrift: { value: new THREE.Vector2() }, uDir: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `attribute vec2 aCor; uniform float uTime, uPx, uFall, uWob; uniform vec2 uDrift; uniform vec3 uDir; varying float vA;
      void main() { vec3 box = vec3(34., 16., 34.); vec3 w = position * box; w.y -= uTime * uFall * (.75 + position.x * .5);
        w.x += uTime * uDrift.x + sin(uTime * (1. + position.z) + position.y * 40.) * uWob; w.z += uTime * uDrift.y + cos(uTime * (1. + position.x) + position.y * 31.) * uWob;
        w = mod(w - cameraPosition + box * .5, box) + cameraPosition - box * .5; w += uDir * aCor.y * (.7 + position.z * .6);
        vec4 c = projectionMatrix * viewMatrix * vec4(w, 1.); c.x += aCor.x * uPx * c.w; gl_Position = c; float d = distance(w, cameraPosition); vA = (.35 + aCor.y * .65) * smoothstep(17., 9., d) * smoothstep(.6, 2.5, d); }`,
    fragmentShader: `uniform float uAmt; uniform vec3 uCol; varying float vA; void main() { gl_FragColor = vec4(uCol, vA * uAmt); }` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; m.userData.n = N; return m;
}

// ---------- tufts: laid round you on the ground's own colour ----------
let tufts = null, blooms = null, gCx = 1e9, gCz = 1e9, gCell = null;
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p3 = new THREE.Vector3(), _s3 = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _cc = new THREE.Color(), _c2 = new THREE.Color();
const NT = 1400, NB = 220;
function initTufts() {
  const gb = new GB(); for (let i = 0; i < 3; i++) { const a = i * 2.1 + .3, w = .11; gb.poly([[-w, 0, 0], [w, 0, 0], [w * .5, .34, .06], [0, .62 + i * .08, .16], [-w * .5, .34, .06]], { p: [Math.cos(a) * .1, 0, Math.sin(a) * .1], r: [0, a, 0], col: (v, c, t) => c.setScalar(.72 + t * .42), ds: 1 }); }
  tufts = new THREE.InstancedMesh(gb.build(true), M.grass, NT); tufts.frustumCulled = false; tufts.count = 0;
  const fb = new GB(); fb.cyl(.012, .014, .34, 4, { p: [0, .17, 0], col: 0x6ab84a }); fb.sph(.075, 6, 4, { p: [0, .36, 0], s: [1, .5, 1], col: 0xffffff }); fb.sph(.032, 5, 4, { p: [0, .385, 0], col: 0xffe060 });
  blooms = new THREE.InstancedMesh(fb.build(true), M.grass, NB); blooms.frustumCulled = false; blooms.count = 0;
  const one = new THREE.Color(1, 1, 1); tufts.setColorAt(0, one); blooms.setColorAt(0, one);
}
// is this ground the growing kind: green enough gets the full share, anything else a third of it
const green = c => c.g > c.r * 1.04 && c.g > c.b * 1.08;
function layTufts(c, px, pz) {
  const z = zoneOf(c); if (!tufts) initTufts(); if (tufts.parent !== c.group) { c.group.add(tufts); c.group.add(blooms); }
  gCx = px; gCz = pz; gCell = c; let n = 0, nf = 0; if (!z || !c.gcol || z.g <= 0) { tufts.count = blooms.count = 0; return; }
  const st = 2.3, Rr = G.quality === 0 ? 30 : 42, i0 = Math.floor((px - Rr) / st), i1 = Math.floor((px + Rr) / st), j0 = Math.floor((pz - Rr) / st), j1 = Math.floor((pz + Rr) / st), lim = (c.half || 200) - 2, cap = G.quality === 0 ? 700 : NT;
  const spots = Object.values(c.spots || {}).filter(s => s && s.x != null);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = (i + hash2(i, j, 61) * .9) * st, zz = (j + hash2(i, j, 67) * .9) * st; if (Math.abs(x) > lim || Math.abs(zz) > lim || Math.hypot(x, zz) < 33 || Math.hypot(x - px, zz - pz) > Rr) continue;
    c.gcol(x, zz, _cc); const share = z.g * (green(_cc) ? 1 : .34); if (hash2(i, j, 71) > share) continue;
    let near = false; for (const s of spots) if (Math.abs(s.x - x) < 7 && Math.abs(s.z - zz) < 7) { near = true; break; } if (near) continue;
    const h = c.hgt(x, zz); if (c.water != null && h < c.water + .08) continue;
    const s = (.75 + hash2(i, j, 73) * .7); _q.setFromAxisAngle(_up, hash2(i, j, 79) * 6.28);
    if (z.fl && nf < NB && hash2(i, j, 83) < z.fl * 2.2) { _m4.compose(_p3.set(x + .2, h - .02, zz + .15), _q, _s3.set(s * 1.3, s * 1.3, s * 1.3)); blooms.setMatrixAt(nf, _m4); _c2.set(z.fc[(hash2(i, j, 89) * z.fc.length) | 0]); blooms.setColorAt(nf++, _c2); }
    if (n < cap) { _m4.compose(_p3.set(x, h - .03, zz), _q, _s3.set(s, s * z.gh, s)); tufts.setMatrixAt(n, _m4); _cc.setRGB(Math.min(1, _cc.r * 1.1 * z.tint[0]), Math.min(1, _cc.g * 1.12 * z.tint[1]), Math.min(1, _cc.b * 1.04 * z.tint[2])); tufts.setColorAt(n++, _cc); } }
  tufts.count = n; blooms.count = nf; tufts.instanceMatrix.needsUpdate = blooms.instanceMatrix.needsUpdate = true; if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true; if (blooms.instanceColor) blooms.instanceColor.needsUpdate = true;
}

// ---------- every frame in a far land: the light of the hour, then the weather on top of it ----------
const NOON_SUN = [1.07, 1.03, .95], NOON_SHADE = [.6, .64, .83], _f = new THREE.Color(), _g = new THREE.Color(), _n1 = new THREE.Color(.82, .95, 1), _n2 = new THREE.Color(.5, .62, .78);
const st = { kind: null, amt: 0, said: -1, sun: [0, 0, 0], night: 0, tufts: 0 };
function light(c, dt) {
  const a = c.amb || {}, n = env.night || 0, h = hourOf(), day = h > 5.6 && h < 19.4, ds = env.dSun, dsh = env.dShade; if (!ds || !dsh) return;
  const as = a.sun || [1, .96, .86], ash = a.shade || [.5, .52, .62];
  U.uSunCol.value.setRGB(as[0] * ds.r / NOON_SUN[0], as[1] * ds.g / NOON_SUN[1], as[2] * ds.b / NOON_SUN[2]); U.uShade.value.setRGB(ash[0] * dsh.r / NOON_SHADE[0], ash[1] * dsh.g / NOON_SHADE[1], ash[2] * dsh.b / NOON_SHADE[2]);
  if (day) U.uSunDir.value.copy(env.sun); else U.uSunDir.value.copy(SKY.uMoonDir.value); if (U.uSunDir.value.y < .22) { U.uSunDir.value.y = .22; U.uSunDir.value.normalize(); }
  _f.set(a.fog || '#b8c8d4'); if (env.dHaze) _f.lerp(env.dHaze, .2 + n * .5); _f.multiplyScalar(1 - n * .3); U.uGlow.value = n;
  let near = a.near ?? 70, far = a.far ?? 230;
  // the weather
  const w = now(c), k = w.kind && WX[w.kind], amt = k ? w.amt : 0; st.kind = amt > .02 ? w.kind : null; st.amt = amt;
  if (k && amt > 0) { const dk = 1 - n * .72;
    SKY.uTop.value.lerp(_g.setRGB(k.sky[0] * .82 * dk, k.sky[1] * .82 * dk, k.sky[2] * .84 * dk), amt * .78); SKY.uMid.value.lerp(_g.setRGB(k.sky[0] * dk, k.sky[1] * dk, k.sky[2] * dk), amt * .78); SKY.uBot.value.lerp(_g.setRGB(Math.min(1, k.sky[0] * 1.12) * dk, Math.min(1, k.sky[1] * 1.1) * dk, Math.min(1, k.sky[2] * 1.07) * dk), amt * .78);
    if (k.fog[0]) _f.lerp(_g.setRGB(k.fog[0][0] * dk, k.fog[0][1] * dk, k.fog[0][2] * dk), amt * .82); near = lerp(near, k.fog[1], amt); far = lerp(far, k.fog[2], amt);
    U.uSunCol.value.multiplyScalar(1 - amt * k.dim); SKY.uStars.value *= 1 - amt; for (const m of env.cmat || []) m.color.lerp(_g.setRGB(k.sky[0] * dk, k.sky[1] * dk, k.sky[2] * dk), amt * .7); }
  U.uFogCol.value.copy(_f); const lo = G.quality === 0 ? .8 : 1; U.uFogNear.value = near * lo; U.uFogFar.value = far * lo; U.uFogMax.value = lerp(.92, 1, amt);
  if (R.hasFxP?.('nightEye')) { U.uSunCol.value.lerp(_n1, .6 * n); U.uShade.value.lerp(_n2, .6 * n); }
  st.sun[0] = U.uSunCol.value.r; st.sun[1] = U.uSunCol.value.g; st.sun[2] = U.uSunCol.value.b; st.night = n;
  // the specks
  if (!fx) { fx = speckMesh(); G.scene?.add(fx); } if (fx && !fx.parent && G.scene) G.scene.add(fx);
  const show = !!k && amt > .02 && k.n > 0; fx.visible = show;
  if (show) { const u = fx.material.uniforms; u.uAmt.value = (.45 + amt * .55) * k.a; u.uPx.value = k.px / Math.max(320, innerWidth); u.uFall.value = k.fall; u.uWob.value = k.wob; u.uDrift.value.set(k.drift[0], k.drift[1]); u.uDir.value.set(k.dir[0], k.dir[1], k.dir[2]); u.uCol.value.setRGB(k.col[0], k.col[1], k.col[2]).multiplyScalar(1 - n * .45);
    fx.geometry.setDrawRange(0, Math.floor(fx.userData.n * k.n * amt * (G.quality === 0 ? .6 : 1)) * 6); }
  env.rain = k && k.wet ? amt : 0; const p = G.player;
  if (k && k.wet && amt > .05 && p) for (let i = 0; i < 2; i++) if (Math.random() < amt) { const x = p.x + (Math.random() - .5) * 18, z = p.z + (Math.random() - .5) * 18; V.drip(x, c.hgt(x, z), z); }
  // told once per visit, when you walk into weather or it comes in over you
  if (st.kind && amt > .3 && st.said !== c.id + ':' + c.entered + ':' + st.kind) { st.said = c.id + ':' + c.entered + ':' + st.kind; const l = SAY[st.kind]; if (l) X.toast?.(l[(hash2(dayOf(), c.far.gx * 7 + c.far.gy, 3) * l.length) | 0], 'place', 'wx'); }
  // fireflies at night over the growing ground, when nothing is falling
  const z = zoneOf(c); if (z?.fly && n > .7 && !st.kind && p && Math.random() < dt * 6) { const an = Math.random() * 6.28, r = 3 + Math.random() * 13, x = p.x + Math.sin(an) * r, zz = p.z + Math.cos(an) * r; if (Math.hypot(x, zz) > 30) V.firefly(x, c.hgt(x, zz) + .4 + Math.random() * 1.3, zz); }
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; const far = c && p && (c.far || c.makers);
    if (!far || c.dark) { if (fx) fx.visible = false; if (tufts && gCell && gCell !== c) { tufts.count = blooms.count = 0; gCell = null; gCx = 1e9; } if (far && c.dark && c.gcol && (gCell !== c || Math.hypot(p.x - gCx, p.z - gCz) > 7)) layTufts(c, p.x, p.z); st.kind = null; st.amt = 0; return; }
    light(c, dt); if (c.far && (gCell !== c || Math.hypot(p.x - gCx, p.z - gCz) > 7)) { const ca = X.camAt?.() || p; layTufts(c, ca.x, ca.z); gCx = p.x; gCz = p.z; } st.tufts = tufts ? tufts.count : 0;
  }; }

// the reader's line for a land: what the sky does there
X.farSkyLine = L => { const z = Z[L?.zone]; if (!z || !z.w.length) return L?.zone === 'under' ? 'No weather. There is a roof.' : ''; const names = { rain: 'rain', squall: 'squalls', bigrain: 'heavy rain', acid: 'yellow rain', snow: 'snow', ash: 'ashfall', sand: 'sandstorms', bone: 'bone dust', mist: 'mist', spore: 'spores', pollen: 'pollen', petal: 'petals', ember: 'embers', steamv: 'steam' };
  const often = z.ch > .55 ? 'most days' : z.ch > .38 ? 'about every other day' : z.ch > .27 ? 'one day in three' : 'now and then'; const w = weatherAt(L);
  return 'Weather: ' + z.w.map(q => names[q[0]]).join(', ') + ', ' + often + '.' + (w.kind && w.amt > .1 ? ' Today: ' + names[w.kind] + '.' : w.kind ? ' Today: ' + names[w.kind] + ', between ' + Math.floor(w.from) + ' and ' + Math.ceil(w.to) % 24 + ' o\'clock.' : ' Today: clear.'); };
X.farWeather = () => ({ kind: st.kind, amt: st.amt });
X.farSkyTest = { Z, WX, SAY, weatherAt, state: () => ({ ...st, sun: st.sun.slice(), glow: U.uGlow.value, fogNear: U.uFogNear.value, fogFar: U.uFogFar.value, specks: !!fx?.visible, blooms: blooms ? blooms.count : 0, parentOk: !tufts || !G.cell || tufts.parent === G.cell.group || tufts.count === 0 }), force: (kind, amt = 1) => { force = kind ? { kind, amt } : null; }, relay: () => { gCx = 1e9; } };
