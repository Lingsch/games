// The picture: scene, camera, and every model drawn as instances (one draw for all foes of a kind).
// Models come from the MMO's art kit (artkit/models): people, creatures and scenery built in code there.
// This file only borrows them; nothing in artkit/ is changed.
import * as THREE from '../../vendor/three.module.min.js';
import { setStyle, bake, folk, A, mat, sph, cyl, cone, box, tor, J, tag } from '../../artkit/models/people.js';
import { BEASTS } from '../../artkit/models/beasts.js';
import '../../artkit/models/far.js';
import '../../artkit/models/foes.js';
import { RACE, raceDress } from '../../artkit/classes.js';
import { STYLES } from '../../artkit/models/propkit.js';
import { treeOf } from '../../artkit/models/scenery.js';
import { rock as bigRock, PIECE } from '../../artkit/models/landmarks.js';
import { headstone } from '../../artkit/models/props.js';
import { flame as elFlame, wisp as elWisp, wave as elWave, cloud as elCloud } from '../../artkit/models/elements.js';
import { sapling as petSapling, guardian as petGuardian } from '../../artkit/models/pets.js';

export { THREE };
export const R = { scene: null, cam: null, gl: null, kinds: {}, time: { value: 0 } };
const uTime = R.time;

// ---- the pose shader (the MMO art kit's rig, so its models move the way they were built to)
const HEAD = `
attribute float part; attribute vec3 pivot; attribute vec3 pivot2; attribute float glow; attribute vec4 aAnim;
uniform float uTime; uniform vec4 uAmp; uniform float uBob; uniform float uOutline;
varying float vGlow; varying float vFlash;
mat3 animR; mat3 animP; vec3 animT;
mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void calcAnim(){
  float ph=aAnim.x, mv=clamp(aAnim.y,0.,1.), at=clamp(aAnim.z,0.,1.), atk=sin(at*3.14159), sit=0.;
  float idle=(1.-mv), br=sin(uTime*1.7+ph*.37), s=sin(ph), c=cos(ph);
  int p=int(part+.5); animR=mat3(1.); animP=mat3(1.); animT=vec3(0.);
  if(p==1) animR=rX(s*uAmp.x*mv);
  else if(p==2) animR=rX(-s*uAmp.x*mv);
  else if(p==11){ animP=rX(s*uAmp.x*mv); animR=animP*rX(max(0.,-c)*uAmp.x*1.6*mv + .03); }
  else if(p==12){ animP=rX(-s*uAmp.x*mv); animR=animP*rX(max(0.,c)*uAmp.x*1.6*mv + .03); }
  else if(p==3) animR=rX(-s*uAmp.y*mv - atk*uAmp.z*.25 + br*.04*idle);
  else if(p==4) animR=rX(s*uAmp.y*mv - atk*uAmp.z - br*.04*idle);
  else if(p==13){ animP=rX(-s*uAmp.y*mv - atk*uAmp.z*.25 + br*.04*idle); animR=animP*rX(-.22 - max(0.,-s)*uAmp.y*mv - atk*.25); }
  else if(p==14){ animP=rX(s*uAmp.y*mv - atk*uAmp.z - br*.04*idle); animR=animP*rX(-.22 - max(0.,s)*uAmp.y*mv - atk*.35); }
  else if(p==5) animR=rX(atk*uAmp.w + sin(ph*2.)*.06*mv)*rY(sin(uTime*.55+ph)*.14*idle);
  else if(p==6) animR=rY(sin(uTime*9.+ph)*.45);
  else if(p==8) animR=rZ(sin(uTime*26.+ph)*.7);
  else if(p==9) animR=rZ(-sin(uTime*26.+ph)*.7);
  else if(p==15) animR=rX(.05+mv*.42+sin(uTime*3.1+ph)*.06);
  else if(p>=21&&p<=24){ float o=(p==21||p==24)?0.:3.14159; animR=rX(sin(ph+o)*uAmp.x*mv); }
  else if(p>=31&&p<=34){ float o=(p==31||p==34)?0.:3.14159; animP=rX(sin(ph+o)*uAmp.x*mv); animR=animP*rX(max(0.,-cos(ph+o))*uAmp.x*1.4*mv*(p<33?1.:-1.)); }
  else if(p==25) animR=rY(sin(uTime*2.6+ph)*.3)*rX(-mv*.35+br*.05);
  else if(p==27){ animP=rX(atk*uAmp.w + sin(ph*2.)*.06*mv)*rY(sin(uTime*.55+ph)*.14*idle); animR=animP*rX(atk*.55+max(0.,br)*.08*idle); }
  else if(p==28) animR=rZ(sin(uTime*7.+ph)*.5+.12);
  else if(p==29) animR=rZ(-sin(uTime*7.+ph)*.5-.12);
  else if(p>=41&&p<=48){ float a=mod(float(p-41),2.)*3.14159, sd=p<45?1.:-1.; animR=rY(sin(ph+a)*.42*mv*sd)*rZ(-sd*max(0.,cos(ph+a))*.32*mv); }
  else if(p>=50&&p<=59){ float w=uTime*2.4+ph-float(p-50)*.85; animT.x=sin(w)*.1*(.35+mv); animR=rY(cos(w)*.28*(.35+mv)); }
  else if(p==60){ animT.y=sin(uTime*1.4+ph)*.07; }
  else if(p==61){ animT.y=sin(uTime*1.4+ph)*.07; animR=rX(sin(uTime*2.2+ph+pivot2.x*9.)*.2+mv*.3); }
}`;
const BODY = `
calcAnim();
vec3 transformed = animR*(position-pivot2)+animP*(pivot2-pivot)+pivot+animT;
if(int(part+.5)==7){ transformed.y = pivot.y + (transformed.y-pivot.y)*(1.+.4*sin(uTime*15.+aAnim.x*3.+position.x*25.)); }
transformed.y += abs(sin(aAnim.x))*uBob*min(aAnim.y,1.);
transformed += normalize(animR*normal)*uOutline;
vGlow=glow; vFlash=aAnim.w;`;
const ramp = new THREE.DataTexture(new Uint8Array([80, 80, 80, 255, 160, 160, 160, 255, 220, 220, 220, 255, 255, 255, 255, 255]), 4, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
function animMat(base, amp, bob, outline) {
  base.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime, uAmp: { value: new THREE.Vector4(...amp) }, uBob: { value: bob }, uOutline: { value: outline } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <beginnormal_vertex>', 'calcAnim();\nvec3 objectNormal = animR*vec3(normal);')
      .replace('#include <begin_vertex>', BODY);
    if (!outline) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; varying float vFlash;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.85),vFlash*.85);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGlow*.9;');
  };
  base.customProgramCacheKey = () => outline ? 'llO' : 'llA';
  return base;
}
const OUT = '#120d0a';
// a kind: one instanced mesh (and its outline) for every copy of one model
function makeKind(key, geo, amp, bob, thick, max = 64) {
  geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage));
  const mesh = new THREE.InstancedMesh(geo, animMat(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), amp, bob, 0), max);
  const ol = new THREE.InstancedMesh(geo, animMat(new THREE.MeshBasicMaterial({ color: OUT, side: THREE.BackSide }), amp, bob, thick), max);
  ol.instanceMatrix = mesh.instanceMatrix; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (const m of [mesh, ol]) { m.frustumCulled = false; m.count = 0; R.scene.add(m); }
  return R.kinds[key] = { mesh, ol, anim: geo.attributes.aAnim, n: 0, max, geo };
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
export function draw(key, x, y, z, ry, s, ph = 0, mv = 0, at = 0, fl = 0) {
  const k = R.kinds[key]; if (!k || k.n >= k.max) return;
  Q.setFromAxisAngle(UPV, ry); M4.compose(V.set(x, y, z), Q, SC.set(s, s, s)); k.mesh.setMatrixAt(k.n, M4);
  k.anim.setXYZW(k.n, ph, mv, at, fl); k.n++;
}
function beginKinds() { for (const k in R.kinds) R.kinds[k].n = 0; }
function endKinds() { for (const key in R.kinds) { const k = R.kinds[key]; if (k.static) continue; k.mesh.count = k.ol.count = k.n; if (k.n) { k.mesh.instanceMatrix.needsUpdate = true; k.anim.needsUpdate = true; } } }

