import { onBack, shieldBack } from './swim.js';
import {farLook} from './creation.js';
import {frame as portraitFrame} from './studio.js';
import { fillChest, tickChest } from './chests.js';
import { approachGoods, byOrchard, tidyDisplay, clearCloseView, endMove, pointDisplay, useDisplay, displayInfo, syncDisplay, visibleStock, displayReach, fixtureReach } from './objects.js';
// Wayfarer: the running world. You, the camera, everyone's day, doors and rooms, what you can touch, what the Watch
// thinks of it, and the passing of time.
import * as THREE from './three.js';
import { G, S, X, WIND, TAU, clamp, damp, rnd, pick, angDiff, dist, emit, hourOf, dayOf, isNight, strSeed } from './core.js';
import { U, M, Particles, clearLights, addLight, initMaterials, charLight } from './toon.js';
import { propMesh } from './propart.js';
import { GB } from './geo.js';
import { buildSurfaceSet, fxSheet, blobTex } from './atlas.js';
import { buildVale, finishVale, updateChunks, updateGrass, updateEnv, env, chunks, LAKE, inPlay, landOf } from './world.js';
import { buildPlaces, buildInterior, buildCatacombs, buildMines, buildOssuary, buildOak, buildCellars, buildRace, BUILDINGS, itemMesh, lakeThing, potMesh } from './places.js';
import { makeLook, buildHuman, animate, flash, disposeModel } from './chars.js'; import { makerFrame } from './faces.js';
import { buildBeast, animateBeast } from './creatures.js';
import { ITEMS, MOBS, PLANTS, PEOPLES, LOCK_NAMES } from './data.js';
import * as R from './rules.js';
import { NPCS, SPAWNS, whereIs, npcAlive } from './people.js';
import { V } from './vfx.js';
import * as C from './combat.js';

let shadowGeo, shadowMat, eid = 0, camD = 5.6; const camT = new THREE.Vector3();
export function initWorld(canvas) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  G.scene = new THREE.Scene(); G.cam = new THREE.PerspectiveCamera(52, 1, .2, 1500); initMaterials(buildSurfaceSet(G.touch)); G.fx = new Particles(fxSheet()); G.scene.add(G.fx.mesh);
  shadowGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); shadowMat = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, fog: false }); X.blob = v => { shadowMat.opacity = v; };
  const vale = buildVale(G.scene); buildPlaces(vale); finishVale(vale, G.scene); G.cells.vale = vale; resize();
}
export function resize() { const r = G.renderer; if (!r) return; const w = innerWidth, h = innerHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, G.quality > 1 ? 2 : G.quality < 1 ? 1 : 1.5)); r.setSize(w, h, false); G.cam.aspect = w / h; G.cam.fov = G.fov0 = w < h ? 62 : 52; G.cam.updateProjectionMatrix(); }
X.picked = id => { const d = S.world?.picked?.[id]; return !!d && dayOf() - d < 3; };

// ---------- living things ----------
// the round shade lies on the slope (17.3): flat, one side of it went into the hill and left a dark corner at your feet. A step or an edge is not a slope.
const _up = new THREE.Vector3(0, 1, 0), _slope = new THREE.Vector3(), fall = (a, h, b) => Math.abs(a - h - (h - b)) > .3 ? 0 : a - b;
function lean(e) { const c = G.cell; if (e.shc === c && Math.abs(e.shx - e.x) + Math.abs(e.shz - e.z) < .2) return; e.shc = c; e.shx = e.x; e.shz = e.z;
  const q = .55, h = c.hgt(e.x, e.z); e.shadow.quaternion.setFromUnitVectors(_up, _slope.set(fall(c.hgt(e.x - q, e.z), h, c.hgt(e.x + q, e.z)), 2 * q, fall(c.hgt(e.x, e.z - q), h, c.hgt(e.x, e.z + q))).normalize()); }
export function addEnt(e) {
  e.id = e.id || 'e' + (++eid); e.fx = e.fx || []; e.an = { speed: 0 }; e.ai = e.ai || { st: 'idle', t: Math.random() * 3 }; e.vx = e.vz = e.vy = 0; e.cd = 0; e.hurt = 0; e.grounded = true;
  e.model.root.position.set(e.x, e.y, e.z); e.model.root.rotation.y = e.yaw || 0; G.cell.group.add(e.model.root);
  e.shadow = new THREE.Mesh(shadowGeo, shadowMat); e.shadow.renderOrder = 1; G.cell.group.add(e.shadow); G.ents.push(e); return e;
}
export function removeEnt(e) { const g = e.model.root.parent; if (g) { g.remove(e.model.root); g.remove(e.shadow); } disposeModel(e.model); const i = G.ents.indexOf(e); if (i >= 0) G.ents.splice(i, 1); e.gone = true; if (G.lockOn === e) G.lockOn = null; }
const gearLooks = g => { const o = {}; for (const k in g || {}) if (g[k]) o[k] = k === 'offhand' ? { type: g[k] } : ITEMS[g[k]]?.look; return o; };
export function spawnMob(mk, x, z, o = {}) {
  const d = MOBS[mk], c = G.cell; let model;
  if (d.model[0] === 'beast') model = buildBeast(d.model[1], d.model[2] || {}); else if (d.model[0] === 'spirit') model = buildBeast('spirit', { col: d.model[1], who: mk });
  else { const lk = { ...d.model[1], ...(o.resident?farLook(...o.resident):{}), ...X.wearOf?.(mk, o.seed ?? Math.round(x * 7 + z * 13), o.resident) }; o.tune?.(lk); model = buildHuman(makeLook(mk + (o.seed ?? Math.round(x * 7 + z * 13)), lk), gearLooks({ ...d.model[2], ...o.gear })); }
  const p = { x, z }; c.col.resolve(p, .5);
  return addEnt({ t: 'mob', mk, def: d, name: d.n, x: p.x, y: c.hgt(p.x, p.z), z: p.z, yaw: Math.random() * TAU, model, hp: d.hp, hpMax: d.hp, mp: 60, st: 100, lvl: d.lvl, r: model.radius || .4, h: model.height || 1.7,
    team: o.team || (d.ai === 'farm' ? 'tame' : d.ai === 'timid' ? 'wild' : d.undead ? 'undead' : d.faction || 'beast'), home: { x: p.x, z: p.z, r: o.r ?? 8 }, spawn: o.spawn, work: o.act, dkey: o.dkey });
}
const LAWFUL = { town: 1, watch: 1, temple: 1, hollin: 1, lantern: 1, salt: 1, navy: 1, combine: 1 };
export function spawnNPC(id, at) {
  const n = NPCS[id], st = S.npc[id] || {}, model = buildHuman(makeLook('npc_' + id, { people: n.people, ...n.look }), gearLooks(n.gear)), hp = 40 + n.lvl * 14, c = G.cell;
  return addEnt({ t: 'npc', key: id, npc: n, name: n.name, x: at.x, y: c.hgt(at.x, at.z), z: at.z, yaw: at.yaw ?? Math.random() * TAU, model, hp, hpMax: hp, mp: 80, st: 100, lvl: n.lvl, r: .38, h: model.height,
    team: LAWFUL[n.faction] ? 'law' : 'free', law: !!LAWFUL[n.faction], hostilePC: !!st.hostile, wasHostile: !!st.hostile, home: { x: at.x, z: at.z, r: n.wander || 0 } });
}
// someone hired to travel with you: fights at your side, follows you through doors, answers to nobody's clock
function asFollower(e) { e.team = 'summon'; e.follower = true; e.law = false; e.hostilePC = false; e.goal = null; e.pose = null; e.asleep = false; e.leaving = false; return e; }
const FL = () => S.followers || (S.followers = S.follower ? [S.follower] : []);
export function hire(e) { S.followers = [...FL().filter(k => k !== e.key), e.key].slice(-3); delete S.follower; asFollower(e); R.journal(`${e.name} travels with me now.`); }
export function dismiss(e) { S.followers = FL().filter(k => k !== e.key); delete S.follower; e.follower = false; e.team = LAWFUL[e.npc.faction] ? 'law' : 'free'; e.law = !!LAWFUL[e.npc.faction]; e.plKey = null; e.ai.tgt = null; }
const playerLook = () => makeLook('pc_' + (S.look?.seed ?? S.name), { ...S.look, people: S.people });
const eqNow = () => { const e = { ...S.eq }; if (G.player?.bound) { e.weapon = G.player.bound.id; delete e.light; } return e; };
// a sheathed weapon goes on your back (a long one) or your hip (a short one); striking draws it first
const sheathe = m => { const w = m.mounts?.weapon, B = m.B; if (!w || !B?.spine || !S.sheathed) return; const d = R.gearOf(eqNow()).weapon || {}; onBack(w, d.type, ITEMS[S.eq.weapon]?.twoH, B.spine); if (m.mounts.shield) shieldBack(m.mounts.shield, B.spine); };
X.sheath = (draw) => { const p = G.player; if (!p || p.dead || p.act || !S.eq.weapon) return false; S.sheathed = draw === true ? false : !S.sheathed; X.regear(); X.sfx?.(S.sheathed ? 'equip' : 'swing'); X.toast?.(S.sheathed ? 'Weapon put away.' : 'Weapon drawn.', '', 'sheathe'); return true; };
// Build 16.2: when the new people models finish loading, the people already standing about change into them
X.portraitReady = variant => {
  for(const e of G.ents){
    const m=e.model
    if(e===G.player||e.dead||m?.creation||m?.Lk?.creation?.variant!==variant)continue
    const n=buildHuman(m.Lk,m.gear)
    if(!n.creation){disposeModel(n);continue}
    n.root.position.copy(m.root.position);n.root.rotation.copy(m.root.rotation)
    const par=m.root.parent
    if(par){par.add(n.root);par.remove(m.root)}
    disposeModel(m);e.model=n;e.h=n.height
  }
}
X.newPeopleLoaded = () => { if (!G.player) return; X.regear?.(); for (const e of G.ents) { const m = e.model; if (!m || m.kind !== 'human' || m.nm || !m.Lk || e === G.player || e.dead) continue; const n = buildHuman(m.Lk, m.gear); if (!n.nm) { disposeModel(n); continue; }
    const par = m.root.parent; n.root.position.copy(m.root.position); n.root.rotation.copy(m.root.rotation); if (par) { par.add(n.root); par.remove(m.root); } disposeModel(m); e.model = n; e.h = n.height; } };
// Build 16.48: when the people of folk.js have come, everybody already standing about becomes one of them
X.folkLoaded = () => { if (!G.player) return; X.regear?.(); for (const e of G.ents) { const m = e.model; if (!m || m.kind !== 'human' || m.folk || !m.Lk || e === G.player || e.dead) continue; const n = buildHuman(m.Lk, m.gear); if (!n.folk) { disposeModel(n); continue; } const par = m.root.parent; n.root.position.copy(m.root.position); n.root.rotation.copy(m.root.rotation); if (par) { par.add(n.root); par.remove(m.root); } disposeModel(m); e.model = n; e.h = n.height; } };
// your own clothes can be shown over whatever you have on, and are what the creator shows while you choose a face
const shownGear = () => { const g = R.gearOf(eqNow()); if (G.creatorBare || (S.opts.ownClothes && S.look?.wear)) for (const k of ['head', 'chest', 'legs', 'feet', 'hands', 'back']) delete g[k]; if (G.creatorBare) delete g.weapon, delete g.shield, delete g.offhand; const own = (S.look?.wear || '').split(' '); for (const k in S.eq) if (own.includes(S.eq[k])) delete g[k]; return g; };      // the clothes you started in keep the colours you chose
X.regear = () => { const p = G.player; if (!p) return; const old = p.model, m = buildHuman(playerLook(), shownGear()), par = old.root.parent; sheathe(m); m.root.position.copy(old.root.position); m.root.rotation.y = old.root.rotation.y; if (par) { par.add(m.root); par.remove(old.root); } if (G.maker) { m.pose = old.pose; for (const k in m.B) if (old.B[k]) m.B[k].quaternion.copy(old.B[k].quaternion); m.body.position.copy(old.body.position); if (m.folk && old.folk) for (const k of ['f', 't', 'look', 't0']) m.folk[k] = old.folk[k]; }      // in the maker of faces the figure goes on standing as it stood
  disposeModel(old); p.model = m; p.h = m.height; };
// somebody else's clothes, changed as they stand (perkwork.js)
X.reclothe = (e, gear) => { const m = e.model; if (!m || m.kind !== 'human' || !m.Lk || e === G.player) return false; const n = buildHuman(m.Lk, gear), par = m.root.parent; n.root.position.copy(m.root.position); n.root.rotation.copy(m.root.rotation); n.root.scale.copy(m.root.scale); if (par) { par.add(n.root); par.remove(m.root); } disposeModel(m); e.model = n; e.h = n.height; return true; };
export function startGame() {
  for (const e of G.ents.slice()) removeEnt(e); for (const k in G.cells) G.scene.remove(G.cells[k].group); G.cell = null; G.ents.length = 0;      // the Vale stands behind the title: it has to go when a saved game begins in another place, or it is drawn right through that place
  const model = buildHuman(playerLook(), shownGear()), p = G.player = { id: 'pc', t: 'pc', name: S.name, team: 'pc', x: S.pos.x, y: 0, z: S.pos.z, yaw: S.pos.yaw || 0, hp: S.hp, mp: S.mp, st: S.st, fx: S.fx || [], r: .36, h: model.height, model, an: { speed: 0 }, vx: 0, vy: 0, vz: 0, grounded: true, cd: 0, hurt: 0, ai: null };
  p.shadow = new THREE.Mesh(shadowGeo, shadowMat); p.shadow.renderOrder = 1; G.paused = false; G.menu = null; p.dead = false;
  if (S.opts?.q != null && S.opts.q !== G.quality) { G.quality = S.opts.q; resize(); }
  for (const s of SPAWNS) s.ents = null; for (const k in G.cells) if (k !== 'vale') delete G.cells[k]; ponySync();
  // where it was saved; if that place is not there any more (a newer build may have taken it away), the town that it was in; and if that fails too, the Vale
  { const was = S.cell || 'vale', out = S.pos.out, far = /^(?!far_)[a-z]+_(\d+)_(\d+)/.exec(was), door = out ? { x: out.x, z: out.z, yaw: out.yaw } : null, L = [[was, { x: S.pos.x, z: S.pos.z, yaw: S.pos.yaw, back: out }]]; if (far) L.push([`far_${far[1]}_${far[2]}`, door || {}]); if (was !== 'vale') L.push(['vale', !far && door || { x: 2, z: 60, yaw: Math.PI }]);
    for (const [id, at] of L) try { enterCell(id, at, true); if (id !== was) X.toast?.('The place where you stopped is not there any more. You are outside.', 'warn'); break; } catch (e) { if (id === L[L.length - 1][0]) throw e; console.warn(`a game saved in ${id}: ${e.message}`); if (G.cell) G.scene.remove(G.cell.group); G.cell = null; delete G.cells[id]; G.ents.length = 0; } }
  // Build 12.2: towns were rebuilt, so an old save may stand where a building now is; step out of it
  { const c = G.cell, pl = G.player; if (c?.outdoor && c.col?.resolve && pl) { const q = { x: pl.x, z: pl.z }; c.col.resolve(q, .6); if (Math.hypot(q.x - pl.x, q.z - pl.z) > .01) { pl.x = q.x; pl.z = q.z; } } }
}

