// Art check page (not the game): builds the Vale and a line-up of people and beasts, with a camera you set from the console.
import * as THREE from './three.js';
import { G, S, setState } from './core.js';
import { initMaterials, U, Particles, clearLights, addLight, charLight } from './toon.js';
import { buildSurfaceSet, fxSheet, blobTex } from './atlas.js';
import { buildVale, finishVale, updateChunks, updateGrass, updateEnv, hgt } from './world.js';
import { buildPlaces, buildInterior, buildCatacombs } from './places.js';
import { makeLook, buildHuman, animate } from './chars.js';
import { buildBeast, animateBeast } from './creatures.js';
window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message)));
const t0 = performance.now();
setState({ clock: 12 * 60, world: { picked: {} } });
const canvas = document.getElementById('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight, false);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .2, 1500);
initMaterials(buildSurfaceSet());
let cell = buildVale(scene); buildPlaces(cell); finishVale(cell, scene); scene.add(cell.group); const vale = cell;
const t1 = performance.now();
const V = window.V = { x: 0, z: 30, yaw: 0, pitch: .3, dist: 12, h: 12, cell: 'vale' };
const ppl = [], LOOKS = [
  [{}, { weapon: { type: 'sword' }, shield: { type: 'round' }, chest: { cls: 'light', col: 0x8a5a34 } }], [{ female: true, hairStyle: 4, hair: 0xbb4a2b }, { weapon: { type: 'bow' } }], [{ people: 'varr', horns: 'stag' }, { weapon: { type: 'spear' } }],
  [{ people: 'grael' }, { weapon: { type: 'hammer' }, chest: { cls: 'heavy', col: 0x5c5c6a } }], [{ people: 'sallow', hat: 'hood', hatCol: 0x3a4a5a }, { offhand: { type: 'lantern' } }], [{ old: true, beard: 3, hat: 'wizard', hatCol: 0x5a3a8a, outfit: 'robe', top: 0x5a3a8a }, { weapon: { type: 'staff' } }],
  [{ hat: 'kettle', hatCol: 0xb9c2ca }, { weapon: { type: 'spear' }, shield: { type: 'kite', col: 0x3a62a8 }, chest: { cls: 'heavy', col: 0x3a62a8 } }], [{ female: true, outfit: 'dress', top: 0xc84a3a, hairStyle: 5, apron: 0xf2e6c4 }, {}], [{ kind: 'skeleton', skin: 0xefe8d4 }, { weapon: { type: 'sword', col: 0x8a6a52 } }],
  [{ kind: 'risen', skin: 0x8f9f7c, hairStyle: 8 }, {}], [{ kind: 'wraith', outfit: 'robe', top: 0x1c2630, hat: 'hood', hatCol: 0x1c2630 }, {}], [{ kind: 'sack', outfit: 'rags', top: 0x7a5a3a, hat: 'straw', h: .82 }, { weapon: { type: 'hoe' } }],
  [{ outfit: 'robe', top: 0x9a9aa2, hat: 'hood', hatCol: 0x9a9aa2 }, { weapon: { type: 'shovel' } }], [{ kind: 'ghost', female: true, outfit: 'dress', top: 0xd8e8f0, hairStyle: 3 }, { offhand: { type: 'lantern' } }], [{ hat: 'straw', outfit: 'shirt' }, { weapon: { type: 'hoe' } }], [{ female: true, hairStyle: 9 }, {}]];
LOOKS.forEach(([lk, gear], i) => { const m = buildHuman(makeLook('dev' + i, lk), gear); const x = -15 + i * 2, z = 22; m.root.position.set(x, hgt(x, z), z); vale.group.add(m.root); ppl.push({ m, st: { speed: i % 4 === 1 ? 2 : 0, talk: i % 5 === 3, block: i === 6 } }); });
const beasts = []; ['wolf', 'greymane', 'dog', 'fox', 'cat', 'boar', 'bristle', 'pig', 'deer', 'stag', 'sheep', 'cow', 'pony', 'bear', 'rabbit', 'rat', 'chicken', 'crow', 'spider'].forEach((t, i) => { const m = buildBeast(t); const x = -18 + i * 2.1, z = 27; m.root.position.set(x, hgt(x, z), z); vale.group.add(m.root); beasts.push({ m, st: { speed: i % 3 === 0 ? 2 : 0 } }); });
const cells = { vale };
// a row of heads for checking hair, beards and peoples: heads(0..3) puts one row on the road south of town
let hdRow = [];
window.heads = k => { for (const q of hdRow) { vale.group.remove(q.m.root); ppl.splice(ppl.indexOf(q), 1); } hdRow = []; const z = 70;
  const add = list => list.forEach(([lk, gear], i) => { const m = buildHuman(makeLook('hd' + k + '_' + i, { skin: 0xf4c8a0, hair: 0xbb4a2b, old: false, hat: null, ...lk }), gear || {}); const x = -7.6 + i * 1.5; m.root.position.set(x, hgt(x, z), z); vale.group.add(m.root); const q = { m, st: { speed: 0, talk: i % 4 === 2 } }; ppl.push(q); hdRow.push(q); });
  if (k === 0) add([...Array(11)].map((_, i) => [{ female: false, hairStyle: i, beard: 0 }]));
  if (k === 1) add([...Array(11)].map((_, i) => [{ female: true, hairStyle: i }]));
  if (k === 2) add([0, 1, 2, 3, 4, 5].map(b => [{ female: false, hairStyle: 1, beard: b }]).concat([1, 2, 3, 4, 5].map(b => [{ female: false, hairStyle: 2, beard: b, old: true, hair: 0xdcd8d0 }])));
  if (k === 3) add([[{ people: 'varr', horns: 'stag' }], [{ people: 'varr', horns: 'ram', female: true }], [{ people: 'varr', horns: 'goat' }], [{ people: 'grael' }], [{ people: 'grael', female: true }], [{ people: 'sallow' }], [{ people: 'sallow', female: true, hairStyle: 3 }], [{ hairStyle: 1 }, { chest: { cls: 'light', col: 0x8a5a34 } }], [{ hairStyle: 2, top: 0x2f7fc0 }, { chest: { cls: 'heavy', col: 0xb9c2ca }, head: { type: 'helm', col: 0xb9c2ca } }], [{ female: true, hairStyle: 4, top: 0xc84a3a, legs: 0x5a4a3a }, {}], [{ hairStyle: 7, top: 0x3f9a4a, legs: 0xe8dcc0 }, {}]]);
  return hdRow.length; };
window.go = (o) => { Object.assign(V, o); if (o.cell && o.cell !== cell.id) { scene.remove(cell.group); cell = cells[o.cell] || (cells[o.cell] = o.cell === 'catacombs' ? buildCatacombs() : buildInterior(o.cell.slice(3))); scene.add(cell.group); } S.clock = V.h * 60; return [V.x, V.z, cell.id]; };
window.stats = () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, build: Math.round(t1 - t0), errs: window.__errs });
let last = performance.now(), frames = 0;
function loop() { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; U.uTime.value += dt;
  const y = cell.hgt(V.x, V.z) + 1.4, cp = Math.cos(V.pitch); cam.position.set(V.x + Math.sin(V.yaw) * cp * V.dist, y + Math.sin(V.pitch) * V.dist, V.z + Math.cos(V.yaw) * cp * V.dist); cam.lookAt(V.x, y, V.z); U.uCamPos.value.copy(cam.position);
  if (cell.outdoor) { updateChunks(cell, V.x, V.z, frames < 3); updateGrass(V.x, V.z); } updateEnv(dt, cam, cell); charLight(cam); clearLights(); for (const f of (cell.fires || []).slice(0, 4)) addLight(f.x, f.y, f.z, 9, 1, .6, .25);
  for (const p of ppl) animate(p.m, dt, p.st); for (const b of beasts) animateBeast(b.m, dt, b.st);
  renderer.render(scene, cam); if (++frames === 4) window.__ready = true; requestAnimationFrame(loop); }
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
loop();