// how each kind of body moves (the art kit's beast settings)
const AMP = { person: [[.6, .4, 1.6, .15], .05, .03], boar: [[.8, 0, 0, .4], .06, .035], boarbig: [[.8, 0, 0, .4], .06, .04], wraithlike: [[0, .5, 1.6, 0], 0, .03], wolf: [[.75, 0, 0, .55], .07, .035],
  wasp: [[0, 0, 0, .3], 0, .025], spider: [[.9, 0, 0, 0], .03, .03], harpy: [[.5, 1.2, 1.2, .3], 0, .03], treant: [[.45, .35, 1.4, .2], .05, .04], golempet: [[.45, .4, 1.6, .15], .05, .04],
  giant16: [[.3, .25, 1, .06], .02, .012], salamander16: [[.8, 0, 0, .3], .03, .03], prop: [[0, 0, 0, 0], 0, .03], pet: [[0, .4, 1, .1], .02, .025] };
const plain = { learn: null, race: null, skinTo: null, skinFrom: null, hue: 0, pal: null, ghost: 0, ink: false };

// ---- the hero, from the character creator
export const LOOK = {
  races: ['human', 'varr', 'grael', 'sallow'], raceName: { human: 'Human', varr: 'Varr', grael: 'Grael', sallow: 'Sallow' },
  skins: { human: ['#f0c8a4', '#e6b48c', '#c8946a', '#8a5a3a', '#5a3a24'], varr: ['#8a6a4a', '#a07a52', '#6a4a32', '#b08a62', '#5a3e2a'], grael: ['#8a8478', '#9a9084', '#6e6a62', '#a89c88', '#5e5a54'], sallow: ['#a8b8bc', '#b8c8c8', '#90a4ac', '#c8d4d0', '#7a8e98'] },
  hair: ['#1a1210', '#3a2a1c', '#6a4424', '#a8482a', '#c9a25a', '#d8d4cc', '#2a3a5a', '#5a2a4a'],
  hairStyles: ['short', 'long', 'bun', 'bald'],
  faces: [{ jaw: 1, brow: -.06, mouth: 'stern' }, { jaw: .9, brow: .04, mouth: 'grin' }, { jaw: 1.15, brow: -.22, mouth: 'stern', beard: .6 }, { jaw: .95, brow: -.12, mouth: 'smirk', scar: 1 }, { jaw: 1.05, brow: -.02, mouth: 'stern', beard: 1.2 }, { jaw: .88, brow: .02, mouth: 'smirk' }],
  robes: [['#3d57c4', '#27398c', '#e8bd4c'], ['#8a1c2a', '#4a0e16', '#e8bd4c'], ['#2f6a3a', '#1c4024', '#c9d2de'], ['#4a3a5a', '#2a2036', '#b9a6ff'], ['#6a5a3a', '#3a3020', '#e6dcc2'], ['#1f6f8a', '#12404f', '#ffb347'], ['#2a2a2e', '#141416', '#c0392b'], ['#b8b0a0', '#7a7266', '#2f5fb0']],
};
export function heroGeo(look) {
  const L = look, race = L.race || 'human', face = LOOK.faces[L.face || 0], rb = LOOK.robes[L.robe || 0], skin = (LOOK.skins[race] || LOOK.skins.human)[L.skin || 0];
  setStyle({ ...plain, det: .4, race: race === 'human' ? null : race });
  const hs = LOOK.hairStyles[L.hairStyle || 0];
  const fig = folk({ robe: 1, c1: rb[0], c2: rb[1], c3: rb[2], skin, hair: LOOK.hair[L.hair || 0], hairStyle: hs === 'short' ? undefined : hs, beard: face.beard, beardC: LOOK.hair[L.hair || 0], jaw: face.jaw, brow: face.brow, mouth: face.mouth, scar: face.scar, iris: '#3a5a8a', right: 'staff', mantle: rb[1], hat: L.hood ? 'hood' : undefined, hatC: rb[1] });
  if (race !== 'human') raceDress(fig, race);
  const geo = bake(fig, 1.1); setStyle(plain);
  if (race !== 'human') { const r = RACE[race]; for (const n of ['position', 'pivot', 'pivot2']) { const at = geo.attributes[n]; for (let i = 0; i < at.count; i++) at.setXYZ(i, at.getX(i) * r.sx, at.getY(i) * r.sy, at.getZ(i) * r.sx); } geo.computeBoundingSphere(); }
  return geo;
}
let heroLook = '';
export function setHero(look) {
  const j = JSON.stringify(look); if (j === heroLook && R.kinds.hero) return; heroLook = j;
  const old = R.kinds.hero; if (old) { R.scene.remove(old.mesh, old.ol); old.geo.dispose(); delete R.kinds.hero; }
  const a = AMP.person; makeKind('hero', heroGeo(look), a[0], a[1], a[2], 2);
}
// a foe's model, by its MMO name. Variant v for kinds that come in several looks.
export function foeKind(model, anim, v = 0) {
  const b = BEASTS[model]; const nv = b && b[2] ? b[2] : 0, vv = nv ? v % nv : -1, key = 'f:' + model + (vv < 0 ? '' : '#' + vv);
  if (R.kinds[key]) return key;
  setStyle({ ...plain, det: anim === 'person' ? .34 : .4 });
  let geo; try { geo = bake(b[0](vv), 1); } catch (e) { console.warn('model', model, e); setStyle({ ...plain, det: .34 }); geo = bake(folk({ bones: 1, c1: '#e6dcc2', skin: '#e6dcc2', right: 'sword' }), 1.1); }
  setStyle(plain); const a = AMP[anim] || AMP.person; makeKind(key, geo, a[0], a[1], a[2], 96); return key;
}
// familiars: the MMO's wisp and flame elementals, small
export function familiarKind(id) {
  const key = 'fam:' + id; if (R.kinds[key]) return key;
  setStyle({ ...plain, det: .4 }); let g;
  let k = .38;
  try { if (id === 'sprite') g = elFlame(); else if (id === 'tide') g = elWave(); else if (id === 'storm') g = elCloud(); else if (id === 'sapling') { g = petSapling(); k = .32; } else if (id === 'pebble') { g = petGuardian(); k = .3; } else g = elWisp(); }
  catch (e) { g = new THREE.Group(); A(g, sph(.3), mat('#c8ffb0', 1), 0, .6, 0); }
  const w = new THREE.Group(); w.add(g); g.scale.setScalar(k); const geo = bake(w, 1); setStyle(plain);
  makeKind(key, geo, ...AMP.pet, 2); return key;
}