// ---------- places: stepping between the Vale and its rooms ----------
function resolvePlace(c, n, pl) {
  let x = pl.x, z = pl.z, yaw = pl.yaw, act = pl.act, sleep = false;
  if (pl.patrol) { x = pl.patrol[0][0]; z = pl.patrol[0][1]; }
  if (pl.spot === 'bed') { const beds = c.beds || [], bo = c.bedOf || (c.bedOf = {}); if (bo[n.id] === undefined) { let i = beds.findIndex(q => q.owner === n.id); if (i < 0 && beds.length) { const used = new Set(Object.values(bo)); beds.forEach((q, k) => { if (q.owner && NPCS[q.owner] && npcAlive(q.owner) && NPCS[q.owner].home === n.home) used.add(k); }); i = strSeed(n.id) % beds.length; for (let k = 0; k < beds.length && used.has(i); k++) i = (i + 1) % beds.length; if (used.has(i)) i = -1; } bo[n.id] = i; }      // a bed each, and a chair for whoever is left over
    const b = beds[bo[n.id]]; if (!b && (c.seats || []).length) return resolvePlace(c, n, { ...pl, spot: 'seat' }); if (b) { x = b.x; z = b.z; yaw = b.ry; sleep = true; act = null; } else { const s = c.spots.bar || c.spots.in; x = s.x + 1; z = s.z; } }
  else if (pl.spot === 'seat') { const ss = c.seats || [], so = c.seatOf || (c.seatOf = {}); if (so[n.id] === undefined) { let i = ss.length ? strSeed(n.id) % ss.length : -1; const used = new Set(Object.values(so)); for (let k = 0; k < ss.length && used.has(i); k++) i = (i + 1) % ss.length; so[n.id] = used.has(i) ? -1 : i; }
    const s = ss[so[n.id]]; if (s) { x = s.x; z = s.z; act = 'sit'; yaw = so[n.id] % 2 ? -Math.PI / 2 : Math.PI / 2; } else { const q = c.spots.bar || c.spots.in; x = q.x + 1.3 + (strSeed(n.id) % 3) * .9; z = q.z + (c.spots.bar ? 1.6 : -2.2) - (strSeed(n.id) % 2) * .7; act = null; yaw = strSeed(n.id) % 6; } }
  else if (pl.spot) { const s = c.spots[pl.spot] || c.spots.in; x = s.x; z = s.z; if (yaw === undefined) yaw = 0; }
  return { x, z, yaw, act, sleep, patrol: pl.patrol };
}
const plKey = pl => pl.gone ? 'gone' : `${pl.cell}|${pl.spot || ''}|${pl.x ?? ''}|${pl.z ?? ''}`;
function settle(e, rp) { e.x = rp.x; e.z = rp.z; e.y = G.cell.hgt(e.x, e.z); if (rp.yaw !== undefined) e.yaw = rp.yaw; e.pose = rp; e.goal = null; e.asleep = !!rp.sleep; e.home = { x: rp.x, z: rp.z, r: e.npc.wander || 0 }; }
function populate(c) {
  const h = hourOf();
  for (const id in NPCS) { const n = NPCS[id]; if (!npcAlive(id) || FL().includes(id)) continue; const pl = whereIs(n, h); if (pl.gone || pl.cell !== c.id) continue; const rp = resolvePlace(c, n, pl), e = spawnNPC(id, rp); e.plKey = plKey(pl); settle(e, rp); }
  FL().forEach((k, i) => { if (!npcAlive(k) || !NPCS[k]) return; const p = G.player, q = { x: p.x - Math.sin(p.yaw) * 1.4 + (i ? -.6 : .6), z: p.z - Math.cos(p.yaw) * 1.4 - (i > 1 ? .9 : 0) }; c.col.resolve(q, .5); asFollower(spawnNPC(k, q)); });
  (c.mobs || []).forEach((m, i) => { const k = `${c.id}_m${i}`, d = S.world.dead[k]; if (d && dayOf() - d < 5) return; const e = spawnMob(m.mob, m.x, m.z, { r: 3, dkey: k, seed: i }); if (m.sing) e.work = 'sing'; if ((c.id === 'seacave' || c.id === 'mournkeep' || c.id === 'ossuary') && e.def.ai === 'caster') e.delveStep = true; });
}
function doorOf(c, n, pl) { if (!c.outdoor) return c.spots.in; if (c.id !== 'vale') return null; const k = pl && !pl.gone && pl.cell?.startsWith('in_') ? pl.cell.slice(3) : n.home; return BUILDINGS[k]?.door || null; }
function updateSchedules() {
  const c = G.cell, h = hourOf(), p = G.player;
  for (const id in NPCS) { const n = NPCS[id]; if (!npcAlive(id) || FL().includes(id)) continue; const pl = whereIs(n, h), here = !pl.gone && pl.cell === c.id, e = G.ents.find(q => q.key === id);
    if (e && (e.dead || e.hostilePC || e.talking || e.ai.tgt || e.alarm > 0)) continue; const k = plKey(pl);
    if (here && !e) { const rp = resolvePlace(c, n, pl), d = doorOf(c, n, null), far = !d || Math.hypot(d.x - p.x, d.z - p.z) > 70 || Math.hypot(d.x - rp.x, d.z - rp.z) > 240; /* (whoever lives in another land now does not come out of the old front door first) */ const ne = spawnNPC(id, far ? rp : { x: d.x, z: d.z }); ne.plKey = k; if (far) settle(ne, rp); else { ne.goal = rp; ne.path = null; } }
    else if (e && e.plKey !== k) { e.plKey = k; e.asleep = false; e.pose = null; e.path = null; e.leaveT = 0;
      if (here) { e.goal = resolvePlace(c, n, pl); e.leaving = false; } else { const d = doorOf(c, n, pl); if (!d || dist(e, p) > 70) { removeEnt(e); continue; } e.goal = { x: d.x, z: d.z }; e.leaving = true; } }
  }
}
function updateSpawns() {
  const c = G.cell, p = G.player; if (c.id !== 'vale') return; const night = isNight(), today = dayOf();
  for (const s of SPAWNS) { const d = Math.hypot(s.x - p.x, s.z - p.z), on = (!s.when || (s.when === 'night') === night) && !(S.world.dead[s.id] && today - S.world.dead[s.id] < s.resp);
    if (!s.ents) { if (on && d < 120 && d > (s.when ? 26 : 0)) { s.ents = []; s.left = s.n; for (let i = 0; i < s.n; i++) { let x = s.x, z = s.z, ok = false; for (let k = 0; k < 10 && !ok; k++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * s.r; x = s.x + Math.sin(a) * r; z = s.z + Math.cos(a) * r; ok = c.hgt(x, z) >= .3; } if (!ok) continue; const e = spawnMob(s.mob, x, z, { r: s.r, spawn: s, act: s.act, seed: i }); e.home = { x: s.x, z: s.z, r: s.r }; s.ents.push(e); } if (!s.ents.length) s.ents = null; else s.left = s.ents.length; } }
    else { s.ents = s.ents.filter(e => !e.gone); const alive = s.ents.filter(e => !e.dead);
      if (d > 175 || (!on && s.when && alive.length)) { for (const e of alive) if (!e.ai.tgt || d > 175) { if (d < 80) V.poof(e.x, e.y + 1, e.z); removeEnt(e); } if (!s.ents.some(e => !e.gone && !e.dead)) { for (const e of s.ents) if (!e.gone && d > 175) removeEnt(e); s.ents = null; } } }
  }
}
export function enterCell(id, at = {}, first) {
  endMove();
  if (G.cell?.chests) for (const s of G.cell.chests.values()) {
    s.open=false; s.progress=0; s.pose(0); fillChest(s,[]);
  }
  { const r = X.cellRedirect?.(id, at); if (r) id = r; }
  const p = G.player, old = G.cell; if (p?.ride) getDown(true); if (p) p.glide = false;
  if (old) { for (const e of G.ents.slice()) if (e !== p) removeEnt(e); old.group.remove(p.model.root); old.group.remove(p.shadow); G.scene.remove(old.group); for (const s of C.shots) if (s.mesh) old.group.remove(s.mesh); C.shots.length = 0; for (const s of SPAWNS) s.ents = null;
    for (const o of old.dropObs || []) { old.group.remove(o.mesh); const i = old.objs.indexOf(o); if (i >= 0) old.objs.splice(i, 1); } old.dropObs = []; }
  let c = G.cells[id]; if (!c) c = G.cells[id] = X.buildCell?.(id) || (id === 'catacombs' ? buildCatacombs() : id === 'mines' ? buildMines() : id === 'ossuary' ? buildOssuary() : id === 'oak' ? buildOak() : id === 'cellars' ? buildCellars() : id === 'millrace' ? buildRace() : buildInterior(id.slice(3)));
  G.cell = c; syncDisplay(c); if (c.oakWeb) c.oakWeb.visible = !S.world.flags.oakOpen; c.sync?.(); G.scene.add(c.group); c.group.add(p.model.root); c.group.add(p.shadow); if (!G.ents.includes(p)) G.ents.push(p);
  const sp = at.x !== undefined ? at : (c.spots.in || { x: 0, z: 0 }); p.x = sp.x; p.z = sp.z; p.y = c.hgt(p.x, p.z); p.yaw = sp.yaw !== undefined ? sp.yaw : c.outdoor ? p.yaw : Math.PI; p.vx = p.vz = p.vy = 0; p.swim = false; p.act = null; p.boat = !!(first && id === 'vale' && S.world.boat?.on); if (S.world.boat) S.world.boat.on = p.boat; G.boatV = 0;
  if (!c.outdoor) c.backTo = at.back || c.backTo || c.b?.door || { x: 2, z: 60, yaw: Math.PI };
  G.camYaw = p.yaw + Math.PI; G.camPitch = c.outdoor ? .28 : c.dungeon ? .56 : .66; G.camDist = c.outdoor ? 5.6 : c.dungeon ? 7 : 8.5; camD = G.camDist; camT.set(p.x, p.y + 1.5, p.z); G.lockOn = null; G.focus = null; if (G.fishing) X.reelIn?.();
  for (const o of c.loose || []) { o.gone = !!S.world.taken[o.id]; if (o.mesh) o.mesh.visible = !o.gone; } syncPots(c);
  if (!c.outdoor) for (const o of c.objs) if (o.kind === 'plant' && o.plant.mesh) o.plant.mesh.visible = !X.picked(o.id);
  c.dropObs = []; for (const d of S.world.drops) if (d.cell === id) addDropOb(c, d);
  populate(c); if (c.outdoor) updateChunks(c, p.x, p.z, true); c.trespass = !!at.trespass; c.tresT = 0; S.cell = id; emit('enter', id); if (!first) { X.toast?.(c.outdoor ? (X.landName?.(p.x, p.z) || c.name) : c.name, 'place', 'cell'); R.save(); }
}
function addDropOb(c, d) { const o = { kind: 'item', item: d.item, n: d.n, x: d.x, y: d.y, z: d.z, r: 1.6, id: d.id, drop: d }; o.mesh = itemMesh(d.item); o.mesh.position.set(d.x, d.y, d.z); o.mesh.rotation.y = (strSeed(d.id) % 628) / 100; c.group.add(o.mesh); c.objs.push(o); c.dropObs.push(o); return o; }
export function dropItem(id, n, x, z, quiet, origins) { const c = G.cell, p = G.player, a = Math.random() * TAU; x = x ?? p.x + Math.sin(p.yaw + rnd(-.5, .5)) * .9; z = z ?? p.z + Math.cos(p.yaw + rnd(-.5, .5)) * .9; const d = { cell: c.id, item: id, n, x, y: c.hgt(x, z) + .02, z, id: 'd' + (S.world.dropN = (S.world.dropN || 0) + 1) }; if (origins?.length) d.origins = origins; S.world.drops.push(d); if (S.world.drops.length > 120) {
    // Limit ordinary litter without deleting home placements or unique property.
    const loose = S.world.drops.filter(q => !q.origins?.length && !ITEMS[q.item]?.quest && !ITEMS[q.item]?.unique && !ITEMS[q.item]?.key && !X.homeStorage?.(q.cell));
    if (loose.length > 120) {
      const old = loose[0], o = c.dropObs.find(o => o.drop === old);
      S.world.drops.splice(S.world.drops.indexOf(old), 1);
      if (o) { o.gone = true; if (o.mesh) o.mesh.visible = false; }
    }
  } addDropOb(c, d); if (!quiet) X.sfx?.('equip'); }

