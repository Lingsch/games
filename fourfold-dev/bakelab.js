// Fourfold bake lab: loads the Wayfarer models with Wayfarer's own code and photographs them from straight above.
import * as THREE from '../wayfarer/js/three.js';
import { G, S, X, setState } from '../wayfarer/js/core.js';
import { initMaterials, U } from '../wayfarer/js/toon.js';
import { buildSurfaceSet } from '../wayfarer/js/atlas.js';
import { makeLook, buildHuman, animate } from '../wayfarer/js/chars.js';
import { buildBeast, animateBeast } from '../wayfarer/js/creatures.js';
import { MOBS, ITEMS } from '../wayfarer/js/data.js';
import * as FB from '../wayfarer/js/farbeasts.js';
import { gearReady } from '../wayfarer/js/gearart.js';
window.errs = []; addEventListener('error', e => errs.push(String(e.message))); addEventListener('unhandledrejection', e => errs.push('rej ' + (e.reason?.message || e.reason)));
setState({ clock: 720, world: { picked: {}, flags: {} }, opts: {} });
const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: location.search.includes('bake') || location.pathname.includes('bake') });
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setPixelRatio(1); R.setClearColor(0, 0);
initMaterials(buildSurfaceSet());
U.uFogMax.value = 0;
Object.assign(window, { THREE, G, S, X, U, R, MOBS, ITEMS, makeLook, buildHuman, animate, buildBeast, animateBeast, FB });
window.ready = gearReady.then(() => true).catch(e => String(e));

// ---------- building ----------
const hx = id => { const it = ITEMS[id]; return it; };
import { gearOf } from './gearof.js';
export function makeMob(k, over = {}) {
  const M = MOBS[k] || { model: over.model }, [t, a, b] = over.model || M.model; let m, an;
  if (t === 'beast') { m = buildBeast(a, b || {}); an = animateBeast; }
  else if (t === 'spirit') { m = buildBeast('spirit', a || {}); an = animateBeast; }
  else { m = buildHuman(makeLook('ff' + k, a || {}), gearOf(b || {})); an = animate; if ((a || {}).s) m.root.scale.multiplyScalar(a.s); }
  return { k, m, an, name: M.n || k };
}
window.makeMob = makeMob;
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60); window.scene = scene; window.cam = cam;
cam.up.set(0, 0, 1); cam.position.set(0, 30, 0); cam.lookAt(0, 0, 0);      // straight down, the model's forward (+z) up the picture
U.uCamPos.value.set(0, 30, 0);
export const look = (o = {}) => { U.uCharDir.value.set(o.x ?? .35, o.y ?? .8, o.z ?? .45).normalize(); U.uCharShade.value.set(o.shade ?? 0xa89ab8); U.uSunCol.value.set(o.sun ?? 0xffffff); };
look(); window.look = look;
// photograph one thing: half = half the width of the frame in metres
export function snap(o, px, half) { R.setSize(px, px, false); cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.updateProjectionMatrix(); scene.add(o); o.updateMatrixWorld(true); R.clear(); R.render(scene, cam); scene.remove(o); return R.domElement; }
window.snap = snap;
// how wide it is, over everything it is drawn with (bones posed)
export function reach(o) { o.updateMatrixWorld(true); let r = 0, h = 0; const v = new THREE.Vector3(); o.traverse(q => { if (!q.isMesh || !q.visible) return; const p = q.geometry.attributes.position; if (!p) return; const st = Math.max(1, Math.floor(p.count / 900)); for (let i = 0; i < p.count; i += st) { if (q.isSkinnedMesh) q.getVertexPosition(i, v); else v.fromBufferAttribute(p, i); v.applyMatrix4(q.matrixWorld); r = Math.max(r, Math.hypot(v.x, v.z)); h = Math.max(h, v.y); } }); return { r, h }; }
window.reach = reach;
export const settle = async (list, ms = 12000) => { const t = performance.now(); while (performance.now() - t < ms) { const wait = list.filter(q => q.m.kind && !q.m.skin && q.an === animateBeast && !q.m.noart); if (!wait.length) break; await new Promise(r => setTimeout(r, 120)); if (performance.now() - t > ms - 200) return wait.map(q => q.k); } return []; };
window.settle = settle;
window.sheet = async (keys, { px = 128, cols = 8, steps = 26, speed = 2.2, ss = 2, bg = '#6d8a4e', st = {} } = {}) => {
  const list = keys.map(k => makeMob(k)); for (const q of list) scene.add(q.m.root); for (const q of list) scene.remove(q.m.root);
  const miss = await settle(list, 9000); const c = document.createElement('canvas'), rows = Math.ceil(keys.length / cols); c.width = cols * px; c.height = rows * (px + 14); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.font = '11px sans-serif'; const info = {};
  list.forEach((q, i) => { for (let s = 0; s < steps; s++) q.an(q.m, 1 / 30, { speed, ...st }); q.m.root.position.set(0, 0, 0); const b = reach(q.m.root), half = Math.max(.5, b.r * 1.12); info[q.k] = [+b.r.toFixed(2), +b.h.toFixed(2)]; const im = snap(q.m.root, px * ss, half), X0 = (i % cols) * px, Y0 = Math.floor(i / cols) * (px + 14);
    x.imageSmoothingQuality = 'high'; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(X0 + px / 2 + 3, Y0 + px / 2 + 4, px * .33, px * .33, 0, 0, 7); x.fill(); x.drawImage(im, X0, Y0, px, px); x.fillStyle = '#fff'; x.fillText(q.k + ' ' + b.r.toFixed(1), X0 + 3, Y0 + px + 10); });
  return { url: c.toDataURL('image/png'), miss, info }; };

// ---------- heroes ----------
import { forms } from '../wayfarer/js/creation.js';
window.forms = forms;
export function makeHero(seed, form, gear, o = {}) {
  const f = forms.find(q => q.k.endsWith(form)) || forms[0], L = { hat: null, creation: { v: 1, form: f.k, variant: f.models[(o.variant || 0) % f.models.length].f, ...(o.cre || {}) }, ...(o.look || {}) };
  if (f.inGame) L.people = f.inGame; const m = buildHuman(makeLook(seed, L), gear); return { k: seed, m, an: animate, name: seed };
}
window.makeHero = makeHero;
// wait until nothing new has arrived for a while
export const quiet = async (ms = 700) => { let n = -1, t = performance.now(); while (performance.now() - t < ms) { const c = performance.getEntriesByType('resource').length; if (c !== n) { n = c; t = performance.now(); } await new Promise(r => setTimeout(r, 60)); } };
window.quiet = quiet; performance.setResourceTimingBufferSize(9000);
window.pose = (q, { head = 1, lean = 0, st = {}, steps = 20, dt = 1 / 30 } = {}) => { for (let s = 0; s < steps; s++) q.an(q.m, dt, st); if (q.m.B?.head) q.m.B.head.scale.setScalar(head); q.m.root.position.set(0, 0, 0); q.m.root.rotation.set(-lean, 0, 0); };