// ---- simple shapes for effects (glowing, no outline)
const glowMat = (add = true) => new THREE.MeshBasicMaterial({ vertexColors: false, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
function fxPool(geo, max, add = true, opacity = 1) {
  const m = glowMat(add); m.opacity = opacity; const mesh = new THREE.InstancedMesh(geo, m, max);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); mesh.frustumCulled = false; mesh.count = 0; R.scene.add(mesh);
  return { mesh, n: 0, max };
}
const COL = new THREE.Color();
function put(P, x, y, z, sx, sy, sz, col, rx = 0, ry = 0) {
  if (P.n >= P.max) return; Q.setFromEuler(new THREE.Euler(rx, ry, 0)); M4.compose(V.set(x, y, z), Q, SC.set(sx, sy, sz));
  P.mesh.setMatrixAt(P.n, M4); P.mesh.setColorAt(P.n, COL.set(col)); P.n++;
}
let FX;
export const fx = {
  orb: (x, y, z, r, col) => put(FX.orb, x, y, z, r, r, r, col),
  halo: (x, y, z, r, col) => put(FX.halo, x, y, z, r, r, r, col, -Math.PI / 2),
  ring: (x, z, r, col, y = .06) => put(FX.ring, x, y, z, r, r, r, col, -Math.PI / 2),
  disc: (x, z, r, col, y = .05) => put(FX.disc, x, y, z, r, r, r, col, -Math.PI / 2),
  crescent: (x, y, z, r, col, ry) => put(FX.cres, x, y, z, r, r, r, col, 0, ry),
  gem: (x, y, z, s, col, ry) => put(FX.gem, x, y, z, s, s * 1.4, s, col, 0, ry),
  coin: (x, y, z, s, ry) => put(FX.coin, x, y, z, s, s * .35, s, '#ffcf3a', Math.PI / 2, ry),
  beam: (x, z, h, col, w = .35) => put(FX.beam, x, h / 2, z, w, h, w, col),
  wall: (x, z, w, h, ry, col) => put(FX.wall, x, h / 2, z, w, h, 1, col, 0, ry),
  flame: (x, z, s, col) => put(FX.flame, x, s * .5, z, s * .5, s, s * .5, col),
  chunk: (x, y, z, s, col, rx, ry) => put(FX.chunk, x, y, z, s, s * .7, s, col, rx, ry),
  stain: (x, z, r, col, k) => put(FX.stain, x, .03, z, r * (.6 + .4 * k), r * (.6 + .4 * k), r * (.6 + .4 * k), col, -Math.PI / 2),
};

// ---- scene
export function init(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1c2420'); scene.fog = new THREE.Fog('#1c2420', 22, 48);
  const cam = new THREE.PerspectiveCamera(48, 1, .5, 120);
  scene.add(new THREE.HemisphereLight('#c8d8c0', '#2a2418', 1.5));
  const sun = new THREE.DirectionalLight('#fff0d8', 1.6); sun.position.set(-8, 14, 6); scene.add(sun);
  Object.assign(R, { gl, scene, cam });
  FX = {
    orb: fxPool(new THREE.IcosahedronGeometry(1, 1), 400), halo: fxPool(new THREE.CircleGeometry(1, 16), 300, true, .35),
    ring: fxPool(new THREE.RingGeometry(.86, 1, 40), 120, true, .85), disc: fxPool(new THREE.CircleGeometry(1, 32), 80, false, .32),
    cres: fxPool(crescentGeo(), 80), gem: fxPool(new THREE.OctahedronGeometry(.5), 300), coin: fxPool(new THREE.CylinderGeometry(.5, .5, .5, 10), 200, false),
    beam: fxPool(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), 80, true, .4), wall: fxPool(new THREE.PlaneGeometry(1, 1), 40, true, .5),
    flame: fxPool(new THREE.ConeGeometry(1, 1, 6), 260, true, .8),
    chunk: fxPool(new THREE.DodecahedronGeometry(.6, 0), 300, false), stain: fxPool(new THREE.CircleGeometry(1, 12), 60, false, .45),
  };
  FX.chunk.mesh.material = new THREE.MeshToonMaterial({ gradientMap: ramp }); FX.chunk.mesh.material.transparent = false;
  FX.wall.mesh.material.side = THREE.DoubleSide; FX.beam.mesh.material.side = THREE.DoubleSide; FX.cres.mesh.material.side = THREE.DoubleSide;
  resize(); addEventListener('resize', resize);
}
function crescentGeo() { const s = new THREE.Shape(); s.absarc(0, 0, 1, -1.2, 1.2, false); s.absarc(-.35, 0, .82, 1.05, -1.05, true); const g = new THREE.ShapeGeometry(s, 16); g.rotateX(-Math.PI / 2); return g; }
export function resize() {
  const w = innerWidth, h = innerHeight; R.gl.setSize(w, h, false); R.cam.aspect = w / h; R.cam.updateProjectionMatrix(); R.portrait = h > w;
}
export function frame(t, focus, shake = 0) {
  uTime.value = t; const c = R.cam, dist = R.portrait ? 17 : 13.5, hgt = R.portrait ? 20 : 14.5, cd = Math.hypot(dist, hgt);
  R.scene.fog.near = cd + 2; R.scene.fog.far = cd + 26;
  c.position.set(focus.x + (Math.random() - .5) * shake, hgt, focus.z + dist + (Math.random() - .5) * shake); c.lookAt(focus.x, 0, focus.z + (R.portrait ? .5 : 0));
  endKinds(); for (const k in FX) { const P = FX[k]; P.mesh.count = P.n; if (P.n) { P.mesh.instanceMatrix.needsUpdate = true; P.mesh.instanceColor.needsUpdate = true; } }
  R.gl.render(R.scene, c); beginKinds(); for (const k in FX) FX[k].n = 0;
}