// ---------- you ----------
function updatePlayer(dt) {
  const p = G.player, I = G.input, c = G.cell; if (p.dead) { p.deadT = (p.deadT || 0) + dt; return; }
  p.stun = Math.max(0, (p.stun || 0) - dt); const held = p.fx.some(f => f.id === 'hold') || p.stun > 0;
  let mx = I.mx, my = I.my; if (G.cut) { mx = my = 0; I.jumpTap = false; } if (p.seat) { if (Math.hypot(mx, my) > .3 || I.jumpTap) { X.stand?.(); I.jumpTap = false; } else { mx = my = 0; p.x = p.seat.x; p.z = p.seat.z; p.yaw = p.seat.yaw; p.vx = p.vz = 0; } } if (G.crow) { G.crow.mx = mx; G.crow.flap = G.crow.flap || !!I.jumpTap; mx = my = 0; I.jumpTap = false; } const mag = Math.min(1, Math.hypot(mx, my)); if (mag > 1e-3) { mx /= Math.max(1, Math.hypot(I.mx, I.my)); my /= Math.max(1, Math.hypot(I.mx, I.my)); }
  const a = G.camYaw + (X.reel?.(p) || 0), dx = -Math.sin(a) * my + Math.cos(a) * mx, dz = -Math.cos(a) * my - Math.sin(a) * mx, enc = R.carried() > R.carryMax(), ath = R.sk('athletics');
  if (I.sneakTap && !p.swim && !p.ride) { p.sneak = !p.sneak; X.sfx?.('ui'); } if (p.swim || p.ride) p.sneak = false; if (I.sneakTap && p.swim) p.dive = !p.dive; if (!p.swim) { p.dive = false; p.diveD = p.diveV = 0; }      // Build 15.0: sneak while swimming dives
  const sprint = !p.ride && I.sprint && mag > .5 && p.st > 1 && !enc && !p.sneak && !p.blocking && !p.act && !p.aim && p.grounded;
  let spd = p.swim ? (2.3 + R.sk('swim') * .025) * (R.hasPerk('swim', 1) ? 1.5 : 1) * (R.hasPerk('athletics', 2) ? 1.33 : 1) : p.sneak ? 1.9 + R.sk('sneak') * .014 : sprint ? 6.9 + ath * .022 : 4.5 + ath * .012;
  spd *= Math.max(.3, mag) * (p.swim ? 1 : 1 + (R.at('spd') - 40) * .004) * (X.moveK?.(p) ?? 1); if (p.blocking) spd *= .5; if (p.act?.slow) spd *= p.act.slow; if (p.aim > 0) spd *= .45; if (enc) spd = Math.min(spd, 1.3); spd *= (1 - Math.min(.8, R.fxSum(p.fx, 'slow') / 100)) * (1 + R.fxP('swift') / 100) * (S.cheat?.fast ? 3 : 1);
  if (p.barrel) spd = Math.min(spd, 1.7);      // a barrel shuffles
  if (p.ride) spd = (I.sprint && mag > .5 ? (p.ride.def?.gallop || 10.4) : (p.ride.def?.trot || 6)) * Math.max(.3, mag) * (X.rideK?.() ?? 1);      // his legs, not yours: your load and your wind do not come into it
  if (held || G.fishing || p.boat) spd = 0; if (p.act?.roll) { spd = 7.2; } if (p.float && !p.grounded && !p.swim) spd = (4.5 + ath * .012) * Math.max(.3, mag) * (p.float === 2 ? (I.sprint ? 2.6 : 1.9) : .8);      // Build 13.3: levitating drifts; flying is quick
  const tx = p.act?.roll ? Math.sin(p.yaw + (p.act.off || 0)) * spd : dx * spd, tz = p.act?.roll ? Math.cos(p.yaw + (p.act.off || 0)) * spd : dz * spd, k = p.grounded || p.swim || p.float ? 14 : 3; if (!p.glide) { p.vx = damp(p.vx, tx, k, dt); p.vz = damp(p.vz, tz, k, dt); }
  if (mag > .2) G.lookT = 0;      // (which way he last chose to face: combat.js aimYaw)
  if (mag > .05 && !held && !p.act?.swing && !p.act?.roll && !p.aim && !(G.lockOn && (p.blocking || G.combatT > 0))) p.yaw += angDiff(p.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * (p.ride ? 5 : p.glide ? 2.2 : 13));
  else if (G.lockOn && !G.lockOn.dead && !p.act?.roll && (p.blocking || G.combatT > 0)) p.yaw += angDiff(p.yaw, Math.atan2(G.lockOn.x - p.x, G.lockOn.z - p.z)) * Math.min(1, dt * 10);
  if (p.glide) { const s = 7.6 * (1 + .25 * Math.cos(angDiff(p.yaw, WIND.yaw))); p.vx = damp(p.vx, Math.sin(p.yaw) * s, 2.5, dt); p.vz = damp(p.vz, Math.cos(p.yaw) * s, 2.5, dt); }      // a glider goes where you face, better with the wind
  if (mag > .3 && G.fishing) X.reelIn?.('You reel in.');
  // step, with the ground, walls and water all having a say
  const ox = p.x, oz = p.z, oh = c.hgt(ox, oz); p.x += p.vx * dt; p.z += p.vz * dt; if (!p.seat?.collider && !((p.glide || p.float) && p.y - oh > 11)) c.col.resolve(p, p.ride ? .6 : p.r, p.y);      // high on the glider you are over the roofs
  let gh = p.boat ? (c.water ?? 0) + .25 + (c.boat?.bob || 0) + (c.boat?.deck || 0) + (c.boat?.trim || 0) : c.hgt(p.x, p.z); const step = Math.hypot(p.x - ox, p.z - oz);
  p.climbing = false; if (c.outdoor && p.grounded && step > 1e-4 && (gh - oh) / step > 1.35 && gh - p.y > .3 && !X.climb?.(p, I, gh - oh, dt)) { p.x = ox; p.z = oz; gh = oh; p.vx *= .2; p.vz *= .2; }
  if (p.ride && c.water != null && gh < c.water - .5 && gh < oh) { p.x = ox; p.z = oz; gh = oh; p.vx = p.vz = 0; X.toast?.('Thursday does not swim.', 'warn', 'noswim'); }
  const wl = c.water; if (wl != null && gh < wl && R.fxP('waterWalk') > 0) gh = wl;      // Build 13.3: water walking
  const deep = wl != null && gh < wl - 1.25;
  if (deep) { p.glide = false; if (!p.swim) { p.swim = true; V.splash(p.x, wl, p.z, 10); X.sfx?.('splash'); } p.y = damp(p.y, wl - 1.28 - (X.diveY?.(p, I, dt) || 0), 8, dt); if (p.diveD > .4) p.y = Math.max(p.y, c.hgt(p.x, p.z) + .34); p.vy = 0; p.grounded = false; if (step > .01 && Math.random() < dt * 4) V.splash(p.x, wl, p.z, 2); }
  else { if (p.swim) { p.swim = false; p.grounded = true; p.y = Math.max(p.y, gh); }
    if (p.grounded) p.glide = false;
    if (I.jumpTap && p.barrel) X.barrelOut?.();      // and out you leap
    if (I.jumpTap && !p.grounded && !p.swim && !p.ride && !p.boat && !held && R.itemCount('x_glider')) toggleGlide(p, true);      // Hobb's glider opens in the air
    if (p.glide) { p.vy = Math.max(p.vy - 22 * dt, -2.3); p.st -= dt * 3.5; if (p.act || p.aim > 0) p.glide = false; else if (p.st <= 0) { p.st = 0; p.glide = false; X.toast?.('Your arms give out.', 'warn'); } }
    if (I.jumpTap && p.grounded && !held && !p.act && !p.ride && X.wallStart?.(p, I, c)) { /* Build 15.5: jumping at a wall takes hold of it (survive.js) */ } else if (I.jumpTap && p.grounded && !held && !p.act && p.st > 5 && !p.ride) { p.vy = (6.6 + R.sk('acrobatics') * .03) * Math.sqrt(1 + R.fxP('jumpK') / 100) * (X.jumpK?.() ?? 1); p.grounded = false; p.st -= 5; R.gain('acrobatics', 1.2); X.sfx?.('jump'); }
    X.floatLift?.(p, I, held); if (!p.grounded) { if (!p.glide && !X.floatVy?.(p, I, dt)) p.vy -= 22 * dt; p.y += p.vy * dt; if (p.y <= gh) { const v = -p.vy; if (p.glide) { p.glide = false; if (p.glideD > 40 && !S.world.flags.glided40) { S.world.flags.glided40 = 1; R.journal(`I flew ${Math.round(p.glideD)} paces on Hobb's glider, and I came down alive. I ought to go and tell him.`); } } p.y = gh; p.grounded = true; p.vy = 0; if (v > 4) { V.dust(p.x, p.y, p.z, 3); X.sfx?.('land'); } if (v > 14 && !(R.fxP('slowfall') > 0)) { const d = (v - 14) * 4.5 * (R.hasPerk('acrobatics', 2) ? .5 : 1); C.damage(null, p, d, { el: 'fall' }); R.gain('acrobatics', d * .3); } } }
    else { if (gh < p.y - .6) { p.grounded = false; p.vy = 0; } else p.y = gh; } }
  if (wl != null && !deep && gh < wl - .15 && step > .02 && Math.random() < dt * 5) V.splash(p.x, wl, p.z, 1);
  const moved = Math.hypot(p.x - ox, p.z - oz), sp = moved / Math.max(dt, 1e-4); if (p.glide) { p.glideD = (p.glideD || 0) + moved; S.stats.glided = (S.stats.glided || 0) + moved; } p.an.speed = damp(p.an.speed, sp, 14, dt);
  if (moved > 0) { if (p.swim) R.gain('swim', moved * .07); else if (!p.ride) R.gain('athletics', moved * (sprint ? .035 : .018)); else { R.gain('ride', moved * .02); S.stats.ridden = (S.stats.ridden || 0) + moved; } p.stepD = (p.stepD || 0) + moved; if (p.stepD > (sprint ? 2.6 : 2.1) && p.grounded) { p.stepD = 0; if (!p.sneak) X.sfx?.('step'); if (sp > 5 && c.outdoor) V.dust(p.x, p.y, p.z, 1); } }
  if (p.boat) boatStep(dt, dx, dz, held ? 0 : mag);
  // breath, mana and mending
  const mst = R.maxSt(), mmp = R.maxMp(), mhp = R.maxHp();
  if (sprint && moved > 0) p.st = Math.max(0, p.st - dt * 8.5 * (R.hasPerk('athletics', 1) ? .7 : 1) * (X.stK?.() ?? 1)); if (p.swim && !(R.fxP('waterBr') > 0)) p.st = Math.max(0, p.st - dt * 1.5 * (X.swimTire?.() ?? 1));
  if (p.swim && p.st <= 0) { p.drownT = (p.drownT || 0) + dt; if (p.drownT > 1) { p.drownT = 0; X.toast?.('You are going under.', 'warn', 'drown'); C.damage(null, p, 6, { el: 'water' }); } }
  if ((!sprint || R.hasPerk('athletics', 4)) && !p.blocking && !p.act && !p.aim && !p.swim && !p.glide) p.st = Math.min(mst, p.st + dt * (8 + mst * .04) * (R.hasPerk('light', 1) && R.armorKinds().light ? 1.3 : 1) * (p.st <= 0 ? .5 : 1));
  p.mp = Math.min(mmp, p.mp + dt * (.5 + mmp * .012) * (1 + (R.at('wil') - 40) * .015) * (X.needK?.('mpr') ?? 1)); if (!(G.combatT > 0) && (X.needK?.('hpr') ?? 1) > 0) p.hp = Math.min(mhp, p.hp + dt * (.25 + mhp * .002)); p.hp = Math.min(p.hp, mhp); p.st = Math.min(p.st, mst);
  if (p.bound) { p.bound.t -= dt * (G.combatT > 0 && X.hasTree?.('bi_fight') ? 0 : 1); if (p.bound.t <= 0) { p.bound = null; X.regear(); X.toast?.('The bound blade fades.'); } }
  if (p.fx.some(f => f.id === 'invis') && (p.act?.swing)) p.fx = p.fx.filter(f => f.id !== 'invis');
  X.angle?.(dt, p, I);
}
// what bites: perch, mostly; pearls, pike and eels sometimes; the golden carp once
export function fishCatch(fl, r) {
    { const luck = fl.luck || 0, w = S.world.flags; let id = 'f_fish', say = 'It is a Dunmere perch.';
      if (r < .04 + luck) { id = 'gem_pearl'; say = 'It is something small, and round. It is a pearl.'; }
      else if (r < .052 + luck * 1.15 && !w.goldcarp) { id = 'x_goldcarp'; w.goldcarp = 1; say = 'It is gold, and it is as long as your arm. It is the golden carp. The pearlers were right.'; R.journal('I caught the golden carp, in Dunmere. The pearlers always swore that there was one. Aldous will want to see it.'); }
      else if (isNight() && r < .42) { id = 'f_eel'; say = 'It is a Dunmere eel.'; }
      else if (r < .2 + luck) { id = 'f_pike'; const lb = Math.round((2 + Math.random() * Math.random() * 9) * 10) / 10, best = w.bigPike || 0; say = `A pike, ${lb} lb${lb > best ? best ? '. Your biggest yet.' : '.' : '.'}`; if (lb > best) w.bigPike = lb; }
      R.addItem(id, 1); X.toast?.(say, 'loot'); X.sfx?.('pick'); return id; }
}
export function usePower() {
  const p = G.player, pw = PEOPLES[S.people].power; if (S.powerDay === dayOf()) { X.toast?.(`${pw.n}: once a day.`, 'warn'); return; }
  if (S.people === 'human') { p.fx = p.fx.filter(f => f.id !== 'slow'); p.hp = Math.min(R.maxHp(), p.hp + R.maxHp() * .2); V.heal(p.x, p.y, p.z, [1, .7, .3]); }
  else if (S.people === 'varr') { R.applyFx(p, ['howl', 1, 12]); V.burst(p.x, p.y + 1, p.z, [.9, .3, .2], 14, 5); X.sfx?.('growl'); }
  else if (S.people === 'grael') { R.applyFx(p, ['stoneform', 20, 8]); V.burst(p.x, p.y + 1, p.z, [.7, .65, .6], 12, 3); }
  else { let t = null, bd = 7; for (const e of G.ents) if (e !== p && !e.dead && (e.hostilePC || C.hostile(e, p)) && dist(e, p) < bd) { bd = dist(e, p); t = e; } if (!t) { X.toast?.('Nobody close enough to borrow from.', 'warn'); return; } C.damage(p, t, 22 + S.lvl * 2, { el: 'shadow', magic: true }); p.hp = Math.min(R.maxHp(), p.hp + R.maxHp() * .25); V.heal(p.x, p.y, p.z, [.6, .8, .9]); }
  S.powerDay = dayOf(); X.toast?.(pw.n, 'skill'); X.sfx?.('cast');
}
export function toggleLock() {
  const p = G.player; if (G.lockOn) { G.lockOn = null; return; } let best = null, bs = 1e9; const yaw = G.camYaw + Math.PI;
  for (const e of G.ents) {
    if (!C.canAim(p, e, 24)) continue;
    const a = Math.abs(angDiff(yaw, Math.atan2(e.x - p.x, e.z - p.z)));
    if (a > 1.1) continue;
    const score = dist(e, p) + a * 12 - (e.hostilePC || C.hostile(e, p) ? 14 : 0);
    if (score < bs) { bs = score; best = e; }
  }
  G.lockOn = best; if (best) X.sfx?.('ui');
}

// ---------- everyone else's quiet hours ----------
export function bark(e, text) { X.bark?.(e, text); }
// what somebody says as you go by: the beginning of it, and the rest is for those who stop
const passing = t => { const A = String(t).match(/[^.!?]+[.!?]+(\s|$)/g) || [t]; let out = ''; for (const q of A) { if (out && (out + q).length > 72) break; out += q; if (out.length > 34) break; } return out.trim(); };
function makePath(e, g) { const pts = [], town = q => Math.hypot(q.x, q.z) < 45.5; if (G.cell.outdoor && town(e) && town(g) && Math.hypot(g.x - e.x, g.z - e.z) > 12) { const acc = q => Math.abs(q.x) < Math.abs(q.z) ? { x: 0, z: q.z } : { x: q.x, z: 0 }, a = acc(e), b = acc(g); pts.push(a); if ((a.x === 0) !== (b.x === 0)) pts.push({ x: 0, z: 0 }); pts.push(b); } pts.push(g); return pts; }
export function npcIdle(e, dt, spd) {
  if (e.srv && X.srvStep?.(e, dt)) return;      // carrying a cup across the room (serve.js)
  const n = e.npc, p = G.player, A = e.ai, dp = dist(e, p), c = G.cell;
  if (n.guard && S.bounty > 0 && !e.hostilePC && !G.menu && !p.dead && !(R.wearing('watch') && dp > 2.6 && S.bounty < 500)) { const see = C.perceives(e, p); A.chase = see ? 5 : (A.chase || 0) - dt;
    if (A.chase > 0) { if (S.bounty > 2000 || S.world.flags.resist === dayOf()) { e.hostilePC = true; bark(e, 'There! Take them down!'); return; } e.asleep = false;
      if (dp > 2.7) { C.moveToward(e, p.x, p.z, spd * 1.4, dt, 2.2); if (!A.halt) { A.halt = 1; bark(e, pick(['Halt! In the name of the Warden!', 'You. Stop there.'])); X.sfx?.('alarm'); } } else { e.an.speed = 0; A.halt = 0; A.chase = 0; X.arrest?.(e); } return; } }
  if (e.alarm > 0) { e.alarm -= dt; if (!n.fight && dp < 10) { const a = Math.atan2(e.x - p.x, e.z - p.z); C.moveToward(e, e.x + Math.sin(a) * 5, e.z + Math.cos(a) * 5, spd, dt); return; } }
  const g = e.goal;
  if (g) { if (!e.path) { e.path = makePath(e, g); e.pi = 0; } const w = e.path[e.pi], last = e.pi >= e.path.length - 1;
    if (C.moveToward(e, w.x, w.z, spd * (e.leaving ? .62 : .5), dt, last ? .4 : 1.2)) { if (!last) e.pi++; else if (e.leaving) { e.remove = true; return; } else settle(e, g); }
    e.leaveT = (e.leaveT || 0) + dt; if (e.leaveT > 40) { if (e.leaving) e.remove = true; else settle(e, g); } return; }
  if (e.pose?.patrol) { const pts = e.pose.patrol, i = A.pi || 0; if (dp < 2.4 && !p.sneak) { e.an.speed = 0; e.yaw += angDiff(e.yaw, Math.atan2(p.x - e.x, p.z - e.z)) * Math.min(1, dt * 4); return; } if (C.moveToward(e, pts[i][0], pts[i][1], spd * .38, dt, .8)) A.pi = (i + 1) % pts.length; return; }
  if (e.asleep) { e.an.speed = 0; if (Math.random() < dt * .5 && dp < 20) V.zed(e.x + Math.sin(e.yaw) * -.7, e.y + 1.1, e.z + Math.cos(e.yaw) * -.7); if (dp < 3.5 && p.an.speed > 3.2 && !p.sneak && !R.hasFxP('muffle')) { e.asleep = false; e.pose = { ...e.pose, sleep: false }; bark(e, 'Who is there?'); } return; }
  // someone found where they should not be
  if (c.trespass && e.law && !c.tresDone && C.perceives(e, p)) { c.tresT += dt; if (!A.tres) { A.tres = 1; bark(e, pick(['You should not be in here.', 'Out. Now.', 'We are closed. How did you get in?'])); } if (c.tresT > 7) { c.tresDone = true; commit('trespass', 0, e); bark(e, 'Guards!'); } }
  if (A.retrieve && approachGoods(e,dt,spd,C,owned)) return;
  if (n.wander && !e.pose?.act) { A.t -= dt; if (A.t <= 0) { A.t = 3 + Math.random() * 7; if (Math.random() < .55) { const a = Math.random() * TAU, r = Math.random() * n.wander; A.wx = e.home.x + Math.sin(a) * r; A.wz = e.home.z + Math.cos(a) * r; } else A.wx = null; } if (A.wx != null && dp > 2.6) { if (C.moveToward(e, A.wx, A.wz, spd * .32, dt, .6)) A.wx = null; return; } }
  e.an.speed = 0;
  if (dp < 3 && !p.sneak && !e.pose?.act) e.yaw += angDiff(e.yaw, Math.atan2(p.x - e.x, p.z - e.z)) * Math.min(1, dt * 4); else if (e.pose?.yaw !== undefined && !n.wander) e.yaw += angDiff(e.yaw, e.pose.yaw) * Math.min(1, dt * 3);
  if (dp < 5 && dp > 1.5 && !A.greeted && !p.sneak && C.perceives(e, p) && n.greet && !G.menu) { A.greeted = 1; if (Math.random() < .5) bark(e, S.bounty > 0 && e.law ? pick(['I know what you did.', 'The Watch is looking for you.']) : PEOPLES[S.people].outcast && e.law && Math.random() < .5 ? pick(['You are one of the Sallow. Keep walking.', 'We do not want your kind here.']) : passing(pick(n.greet))); } if (dp > 14) A.greeted = 0;
}

