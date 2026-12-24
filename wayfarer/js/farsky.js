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
  // over a town that a ruin holds, or is coming to (cityhold.js)
  held_lich: { fall: -.22, drift: [.25, .15], dir: [0, .05, 0], px: 3.4, wob: .7, n: .10, col: [.62, 1, .90], a: .55, sky: [.36, .45, .48], cl: [.10, .15, .17], fog: [null, 22, 132], dim: .16 },
  held_gold: { fall: .4, drift: [5.5, 2.2], dir: [.26, -.02, .1], px: 2.2, wob: .3, n: .5, col: [.93, .78, .50], a: .5, sky: [.88, .75, .50], cl: [.72, .52, .27], fog: [null, 34, 180], dim: .10 },
  held_green: { fall: .32, drift: [.45, .25], dir: [0, -.07, 0], px: 3.8, wob: .9, n: .38, col: [1, .98, .58], a: .85, sky: [.60, .77, .60], cl: [.52, .68, .42], fog: [null, 36, 170], dim: .06 },
  held_titan: { fall: 1.2, drift: [.8, .4], dir: [0, -.09, 0], px: 4.2, wob: .35, n: .7, col: [.30, .27, .26], a: .9, sky: [.46, .29, .24], cl: [.16, .075, .06], fog: [null, 24, 140], dim: .22 },
  steamv: { fall: -.8, drift: [.3, .2], dir: [0, -.14, 0], px: 6, wob: .5, n: .25, col: [1, 1, 1], a: .35, sky: [.7, .72, .74], fog: [null, 12, 70], dim: .16 }
};
// what each kind is called when you walk into it, and what is said
const SAY = {
  rain: ['It has started to rain. It sounds just as it does at home.', 'It is raining. People have begun to walk a little faster.', 'It is raining. Nobody here seems to mind it.'],
  squall: ['A squall is coming in. Hold on to something.', 'The wind has brought the sea in with it. You can taste the salt.', 'The rain is coming in sideways, off the water.'],
  bigrain: ['It is raining, in drops as big as plums.', 'It has started to rain. You can hear each drop come down through the leaves.'],
  acid: ['The rain is yellow. It would be better not to let it get into your mouth.', 'Something is falling that is not quite rain. The puddles are hissing.'],
  snow: ['It is snowing. It looks as if it had been snowing for a long time.', 'Snow is coming down, very slowly. There is not a sound anywhere.', 'It has begun to snow again.'],
  ash: ['Ash is falling, and it is still warm.', 'Grey flakes are coming down, out of a grey sky. It is not snow.', 'It is raining ash. Somewhere, up the wind, something is burning.'],
  sand: ['There is a sandstorm. Shut your mouth, and keep your eyes nearly closed.', 'The wind has got up, and the ground is moving.', 'There is sand in the air. You can see for about thirty paces.'],
  bone: ['The wind is full of pale dust. It is very fine, and it gets into everything.', 'There is bone dust on the wind. Breathe through your sleeve.'],
  mist: ['A mist has come down. You can hardly see the other side of the road.', 'The mist has come in, and everything has gone quiet.', 'It is misty. Things are nearer than they look.'],
  spore: ['There are spores in the air, drifting between the trees.', 'The air is full of green dust. Try not to breathe it in too deeply.'],
  pollen: ['The pollen is up. The whole country has turned gold.', 'There is so much pollen in the air that you can hear the bees.'],
  petal: ['There are petals falling. You cannot see where they come from.', 'Petals are coming down, thousands of them, and there is no wind.'],
  ember: ['There are embers going up, out of the ground.', 'There are sparks on the wind. Mind your hair.'],
  steamv: ['Steam is coming out of the ground. It is warm, and it is hard to see.', 'There is steam rising all round you. It smells like an old kettle.']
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
const now = c => force || X.heldWeather?.(c) || (c?.far && !c.dark ? weatherAt(c.far) : { kind: null, amt: 0 });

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

// ---------- what grows round you, on the ground's own colour (meadow.js) ----------
let gCell = null; const _cc = new THREE.Color(), _c2 = new THREE.Color(), lands = new WeakMap();
// is this ground the growing kind: green enough gets the full share, anything else a third of it
const green = c => c.g > c.r * 1.04 && c.g > c.b * 1.08;
function landFor(c) { let l = lands.get(c); if (l) return l; const z = zoneOf(c), lim = (c.half || 200) - 2, spots = Object.values(c.spots || {}).filter(s => s && s.x != null), fc = (z?.fc || [0xffffff]).map(h => { _c2.set(h); return [_c2.r, _c2.g, _c2.b]; });
  l = { id: c.id, hgt: c.hgt, tint: (f, t) => fc[(t * fc.length) | 0], ok(x, zz) { if (!z || !c.gcol || z.g <= 0 || Math.abs(x) > lim || Math.abs(zz) > lim) return 0; const h = (c.ground || c.hgt)(x, zz); if (c.water != null && h < c.water + .08) return 0; for (const s of spots) if (Math.abs(s.x - x) < 6 && Math.abs(s.z - zz) < 6) return 0; const w = c.soil?.(x, zz); if (w && (w[0] > .2 || w[2] > .5)) return 0; c.gcol(x, zz, _cc); const on = X.meadow.on, t = z.tint;
      on.tall = z.gh; on.fl = (z.fl || 0) * 9; on.trod = w ? w[1] : Math.hypot(x, zz) < 30 ? 1 : 0; on.wood = w ? w[4] : 0; on.r = Math.min(1, _cc.r * t[0]); on.g = Math.min(1, _cc.g * t[1]); on.b = Math.min(1, _cc.b * t[2]); return Math.min(1, z.g * (green(_cc) ? 1 : .34)) * (1 - Math.min(1, on.trod * 1.4)) * (w ? 1 - .9 * w[3] : 1); } }; lands.set(c, l); return l; }
function layTufts(c, px, pz) { gCell = c; if (!X.meadow) return; X.meadow.land(landFor(c), c.group); X.meadow.at(px, pz); }

// ---------- every frame in a far land: the light of the hour, then the weather on top of it ----------
const NOON_SUN = [1.08, 1.03, .93], NOON_SHADE = [.56, .61, .78], _f = new THREE.Color(), _g = new THREE.Color(), _n1 = new THREE.Color(.82, .95, 1), _n2 = new THREE.Color(.5, .62, .78);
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
    U.uSunCol.value.multiplyScalar(1 - amt * k.dim); SKY.uStars.value *= 1 - amt; { const q = k.cl || k.sky; _g.setRGB(q[0] * dk, q[1] * dk, q[2] * dk); for (const m of env.cmat || []) m.color.lerp(_g, amt * (k.cl ? .94 : .7)); } }
  U.uFogCol.value.copy(_f); const lo = G.quality === 0 ? .8 : 1; U.uFogNear.value = near * lo; U.uFogFar.value = far * lo; U.uFogMax.value = lerp(.92, 1, amt);
  if (R.hasFxP?.('nightEye')) { U.uSunCol.value.lerp(_n1, .6 * n); U.uShade.value.lerp(_n2, .6 * n); }
  st.sun[0] = U.uSunCol.value.r; st.sun[1] = U.uSunCol.value.g; st.sun[2] = U.uSunCol.value.b; st.night = n;
  // the specks
  if (!fx) { fx = speckMesh(); G.scene?.add(fx); } if (fx && !fx.parent && G.scene) G.scene.add(fx);
  const show = !!k && amt > .02 && k.n > 0 && !G.under; fx.visible = show;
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
    if (!far || c.dark) { if (fx) fx.visible = false; if (gCell && gCell !== c) gCell = null; if (far && c.dark && c.gcol) layTufts(c, p.x, p.z); st.kind = null; st.amt = 0; return; }
    light(c, dt); if (c.far) { const ca = X.camAt?.() || p; layTufts(c, ca.x, ca.z); } { const K = X.meadow?.kinds(); st.tufts = K && gCell === c ? K.turf.count + K.tall.count : 0; }
  }; }