// ---- the floor: ground, scenery and water for one generated map
let level = null;
export function clearLevel() {
  if (!level) return; for (const o of level.objs) { R.scene.remove(o); o.geometry && o.geometry.dispose(); }
  for (const k of level.kinds) { const K = R.kinds[k]; if (K) { R.scene.remove(K.mesh, K.ol); delete R.kinds[k]; } } level = null;
}
const SCEN = {};
function scenGeo(name, S) {
  if (SCEN[name]) return SCEN[name]; setStyle({ ...plain, det: .4 }); let g;
  if (name.startsWith('tree')) g = treeOf(S, +name[4] || 0, +name[5] || 0);
  else if (name.startsWith('rock')) g = bigRock(S, S.stone, S.stone2, +name[4] || 0);
  else if (name.startsWith('grave')) g = headstone(S, +name[5] || 0);
  else if (name === 'mound') g = barrowMound(S);
  else if (name === 'stair') g = stairRing(S);
  else if (name === 'chest') g = chest(S, 0);
  else if (name === 'chestOpen') g = chest(S, 1);
  else if (name === 'tablet') g = tablet();
  else if (name === 'egg') g = egg();
  else if (name === 'spawner') g = spawner(S);
  else if (name === 'crystal') g = crystal(S);
  else if (name === 'wyrmhead') g = wyrmPart(1);
  else if (name === 'wyrmseg') g = wyrmPart(0);
  else g = (PIECE[name] ? PIECE[name](S, 0) : new THREE.Group());
  const w = new THREE.Group(); w.add(g); SCEN[name] = bake(w, 1); setStyle(plain); return SCEN[name];
}
// A burial mound: earth over stone, a dark doorway, a ring of standing stones. In the art kit's way of building.
function barrowMound(S) {
  const g = new THREE.Group(), earth = mat('#4a5a3a'), turf = mat('#5a7a44'), st = mat(S.stone), st2 = mat(S.stone2), dk = mat('#0c0a08');
  A(g, sph(2.6), earth, 0, -.4, 0, 0, 0, 0, 1, .62, 1); A(g, sph(2.5), turf, 0, -.25, 0, 0, 0, 0, 1, .6, 1);
  A(g, box(1.3, 1.5, .5), st, 0, .55, 2.1); A(g, box(.9, 1.1, .3), dk, 0, .5, 2.33, 0, 0, 0, 1, 1, 1, false); A(g, box(1.7, .3, .6), st2, 0, 1.35, 2.15);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .4; A(g, box(.35, 1.1 + (i % 3) * .25, .25), i % 2 ? st : st2, Math.cos(a) * 3.1, .5, Math.sin(a) * 3.1, 0, -a, (i % 2 - .5) * .15); }
  for (let i = 0; i < 6; i++) A(g, cone(.05, .5, 4), mat('#8a9a5a'), Math.cos(i) * 1.6, 1.25 + Math.sin(i * 3) * .1, Math.sin(i * 2) * 1.2);
  return g;
}
function stairRing(S) {
  const g = new THREE.Group(), st = mat(S.stone), st2 = mat(S.stone2), dk = mat('#05080a'), gl = mat('#8affe0', 1);
  A(g, cyl(1.7, 1.9, .3, 16), st, 0, .15, 0); A(g, cyl(1.3, 1.3, .32, 16), dk, 0, .17, 0, 0, 0, 0, 1, 1, 1, false);
  for (let i = 0; i < 4; i++) A(g, box(1.0 - i * .15, .1, .3), st2, 0, .3 - i * .12, -.6 + i * .3);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; A(g, box(.3, 1.6, .3), i % 2 ? st : st2, Math.cos(a) * 2.2, .8, Math.sin(a) * 2.2, 0, -a, 0); tag(7, A(g, sph(.1), gl, Math.cos(a) * 2.2, 1.75, Math.sin(a) * 2.2)); }
  return g;
}
function chest(S, open) {
  const g = new THREE.Group(), wd = mat(S.wood), wd2 = mat(S.wood2), mt = mat('#c9a04a'), gl = mat('#ffd27a', 1);
  A(g, box(1.0, .55, .65), wd, 0, .28, 0); for (const x of [-.42, 0, .42]) A(g, box(.07, .58, .68), mt, x, .29, 0);
  const lid = J(g, 0, .55, -.32, open ? -1.9 : 0, 0, 0); A(lid, cyl(.33, .33, 1.0, 10, ), wd2, 0, 0, .32, 0, 0, Math.PI / 2, 1, 1, 1); A(lid, box(.14, .16, .06), mt, 0, -.02, .66);
  if (open) A(g, box(.85, .1, .5), gl, 0, .55, 0); return g;
}
// A restless grave: a cracked headstone over a mound of turned earth, with a cold light leaking from it.
function spawner(S) { const g = new THREE.Group(), w = new THREE.Group(); g.add(w); const hs = headstone(S, 2); hs.scale.setScalar(1.3); w.add(hs);
  A(g, sph(.9), mat('#3a3024'), 0, -.25, 0, 0, 0, 0, 1, .45, 1.2); for (let i = 0; i < 4; i++) tag(7, A(g, sph(.09), mat('#c8a8ff', 1), Math.cos(i * 1.7) * .5, .15, Math.sin(i * 1.7) * .6));
  tag(60, A(g, new THREE.OctahedronGeometry(.16), mat('#b48cff', 1), 0, 1.9, 0)); return g; }