// ---------- crime ----------
const AMT = { theft: 0, pickpocket: 25, trespass: 5, assault: 40, murder: 1000, necromancy: 150, horde: 100, ruin: 50, lockpick: 10, grave: 60, livestock: 10 };
const SHOUT = { theft: ['Thief!', 'Put that back!', 'I saw that!'], pickpocket: ['Hands off!', 'Thief! Thief!'], trespass: ['Guards!'], assault: ['Guards! Guards!'], murder: ['Murder!', 'Murderer!'], necromancy: ['The dead shall stay dead!', 'Necromancer!'], horde: ['No summoner binds more than four!'], lockpick: ['What are you doing to that lock?'], grave: ['Grave-robber!', 'Leave them be!'], livestock: ['That was mine!'] };
X.movedGoods = o => {
  if (!owned(o)) return;
  const e=G.ents.find(e=>e.t==='npc' && e.key===o.owner && !e.gone && !e.hostilePC &&
    !e.dead && !e.asleep && !e.talking && !e.alarm);
  if (!e || (e.askAgain||0)>G.time || !C.perceives(e,G.player)) return;
  e.askAgain=G.time+12;
  e.yaw=Math.atan2(G.player.x-e.x,G.player.z-e.z);
  bark(e,'Put that back!');
};
export function commit(type, val = 0, victim, except, goods) {
  // Inventory acquisition records each missing item. Witnesses judge the whole action once.
  const p = G.player, W = []; for (const e of G.ents) if (e.t === 'npc' && !e.dead && !e.gone && e.law && !e.asleep && !e.sagaHelp && e !== except && (e === victim || C.perceives(e, p))) W.push(e);
  if (type === 'theft' && goods?.item && goods.owner) {
    const ids = R.theftUnits(goods);
    const witnesses = [...new Set(W.map(w=>w.key).filter(Boolean))];
    const remote = R.hasFxP('farhand') &&
      Math.hypot(goods.x-p.x, goods.z-p.z) > (goods.market ? 1.85 : goods.r || 1.5);
    if (ids && witnesses.length) for (const m of S.world.missing || []) {
      if (!ids.has(m.uid)) continue;
      m.witnesses = witnesses;
      if (remote) m.magic = true;
    }
    // Old encounters that have no inventory record still get a same-day note.
    if (!ids && witnesses.includes(goods.owner)) {
      (S.npc[goods.owner] ||= {}).sawTheft = {item:goods.item,day:dayOf()};
    }
  }
  if (!W.length) { X.unseen?.(type, val); return false; } const amt = type === 'theft' ? Math.max(1, Math.round(val)) : AMT[type] + (type === 'pickpocket' ? Math.round(val * .5) : type === 'livestock' ? val : 0);
  S.bounty += amt; X.toast?.(`Somebody saw you. ${amt} has been added to your bounty (${S.bounty}).`, 'warn'); X.sfx?.('alarm');
  for (const w of W) { w.alarm = 8; const st = S.npc[w.key] = S.npc[w.key] || {}; st.disp = (st.disp || 0) - (type === 'murder' ? 40 : 8); } bark(W[0], pick(SHOUT[type] || ['Guards!'])); emit('crime', type, amt, victim?.key); return true;
}
export function clearCrime() { S.bounty = 0; delete S.world.flags.resist; for (const k in S.npc) if (NPCS[k] && LAWFUL[NPCS[k].faction]) delete S.npc[k].hostile; for (const e of G.ents) if (e.law) { e.hostilePC = false; e.ai.tgt = null; e.alarm = 0; } }
export function confiscate() {
  const evidence = S.world.cont.evidence ||= [];
  let n = 0;
  for (const e of S.inv.slice()) if (e.s > 0) {
    const k = Math.min(e.s, e.n), origins = R.takeItem(e.id, k, true);
    if (origins) { R.putRow(evidence, e.id, k, origins); n += k; }
  }
  return n;
}
export function payFine(frac = 1, keep = false) { const cost = Math.round(S.bounty * frac); if (S.gold < cost) return false; S.gold -= cost; const n = keep ? 0 : confiscate(); clearCrime(); X.toast?.(`You have paid ${cost}.${n ? ` They have taken back ${n} stolen thing${n > 1 ? 's' : ''}.` : ''}`); X.sfx?.('coin'); return true; }
export function goToJail() {
  if (X.jailFree?.()) { const n = confiscate(), b = Math.round(S.bounty / 2); clearCrime(); S.bounty = b; S.stats.jailed++; passTime(26 - hourOf() > 0 ? 26 - hourOf() : 4, false, true); enterCell('vale', { x: 8.2, z: -20, yaw: -Math.PI / 2 }); X.toast?.(`Somebody came by at two in the morning, and had a key.${n ? ' What you stole is still in the evidence chest.' : ''} They are looking for you (${b}).`, 'quest'); return { days: 0, lost: [] }; }      // a friend with a key (order.js)
  const days = clamp(Math.ceil(S.bounty / 120), 1, 7), n = confiscate(), keys = Object.keys(S.skills).filter(k => S.skills[k].v > 6); let lost = [];
  for (let i = 0; i < days && keys.length; i++) { const k = keys.splice((Math.random() * keys.length) | 0, 1)[0]; S.skills[k].v--; S.skills[k].xp = 0; lost.push(k); }
  clearCrime(); S.stats.jailed++; passTime(days * 24 - hourOf() + 8, false, true); enterCell('vale', { x: 8.2, z: -20, yaw: -Math.PI / 2 });
  X.toast?.(`You have been in the cells for ${days} day${days > 1 ? 's' : ''}.${n ? ' What you stole is in the evidence chest.' : ''} You are out of practice.`, 'warn'); return { days, lost };
}
export function resist() { S.world.flags.resist = dayOf(); S.bounty += 100; for (const e of G.ents) if (e.npc?.guard && dist(e, G.player) < 60) { e.hostilePC = true; e.ai.tgt = G.player; } }