// the reader's line for a land: what the sky does there
X.farSkyLine = L => { const z = Z[L?.zone]; if (!z || !z.w.length) return L?.zone === 'under' ? 'There is a roof over you.' : ''; const names = { rain: 'rain', squall: 'squalls', bigrain: 'heavy rain', acid: 'yellow rain', snow: 'snow', ash: 'ashfall', sand: 'sandstorms', bone: 'bone dust', mist: 'mist', spore: 'spores', pollen: 'pollen', petal: 'petals', ember: 'embers', steamv: 'steam' };
  const often = z.ch > .55 ? 'most days' : z.ch > .38 ? 'about every other day' : z.ch > .27 ? 'one day in three' : 'now and then'; const w = weatherAt(L);
  return 'Weather: ' + z.w.map(q => names[q[0]]).join(', ') + ', ' + often + '.' + (w.kind && w.amt > .1 ? ' Today: ' + names[w.kind] + '.' : w.kind ? ' Today: ' + names[w.kind] + ', between ' + Math.floor(w.from) + ' and ' + Math.ceil(w.to) % 24 + ' o\'clock.' : ' Today: clear.'); };
X.farWeather = () => ({ kind: st.kind, amt: st.amt });
X.farSkyTest = { Z, WX, SAY, weatherAt, state: () => ({ ...st, sun: st.sun.slice(), glow: U.uGlow.value, fogNear: U.uFogNear.value, fogFar: U.uFogFar.value, specks: !!fx?.visible, blooms: (K => K ? K.daisy.count + K.poppy.count + K.cup.count + K.bell.count + K.clover.count : 0)(X.meadow?.kinds()), parentOk: (K => !K || !G.cell || K.turf.parent === G.cell.group || K.turf.count === 0)(X.meadow?.kinds()) }), force: (kind, amt = 1) => { force = kind ? { kind, amt } : null; }, relay: () => { X.meadow?.again(); } };