// Glass that grew out of the sand: a cluster of long crystals, glowing at the tips.
function crystal(S) { const g = new THREE.Group(), cols = ['#8ad8e8', '#b8f0ff', '#6ab8d0', '#e0f8ff'];
  for (let i = 0; i < 6; i++) { const a = i * 1.9, rr = i ? .35 + (i % 3) * .2 : 0, h = 1.6 - i * .18;
    const c = A(g, cone(.22 - i * .015, h, 5), mat(cols[i % 4]), Math.cos(a) * rr, h / 2, Math.sin(a) * rr, (i ? .35 : 0) * Math.sin(a), 0, (i ? .35 : 0) * Math.cos(a));
    if (i < 3) tag(7, A(g, new THREE.OctahedronGeometry(.08), mat('#ffffff', 1), Math.cos(a) * rr + Math.sin(a) * .2 * (i ? 1 : 0), h + .02, Math.sin(a) * rr)); }
  A(g, cyl(.6, .8, .15, 7), mat('#c2a472'), 0, .05, 0); return g; }
// The Prism Wyrm, in pieces: a faceted glass head with mandibles, and ringed glass segments for the body.
function wyrmPart(head) { const g = new THREE.Group(), glass = mat('#8ad8e8'), dark = mat('#2a6a7a'), glow = mat('#e8fcff', 1);
  if (head) { A(g, new THREE.OctahedronGeometry(.9), glass, 0, 0, 0, 0, 0, 0, 1, .8, 1.3); A(g, cone(.18, .9, 5), dark, .45, -.1, .9, Math.PI / 2 - .3, 0, -.4); A(g, cone(.18, .9, 5), dark, -.45, -.1, .9, Math.PI / 2 - .3, 0, .4);
    tag(7, A(g, sph(.12), glow, .32, .3, .7)); tag(7, A(g, sph(.12), glow, -.32, .3, .7)); for (let i = 0; i < 4; i++) A(g, cone(.1, .6, 4), mat('#c8f4ff'), Math.cos(i * 1.57) * .5, .5, -.3 + Math.sin(i * 1.57) * .2, -.6, 0, 0); }
  else { A(g, new THREE.OctahedronGeometry(.75), glass, 0, 0, 0, 0, Math.PI / 4, 0, 1, .75, 1); A(g, tor(.62, .08), dark, 0, 0, 0, Math.PI / 2); tag(7, A(g, sph(.1), glow, 0, .55, 0)); for (const s of [-1, 1]) A(g, cone(.08, .5, 4), mat('#c8f4ff'), s * .6, .1, 0, 0, 0, s * 1.2); }
  return g; }