// ---------- what you can touch ----------
const ownerAlive = o => !S.world?.allMine && !!o && o !== 'nobody' && o !== 'gilt' && o !== 'choir' && (NPCS[o] ? npcAlive(o) : true) && !(S.fac[o] > 0);
export const owned = o => ownerAlive(o.owner);
function closedNow(o) { if (!o.hours) return false; const h = hourOf(), [a, b] = o.hours, hh = h < a && b > 24 ? h + 24 : h; return !(hh >= a && hh < b); }
export function lockState(o) { const closed = closedNow(o), id = o.lockId || o.cid; if (!o.lock && !closed) return null; if (closed ? S.world.unlocked[id + '@' + dayOf()] : S.world.unlocked[id]) return null; return { lvl: closed ? Math.max(o.lock || 0, 2) : o.lock, key: !!o.key && R.itemCount(o.key) > 0, id: closed ? id + '@' + dayOf() : id, closed }; }
// Collect alternatives only when the player asks. Keep the regular targeting rules
// and scores so choosing a second target cannot bypass range or actor checks.
function scanFocus(choices) {
  let count = 0;
  const p = G.player, c = G.cell; let best = null, bs = 1e9; const far = R.hasFxP('farhand') ? 4 : 1, fy = p.yaw;
  for (const o of c.objs) { if (o.gone) continue; const dx = o.x - p.x, dz = o.z - p.z; if (dx > 8 * far || dx < -8 * far || dz > 8 * far || dz < -8 * far) continue; if (o.kind === 'plant' && X.picked(o.id)) continue; if (o.kind === 'dig' && S.world.flags['dug_' + o.id]) continue;
    const d = Math.hypot(dx, dz); if (d > o.r && !fixtureReach(o, far > 1) || Math.abs((o.y || 0) - p.y) > 3.6) continue; const a = d < .7 ? 0 : Math.abs(angDiff(fy, Math.atan2(dx, dz))); if (a > 1.9) continue; const s = d + a * 1.1 - (o.kind === 'door' ? .3 : o.kind === 'item' ? .9 : 0); count++; if (choices) choices.push({ ob:o, score:s }); if (s < bs) { bs = s; best = { ob: o }; } }
  const stock = visibleStock(c);
  if (stock && !p.carry && !G.cut && !G.lockOn && !(G.combatT > 0) && !p.swim && !p.ride && !p.boat) {
    for (const o of stock.values()) {
      if (!displayReach(o, far > 1)) continue;
      const dx = o.x - p.x, dz = o.z - p.z;
      const a = Math.abs(angDiff(fy, Math.atan2(dx, dz)));
      if (a > 1.35) continue;
      const s = Math.hypot(dx, dz) + a * 1.1 - .8;
      count++;
      if (choices) choices.push({ ob:o, score:s });
      if (s < bs) { bs = s; best = { ob:o }; }
    }
  }
  for (const e of G.ents) { if (e === p || e.gone) continue; const d = dist(e, p); if (d > 2.6 + e.r) continue; if (e.dead) { if (!(e.loot && e.loot.length)) continue; } else if (e.def?.catchme) { /* the fair's piglet can be grabbed at */ } else if (e === p.ride || ((e.def?.mount || e.def?.pet) && !e.ai.tgt && !e.hostilePC && !(e.ai.alertT > 0))) { /* a pony will be ridden, a dog patted */ } else if (X.canHail?.(e)) { /* a necromancer can speak to the dead */ } else if (!e.yielded && (e.t !== 'npc' || e.hostilePC || C.hostile(e, p))) continue;
    const mine = e === p.ride; if (mine && p.an.speed > 2.2) continue; const a = mine ? 0 : Math.abs(angDiff(fy, Math.atan2(e.x - p.x, e.z - p.z))); if (a > 1.8) continue; const s = mine ? 6 : d + a * 1.1 - .5 - (e.t === 'npc' && !e.dead && !e.yielded ? 2 * clamp((.45 - a) / .15, 0, 1) : 0); count++; if (choices) choices.push({ ent:e, score:s }); if (s < bs) { bs = s; best = { ent: e }; } }      // somebody you are looking at comes before what lies on the counter between you
  const f = X.thingFocus ? X.thingFocus(best, bs, choices) : best;
  if (f && (count > 1 || (count && f.thing) || f.ob?.kind === 'display' || f.ob?.kind === 'casement' && f.ob.open)) f.more = true;
  return f;
}
export function nearbyChoices() {
  const choices = [], p = G.player;
  if (!p || !G.cell || G.input.precise || G.cut || G.fishing || G.combatT > 0 || G.lockOn || G.busk ||
      p.dead || p.act || p.carry || p.swim || p.boat || p.ride || p.glide || p.climb) return choices;
  scanFocus(choices);
  const window = choices.find(f => f.ob?.kind === 'casement' && f.ob.open && f.ob.house);
  if (window && X.lookIn) choices.push({ ...window, peek:true });
  return choices.sort((a,b) => a.score - b.score);
}
function updateFocus() {
  const p = G.player;
  G.focus = scanFocus();
  if (useQ) { if (G.time > useQ || G.menu || p.dead) useQ = 0; else if (!p.act && G.focus) { useQ = 0; interact(); } }
}
function knowsDeskCode(o,lk) {
  return o.kind==='container' && lk && !lk.key && G.cell.id==='in_registrar' &&
    o.key==='k_registrar' && G.input.precise && S.world.flags.deskLeft && S.world.flags.deskRight;
}
export function focusInfo(f) {
  if (f?.tooFar) return { name:f.ob.item ? ITEMS[f.ob.item].name : f.ob.name, verb:'Move closer' };
  if (f?.thing) return X.thingInfo(f.thing);
  if (f?.ob?.kind==='lid') return {name:f.ob.container.name,verb:'Close'};
  if (f?.ob?.kind==='contents') {
    const {row,container}=f.ob, red=owned(container);
    return {name:ITEMS[row[0]].name,verb:red?'Steal':'Take',sub:container.name+' ×'+row[1],red};
  }
  if (f?.ob?.kind === 'table') return {name:'Table', verb:S.world.flags.ownCottage ? 'Drag to move' : 'Cottage not owned'};
  if (f?.ob?.kind === 'display') return displayInfo(f.ob);
  if (!f) return null; const p = G.player;
  if (f.ent) { const e = f.ent; if (e.dead) return { name: e.name, verb: 'Search' }; if (e.def?.catchme) return { name: e.name, verb: 'Grab' }; if (e.t === 'mob' && X.canHail?.(e)) return { name: e.name, verb: e.npc ? 'Speak' : e.def?.beast ? 'Speak to it' : 'Speak to the dead' }; if (e.dog) return { name: e.name, verb: e.waitHere ? 'Call him on' : 'Tell him to stay', sub: e.waitHere ? 'staying' : 'with you' }; if (e.def?.pet) return { name: e.name, verb: 'Pat' }; if (e.def?.mount) return e.mk === 'horse_wild' ? { name: e.name, verb: 'Offer food' } : e.mine ? (p.ride === e ? { name: e.name, verb: 'Get down' } : { name: e.name, verb: 'Ride', sub: 'yours' }) : p.ride === e ? { name: e.name, verb: 'Get down' } : { name: e.name, verb: 'Ride', sub: ridePaid() || !ownerAlive('dapple') ? "the post-rider's pony" : 'not yours', red: !ridePaid() && ownerAlive('dapple') }; if (e.yielded) return { name: e.name, verb: 'Rob', sub: 'yielded', red: true }; if (p.sneak && !e.sees && e.t === 'npc') return { name: e.name, verb: 'Pickpocket', red: true }; return { name: e.name, sub: e.npc?.title, verb: e.asleep ? 'Wake' : 'Talk' }; }
  const o = f.ob, lk = (o.kind === 'door' || o.kind === 'container' || o.kind === 'celldoor') ? lockState(o) : null, lv = lk ? (lk.key ? 'Unlock' : `Pick lock: ${LOCK_NAMES[lk.lvl]}`) : null;
  switch (o.kind) {
    case 'casement': {
      if (f.peek) return {name:o.house.name || o.name, verb:'Look in'};
      const left = o.crops?.filter(herb => !X.picked(herb.id)) || [];
      return { name:o.name, verb:o.open?'Close':'Open', sub:left.length ? left.map(t=>t.name).join(' · ') : 'Window box picked clean' };
    }
    case 'door': if (o.rubble && !S.world.flags[o.rubble]) return { name: o.name, verb: 'Clear the fall', sub: 'caved in' }; if (o.web && !S.world.flags[o.web]) return { name: o.name, verb: 'Burn the webs', sub: 'webbed shut' }; return { name: o.name, verb: lv || (o.returnStreet || o.to === 'vale' ? 'Leave' : 'Enter'), red: !!lk && !lk.key && owned(o) };
    case 'container': return { name: o.name, verb: knowsDeskCode(o,lk) ? 'Try combination' : lv || (G.cell.chests?.get(o)?.open ? 'Browse' : 'Open'), red: owned(o) }; case 'celldoor': return { name: o.name, verb: lv || 'Pass', red: !!lk && !lk.key };
    case 'item': { const it = ITEMS[o.item], own = owned(o), shut = own && X.shelfShut?.(o, o.item), sale = own && X.forSale?.(o, o.item, o.n); return { name: it.name + (o.n > 1 ? ` (${o.n})` : ''), verb: shut ? 'Shop is shut' : sale ? 'Buy' : own ? 'Steal' : 'Take', red: own && !sale && !shut, val: sale ? sale.n : it.val }; }
    case 'plant': { const pl = PLANTS[o.plant.kind]; return { name: pl.n, verb: owned(o) ? 'Steal' : pl.tool ? 'Mine' : 'Pick', red: owned(o) }; }
    case 'bed': return { name: o.name, verb: 'Sleep', red: owned(o) && !o.rent }; case 'seat': return { name: o.name, verb: 'Sit' }; case 'ferry': return { name: o.name, verb: 'Ring' }; case 'station': return { name: o.name, verb: 'Use' }; case 'waystone': return { name: o.name, verb: S.world.ways[o.id] ? 'Travel' : 'Touch' };
    case 'well': return { name: o.name, verb: (o.id === 'dustpump' && X.pumpVerb?.()) || 'Drink' }; case 'shrine': return { name: o.name, verb: 'Pray' }; case 'board': return { name: o.name, verb: 'Read' }; case 'lamp': return { name: o.name, verb: S.world.lampsOut[o.id] ? 'Light' : 'Snuff' };
    case 'dig': return { name: o.name, verb: 'Dig' };
    case 'touch': return { name: o.name, verb: o.verb || 'Touch' };
    case 'boat': return p.boat ? (G.cell.boat?.haul ? { name: 'Something on the bottom', verb: 'Haul it up' } : { name: o.name, verb: G.cell.boat?.land ? 'Step ashore' : 'Dive in' }) : { name: o.name, verb: 'Board', sub: o.sub || (boatPaid() || !owned(o) ? 'a small sailing boat' : 'not yours'), red: !boatPaid() && owned(o) };
    case 'grave': return { name: o.name, verb: S.world.flags['dug_' + o.id] ? 'Disturbed' : 'Dig up', red: !S.world.flags['dug_' + o.id] }; case 'fishing': return { name: o.name, verb: 'Fish' }; case 'sealed': return { name: o.name, verb: o.id === 'folly' && G.ents.some(e => e.key === 'plumb' && !e.dead) ? 'Shout up' : 'Look' }; case 'climb': return { name: o.name, verb: o.up ? 'Climb' : 'Climb down' };
  }
  return { name: o.name || '?', verb: 'Use' };
}
function tryLock(o, lk, then) {
  if (lk.key) { S.world.unlocked[lk.id] = 1; X.sfx?.('lock'); X.toast?.('Unlocked with the key.'); return then(false); }
  if (!R.itemCount('lockpick')) { X.toast?.(`It is locked (${LOCK_NAMES[lk.lvl]}), and you have no lockpicks. You could hit it until it gives.`, 'warn'); X.sfx?.('deny'); return; }
  X.lockpick?.(o, lk, ok => { if (ok) { S.world.unlocked[lk.id] = 1; R.gain('lock', 3 + lk.lvl * 4); then(true); } });
}
X.refreshChest = ob => {
  const s=G.cell?.chests?.get(ob);
  if (s?.ob===ob && s.open) fillChest(s,R.contOf(ob));
};
function openStorage(o) {
  const s=G.cell.chests?.get(o);
  if (s?.ob===o && !s.open && G.input.precise) {
    s.open=true;
    X.refreshChest(o);
    X.toast(s.kind ? 'Aim at an item to take it, the frame to browse, or the moving panel to close.' : 'Point at an item to take it, the chest to browse, or the lid to close.');
    return;
  }
  X.container?.(o);
}
// Pressed while a blow is still finishing: it is kept for half a second, and done as soon as your hands are free
let useQ = 0; const soon = () => { const p = G.player; if (!p.act || !G.focus || G.menu || p.dead) return false; useQ = G.time + .5; return true; };
export function interact() {
  if (G.fishing) return;      // E pulls (angling.js)
  if (G.focus?.precise && (!G.input.precise || (!G.cell.roomAsset?.visible && !byOrchard(G.cell)) || S.opts.art === false)) return;
  if (G.focus?.thing && !G.player.carry) return soon() || X.useThing(G.focus.thing);
  if (useDisplay(commit) || G.focus?.ob?.kind === 'display' || X.carryKey?.()) return;
  if (soon()) return; const f = G.focus, p = G.player, c = G.cell; if (!f || p.act || G.menu || p.dead) return;
  if (f.ent) { const e = f.ent; if (e.dead) return X.loot?.(e); if (e.yielded) return X.loot?.(e, true); if (e.t === 'mob' && X.canHail?.(e)) return X.hail(e); if (e.def?.catchme) { p.act = { name: 'pickup', t: 0, dur: .35, hitU: 2 }; emit('grab', e); return; } if (e.def?.pet) { e.yaw = Math.atan2(p.x - e.x, p.z - e.z); e.an.speed = 0; if (e.ai) { e.ai.wx = null; e.ai.t = 3; } p.act = { name: 'pickup', t: 0, dur: .45, hitU: 2 }; bark(e, pick(e.def.pet)); X.sfx?.('ui'); emit('pat', e); return; } if (e.def?.mount) return p.ride === e ? getDown() : rideUp(e); if (e.t !== 'npc') return; if (p.sneak && !e.sees) return X.pickpocket?.(e); if (e.asleep) { e.asleep = false; e.pose = { ...e.pose, sleep: false }; bark(e, 'Mm? What?'); return; }
    e.talking = true; e.an.speed = 0; p.an.speed = 0; e.yaw = Math.atan2(p.x - e.x, p.z - e.z); p.yaw = Math.atan2(e.x - p.x, e.z - p.z); e.model.root.rotation.y = e.yaw; p.model.root.rotation.y = p.yaw; emit('talk', e.key); return X.talk?.(e); }
  const o = f.ob, lk = (o.kind === 'door' || o.kind === 'container' || o.kind === 'celldoor') ? lockState(o) : null;
  if ((o.kind === 'item' || o.kind === 'container') && !f.precise &&
      (o.gone || !fixtureReach(o))) return;
  if(o.sill && (o.gone || S.opts.art===false || Math.hypot(p.x-o.x,p.z-o.z)>o.r || (o.plant && X.picked(o.id)))) return;
  if(o.kind==='casement'){
    if (f.peek) { if (o.open && o.house) X.lookIn?.(o.house); return; }
    o.open=!o.open;
    S.world.flags[o.id]=o.open;
    X.sfx?.('ui');
    G.focus=null;
    return;
  }
  if (p.ride && (o.kind === 'boat' || o.kind === 'climb' || o.kind === 'bed' || o.kind === 'seat')) getDown(true); if (o.kind === 'seat') return X.sit?.(o); if (o.kind === 'ferry') return X.ferry?.(o);      // Thursday does not sail, climb or sleep indoors
  if (o.kind === 'door' && o.web && !S.world.flags[o.web]) { const lit = R.isEquipped('torch') || R.isEquipped('lantern') || S.spells.some(k => ['spark', 'firebolt', 'fireball', 'firespirit'].includes(k)); if (!lit) { X.toast?.('It is shut up with web, as thick as rope. It would burn, if you had a flame.', 'warn'); X.sfx?.('deny'); return; }
    S.world.flags[o.web] = 1; for (let k = 0; k < 10; k++) V.fire(o.x + (Math.random() - .5) * 2, o.y + .4 + Math.random() * 2.2, o.z - .3, .8); if (G.cell.oakWeb) G.cell.oakWeb.visible = false; X.sfx?.('fire'); X.toast?.('The web burns, all at once.', 'quest'); return; }
  if (o.kind === 'door' && o.rubble && !S.world.flags[o.rubble]) { if (!S.inv.some(e => ITEMS[e.id].tool === 'pick')) { X.toast?.('The roof has come down here. You could clear it, with a pickaxe, and an hour.', 'warn'); X.sfx?.('deny'); return; }
    S.world.flags[o.rubble] = 1; passTime(1, false, true); p.act = { name: 'chop', t: 0, dur: .8, hitU: 2 }; V.dust(o.x, o.y + .5, o.z, 10); X.sfx?.('anvil'); R.gain('athletics', 12); X.toast?.('You dig for an hour, and there is a way through.', 'quest'); return; }
  if (o.kind === 'door' && X.doorBlock?.(o)) return; if (o.kind === 'door') { const go = picked => { X.sfx?.('door'); if (o.sealed && !S.world.flags[o.sealed]) { S.world.flags[o.sealed] = 1; commit('ruin', 0); X.toast?.('The seal of the third article breaks.', 'warn'); } if (o.opens) S.world.unlocked[o.opens] = 1; if (o.to === 'vale') enterCell('vale', o.out || c.backTo); else enterCell(o.to, { ...(o.at || {}), back: o.back || { x: p.x, z: p.z, yaw: p.yaw + Math.PI }, trespass: (picked || lk?.closed || (o.lock > 0 && owned(o))) && owned(o) }); };
    if (lk) { if (!lk.key && owned(o) && C.lightAt(p) > 0) { /* picking is judged when seen, below */ } return tryLock(o, lk, picked => { if (picked && owned(o)) commit('lockpick', 0); go(true); }); } return go(false); }
  if (o.kind==='contents' || o.kind==='lid') {
    const s=c.chests?.get(o.container);
    if (!s?.open || s.ob!==o.container || lockState(s.ob)) return;
    if (o.kind==='lid') s.open=false;
    else if (s.progress===1) { X.takeVisible(s.ob,o.row); X.refreshChest(s.ob); }
    G.focus=null;
    return;
  }
  if (knowsDeskCode(o,lk)) {
    return X.deskCode(o,()=>{
      if (G.cell!==c || G.player.dead || !lockState(o) ||
          !fixtureReach(o)) return;
      S.world.unlocked[lk.id]=1;
      X.sfx?.('lock');
      if (owned(o)) commit('lockpick',0);
      openStorage(o);
    },()=>tryLock(o,lk,picked=>{
      if (picked && owned(o)) commit('lockpick',0);
      openStorage(o);
    }));
  }
  if (o.kind === 'container') { if (lk) return tryLock(o, lk, picked => { if (picked && owned(o)) commit('lockpick', 0); openStorage(o); }); X.sfx?.('open'); return openStorage(o); }
  if (o.kind === 'celldoor') { const pass = () => { X.sfx?.('door'); p.z = p.z < o.z ? o.z + 1.1 : o.z - 1.1; p.x = o.x; camT.set(p.x, p.y + 1.5, p.z); emit('pass', o.lockId || o.cid); }; if (lk) return tryLock(o, lk, picked => { if (picked) commit('lockpick', 0); pass(); }); return pass(); }
  if (o.kind === 'item') {
    if (o.gone || (o.drop ? !S.world.drops.includes(o.drop) : S.world.taken[o.id])) return;
    if (owned(o) && X.shelfShut?.(o, o.item)) return X.toast?.('The shop is shut.', 'warn');
    const sale = owned(o) && X.forSale?.(o, o.item, o.n); if (sale && !X.buyShelf(sale, o.item, o.n, o.id)) return; if (o.movable && S.world.displayPositions) delete S.world.displayPositions[o.id]; const own = owned(o) && !sale, it = ITEMS[o.item]; R.addItem(o.item, o.n, o.drop?.origins || (own && o)); o.gone = true; if (o.mesh) o.mesh.visible = false; if (o.drop) { const i = S.world.drops.indexOf(o.drop); if (i >= 0) S.world.drops.splice(i, 1); } else S.world.taken[o.id] = 1;
    p.act = { name: 'pickup', t: 0, dur: .32, hitU: 2 }; X.sfx?.(o.item === 'gold' ? 'coin' : 'pick'); X.toast?.(`${it.name}${o.n > 1 ? ' ×' + o.n : ''}`, 'loot'); if (own) commit('theft', it.val * o.n,undefined,undefined,o); emit('take', o.item); return; }
  if (o.kind === 'plant') { if (X.picked(o.id)) return; const pl = PLANTS[o.plant.kind]; if (pl.tool && !S.inv.some(e => ITEMS[e.id].tool === pl.tool)) { X.toast?.('You need a pickaxe.', 'warn'); return; }
    let n = pl.n2 ? pl.n2[0] + Math.floor(Math.random() * (pl.n2[1] - pl.n2[0] + 1)) : 1; if (R.hasPerk('forage', 4) || (R.hasPerk('forage', 1) && Math.random() < .35)) n *= 2; const own = owned(o); R.addItem(pl.give, n, own && o); S.world.picked[o.id] = dayOf(); if (o.plant.mesh) o.plant.mesh.visible = false;
    p.act = { name: pl.tool ? 'chop' : 'pickup', t: 0, dur: pl.tool ? .6 : .34, hitU: 2 }; X.sfx?.(pl.tool ? 'anvil' : 'pick'); X.toast?.(`${ITEMS[pl.give].name}${n > 1 ? ' ×' + n : ''}`, 'loot'); R.gain('forage', pl.tool ? 4 : 3); if (own) commit('theft', ITEMS[pl.give].val * n + 2); emit('take', pl.give); return; }
  if (o.kind === 'bed') { if (G.combatT > 0) { X.toast?.('Not while something is trying to kill you.', 'warn'); return; } if (o.rent && !(S.world.flags.rent > S.clock) && !S.world.flags.innRoom) { if (X.payBed) X.payBed(o); else X.toast?.('You have to pay for the bed first.', 'warn'); return; } return X.sleep?.(o); }
  if (o.kind === 'station') return X.craft?.(o.st, o);
  if (o.kind === 'waystone') { if (!S.world.ways[o.id]) { S.world.ways[o.id] = 1; V.burst(o.x, o.y + 2.4, o.z, [.5, .9, 1], 16, 3); X.sfx?.('cast'); X.toast?.('The waystone will know you now.', 'quest'); emit('way', o.id); return; } return X.waystone?.(o); }
  if (o.kind === 'well') { if (X.heldWater?.(o) || (o.id === 'dustpump' && X.reachPump?.(o))) return; p.st = R.maxSt(); X.sfx?.('drink'); X.toast?.('It is cold. It tastes of stone.'); return; }
  if (o.kind === 'shrine') { if (S.world.flags.blessDay === dayOf()) { X.toast?.('The Four have already heard you today.'); return; } S.world.flags.blessDay = dayOf(); R.applyFx(p, ['fortHp', 20, 900]); R.applyFx(p, ['regen', 1, 120]); p.fx = p.fx.filter(q => q.id !== 'poison' && q.id !== 'weak'); V.heal(p.x, p.y, p.z); X.sfx?.('heal'); X.toast?.('Blessing of the Four: health fortified.', 'skill'); return; }
  if (o.kind === 'board') return X.board?.(o);
  if (o.kind === 'lamp') { const out = !S.world.lampsOut[o.id]; if (out) S.world.lampsOut[o.id] = 1; else delete S.world.lampsOut[o.id]; X.sfx?.(out ? 'poof' : 'fire'); if (!out) V.burst(o.x, o.y, o.z, [1, .85, .4], 8, 2); X.toast?.(out ? 'The lamp goes dark.' : 'Lit.', '', 'lamp'); emit('lamp', o.id, !out); return; }
  if (o.kind === 'grave') { if (S.world.flags['dug_' + o.id]) { X.toast?.('Already disturbed.'); return; } if (!S.inv.some(e => ITEMS[e.id].tool === 'shovel')) { X.toast?.('You would need a shovel.', 'warn'); return; }
    S.world.flags['dug_' + o.id] = 1; p.act = { name: 'chop', t: 0, dur: .8, hitU: 2 }; V.dust(o.x, o.y, o.z, 8); commit('grave', 0); emit('dig', o.id); if (isNight() && Math.random() < .4) { const e = spawnMob('risen', o.x + 1, o.z + 1, {}); V.poof(e.x, e.y + 1, e.z, [.5, .6, .4]); bark(e, '...home...'); }
    return X.container?.({ kind: 'container', cid: 'grave_' + o.id, loot: 'grave', name: o.name, x: o.x, z: o.z }); }
  if (o.kind === 'dig') { if (!S.inv.some(e => ITEMS[e.id].tool === 'shovel')) { X.toast?.('The earth is soft here. Somebody has dug it, not long ago. You would need a shovel.', 'warn'); X.sfx?.('deny'); return; } S.world.flags['dug_' + o.id] = 1; p.act = { name: 'chop', t: 0, dur: .7, hitU: 2 }; V.dust(o.x, o.y, o.z, 7); X.sfx?.('land'); R.gain('athletics', 8); emit('unearth', o.id); return; }
  if (o.kind === 'touch') { if (o.act) return o.act(o); X.toast?.(o.say || 'Nothing happens.'); X.sfx?.('ui'); emit('look', o.id); return; }
  if (o.kind === 'boat') return p.boat ? (c.boat.haul ? haulUp() : leaveBoat()) : boardBoat(o);
  if (o.kind === 'fishing') return X.fish?.(o);      // angling.js
  if (o.kind === 'climb') { if (o.up && R.sk('acrobatics') < o.need && R.sk('athletics') < o.need + 15) { X.toast?.(`You get a third of the way up, and you cannot hold on. (Acrobatics ${o.need})`, 'warn'); X.sfx?.('deny'); return; }
    p.x = o.to.x; p.z = o.to.z; p.yaw = o.to.yaw; p.y = c.hgt(p.x, p.z); p.vx = p.vz = p.vy = 0; p.grounded = true; if (o.up) { R.gain('acrobatics', 12); X.toast?.('You climb, hand over hand. Do not look down.'); } X.sfx?.('land'); return; }
  if (o.kind === 'sealed' && o.id === 'folly') { const b = G.ents.find(e => e.key === 'plumb' && !e.dead); if (b) return X.talk?.(b); }
  if (o.kind === 'sealed') { X.toast?.(o.id === 'ossuary' ? 'The third article of the Law has sealed it, and there is a lock as well, which nobody here could pick.' : o.id.startsWith('pass') ? 'It is shut, and barred. Nobody can go this way for now.' : 'There is no way in, yet.'); emit('look', o.id); return; }
}

// ---------- pots: they break, there is sometimes something in them, and they are back in two days ----------
const potGone = id => { const d = S.world.pots?.[id]; return !!d && dayOf() - d < 2; };
function syncPots(c) { for (const o of c.pots || []) { if (!o.mesh) { o.mesh = o.make ? o.make() : potMesh(o.big); o.mesh.position.set(o.x, o.y, o.z); o.mesh.rotation.y = o.ry; c.group.add(o.mesh); } o.gone = potGone(o.id); o.mesh.visible = !o.gone; } }
export function smashPot(o) {
  if (o.gone) return; o.gone = true; if (o.mesh) o.mesh.visible = false; (S.world.pots = S.world.pots || {})[o.id] = dayOf(); S.stats.pots = (S.stats.pots || 0) + 1; V.burst(o.x, o.y + .3, o.z, [.8, .52, .32], 9, 3.5); V.dust(o.x, o.y, o.z, 4); X.sfx?.('equip'); if (X.potBroke?.(o)) { if (o.owner && ownerAlive(o.owner) && !(G.combatT > 0)) commit('theft', 4); return; }
  if (o.powder) { X.powderBoom?.(o); return; }
  const r = Math.random(); if (r < .38) dropItem('gold', 1 + ((Math.random() * 4) | 0), o.x, o.z, true); else if (r < .47) dropItem('arrow_iron', 3, o.x, o.z, true); else if (r < .5) dropItem('lockpick', 1, o.x, o.z, true);
  if (o.owner && ownerAlive(o.owner)) commit('theft', 4);
}
X.smashPot = smashPot;
// ---------- Hobb's glider: a bed sheet, four sticks and nerve ----------
let gliderMesh = null;
function toggleGlide(p, quiet) {
  if (p.glide) { p.glide = false; X.sfx?.('ui'); return true; }
  if (!G.cell.outdoor && !G.cell.far && !G.cell.makers) { if (!quiet) X.toast?.('You cannot do that indoors.', 'warn'); return false; }
  if (p.grounded || p.swim || p.ride || p.boat || p.dead) { if (!quiet) X.toast?.('Jump off something high, then jump again in the air.'); return false; }
  if (p.st < 2) { if (!quiet) X.toast?.('You have not got the breath to hold on to it.', 'warn'); return false; }
  p.glide = true; p.glideD = 0; X.sfx?.('equip');
  if (!S.world.flags.glideHint) { S.world.flags.glideHint = 1; X.toast?.('The sheet fills with air. Jump again to let go.'); }
  return true;
}
X.glide = () => toggleGlide(G.player);
function gliderFrame(p) {
  if (!p.glide) { if (gliderMesh?.parent) gliderMesh.parent.remove(gliderMesh); return; }
  if (!gliderMesh && (gliderMesh = propMesh('g_glider', M.char))) gliderMesh.rotation.order = 'YXZ';
  if (!gliderMesh) { const gb = new GB(), wood = 0x7a5a36;
    for (const s of [1, -1]) { gb.push(0, 0, 0, 0, 1, 0, s * .13);      // each half of the sheet rises a little from the keel
      gb.box(1.38, .03, 1.5, { p: [s * .69, 0, -.1], col: [0xe8e0c8, 0xf4f0e4] }); gb.box(1.4, .06, .06, { p: [s * .7, -.05, 0], col: wood });
      for (const [x, z, w, d, c] of s > 0 ? [[.78, .2, .6, .5, 0xb8483a], [.25, .45, .4, .35, 0xd9a441]] : [[.62, -.35, .6, .45, 0x3a62a8], [1.05, .3, .35, .3, 0xd9a441]]) gb.box(w, .046, d, { p: [s * x, 0, z], col: c });      // the patches show on both faces
      gb.pop(); }
    gb.box(.06, .06, 1.7, { p: [0, -.06, -.1], col: wood });                                                                   // the keel
    for (const s of [-1, 1]) gb.cyl(.025, .025, .68, 4, { p: [s * .38, -.335, .05], r: [0, 0, s * .563], col: wood });      // two struts, wide at the foot,
    gb.box(1.18, .05, .05, { p: [0, -.62, .1], col: wood });                                                                  // to the bar you hang from
    gliderMesh = gb.mesh(M.char); gliderMesh.rotation.order = 'YXZ'; }
  if (gliderMesh.parent !== G.cell.group) G.cell.group.add(gliderMesh); const h = p.model.L?.h || 1;
  gliderMesh.position.set(p.x, p.y + 2.01 * h, p.z); gliderMesh.rotation.set(-.12, p.yaw, Math.sin(G.time * 1.3) * .05);      // the bar at the hands
}
// ---------- Thursday: the post-rider's pony, who will carry you if asked (or if not asked) ----------
const PONY = () => SPAWNS.find(s => s.id === 'thursday');
export const ridePaid = () => !!S.world.flags.freeRides || !!S.world.flags.ownThursday || S.world.flags.ponyRent === dayOf();
// where he is: wherever he was left today, otherwise at the stable
export function ponySync() { const s = PONY(), w = S.world.pony; if (!s) return; if (w && (w.day === dayOf() || S.world.flags.ownThursday)) { s.x = w.x; s.z = w.z; } else { s.x = s.hx; s.z = s.hz; } }
function rideUp(e) {
  if (e.mk === 'horse_wild') return X.tame?.(e); const p = G.player; if (e.ai?.tgt || e.ai?.alertT > 0 || e.kbT > 0) { X.toast?.('He will not have you on his back. Something has frightened him.', 'warn'); X.sfx?.('deny'); return; }
  if (p.swim || (!G.cell.outdoor && !G.cell.far && !G.cell.makers)) return; if (e.mk === 'pony' && !ridePaid() && ownerAlive('dapple')) commit('theft', 40);
  p.ride = e; e.ridden = true; p.sneak = false; p.x = e.x; p.z = e.z; p.yaw = e.yaw; p.vx = p.vz = 0; G.camBack = G.camDist; G.camDist = Math.max(G.camDist, 7); G.fishing = null; G.lockOn = null; X.sfx?.('land');
  if (!S.world.flags.rideHint) { S.world.flags.rideHint = 1; X.toast?.(`${e.name} lets you get up. Horses will not go into deep water.`); }
}
export function getDown(quiet) {
  const p = G.player, e = p.ride; if (!e) return; p.ride = null; e.ridden = false; G.camDist = G.camBack || 5.6;
  if (!e.gone && !e.dead) { e.an.speed = 0; e.home = { x: e.x, z: e.z, r: 1.5 }; if (e.mk === 'pony') { S.world.pony = { x: +e.x.toFixed(1), z: +e.z.toFixed(1), day: dayOf() }; ponySync(); } if (e.ai) { e.ai.wx = null; e.ai.t = 3; } }
  if (quiet) return; const c = G.cell; let put = false;
  for (const side of [1, -1]) { const a = p.yaw + side * Math.PI / 2, q = { x: p.x + Math.sin(a) * 1.15, z: p.z + Math.cos(a) * 1.15 }; c.col.resolve(q, p.r, p.y); if (Math.hypot(q.x - p.x, q.z - p.z) > .7 && c.hgt(q.x, q.z) > (c.water ?? -99) - 1) { p.x = q.x; p.z = q.z; put = true; break; } }
  p.vx = p.vz = 0; X.sfx?.('land');
}
X.getDown = getDown;
// two notes, and he comes if he is yours for the day (and alive, and it is outdoors)
X.whistle = () => {
  const p = G.player, c = G.cell, s = PONY(); X.sfx?.('sing'); if (!s || p.ride) return true; if (!c.outdoor) { X.toast?.('You whistle, two notes. He cannot come in here.', 'warn'); return true; }
  if (S.world.dead.thursday && dayOf() - S.world.dead.thursday < s.resp) { X.toast?.('You whistle, two notes. Nothing comes. It will be some time before anything does.', 'warn'); return true; }
  if (!ridePaid() && ownerAlive('dapple')) { X.toast?.('You whistle, two notes. Nothing comes. You have not paid Dapple for him today.', 'warn'); return true; }
  let e = s.ents?.find(q => !q.gone && !q.dead);
  if (!e || dist(e, p) > 30) { const a = p.yaw + Math.PI + (Math.random() - .5), q = safeSpot(p.x + Math.sin(a) * 15, p.z + Math.cos(a) * 15); if (c.hgt(q.x, q.z) < (c.water ?? -99) + .3) { X.toast?.('You whistle, two notes. There is nowhere here for him to stand.', 'warn'); return true; }
    if (e) removeEnt(e); s.x = q.x; s.z = q.z; e = spawnMob('pony', q.x, q.z, { r: 1.5, spawn: s }); s.ents = [e]; s.left = 1; }
  e.home = { x: p.x, z: p.z, r: 2.5 }; e.ai.wx = p.x + Math.sin(p.yaw + 1.6) * 1.6; e.ai.wz = p.z + Math.cos(p.yaw + 1.6) * 1.6; e.ai.t = 14; e.ai.graze = false; S.world.pony = { x: +p.x.toFixed(1), z: +p.z.toFixed(1), day: dayOf() }; ponySync();
  X.toast?.('You whistle, two notes. After a moment you can hear hooves behind you.'); return true;
};
let tPony = 0;
function rideFrame(dt) {
  const p = G.player, e = p.ride;
  if (e) { if (e.gone || e.dead || p.dead || p.swim || (!G.cell.outdoor && !G.cell.far && !G.cell.makers)) { getDown(true); return; } e.x = p.x; e.z = p.z; e.y = p.y; e.yaw = p.yaw; e.an.speed = p.an.speed; if (e.mk === 'pony') { const s = PONY(); if (s) { s.x = p.x; s.z = p.z; } } }
  tPony -= dt; if (tPony > 0) return; tPony = 2;
  if (e) { if (e.mk === 'pony') S.world.pony = { x: +p.x.toFixed(1), z: +p.z.toFixed(1), day: dayOf() }; return; }
  const w = S.world.pony; if (!w || w.day === dayOf() || !G.cell.outdoor || S.world.flags.ownThursday) return;
  const s = PONY(), t = s?.ents?.find(q => !q.gone && !q.dead); if (t && dist(t, p) < 45) { w.day = dayOf(); return; }      // left out overnight, and nobody about: he walks home
  delete S.world.pony; ponySync(); if (t) { removeEnt(t); s.ents = null; }
}
// ---------- what lives in Dunmere: it comes up to look, and goes down again ----------
let thing = null, thingDue = null;
export const thingNow = () => thing;
export function riseThing(x, z) {
  const c = G.cells.vale; if (!c || G.cell !== c || thing) return false; const wl = c.water ?? 0, p = G.player, mesh = lakeThing(); mesh.position.set(x, wl - 5.3, z); mesh.rotation.y = Math.atan2(p.x - x, p.z - z); c.group.add(mesh);
  thing = { mesh, t: 0, x, z }; V.splash(x, wl, z, 18); X.sfx?.('splash'); G.shake = Math.max(G.shake || 0, .4);
  if (!S.world.flags.sawThing) { S.world.flags.sawThing = 1; R.journal('There is something in Dunmere. It came up to look at me. It has one eye, and it is as big as a door.'); } return true;
}
function thingFrame(dt) {
  const c = G.cells.vale; if (!c) return;
  if (thingDue && !G.menu && G.cell === c) { thingDue.t -= dt; if (thingDue.t <= 0) { const q = thingDue; thingDue = null; if (riseThing(q.x, q.z) && q.say) X.toast?.(q.say, 'warn'); } }
  const T = thing; if (!T) return; T.t += dt; const wl = c.water ?? 0, p = G.player, up = T.t < 1.1 ? T.t / 1.1 : T.t < 4.4 ? 1 : Math.max(0, 1 - (T.t - 4.4) / 1.3), e = up * up * (3 - 2 * up);
  T.mesh.position.y = wl - 5.3 + e * 4.7 + Math.sin(T.t * 1.6) * .08; T.mesh.rotation.y += angDiff(T.mesh.rotation.y, Math.atan2(p.x - T.x, p.z - T.z)) * Math.min(1, dt * 1.5); T.mesh.rotation.x = Math.sin(T.t * .9) * .05;
  if (G.cell === c && Math.random() < dt * 3) V.splash(T.x + (Math.random() - .5) * 1.6, wl, T.z + (Math.random() - .5) * 1.6, 1);
  if (T.t > 5.7) { if (G.cell === c) { V.splash(T.x, wl, T.z, 12); X.sfx?.('splash'); } c.group.remove(T.mesh); T.mesh.geometry.dispose(); thing = null; }
}
// ---------- the boat on Dunmere ----------
const boatAt = c => S.world.boat || c.boat.home;
const boatFits = (c, x, z) => c.hgt(x, z) < (c.water ?? 0) - .55 && inPlay(x, z, 8) && !(c.noBoat || []).some(q => Math.abs(x - q.x) < q.hw && Math.abs(z - q.z) < q.hd);
// somewhere dry, or at least wadeable, within a long step of the boat
function boatLanding(c, b) { const wl = c.water ?? 0; let best = null, bs = -1e9; for (let r = 1.7; r <= 4.6; r += .7) for (let k = 0; k < 16; k++) { const a = b.yaw + k / 16 * TAU, q = { x: b.x + Math.sin(a) * r, z: b.z + Math.cos(a) * r }; let h = c.hgt(q.x, q.z); if (h < wl - .45) continue; c.col.resolve(q, .4, h); h = c.hgt(q.x, q.z); if (h < wl - .45) continue;
    const s = Math.min(h, wl + .15) * 4 - r * .1; if (s > bs) { bs = s; best = q; } } return best; }      // dry ground beats wading; nearer beats farther
export const boatPaid = () => !!(S.world.flags.boatMine || S.world.flags.boatRent === dayOf());
function boardBoat(o) {
  X.boatSwap?.(o); const p = G.player, c = G.cell; if (!o.boatKey && !boatPaid() && owned(o)) commit('theft', 30);
  const b = S.world.boat = S.world.boat || { ...c.boat.home }; b.on = true; p.boat = true; p.swim = false; p.vx = p.vz = 0; G.boatV = 0; G.camBack = G.camDist; G.camDist = Math.max(G.camDist, c.boat.cam || 7.4); G.fishing = null;
  X.sfx?.('land'); if (!S.world.flags.boatHint) { S.world.flags.boatHint = 1; X.toast?.('You push off. She goes best when the wind is behind her.'); }
}
function leaveBoat() {
  const p = G.player, c = G.cell, b = S.world.boat, q = boatLanding(c, b); p.boat = false; b.on = false; G.boatV = 0; G.camDist = G.camBack || 5.6; p.vx = p.vz = p.vy = 0;
  if (q) { p.x = q.x; p.z = q.z; p.y = c.hgt(q.x, q.z); p.grounded = true; X.sfx?.('land'); } else { p.x = b.x + Math.cos(b.yaw) * 1.5; p.z = b.z - Math.sin(b.yaw) * 1.5; X.sfx?.('splash'); }
}
// the stick says where you want to go; she comes round to it in her own time, and the sail does the rest
function boatStep(dt, dx, dz, mag) {
  const p = G.player, c = G.cell, b = S.world.boat; if (!b || !c.boat) { p.boat = false; return; }
  const off = mag > .1 ? angDiff(b.yaw, Math.atan2(dx, dz)) : 0; b.yaw += off * Math.min(1, dt * 1.7) * (X.helmK?.() ?? 1); if (mag > .1) R.gain('boat', dt * .25);
  const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), top = mag > .1 ? mag * 5.6 * (c.boat.speed || (S.world.flags.newSail ? 1.15 : 1)) * (1 + .3 * (k => k < 0 && R.hasPerk('boat', 3) ? k * .15 : k)(Math.cos(angDiff(b.yaw, WIND.yaw)))) * Math.max(.2, Math.cos(off)) * (X.sailK?.() ?? 1) : 0; let v = G.boatV || 0; v = damp(v, top, top > v ? 1.3 : .8, dt);
  const nx = b.x + fx * v * dt, nz = b.z + fz * v * dt;
  if (boatFits(c, nx, nz) && boatFits(c, nx + fx * 1.6, nz + fz * 1.6)) { b.x = nx; b.z = nz; } else { if (v > 2) { X.sfx?.('land'); G.shake = Math.max(G.shake || 0, .35); } v = 0; }      // aground: a bump and a stop
  G.boatV = v; if (v > 1.6 && Math.random() < dt * v * 1.2) V.splash(b.x - fx * 2 + (Math.random() - .5) * .5, c.water ?? 0, b.z - fz * 2 + (Math.random() - .5) * .5, 1);
  { const bk = c.boat.back ?? 1.4; p.x = b.x - fx * bk; p.z = b.z - fz * bk; } if (!p.aim && !p.act && !G.lockOn) p.yaw = b.yaw; p.vx = p.vz = 0; p.an.speed = 0;
  c.boat.ob.x = p.x; c.boat.ob.z = p.z; c.boat.turn = damp(c.boat.turn || 0, clamp(off, -1, 1) * Math.min(1, v / 3), 3, dt);
}
// every frame, aboard or not: she rides the water, and the boom swings downwind as far as its sheet lets it
function boatFrame(dt) {
  const c = G.cell, B = c.boat, p = G.player, b = boatAt(c), wl = c.water ?? 0, v = p.boat ? G.boatV || 0 : 0; B.bob = Math.sin(G.time * 1.7) * .035 + Math.sin(G.time * 2.9 + 1) * .015;
  B.grp.position.set(b.x, wl - .08 + B.bob, b.z); B.grp.rotation.set(Math.sin(G.time * 1.3) * .02 - v * .006, b.yaw, Math.sin(G.time * 1.1 + .7) * .03 - (B.turn || 0) * .2, 'YXZ');
  if (!p.boat) { B.ob.x = b.x; B.ob.z = b.z; B.turn = 0; }
  const out = clamp(angDiff(b.yaw + Math.PI, WIND.yaw), -1.35, 1.35); B.sail.rotation.y = damp(B.sail.rotation.y, out + (Math.abs(out) < .3 ? Math.sin(G.time * 14) * .06 : 0), 4, dt);
  B.landT = (B.landT || 0) - dt; if (B.landT <= 0) { B.landT = .3; B.land = p.boat ? !!boatLanding(c, b) : false;
    if (p.boat && !thing && !thingDue && env.night > .6 && S.world.flags.thingDay !== dayOf() && Math.hypot(b.x - LAKE.x, b.z - LAKE.z) < 55 && Math.random() < .012) { S.world.flags.thingDay = dayOf(); const a = b.yaw + (Math.random() < .5 ? 1.1 : -1.1); thingDue = { t: .1, x: b.x + Math.sin(a) * 11, z: b.z + Math.cos(a) * 11, say: 'Something big turns over in the water. It looks at you, and it goes down again.' }; }      // out on the lake at night, once a night
    B.haul = !!(p.boat && S.world.flags.chart && Math.hypot(b.x - SUNK.x, b.z - SUNK.z) < 6 && !(S.world.flags.hauled && !(S.world.cont.sunkchest || [1]).length)) || !!(p.boat && X.sunkNear?.(b.x, b.z)); }
}