export function wyrmKinds() { const S = STYLES.steppe; for (const k of ['wyrmhead', 'wyrmseg']) { const key = scenKind(k, S, k === 'wyrmseg' ? 12 : 2); R.kinds[key].static = 0; } }
function tablet() { const g = new THREE.Group(); A(g, box(.5, .7, .14), mat('#8a8496'), 0, .45, 0, 0, 0, .1); A(g, box(.32, .08, .16), mat('#ffd27a', 1), 0, .55, 0, 0, 0, .1); A(g, box(.08, .32, .16), mat('#ffd27a', 1), 0, .45, 0, 0, 0, .1); return g; }
function egg() { const g = new THREE.Group(); A(g, sph(.35), mat('#d8ccb0'), 0, .4, 0, 0, 0, 0, 1, 1.3, 1); for (let i = 0; i < 5; i++) A(g, sph(.07), mat('#6a8a5a'), Math.cos(i * 1.3) * .3, .3 + i * .08, Math.sin(i * 1.3) * .3); return g; }
export function spawnerKind(style) { const k = scenKind('spawner', STYLES[style] || STYLES.marsh, 24); R.kinds[k].static = 0; return k; }
export function scenKind(name, S, max) {
  const key = 's:' + name; if (R.kinds[key]) return key;
  const geo = scenGeo(name, S).clone(); makeKind(key, geo, ...AMP.prop, max); if (level) level.kinds.push(key); return key;
}
// static placements are drawn every frame through draw(); dynamic things (chests, tablets) also use draw()
const MARSH = { walk: ['#44503a', '#4a5640'], bog: '#14201c', specks: ['#2e3a28', '#5a6a44', '#3a3428', '#6a7a4a'], water: '#1e3a3a', fog: '#1c2420' };
export function buildLevel(map, styleName, groundCol = MARSH) {
  clearLevel(); const S = STYLES[styleName] || STYLES.marsh, Gc = groundCol; level = { objs: [], kinds: [], S };
  const { W, H, cells } = map, cv = document.createElement('canvas'), px = 8; cv.width = W * px; cv.height = H * px; const g = cv.getContext('2d');
  g.fillStyle = Gc.bog; g.fillRect(0, 0, cv.width, cv.height);
  // bog water around everything, darker; walkable ground in mud and moss
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cells[y * W + x] === 1) { g.fillStyle = (x * 7 + y * 13) % 5 ? Gc.walk[0] : Gc.walk[1]; g.fillRect(x * px - 2, y * px - 2, px + 4, px + 4); }
  g.globalAlpha = .35; for (let i = 0; i < 4000; i++) { const x = Math.random() * cv.width, y = Math.random() * cv.height; g.fillStyle = Gc.specks[i % 4]; g.beginPath(); g.arc(x, y, 1 + Math.random() * 3, 0, 7); g.fill(); }
  g.globalAlpha = .5; g.filter = 'blur(3px)'; g.drawImage(cv, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, H / 2); R.scene.add(ground); level.objs.push(ground);
  // water pools in the bog, a little above the ground so they catch the light
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W + 60, H + 60), new THREE.MeshToonMaterial({ color: Gc.water, gradientMap: ramp, transparent: true, opacity: .55, emissive: Gc.fires ? '#3a0a00' : '#000000' }));
  water.rotation.x = -Math.PI / 2; water.position.set(W / 2, -.05, H / 2); R.scene.add(water); level.objs.push(water);
  // scenery kinds, sized to the counts the map wants
  const count = {}; for (const p of map.scenery) count[p.k] = (count[p.k] || 0) + 1;
  for (const k in count) { const key = scenKind(k, S, count[k]); const K = R.kinds[key]; K.static = 1; K.n = 0; }
  for (const p of map.scenery) { const K = R.kinds['s:' + p.k]; Q.setFromAxisAngle(UPV, p.ry); M4.compose(V.set(p.x, 0, p.z), Q, SC.set(p.s, p.s, p.s)); K.mesh.setMatrixAt(K.n, M4); K.anim.setXYZW(K.n, p.x, 0, 0, 0); K.n++; }
  for (const k in count) { const K = R.kinds['s:' + k]; K.mesh.count = K.ol.count = K.n; K.mesh.instanceMatrix.needsUpdate = true; K.anim.needsUpdate = true; }
  for (const k of ['chest', 'chestOpen', 'tablet', 'egg', 'stair']) scenKind(k, S, 12);
  for (const k of ['chest', 'chestOpen', 'tablet', 'egg', 'stair']) R.kinds['s:' + k].static = 0;
  scene().fog.color.set(Gc.fog); scene().background.set(Gc.fog);
  // a burning forest: some of the edge trees carry flames (drawn each frame near the player)
  map.fires = Gc.fires ? map.scenery.filter((p, i) => p.k.startsWith('tree') && i % 3 === 0).map(p => ({ x: p.x, z: p.z, s: 1 + p.s * 1.2 })) : null;
}
const scene = () => R.scene;

// ---- a stage for the character creator and the guild: the hero alone on a guild floor, turning slowly
let stageG = null;
export function menu(on) {
  R.menu = on;
  if (on) { clearLevel(); if (!stageG) { stageG = new THREE.Group(); setStyle({ ...plain, det: .45 });
      const g = new THREE.Group(), S = STYLES.crown; A(g, cyl(2.2, 2.4, .25, 24), mat('#3a3028'), 0, -.12, 0); A(g, cyl(1.7, 1.7, .27, 24), mat('#6a2a2a'), 0, -.1, 0); A(g, tor(1.7, .05), mat('#e8bd4c'), 0, .03, 0, Math.PI / 2);
      for (let i = 0; i < 5; i++) { const a = -1.1 + i * .55; A(g, cyl(.06, .07, .5, 6), mat('#f4ecd8'), Math.sin(a) * 2.6 - .4, .25, -Math.cos(a) * 2.6 - .6); tag(7, A(g, cone(.06, .18, 5), mat('#ffb347', 1), Math.sin(a) * 2.6 - .4, .58, -Math.cos(a) * 2.6 - .6)); }
      const w = new THREE.Group(); w.add(g); const geo = bake(w, 1); setStyle(plain); makeKind('stage', geo, ...AMP.prop, 1); }
    R.scene.background.set('#16120e'); R.scene.fog.color.set('#16120e'); R.scene.fog.near = 8; R.scene.fog.far = 30; }
}
export function frameMenu(t) {
  uTime.value = t; const c = R.cam, w = innerWidth, h = innerHeight, por = h > w;
  if (por) c.setViewOffset(w, h, 0, h * .26, w, h); else c.setViewOffset(w, h, w * (w > 900 ? .2 : .24), 0, w, h);
  c.position.set(0, 1.9, por ? 6.6 : 5.8); c.lookAt(0, .9, 0);
  draw('stage', 0, 0, 0, 0, 1); if (R.kinds.hero) draw('hero', 0, 0, 0, Math.sin(t * .4) * .6, 1, t * .8, 0, 0, 0);
  endKinds(); for (const k in FX) FX[k].mesh.count = 0; R.gl.render(R.scene, c); beginKinds(); c.clearViewOffset();
}