// what the pearler's chart marks: with the boat sat still right over it, it can be hauled up
export const SUNK = { x: -26, z: 320 };
function haulUp() {
  const p = G.player; if ((G.boatV || 0) > 1) { X.toast?.('That was too fast. The boat has to be quite still, just over it.', 'warn'); return; }
  { const b = S.world.boat; if (b && X.sunkNear?.(b.x, b.z)) {
      X.haulSunk?.();
      // The bell gives a photographer one predictable sighting in daylight.
      // The ordinary night, fishing and treasure encounters remain available.
      if (!thing && !thingDue && !X.hasPic?.('thing') && S.quests.proof?.st !== 100) {
        thingDue = { t: 2.5, x: b.x + 10, z: b.z + 6, say: 'An eye breaks the surface beside the boat.' };
        X.toast?.('The bell rings against the hull. Bubbles rise southeast of the boat.', 'quest');
      }
      return;
    } }      // the drowned bell, and whatever else is down there
  if (!S.world.flags.hauled) { S.world.flags.hauled = 1; V.splash(p.x + 1, G.cell.water ?? 0, p.z, 14); X.sfx?.('splash'); R.gain('athletics', 20); R.journal('I got the pearler\'s box up from the bed of Dunmere. He was right about it. It is very heavy.'); X.toast?.('You pull it up, hand over hand. It is green, and it is very heavy.', 'quest'); thingDue = { t: 1.4, x: p.x + Math.sin(p.yaw + 1.9) * 9, z: p.z + Math.cos(p.yaw + 1.9) * 9, say: 'Something comes up after it, to see who has taken it.' }; }
  X.container?.({ kind: 'container', cid: 'sunkchest', loot: 'chestGood', name: 'The Heavy One', x: SUNK.x, z: SUNK.z, items: [['a_mereboots', 1], ['gem_pearl', 4], ['gold', 180]] });
}

// ---------- time ----------
export function passTime(hours, sleeping, quiet) {
  const p = G.player; if (p.ride) getDown(true); S.clock += hours * 60; const f = sleeping ? Math.min(1, hours / 6) : Math.min(1, hours / 24);
  p.hp = Math.min(R.maxHp(), p.hp + R.maxHp() * f); p.mp = Math.min(R.maxMp(), p.mp + R.maxMp() * Math.min(1, hours / 4)); p.st = R.maxSt(); p.fx = p.fx.filter(q => q.t > hours * 120);
  if (!quiet) { for (const e of G.ents.slice()) if (e !== p) removeEnt(e); for (const s of SPAWNS) s.ents = null; populate(G.cell); refreshPlants(); syncPots(G.cell); }
  // Persist the results of sleep, deliveries, daily work and travel together
  // with the new clock. Quiet travel still saves at its destination.
  emit('time', hours, sleeping);
  if (!quiet) R.save();
}
// back from the dead: a cot in the Temple, half a day later, a donation lighter
export function northRecovery() {
  return !!(S.world.vfall?.fall && !S.world.flags.necropolis && BUILDINGS.schapel && X.playerLand?.() === 'north');
}
export function reviveAtTemple(lost) { const kept = X.carriedHome?.(); if (kept) lost = 0;
  const p = G.player; S.gold = Math.max(0, S.gold - lost); p.dead = false; p.deadT = 0; p.act = null; p.glide = false; p.barrel = false; p.boat = false; if (S.world.boat) S.world.boat.on = false; if (p.ride) getDown(true); p.fx = []; G.combatT = 0; G.threat = false; G.lockOn = null;
  for (const e of G.ents) if (e.ai?.tgt === p) { e.ai.tgt = null; e.ai.alertT = 0; if (e.t !== 'npc') e.hostilePC = false; }
  const recoveryHours = 12;
  S.clock += recoveryHours * 60;
  S.stats.deaths = (S.stats.deaths || 0) + 1;
  p.hp = R.maxHp() * .5; p.mp = R.maxMp() * .5; p.st = R.maxSt();
  const wake = X.farWake?.();
  // Run the half-day world update before the destination saves the recovery.
  emit('time', recoveryHours, false);
  if (wake) enterCell(wake.id, wake.at);
  else {
    if (S.world.far?.cur) S.world.far.cur = null;
    enterCell(northRecovery() ? 'in_schapel' : BUILDINGS.temple ? 'in_temple' : 'vale');
  }
  X.toast?.(wake ? wake.toast : kept ? 'You wake up in the temple. Two people from the meeting carried you here, and have gone home again. Nothing is missing.' : `You wake up in the temple. ${lost} coin has gone to the Four.`); emit('revived'); R.save();
}
export function refreshPlants() {
  for (const ch of chunks) if (ch.built) for (const pl of ch.plants) if (pl.mesh) pl.mesh.visible = !X.picked(pl.id);
  for (const o of G.cell?.objs || []) if (o.kind === 'plant' && o.plant?.mesh) o.plant.mesh.visible = !X.picked(o.id);
}

import { usesGiltGuard } from './gilt-guard.js';
import { reactNow } from './react.js';
import { trail, trailTidy } from './trails.js';
import { strokeOf } from './swing.js';

// ---------- one frame ----------
// how far a head would have to turn to face something close by (0 if it is behind, or too far to care about)
const lookAt = (e, t, far) => { const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz); if (d > far || d < .4) return 0; let a = Math.atan2(dx, dz) - e.yaw; while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return Math.abs(a) > 1.9 ? 0 : a; };
const glance = e => { const ph = e.x * 1.3 + e.z * .7; return Math.sin(G.time * .45 + ph) * Math.max(0, Math.sin(G.time * .13 + ph * 2)) * .75; };      // standing about, people look around now and then
let tA = 0, tB = 0, tSave = 60, tSmoke = 0, tFire = 0, tWind = 2;
// how far up a rider sits: the top of the animal's back, in the rider's own measure
const rideLift = p => { const q = p.ride.model; return q?.seat ? (q.body.position.y + q.seat) * q.root.scale.y / p.model.root.scale.y - .56 : .36; };
function animEnt(e, dt) {
  const m = e.model, st = e.ast || (e.ast = {}), p = G.player; st.speed = e.an.speed; st.dead = e.dead ? Math.min(1, e.deadT / .55) : 0; st.act = e.act ? { name: e.act.name, u: Math.min(1, e.act.t / e.act.dur), c: S.opts?.newAnim === false ? null : e.act.clip, hk: e.act.hk, dir: e.act.dir, h: e.act.hitU > 1 ? .55 : e.act.hitU, k: e.act.heavy ? 1.45 : e.act.lunge ? 1.25 : 1, upper: e.act.upper } : null; st.hurt = e.hurt;
  if (e === p) { st.work = G.busk ? 'fiddle' : G.fishing ? 'angle' : p.gesture ? p.gesture.name : null; st.sit = !!p.seat; st.sneak = p.sneak; st.block = p.blocking; st.air = !p.grounded && !p.swim; st.swim = p.swim; st.dive = p.diveD || 0; st.diveV = p.diveV || 0; st.climb = !!p.wc; st.boat = !!p.boat && !G.fishing; if (p.wc) st.air = false; st.aim = p.aim || 0; st.push = !!p.pushing && !p.act; st.mood = null; st.ride = p.ride ? rideLift(p) : 0; if (p.ride) st.air = false; st.glide = !!p.glide; if (p.glide) st.air = false; const t = G.lockOn || G.focus?.ent || G.focus?.ob; st.look = t && t !== p && !G.menu ? lookAt(p, t, 9) : 0; if (!st.look && p.an.speed < .1 && !p.act && !p.swim) st.look = glance(p); }
  else { const busy = e.ai.tgt || e.goal || e.ai.alertT > 0 || e.dead; st.talk = e.talking; st.work = e.bear || (busy ? null : e.pose?.act && e.pose.act !== 'sit' ? e.pose.act : e.work || null); st.sit = !busy && e.pose?.act === 'sit'; st.sleep = e.asleep && !e.dead; st.bedY = .52; st.graze = e.ai.graze && !e.ai.tgt; st.air = !!e.fly; st.aim = e.act?.name === 'shoot' ? 1 : 0; st.mood = e.yielded ? 'hurt' : e.ai.tgt ? 'angry' : null; if (e.sea) X.seaBody?.(e, st);      // the people of the lower town (drowned.js)
    st.look = m.kind !== 'human' || busy || e.asleep ? 0 : e.sees || e.talking ? lookAt(e, p, 7) : !st.work && !st.sit && e.an.speed < .1 ? glance(e) : 0;
    if ((st.work === 'sing' || st.work === 'fiddle') && Math.random() < dt * 1.5 && dist(e, p) < 40) { V.note(e.x, e.y + 2, e.z); if (st.work === 'sing' && Math.random() < .3) X.sfx?.('sing'); } }
  st.hurtA = e.hurtA || 0; const rx = S.opts?.newAnim === false ? null : reactNow(e, dt);
  if (rx && !st.act) st.act = { name: 'react', u: rx.u, c: rx.c, hk: null, h: null, k: 1, upper: e.an.speed > .6 };
  else if (e.follow) { const f = e.follow; f.t += dt; if (f.t >= f.dur || e.aim > 0 || (e.act && e.act.name !== 'loose') || e.dead || S.opts?.newAnim === false) e.follow = null; else st.act = { name: 'loose', u: f.t / f.dur, c: f.c, hk: null, h: null, k: 1, upper: e.an.speed > .3 }; }      // the arrow is long gone; the archer is still coming down from it
  // Build 16.46: a blow, or the way he carries or holds what is in his hand (swing.js)
  { const busyBody = st.swim || st.ride || st.sit || st.sleep || st.dead || st.work || st.push || st.glide || e.barrel; st.fight = busyBody || m.kind !== 'human' ? null : strokeOf(e, st.fightO || (st.fightO = {})); st.hold = busyBody || m.kind !== 'human' || (st.act && !st.fight) || (st.talk && e !== p) ? null : st.block ? (e === p && S.opts?.fp ? 'e' : 'b') : e === p && S.opts?.fp ? (m.mounts?.weapon || G.combatT > 0 || p.readyT > 0 ? 'f' : 'c') : (e === p ? G.combatT > 0 || p.readyT > 0 : e.ai.tgt && !e.yielded) ? 'r' : 'c'; st.back = e === p && S.opts?.fp ? 'f' : 'r'; }
  st.giltGuard = e !== p && !rx && usesGiltGuard(e, S.opts?.newAnim !== false);
  if (e === p && m.creation) {
    const mount = p.ride?.model;
    st.mountSurface = mount?.kind === 'quad' ? (mount.body.position.y + (mount.seat ?? .96 * mount.d.g)) * mount.root.scale.y : null;
    st.seatSurface = p.seat ? p.seat.y - p.y + (p.seat.name === 'Stool' ? .48 : p.seat.name === 'Bench' ? .50 : .49) : null;
  }
  if (m.kind === 'human') animate(m, dt, st); else { animateBeast(m, dt, st); const dz = e.dz = (e.dz || 0) + ((e.stun > 0 && !e.dead && !(e.frozenT > 0) ? Math.min(1, e.stun * 2) : 0) - (e.dz || 0)) * Math.min(1, dt * 9); if (dz > .002) { m.root.rotation.z = Math.sin(G.time * 5.3 + e.x) * .085 * dz; m.root.rotation.x = (.05 + Math.sin(G.time * 3.7 + e.z) * .05) * dz; } else if (m.root.rotation.z || m.root.rotation.x) m.root.rotation.z = m.root.rotation.x = 0; }      // a dazed beast sways on its feet
  m.root.position.set(e.x, e.y + (e.fly ? 2.4 : 0), e.z); m.root.rotation.y = e.yaw; if (e.act || e.trl) { trail(e, dt); e.trl = !!e.act || X.trailTest.live.has(e); }
  if (e.flashT > 0) { e.flashT -= dt; flash(m, e.flashT > 0 ? .5 : 0); } e.hurt = Math.max(0, e.hurt - dt * 3.5);
  const gy = e === p && (p.swim || p.boat) ? -50 : G.cell.hgt(e.x, e.z); e.shadow.position.set(e.x, gy + .06, e.z); lean(e); const s = (e.r || .4) * 3.1 * (e.dead ? 1.4 : 1); e.shadow.scale.set(s, 1, s);
}
function updateCamera(dt) {
  const p = G.player, I = G.input, c = G.cell, cam = G.cam; const ls = [.6, 1, 1.5][S.opts?.look ?? 1]; G.camYaw -= I.camDX * .0055 * ls; G.lookT = (G.lookT || 0) + Math.abs(I.camDX) * .0055 * ls; G.camPitch = clamp(G.camPitch + I.camDY * .0042 * ls * (S.opts?.invY ? -1 : 1), X.fpPitch?.() ? -1.35 : c.dungeon ? .3 : -.3, X.fpPitch?.() ? 1.35 : 1.3); I.camDX = I.camDY = 0; G.camDist = clamp(G.camDist * (1 + (I.zoom || 0) * .12), 2.2, c.outdoor ? 12 : 15); I.zoom = 0;
  X.bowFrame?.(dt); if (X.camMode?.(dt, cam)) { U.uCamPos.value.copy(cam.position); U.uSee.value.set(cam.position.x, cam.position.y, cam.position.z, 0); X.cutCam?.(cam); return; }
  const ak = X.aimK?.(dt) || 0, fk = X.fightView?.(dt) || 0, [fvx, fvz] = X.fightAt?.() || [0, 0];      // a foe close ahead: the view lifts, and looks between the two of you (melee.js)
  const t = G.lockOn; if (t) { if (!C.canAim(p, t, 34)) G.lockOn = null; else G.camYaw += angDiff(G.camYaw, Math.atan2(p.x - t.x, p.z - t.z) + (X.fightSide?.(t) || 0)) * (1 - Math.exp(-4.5 * dt)); }
  const ca = X.camAt?.(); if (ca) { camT.x = damp(camT.x, ca.x, 9, dt); camT.z = damp(camT.z, ca.z, 9, dt); camT.y = damp(camT.y, ca.y, 9, dt); } else { camT.x = damp(camT.x, p.x + fvx, 16, dt); camT.z = damp(camT.z, p.z + fvz, 16, dt); camT.y = damp(camT.y, p.y - fk * .25 + (p.sneak ? 1.2 : 1.55) * p.model.L.h + (p.swim ? .5 - 1.2 * Math.min(1, (p.diveD || 0) / 1.2) : p.ride ? .45 : p.glide ? .45 : 0), 10, dt); }
  const pit = G.camPitch + Math.max(0, (X.fightPitch?.() ?? .54) - G.camPitch) * fk, cp = Math.cos(pit), dx = Math.sin(G.camYaw) * cp, dy = Math.sin(pit), dz = Math.cos(G.camYaw) * cp; let d = G.camDist + (4.1 - G.camDist) * ak;      // Build 12.3: further back while aiming, so the archer and the bow both read
  let lift = 0, wall = false;       // outdoors a wall behind you pulls the view in, and lifts it so your own head is not all you see; underground the view stays high, over the walls
  if (c.outdoor || c.far || c.makers) { for (let s = 1.7; s < d; s += .5) if (c.col.blocked(camT.x, camT.z, camT.x + dx * s, camT.z + dz * s)) { d = Math.max(1.5, s - .9); wall = true; break; } if (p.swim && p.diveD > .85 && X.seaDist) d = X.seaDist(c, camT, dx, dz, d); camD = d < camD ? d : damp(camD, d, 5, dt); d = camD; if (d < 2.8) lift = (2.8 - d) * .65 * (1 - ak); }
  const sx = Math.cos(G.camYaw) * 1.3 * ak, sz = -Math.sin(G.camYaw) * 1.3 * ak; let cx = camT.x + dx * d + sx, cy = camT.y + dy * d + lift + .3 * ak, cz = camT.z + dz * d + sz; if (c.outdoor || c.far || c.makers) { const gy = c.hgt(cx, cz) + .45; if (cy < gy) cy = gy; if (c.water != null) cy = X.seaCam ? X.seaCam(c, p, cy, gy) : Math.max(cy, c.water + .3); }
  cam.position.set(cx, cy, cz); if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt * 2.6); const k = G.shake * G.shake * .2; cam.position.x += (Math.random() - .5) * k; cam.position.y += (Math.random() - .5) * k; cam.position.z += (Math.random() - .5) * k; }      // a jolt when you are hit hard
  { const f = (G.fov0 || 52) + (p.ride ? clamp((p.an.speed - 6.5) / 3.5, 0, 1) * 7 : 0) - ak * (4 + (p.aim || 0) * 7); const nr = wall ? clamp(d * .42, .2, 1) : .2; if (Math.abs(cam.near - nr) > .01) { cam.near = nr; cam.updateProjectionMatrix(); } if (Math.abs(cam.fov - f) > .05) { cam.fov = damp(cam.fov, f, 3, dt); cam.updateProjectionMatrix(); } }      // the view opens out at a gallop. With a wall close behind the view, whatever sticks out of that wall (a sill, a step, a sign) is not drawn across it
  cam.lookAt(camT.x + sx, camT.y + .3 * ak, camT.z + sz); U.uCamPos.value.copy(cam.position); U.uSee.value.set(camT.x, camT.y - .3, camT.z, c.dungeon ? 1.7 : X.seeThru?.(p) || (c.outdoor || c.far ? -1.2 : 0)); X.cutCam?.(cam);
}
function updateLights(dt) {
  clearLights(); const p = G.player, c = G.cell, L = [], fl = .92 + Math.sin(G.time * 11) * .05 + Math.sin(G.time * 23.7) * .04;
  if (S.eq.light || R.hasFxP('light')) addLight(p.x, p.y + 1.8, p.z, 12.5, 1.0 * fl, .8 * fl, .45 * fl); else if (R.fxP('light') > 0) addLight(p.x, p.y + 1.7, p.z, 9.5, .74, .78, .62);      // a cloak with some of the daylight in it
  for (const f of c.fires) { const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < 36) L.push([d, f.x, f.y + .4, f.z, 10, f.c || [1, .62, .28]]); }
  for (const f of c.glows || []) { if (f.dusk && !(env.night > .25)) continue; const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < 26) L.push([d + 4, f.x, f.y + .3, f.z, f.r || 6, f.c]); }      // candles, tanks and the like: they shine a little, and nobody is warmed or seen by them
  if (c.outdoor) { const n = env.night; for (const q of c.lamps) { const lit = !S.world.lampsOut[q.id]; q.flame.visible = lit && n > .15; if (!lit || n < .25) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 32) L.push([d + 3, q.x, q.y, q.z, 9.5, [.95 * n, .78 * n, .45 * n]]); } }
  if (c.quayLamps && env.night > .12) {
    const n = (env.night - .12) / .88;
    for (const q of c.quayLamps) if (q.on) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < 14) {
        const gain = n * (q.strength ?? 1);
        L.push([d+3, q.x, q.y, q.z, 5.8, [.83*gain, .46*gain, .18*gain]]);
      }
    }
  }
  L.sort((a, b) => a[0] - b[0]); for (const l of L.slice(0, 7)) addLight(l[1], l[2], l[3], l[4], l[5][0] * fl, l[5][1] * fl, l[5][2] * fl);
  if (c.outdoor && env.rain > .05) for (let i = 0; i < 2; i++) if (Math.random() < env.rain) { const x = p.x + (Math.random() - .5) * 18, z = p.z + (Math.random() - .5) * 18, y = c.hgt(x, z); if (y > (c.water || -99)) V.drip(x, y, z); }
  X.rain?.((env.rain || 0) * (c.outdoor ? 1 : .3));
  if (c.outdoor && !G.under) { tWind -= dt; if (tWind <= 0) { tWind = 1.4 + Math.random() * 3.2; const a = Math.random() * TAU, r = 7 + Math.random() * 20; V.wind(p.x + Math.sin(a) * r - 4, p.y + 1.5 + Math.random() * 5, p.z + Math.cos(a) * r - 3); if (Math.random() < .5) V.leaf(p.x + Math.sin(a) * r * .6, p.y + 4, p.z + Math.cos(a) * r * .6); } }
  if (c.outdoor && !G.under && env.night > .7 && !(env.rain > .1) && Math.random() < dt * 8) { const a = Math.random() * TAU, r = 2 + Math.random() * 12, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, y = c.hgt(x, z); if (y > (c.water ?? -99) + .2 && Math.hypot(x, z) > 58 && landOf(x, z) !== 'east') V.firefly(x, y + .4 + Math.random() * 1.3, z); }      // fireflies over the fields at night
  if (c.outdoor && c.water != null && Math.random() < dt * .6) { const a = Math.random() * TAU, r = 8 + Math.random() * 24, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (c.hgt(x, z) < c.water - 1.2) V.splash(x, c.water, z, 2); }      // fish rising
  tSmoke -= dt; if (tSmoke <= 0) { tSmoke = .55; for (const e of c.emit) if (Math.hypot(e.x - p.x, e.z - p.z) < 110 && !X.coldHearth?.(e)) V.smoke(e.x, e.y, e.z); }
  tFire -= dt; if (tFire <= 0) { tFire = .09; for (const f of c.fires) if (!f.day && Math.hypot(f.x - p.x, f.z - p.z) < 30) V.fire(f.x, f.y, f.z, .5, f.c); if (S.eq.light === 'torch' && p.model.mounts.off) V.fire(p.x + Math.sin(p.yaw + 1.2) * .35, p.y + 1.55 * p.model.L.h, p.z + Math.cos(p.yaw + 1.2) * .35, .3); }
}
export function update(dt) {
  const p = G.player, c = G.cell; if (!p || !c) return; let sdt = dt; if (G.hitStop > 0) { G.hitStop -= dt; sdt = dt * .06; }
  G.time += dt; U.uTime.value += dt; S.clock += sdt * .5; G.combatT = Math.max(0, (G.combatT || 0) - dt);
  updatePlayer(sdt); gliderFrame(p); if (c.boat) boatFrame(sdt); thingFrame(sdt); if (!p.dead && !G.crow && !G.cut) C.playerCombat(sdt);
  for (const e of G.ents) { e.far = e !== p && Math.hypot(e.x - p.x, e.z - p.z) > (G.quality ? 190 : 120); if (e !== p && !e.dead && !e.far) C.updateAI(e, G.slowT > 0 && e.team !== 'summon' && !e.follower ? sdt * .15 : sdt); if (e.dead) e.deadT = (e.deadT || 0) + sdt; else { if (e.follower && !e.ai.tgt && e.hp < e.hpMax) e.hp = Math.min(e.hpMax, e.hp + sdt * 2.5); const harm = R.tickFx(e, sdt); if (harm > 0) C.damage(e === p ? null : (e.lastBy && !e.lastBy.gone ? e.lastBy : null), e, harm, { el: 'dot', dot: true }); } if (e !== p && !e.dead) e.y = c.hgt(e.x, e.z); }
  for (const e of G.ents.slice()) if (e.remove) removeEnt(e);
  // keep bodies out of each other
  const E = G.ents; for (let i = 0; i < E.length; i++) { const a = E[i]; if (a.dead || a.asleep || a.ridden) continue; for (let j = i + 1; j < E.length; j++) { const b = E[j]; if (b.dead || b.asleep || b.ridden) continue; const dx = b.x - a.x, dz = b.z - a.z, m = a.r + b.r; if (dx > m || dx < -m || dz > m || dz < -m) continue; const d = Math.hypot(dx, dz); if (d < m && d > 1e-4) { const k = (m - d) / d * .5, wa = a === p ? .35 : .65, wb = b === p ? .35 : .65; a.x -= dx * k * wa; a.z -= dz * k * wa; b.x += dx * k * wb; b.z += dz * k * wb;
      // A crowd can push a fighter through a corridor wall after movement
      // has resolved. Keep both attack origins on the walkable side.
      if (c.dungeon) {
        c.col.resolve(a, a.r, a.y);
        c.col.resolve(b, b.r, b.y);
      }
    }
  } }
  rideFrame(sdt);
  C.updateShots(sdt); X.fxTick?.(sdt); X.dressTick?.(); X.beastTick?.(); X.deepTick?.(); X.streetTick?.(); for (const e of G.ents) { const v = !e.far; if (e.model.root.visible !== v) e.model.root.visible = e.shadow.visible = v; if (v) animEnt(e, sdt); } trailTidy();
  tA -= dt; if (tA <= 0) { tA = .2; let det = false, near = false, aw = 0; for (const e of G.ents) { if (e === p || e.dead || e.team === 'summon') continue; const d = dist(e, p); if (d > 42) { e.sees = false; continue; } if (e.t === 'npc' || (e.def.ai !== 'farm' && e.def.ai !== 'timid')) near = near || d < 22; e.sees = !e.asleep && C.perceives(e, p); if (e.sees && (e.t === 'npc' || C.hostile(e, p) || e.hostilePC)) det = true; if (e.sees) aw = Math.max(aw, e.hostilePC || e.ai?.tgt === p || e.alarm > 0 || C.hostile(e, p) ? 2 : 1); } G.detected = det; G.aware = aw; G.threat = G.ents.some(e => e !== p && !e.dead && e.ai?.tgt === p && e.team !== 'summon' && (e.hostilePC || C.hostile(e, p)) && dist(e, p) < 26); if (p.sneak && near && !det && p.an.speed > .3) R.gain('sneak', .28); if (G.cell.outdoor) for (const k of ['halwick', 'hollin', 'graveyard', 'mill', 'tower', 'raid', 'ossuary', 'folly', 'dock', 'stones', 'varr', 'grael', 'sallow', 'shrine', 'wolfden', 'hollowoak', 'mines', 'islet', 'beastgraves', 'northgate', 'salt', 'gullsend', 'bramble', 'cragwick', 'lighthouse', 'fortkell', 'fortgrim', 'blackwater', 'shellhome', 'sealrock', 'gullisle', 'shoals', 'mourne', 'lifthead', 'dustwell', 'ironwater', 'deepcut', 'redmesa', 'hollow', 'crater', 'landing', 'stockade', 'itzala', 'moontemple', 'apes', 'sunshrine', 'throne', 'ashcircle', 'cragholm', 'lastember', 'deepforge', 'hydrashore', 'titanseat']) { const s = c.spots[k] || (k === 'halwick' ? { x: 0, z: 0 } : null); if (s && !S.world.found[k] && Math.hypot(s.x - p.x, s.z - p.z) < (k === 'halwick' ? 60 : 34)) { S.world.found[k] = 1; emit('found', k); X.found?.(k); } } }
  updateFocus();
  tB -= dt; if (tB <= 0) { tB = 1.2; updateSpawns(); updateSchedules(); }
  tidyDisplay(c,dt,owned,C.perceives);
  tickChest(c,p,dt); updateCamera(dt); pointDisplay(); if (c.outdoor) { const ca = X.camAt?.() || p; updateChunks(c, ca.x, ca.z); updateGrass(ca.x, ca.z); } updateEnv(dt, G.cam, c); if (R.hasFxP('nightEye')) { U.uSunCol.value.lerp(_ne1, .6 * env.night); U.uShade.value.lerp(_ne2, .6 * env.night); } X.afterEnv?.(dt, c); charLight(G.cam); updateLights(dt); G.fx.update(dt); X.ambient?.(dt, env.night > .6, c.outdoor); X.music?.(G.threat || G.combatT > 2 ? 'fight' : c.dungeon ? 'deep' : !c.outdoor ? 'inside' : env.night > .6 ? 'night' : p.x * p.x + p.z * p.z < 2500 ? 'town' : 'day'); X.musicTick?.(dt, env.night);
  tSave -= dt; if (tSave <= 0) { tSave = 45; if (!(G.combatT > 0) && !p.dead) R.save(); }
  X.hud?.(dt);
}
export const render = () => {
  // Keep the target visible in a close shot, then restore the actor for the next frame.
  const root = (clearCloseView() || (G.menu === 'talk' && hideTalkListener)) && G.player?.model.root;
  const visible = root && root.visible;
  if (root) root.visible = false;
  X.lume?.(); try { G.renderer.render(G.scene, G.cam); }
  finally { if (root) root.visible = visible; }
  if (G.snap) { const f = G.snap; G.snap = null; f(); } };      // the picture box takes its picture straight after a frame is drawn
const _ne1 = new THREE.Color(.82, .95, 1), _ne2 = new THREE.Color(.5, .62, .78);
// a view over your shoulder for talking, so both of you are in frame (the world is paused while you talk)
let hideTalkListener = false;
export function talkCam(e) {
  hideTalkListener = false;
  const p = G.player, c = G.cell, cam = G.cam, dx = e.x - p.x, dz = e.z - p.z;
  const distance = Math.hypot(dx, dz), ux = distance > .001 ? dx / distance : Math.sin(p.yaw), uz = distance > .001 ? dz / distance : Math.cos(p.yaw);
  const eyePoint = actor => {
    const m = actor.model, sculpt = m.creation;
    if (sculpt) return m.B.head.localToWorld(new THREE.Vector3(0, sculpt.eyeY - sculpt.headY, sculpt.eyes[0].z));
    if (m.B?.head && m.kind === 'human') return m.B.head.localToWorld(new THREE.Vector3(0, .20, .17));
    return new THREE.Vector3(actor.x, actor.y + (actor.h || 1.7) * .84, actor.z);
  };
  const listener = eyePoint(p), speaker = eyePoint(e), aimY = listener.y * .3 + speaker.y * .7;
  const back = Math.max(1.35, 2.3 - distance * .35, Math.abs(listener.y - speaker.y) * .8);
  const side = 1.6 + Math.min(.95, Math.abs(listener.y - speaker.y)) + (p.model.Lk?.creation?.wings ? .4 : 0) + Math.max(0, 1 - cam.aspect) * distance;
  const skin = p.model.root.userData.skin, ray = new THREE.Raycaster();
  p.model.root.updateWorldMatrix(true, true);
  skin?.skeleton.update();
  const position = new THREE.Vector3(), direction = new THREE.Vector3();
  let fallback;
  // A broad crest, a wing or a tall rider can fill an over-the-shoulder shot.
  // Try oblique views and check a small area around the speaker's face.
  chooseView: for (const offset of [back, 0, -.4 * distance]) for (const sign of [1, -1]) {
    const x = p.x - ux * offset - uz * side * sign, z = p.z - uz * offset + ux * side * sign;
    if (c.col.blocked(p.x, p.z, x, z)) continue;
    position.set(x, Math.max(listener.y + .18, aimY + .18, c.outdoor ? c.hgt(x, z) + .6 : 0), z);
    fallback ??= position.clone();
    if (skin && [-.12, 0, .12].some(across => {
      direction.copy(speaker);
      direction.x += uz * across; direction.z -= ux * across;
      direction.sub(position); ray.far = direction.length() - .08;
      ray.set(position, direction.normalize());
      return ray.intersectObject(skin, false).length > 0;
    })) continue;
    fallback = null;
    break chooseView;
  }
  if (fallback) { position.copy(fallback); hideTalkListener = true; }
  if (position.lengthSq() === 0) {
    // Both sides meet a wall. The player's own eye line is already inside the room.
    cam.position.copy(listener);
    cam.lookAt(speaker);
    hideTalkListener = true;
  } else {
    cam.position.copy(position);
    cam.lookAt(p.x + dx * .64, aimY - .22, p.z + dz * .64);
  }
  U.uCamPos.value.copy(cam.position);
  charLight(cam);
}
// while a panel is open the world holds still, but people go on breathing, blinking and talking
export function pausedFrame(dt) { if (!G.player || !G.cell) return; G.time += dt; U.uTime.value += dt; for (const e of G.ents) if (!e.far && !e.gone) animEnt(e, dt); X.dressTick?.(); X.beastTick?.(); X.deepTick?.(); X.streetTick?.(); G.fx.update(dt); }
// a dry place near a point: out of walls, out of the water
export function safeSpot(x, z) { const c = G.cells.vale, q = { x, z }; for (let i = 0; i < 40 && c.hgt(q.x, q.z) < .5; i++) { const d = Math.hypot(q.x, q.z) || 1; q.x -= q.x / d * 3; q.z -= q.z / d * 3; } c.col.resolve(q, .6); return q; }

// ---------- before the game: the title card, and the mirror you make yourself in ----------
let ttlA = 3.6, ttlFirst = true;
function backdrop(dt, c, x, z) { G.time += dt; U.uTime.value += dt; updateChunks(c, x, z, ttlFirst); ttlFirst = false; updateGrass(x, z); updateEnv(dt, G.cam, c); charLight(G.cam); clearLights(); G.fx.update(dt); U.uCamPos.value.copy(G.cam.position); X.music?.('town'); X.musicTick?.(dt, 0, true); }
export function titleFrame(dt) {
  const c = G.cells.vale, cam = G.cam; if (!c) return; if (S.clock === undefined) S.clock = 9.2 * 60; if (!c.group.parent) G.scene.add(c.group);
  ttlA += dt * .028; const r = 118, x = Math.sin(ttlA) * r, z = Math.cos(ttlA) * r; cam.position.set(x, Math.max(c.hgt(x, z) + 14, 44), z); cam.lookAt(0, 9, 0); backdrop(dt, c, x * .5, z * .5);
}
export function creatorFrame(dt) {
  const p = G.player, c = G.cell, cam = G.cam; if (!p || !c) return; p.an.speed = 0; p.sneak = false; animEnt(p, dt); if (G.maker) { makerFrame(cam, p, dt); backdrop(dt, c, p.x, p.z); return; }
  if(G.portrait&&p.model.creation){
    portraitFrame(cam,p,G.portrait,innerWidth>760)
    backdrop(dt,c,p.x,p.z);return
  }
  const wide = innerWidth > 760, h = p.model.L.h, a = p.yaw + Math.sin(G.time * .4) * .5 + (wide ? -.2 : 0), d = wide ? 3.3 : 4.3, rx = Math.cos(a), rz = -Math.sin(a), off = wide ? .95 : 0;
  cam.position.set(p.x + Math.sin(a) * d + rx * off, p.y + (wide ? 1.35 : 1.2) * h, p.z + Math.cos(a) * d + rz * off); cam.lookAt(p.x + rx * off, p.y + (wide ? 1.0 : -.55) * h, p.z + rz * off); backdrop(dt, c, p.x, p.z);
}
