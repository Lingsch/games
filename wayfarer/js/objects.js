import { handReach } from './reach.js';
import { recordShelfSale, restockShelf } from './shopstock.js';
import {fitStockFruit} from './marketArt.js';
import { gearGeometry, whenGear } from './gearart.js';
import { M } from './toon.js';
import { markOf } from './inscriptions.js';
import { relative, tableSpot, tablePose } from './furniture.js';
// Interactive Object Standards v1. Activate only catalog-backed stock from a
// reviewed runtime subset. Physical display stock is separate from buybacks.
import * as THREE from './three.js';
import { G, S, X, emit } from './core.js';
import { NPCS, npcAlive } from './people.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';

const rooms = { in_store: { anchor:'store', owner:'odda', model:'objects/Odda.glb' } };
const base = new URL('../art/', import.meta.url);

export async function loadRoom(loader, c, original) {
  const spec = rooms[c.id];
  if (spec) {
    try {
      const response = await fetch(new URL('objects/' + c.id + '.objects.json', base));
      if (!response.ok) throw Error('Manifest HTTP ' + response.status);
      const doc = await response.json();
      if (doc.version !== 1 || doc.stage !== 'ready' || doc.space !== 'room' ||
          doc.cell !== c.id || doc.anchor !== spec.anchor || !doc.objects?.length)
        throw Error('Incompatible room manifest');
      const glb = await loader.loadAsync(new URL(spec.model, base).href);
      const nodes = new Map(), ids = new Set();
      for (const entry of doc.objects) {
        const { id, node, item, owner, position_m: pos, actions } = entry;
        const mesh = glb.scene.getObjectByName(node);
        if (!mesh?.isMesh || nodes.has(mesh) || ids.has(id) || !/^[a-z][a-z0-9_]*$/.test(id) ||
            entry.kind !== 'loose' || entry.binding?.mode !== 'new' ||
            !ITEMS[item] || owner !== spec.owner || !NPCS[owner] ||
            !actions.includes('buy') || !actions.includes('steal') ||
            pos.length !== 3 || !pos.every(Number.isFinite)) throw Error('Bad placement ' + id);
        if(item==='f_apple')fitStockFruit(mesh,ids.size);
        ids.add(id);
        // Meshopt recenters geometry. Keep the authored pivot for reach checks.
        const stockId=[doc.cell,doc.anchor,id].join('/');
        nodes.set(mesh, { kind:'display', id:stockId,
          item, owner, mesh, movable:actions.includes('move'), home:pos, origin:mesh.position.clone(), x:pos[0], y:pos[1], z:pos[2], material:entry.material });
      }
      if(c.id==='in_store')whenGear('pear',()=>dressCrates(glb.scene));
      return { ...glb, nodes };
    } catch (error) {
      console.warn('Using original room', c.id, error);
    }
  }
  return loader.loadAsync(new URL(original, base).href);
}

// The pears and oranges are part of the shop's one big mesh. Fold their old triangles away, keeping the buffer's length
// for the fixtures that share it, and stand the HD fruit where they were.
const CRATES = { pear: -1.42, orange: -.962 }, ROWS = [-.82, -1, -1.18];
function dressCrates(scene) {
  scene.updateMatrixWorld(true);
  const spots = [];
  for (const [id, x] of Object.entries(CRATES)) for (let k = 0; k < 8; k++) spots.push(k < 6 ?
    [id, x + (k % 2 ? .094 : -.094), 1.202, ROWS[k >> 1]] : [id, x, 1.35, k === 6 ? -.91 : -1.09]);
  const v = new THREE.Vector3(), inv = scene.matrixWorld.clone().invert();
  let folded = 0;
  scene.traverse(m => {
    if (!m.isMesh || /^apple_/.test(m.name)) return;
    const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, to = inv.clone().multiply(m.matrixWorld);
    const hit = new Int8Array(p.count).fill(-1);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(to);
      if (v.y < 1.19 || v.x < -1.66 || v.x > -.72 || v.z < -1.31 || v.z > -.69) continue;
      hit[i] = spots.findIndex(([, x, y, z]) => ((v.x - x) / .101) ** 2 + ((v.y - y - .104) / .112) ** 2 + ((v.z - z) / .109) ** 2 <= 1 || (v.y > y + .135 && v.y < y + .31 && Math.abs(v.x - x) < .16 && Math.abs(v.z - z) < .13)); }
    for (let t = 0; t < n; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2;
      if (hit[a] < 0 || hit[b] < 0 || hit[c] < 0) continue; folded++;
      if (ix) { ix.setX(t + 1, a); ix.setX(t + 2, a); } else for (const q of [b, c]) p.setXYZ(q, p.getX(a), p.getY(a), p.getZ(a)); }
    if (ix) ix.needsUpdate = true; else p.needsUpdate = true;
  });
  if (!folded) return;
  for (const id in CRATES) { const mine = spots.filter(s => s[0] === id), im = new THREE.InstancedMesh(gearGeometry(id), M.char, mine.length), o = new THREE.Object3D();
    mine.forEach(([, x, y, z], i) => { o.position.set(x, y, z); o.rotation.set((i % 3 - 1) * .07, i * 2.1, (i % 2 ? .06 : -.05)); o.scale.setScalar(1.03); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.name = id + '_crate'; scene.add(im); }
}

// Measured bounds in the shop. Keep the entry, bed and storage clear.
function supported(at, table) {
  if (![at.x,at.y,at.z].every(Number.isFinite) ||
      !Number.isInteger(at.turn) || at.turn < 0 || at.turn >= 12) return false;
  if (table) {
    if (at.surface === 'table') return at.y === table.y &&
      Math.abs(at.x-table.x) <= table.hw-.15 && Math.abs(at.z-table.z) <= table.hd-.15;
    // Clear strip between table and hearth, away from cottage upgrades.
    return at.surface === 'floor' && Math.abs(at.x) <= .7 && at.z >= -1.5 &&
      at.z <= -.5 && at.y >= -.04 && at.y <= .05;
  }
  if (at.surface === 'floor') return Math.abs(at.x) <= 2.65 && at.z >= -.12 &&
    at.z <= 2.9 && !(at.z > 2 && Math.abs(at.x) < 1.24) &&
    at.y >= -.025 && at.y <= .05;
  return !at.surface && onCounter(at); // Includes the original counter saves.
}
function onCounter({x,y,z}) {
  return x >= -.61 && x <= .58 && z >= -1.29 && z <= -.70 &&
    y === 1.098;
}
function chairSpot(c, o, at, live) {
  const {x,y,z,turn} = at;
  if (![x,y,z].every(Number.isFinite) || !Number.isInteger(turn) || turn<0 || turn>=12 ||
      Math.abs(y)>.055 || x < -2 || x > 2.35 || z < -1.6 || z > 1.8 ||
      (z > 1.12 && Math.abs(x)<1.05)) return false;
  // Reserve the entry and both future workshop upgrades. Ignore only this chair.
  const col = o.collider, off = col.off;
  col.off = true;
  try {
    if (c.col.resolve({x,z}, .30)) return false;
  } finally { col.off = off; }
  if (!live) return true;
  if (G.ents.some(e => !e.gone && Math.hypot(e.x-x,e.z-z) < .34+(e.r || .36))) return false;
  return !c.loose.some(o => !o.gone && Math.hypot(o.x-x,o.z-z)<.48);
}
function settleChair(c,o,at) {
  c.col.moveCollider(o.collider,at.x,at.z);
  o.collider.off = false;
  o.x=at.x; o.y=at.y; o.z=at.z; o.turn=at.turn;
  o.yaw=o.baseYaw + at.turn*Math.PI/6;
  pose(o,o);
}
function pose(o, at) {
  if (o.collider) {
    o.mesh.position.set(at.x,at.y,at.z);
    o.mesh.rotation.y = o.baseYaw + at.turn*Math.PI/6;
    o.mesh.updateMatrix();
    return;
  }
  const [x,y,z] = o.home;
  o.mesh.position.set(o.origin.x + at.x-x, o.origin.y + at.y-y, o.origin.z + at.z-z);
  o.mesh.rotation.y = (o.ry || 0) + at.turn * Math.PI / 6;
  // Art preparation freezes room transforms. Refresh only the moved mesh.
  o.mesh.updateMatrix();
}
export function syncDisplay(c) {
  if (S.world.displayPositions && (typeof S.world.displayPositions!=='object' ||
      Array.isArray(S.world.displayPositions))) delete S.world.displayPositions;
  if (c.table) {
    const saved = S.world.flags.ownCottage && S.world.displayPositions || {};
    // Restore the whole group together, including swaps into vacated spots.
    for (const o of c.chairs) o.collider.off = true;
    const t = c.table, at = saved[t.id];
    tablePose(c, at && tableSpot(c,at) ? at : t.home,true);
    for (const o of c.chairs) {
      const pos = saved[o.id];
      settleChair(c,o,pos && chairSpot(c,o,pos,false) ? pos : o.home);
    }
  }
  if (c.tableSurface && !c.display) {
    // Reuse the original pickups and IDs. No generated inventory or quest items.
    c.display = new Map();
    for (const o of c.loose || []) {
      if (![4,5,6].some(i => o.id === c.id+'_i'+i) ||
          !['x_cup','x_plate','f_bread','f_cheese','f_apple','f_ale','x_candle'].includes(o.item)) continue;
      Object.assign(o,{movable:true, home:[o.x,o.y,o.z], origin:o.mesh.position.clone()});
      c.display.set(o.mesh,o);
    }
  }
  c.display?.forEach(o => {
    if (o.kind === 'display') restockShelf(o);
    const saved = S.world.displayPositions?.[o.id];
    const [x,y,z] = o.home;
    const support = c.table ? {...c.table.home,y:.82,hw:.8,hd:.45} : c.tableSurface;
    const valid = o.movable && saved && supported(saved,support);
    const pos = valid ? {x:saved.x,y:saved.y,z:saved.z,turn:saved.turn} : {x,y,z,turn:0};
    if (c.table) o.onTable = valid && saved.surface==='floor' ? null : pos;
    Object.assign(o,pos);
    pose(o,o);
    o.mesh.visible = !S.world.taken?.[o.id];
  });
  if (c.table) {
    for (const o of c.loose) {
      if (o.id===c.id+'_i12' || o.id===c.id+'_i13')
        o.onTable ||= {x:o.x,y:o.y,z:o.z,turn:0};
    }
    tablePose(c,c.table,true);
  }
}

const ray = new THREE.Raycaster();
const cursor = new THREE.Vector2();
let marker;
function stall(c){
  if (!c?.outdoor || !G.player || !c.markets) return;
  for (const m of c.markets.values()) {
    if (!m.root.visible || Math.hypot(G.player.x-m.x,G.player.z-m.z) >= 7) continue;
    // A stall can stream in after entering the Vale, or be revisited on foot.
    if (S.world.sold) {
      for (const o of m.stock.values()) if (!o.mesh.visible) restockShelf(o);
    }
    return m;
  }
}
function nearby(c){
  if(!c?.outdoor || !G.player || !c.frontages) return [];
  return [...c.frontages].filter(s=>Math.hypot(G.player.x-s.x,G.player.z-s.z)<10);
}
export function byOrchard(c) { return !!stall(c) || nearby(c).length>0; }
function aiming() {
  return !!(((G.cell?.display && G.cell.roomAsset?.visible) || byOrchard(G.cell)) && S.opts.art !== false &&
    !G.menu && !G.creator && !G.titleCam && !G.player?.dead && !G.player?.carry);
}
// Travel at the same physical speed on each axis, independent of window size.
export function steerCursor(x, y, dt, center = false) {
  if (!aiming()) return false;
  if (center) cursor.set(0, 0);
  const box = G.renderer.domElement.getBoundingClientRect();
  const speed = Math.min(box.height, box.width) * 1.8 * Math.min(dt, .05);
  cursor.x += x * speed / Math.max(1, box.width);
  cursor.y -= y * speed / Math.max(1, box.height);
  cursor.clampScalar(-1, 1);
  return true;
}
export function moveCursor(e) {
  if (!aiming() || !G.input.precise) return false;
  const cv = G.renderer.domElement, box = cv.getBoundingClientRect();
  if (document.pointerLockElement === cv) {
    cursor.x += 2 * e.movementX / box.width;
    cursor.y -= 2 * e.movementY / box.height;
  } else {
    cursor.set(2 * (e.clientX - box.left) / box.width - 1, 1 - 2 * (e.clientY - box.top) / box.height);
  }
  cursor.clampScalar(-1, 1);
  return true;
}

// Ignore the same walls the room shader cuts away, but stop at shelves,
// rims, other fruit and existing loose pickups. Hidden meshes still raycast.
function surface(skip) {
  const c = G.cell, cam = G.cam;
  cam.updateMatrixWorld();
  if (c.outdoor) {
    const market=stall(c), roots=nearby(c).map(s=>s.inst);
    if(market) roots.push(market.root);
    for(const root of roots) root.updateWorldMatrix(true,true);
    ray.setFromCamera(cursor,cam);
    ray.near=cam.near;
    return ray.intersectObjects(roots,true).find(h=>{
      for(let node=h.object;node;node=node.parent) if(!node.visible) return false;
      return true;
    });
  }
  c.roomAsset.updateWorldMatrix(true, true);
  ray.setFromCamera(cursor, cam);
  ray.near = cam.near;
  const [cx, cz, side, front, back] = c.cutaway;
  const eye = cam.position;
  const targets = [c.roomAsset];
  if (c.chests) for (const chest of c.chests.values()) {
    chest.root.updateWorldMatrix(true,true);
    targets.push(chest.body,...chest.movers);
    if (chest.open && chest.progress===1) targets.push(chest.tray);
  }
  if (c.table) {
    for (const o of [...c.chairs,c.table]) {
      o.mesh.updateWorldMatrix(true,false);
      targets.push(o.mesh);
    }
  }
  if (c.fixtureMesh) targets.push(c.fixtureMesh);
  for (const o of c.loose || []) if (!o.gone && o.mesh?.visible && !(c.table && skip===c.table.mesh && o.onTable)) {
    o.mesh.updateWorldMatrix(true,false);
    targets.push(o.mesh);
  }
  for (const hit of ray.intersectObjects(targets, true)) {
    if (hit.object === skip || !hit.object.visible) continue;
    const { x, y, z } = hit.point;
    if (y > .025 && ((eye.z > cz && z > front) || (eye.z < -cz && z < -back) ||
        (eye.x > cx && x > side) || (eye.x < -cx && x < -side))) continue;
    return hit;
  }
}
function pick() {
  const c = G.cell, hit = surface();
  if (!hit) return;
  if (c.outdoor) {
    for(const s of nearby(c)) for(let node=hit.object;node;node=node.parent){
      const ob=s.targets.get(node);
      if(ob) return ob.plant && X.picked(ob.id) ? undefined : ob;
    }
    return stall(c)?.stock.get(hit.object);
  }
  if (c.chests) for (const s of c.chests.values()) {
    if (hit.object===s.body) return s.ob;
    if (s.movers.includes(hit.object)) return s.open ? s.close : s.ob;
    if (s.rows.has(hit.object)) return s.open && s.progress===1 ? s.rows.get(hit.object) : s.ob;
  }
  if (hit.object === c.table?.mesh) return c.table;
  const seat = c.chairs?.find(o=>o.mesh===hit.object);
  if (seat) return seat;
  if (hit.object === c.fixtureMesh) {
    const index = hit.faceIndex;
    return c.fixtures?.find(f => !f.mesh && index >= f.start && index < f.end)?.ob;
  }
  for (let node=hit.object;node;node=node.parent) {
    const ob=c.display.get(node) || c.loose?.find(o=>o.mesh===node);
    if (ob && !ob.gone && node.visible) return ob;
  }
}
let drag;
export function startMove(pad = false) {
  const padHelp = 'D-pad left or right to rotate. Release RT on green to place. Release LB to cancel.';
  if (!G.input.precise || !aiming()) return false;
  const o = pick();
  if (!drag && o?.collider && fixtureReach(o) && !G.player.act) {
    if (!S.world.flags.ownCottage) X.toast('Buy the cottage before rearranging its furniture.');
    else if (G.player.seat || (o.kind==='seat' && occupied(o))) X.toast('The chair is occupied.');
    else {
      drag = {o,turn:o.turn,cell:G.cell};
      o.collider.off = true;
      X.toast(pad ? padHelp : 'Wheel to rotate. Release on green to place, or release Z to cancel.');
    }
    return true;
  }
  if (!drag && o?.movable && inRange(o) && !G.player.act) {
    drag = {o, turn:o.turn};
    if (o.kind === 'item') X.toast(pad ? padHelp : 'Drag to clear table space or the floor by the hearth. Release Z to return.');
    else X.toast(pad ? padHelp : 'Odda’s apple. Walk to carry, wheel to rotate. Green to place, release Z to return.');
  }
  return true;
}
export function rotateMove(delta) {
  if (!drag) return false;
  drag.turn = (drag.turn + Math.sign(delta)*(drag.o.kind==='table'?3:1) + 12) % 12;
  return true;
}
// The held pose is transient. Keep the last settled position for saves,
// interrupted moves and room transitions.
function carriedPose(turn) {
  const p = G.player, a = G.camYaw;
  return {x:p.x + .31*Math.cos(a) - .48*Math.sin(a),
    z:p.z - .31*Math.sin(a) - .48*Math.cos(a),
    y:p.y + (p.sneak ? .87 : 1.18),turn};
}
function occupied(o) {
  return G.ents.some(e => !e.gone && !e.dead &&
    (e.seat === o || (e !== G.player && Math.hypot(e.x-o.x,e.z-o.z)<.45)));
}
function destination() {
  const {o,turn} = drag;
  if (!aiming() || !G.input.precise || (o.collider ? drag.cell!==G.cell : G.cell.display.get(o.mesh)!==o) ||
      !o.mesh.visible || G.player.act) return;
  const hit = surface(o.mesh);
  const table = G.cell.tableSurface;
  if (!hit || G.cell.display.has(hit.object)) return;
  const {x,y,z} = hit.point;
  if (o.collider) {
    const at = {x,y,z,turn};
    if (hit.object.parent === G.cell.roomAsset && S.world.flags.ownCottage &&
        Math.hypot(G.player.x-x,G.player.z-z) <= o.r+.35 &&
        (o.kind==='table' ? tableSpot(G.cell,at,G.ents) : chairSpot(G.cell,o,at,true))) return at;
    return;
  }
  let at;
  if (table && hit.object === table.mesh && Math.abs(y-table.y) < .002)
    at = {x,y:table.y,z,turn,surface:'table'};
  else if (hit.object.parent === G.cell.roomAsset)
    at = !table && Math.abs(y-1.098) <= .002 ? {x,y:1.098,z,turn} : {x,y,z,turn,surface:'floor'};
  if (!at || !supported(at,table) || !inRange(at, undefined, o)) return;
  if (G.cell.chairs?.some(s=>Math.hypot(x-s.x,z-s.z)<.48)) return;
  if (at.surface === 'floor' && G.ents.some(e => !e.gone && Math.hypot(e.x-x,e.z-z) < (e.r || .35)+.11)) return;
  const near = p => Math.hypot(p.x-x,p.z-z) < (table ? .30 : .22);
  for (const p of G.cell.display.values()) if (p !== o && p.mesh.visible && near(p)) return;
  if (G.cell.loose.some(p => p !== o && !p.gone && near(p))) return;
  return at;
}
export function endMove(drop=false) {
  if (!drag) return;
  const {o} = drag, at = drop && destination();
  if (at) {
    const local = G.cell.table && at.surface==='table' ? relative(G.cell.table,at,true) : null;
    if (G.cell.table && !o.collider) o.onTable = local;
    (S.world.displayPositions ??= {})[o.id] = local || at;
    if (!o.collider) {
      Object.assign(o,at);
      S.world.displayPositions[o.id].movedAt=S.clock;
      X.movedGoods?.(o);
    }
  } else if (drop) X.toast('No clear space in reach. Item returned.');
  if (o.collider) {
    if (o.kind==='table') tablePose(drag.cell,at || o,true);
    else settleChair(drag.cell,o,at || o);
  } else pose(o,o);
  drag = null;
  G.focus = null;
}
// The same physical stock backs the trader's list, precision cursor and ordinary Use.
// A room display can include cottage props, which already have a regular interaction.
export function visibleStock(c) {
  if (!c || S.opts.art === false) return;
  return c.outdoor ? stall(c)?.stock : c.roomAsset?.visible ? c.display : undefined;
}
export function displayReach(o, far = R.hasFxP('farhand')) {
  return o.kind === 'display' && o.mesh?.visible && !S.world.taken[o.id] && inRange(o, far);
}
function inRange(o, far = R.hasFxP('farhand'), load = o) {
  const p = G.player;
  return handReach(o, Math.hypot(p.x-o.x, p.z-o.z, p.y+1.3-o.y),
    o.market ? 1.85 : 1.5, far, ITEMS[load.item]?.wt);
}
// A chair or bed needs the player there. Moving a lid does not mean
// lifting its whole chest. Taking an item uses the weight of the load.
export function fixtureReach(o, far = R.hasFxP('farhand'), scale = 1) {
  if (o.market) return inRange(o, far);
  const d = Math.hypot(G.player.x-o.x, G.player.z-o.z);
  const allowed = far && (o.kind === 'container' || o.kind === 'item' || !!o.container);
  const weight = o.kind === 'item' ? (ITEMS[o.item]?.wt || 0) * (o.n || 1) : 0;
  return handReach(o, d, o.r * (allowed ? 1 : scale), allowed, weight);
}
export function clearCloseView() {
  return G.input.precise && aiming() && !S.opts.fp;
}
export function pointDisplay() {
  if (!G.input.precise || !aiming()) {
    endMove();
    if (marker) marker.hidden = true;
    return;
  }
  if (!marker) {
    marker = document.createElement('div');
    marker.id = 'objectCursor';
    marker.style.cssText = 'position:absolute;width:10px;height:10px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #291c12,0 1px 5px #000;pointer-events:none';
    document.getElementById('hud').appendChild(marker);
  }
  marker.hidden = false;
  marker.style.left = (cursor.x+1)*50 + '%';
  marker.style.top = (1-cursor.y)*50 + '%';
  if (drag) {
    const at = destination();
    const preview = at || carriedPose(drag.turn);
    if (!at && drag.o.collider) preview.y -= .68;
    if (drag.o.kind==='table') tablePose(drag.cell,preview,false);
    else pose(drag.o,preview);
    marker.style.background = at ? '#75ef90' : '#ef6956';
    G.focus = null;
    return;
  }
  const ob = pick();
  marker.style.background = ob ? (G.player.sneak && !S.world.allMine ? '#ef6956' : '#ffce63') : 'transparent';
  G.focus = ob ? { ob, precise:true, tooFar:!ob.movable && !fixtureReach(ob) } : null;
}
function seller(o) {
  if (X.shopClosed?.(NPCS[o.owner]) || S.world.moved?.[o.owner]) return null;
  return G.ents.find(e => e.key === o.owner && e.npc && !e.dead && !e.gone && (!o.market || Math.hypot(o.x-e.x,o.z-e.z)<5) &&
    !e.asleep && !e.hostilePC && npcAlive(o.owner));
}
export function displayInfo(o) {
  const d = ITEMS[o.item], owner = NPCS[o.owner], red = !!G.player.sneak && !S.world.allMine;
  const verb = !inRange(o) ? 'Move closer' : S.world.allMine ? 'Take' : red ? 'Steal' :
    X.shopClosed?.(owner) ? 'Shop is shut' : !seller(o) ? 'Seller unavailable' :
    'Buy · ' + R.buyPrice(d, owner) + ' coin';
  const hours = o.market && o.owner === 'dunstan' && npcAlive(o.owner) && !S.world.moved?.[o.owner] &&
    ({ f_apple:'8 to noon', f_fish:'noon to 3 pm', g_spice:'3 to 6 pm' })[o.item];
  const sub = hours && verb === 'Seller unavailable' ? owner.name + ' · ' + hours : owner.name + ' · ' + d.wt + ' wt';
  return { name:d.name, verb, red, sub, val:d.val };
}
export function stockOnDisplay(e) {
  if (S.world.allMine || X.shopClosed?.(e.npc)) return [];
  const stock = visibleStock(G.cell);
  if (!stock) return [];
  return [...stock.values()].filter(o => o.kind === 'display' && o.mesh.visible &&
    !S.world.taken[o.id] && seller(o) === e);
}
export function transferDisplay(o, merchant, stolen = false) {
  const c=G.cell;
  const active=o.market ? stall(c)?.stock.get(o.mesh)===o :
    c?.display?.get(o.mesh)===o && c.roomAsset?.visible;
  if (!active || !o.mesh.visible || S.opts.art===false || S.world.taken[o.id]) return false;
  const d = ITEMS[o.item];
  // The deed covers display stock as well as loose items, even with no clerk nearby.
  const free = !!S.world.allMine;
  if (free) stolen = false;
  if (!free && !stolen) {
    if (!merchant || merchant !== seller(o)) return false;
    const price = R.buyPrice(d, merchant.npc);
    if (S.gold < price) { X.toast('Not enough coin.', 'warn'); return false; }
    X.payDisplay(merchant, price);
    recordShelfSale(o.id);
  }
  if (S.world.displayPositions) delete S.world.displayPositions[o.id];
  S.world.taken[o.id] = 1;
  o.mesh.visible = false;
  G.focus = null;
  R.addItem(o.item, 1, stolen && o);
  if (!stolen && !free) R.gain('merc', .3 + R.buyPrice(d, merchant.npc) / 60);
  X.sfx?.(stolen || free ? 'pick' : 'coin');
  X.toast?.(d.name, 'loot');
  emit('take', o.item);
  return true;
}
export function useDisplay(commit) {
  if (!G.input.precise) {
    const o = G.focus?.ob;
    if (o?.kind !== 'display' || G.player.carry) return false;
    if (aiming() && !G.player.act && displayReach(o)) takeDisplay(o, commit);
    return true;
  }
  if (!aiming()) return false;
  if (drag) {
    const door = G.cell.exit, p = G.player;
    if (door && Math.hypot(p.x-door.x,p.z-door.z) < 1.15) {
      const stock = drag.o.kind === 'display', chair = !!drag.o.collider;
      endMove();
      if (chair) X.toast('Furniture stays in the cottage.');
      else if (!stock) X.toast('Item returned. Take it first to carry it outside.');
      else X.toast(S.world.allMine ? 'Item returned. Take it before leaving.' : 'Item returned. Buy it or take it while sneaking before leaving.', 'warn');
    }
    return true;
  }
  const o = G.focus?.ob;
  if (!o || pick() !== o || G.player.act) return true;
  if (o.kind==='table') return true;
  if (!o.movable && !o.market) return !fixtureReach(o);
  if (!inRange(o)) return true;
  if (o.kind === 'item') return false; // Original pickup, ownership and crime handling.
  if (o.kind !== 'display') return true;
  return takeDisplay(o, commit);
}
function takeDisplay(o, commit) {
  const stolen = !!G.player.sneak && !S.world.allMine, merchant = seller(o);
  if (!S.world.allMine && !stolen && !merchant) {
    const { sub, verb } = displayInfo(o);
    X.toast?.(sub + ' · ' + verb + '.');
    return true;
  }
  if (transferDisplay(o, merchant, stolen)) {
    G.player.act = { name:'pickup', t:0, dur:.32, hitU:2 };
    if (stolen) commit('theft', ITEMS[o.item].val,undefined,undefined,o);
  }
  return true;
}

// Resolve a fresh hit before opening a read-only view, just as for pickup.
export function inspectTarget() {
  if (!G.input.precise || !aiming() || drag || G.player.act) return;
  const o=pick(), c=G.cell;
  if (!o || (o.movable ? !inRange(o) : !fixtureReach(o))) return;
  if(o.sill) return {source:o.source,name:o.name};
  if (o.kind==='contents') {
    const s=c.chests?.get(o.container);
    if (!s?.open || s.progress!==1 || !o.row[1]) return;
    return {source:o.source,name:ITEMS[o.row[0]].name};
  }
  const chest=c.chests?.get(o.container || o);
  if (chest) return {source:chest.root,chest,name:chest.ob.name};
  if (o.mesh) return {source:o.mesh,mark:markOf(c,o),name:o.item ? ITEMS[o.item].name : o.name};
  const range=c.fixtures?.find(f=>f.ob===o);
  if (range) return {source:c.fixtureMesh,range,name:o.name};
}

// Restore the original instance, never create another pickup. Table coordinates
// follow the current cottage layout even if the cup was left on the floor.
function returnPlace(c,o) {
  const [x,y,z]=o.home,local={x,y,z,turn:0,surface:'table'};
  const dest=c.table ? relative(c.table,local) : local;
  // The fruit pyramid has overlapping horizontal footprints by design.
  // Unmoved stock is part of the support, not an obstruction.
  const blocks=q=>q!==o && !q.gone && q.mesh?.visible &&
    !(o.kind==="display" && q.kind==="display" && !S.world.displayPositions[q.id]) &&
    Math.abs(q.y-dest.y)<.22 && Math.hypot(q.x-dest.x,q.z-dest.z)<.18;
  if ([...c.display.values()].some(blocks) || c.loose?.some(blocks)) return;
  return {dest,local};
}
function putBack(c,o,place) {
  const {x,y,z,turn}=place.dest;
  Object.assign(o,{x,y,z,turn});
  if (c.table) o.onTable=place.local;
  pose(o,o);
  delete S.world.displayPositions[o.id];
  G.focus=null;
}
export function canReturn(o) {
  return !!(o?.movable && !o.gone && o.mesh.visible && !S.world.taken[o.id] &&
    S.world.displayPositions?.[o.id] && G.cell.display?.get(o.mesh)===o);
}
export function returnTarget() {
  if (drag || !aiming() || !G.input.precise || G.player.act) return;
  const o=pick();
  if (!canReturn(o) || !inRange(o)) return;
  const place=returnPlace(G.cell,o);
  if (!place) return X.toast('There’s something in the way.');
  if (!inRange(place.dest, undefined, o)) return X.toast('Move closer to its original place.');
  putBack(G.cell,o,place);
  X.toast(ITEMS[o.item].name+' returned.');
  X.sfx?.('pick');
}

// Check at most once per second of active play. An owner can notice their own
// displaced goods without knowing who moved them. No crime for handling alone.
export function tidyDisplay(c,dt,owned,perceives) {
  if (!c?.display?.size || !c.roomAsset?.visible || S.opts.art===false ||
      !S.world.displayPositions || drag || G.menu) return;
  c.tidyIn=(c.tidyIn||0)-dt;
  if (c.tidyIn>0) return;
  c.tidyIn=1;
  for (const o of c.display.values()) {
    if (!canReturn(o) || !o.owner || !owned(o)) continue;
    const saved=S.world.displayPositions[o.id];
    if (!Number.isFinite(saved.movedAt) || S.clock<saved.movedAt) {
      saved.movedAt=S.clock;
      continue;
    }
    if (S.clock-saved.movedAt<15) continue;
    const e=seller(o);
    if (!e || e.talking || e.alarm>0 || e.ai?.tgt || e.goal || e.act ||
        !perceives(e,o)) continue;
    const place=returnPlace(c,o);
    if (!place) continue;
    const d=Math.hypot(e.x-o.x,e.z-o.z), dest=place.dest;
    if (d>1.8 || Math.hypot(e.x-dest.x,e.z-dest.z)>1.8) {
      // Walk only if both the item and its vacant spot can be reached together.
      if (d<=6 && Math.hypot(o.x-dest.x,o.z-dest.z)<3.2 && e.ai &&
          !e.pose?.act && !e.pose?.patrol && !e.ai.retrieve && !(e.ai.retryAt>S.clock))
        e.ai.retrieve={o,until:S.clock+6,left:6};
      continue;
    }
    if(e.ai) delete e.ai.retrieve;
    e.yaw=Math.atan2(o.x-e.x,o.z-e.z);
    putBack(c,o,place);
    X.toast(e.npc.name+' put the '+ITEMS[o.item].name.toLowerCase()+' back.');
    return;
  }
}

// A short diversion from idle movement. Never reserve an item or change
// inventory while walking. tidyDisplay rechecks ownership and both distances.
export function approachGoods(e,dt,spd,C,owned) {
  const a=e.ai, job=a.retrieve;
  if (!job) return false;
  const {o}=job;
  if (drag || G.menu || e.talking || e.alarm>0 || e.act || a.tgt || e.pose?.act ||
      !G.cell.roomAsset?.visible || S.opts.art===false || !canReturn(o) ||
      seller(o)!==e || !owned(o) || !C.perceives(e,o)) {
    delete a.retrieve;
    return false;
  }
  const place=returnPlace(G.cell,o);
  if (!place || (job.left-=dt)<=0 || S.clock>job.until) {
    delete a.retrieve;
    a.retryAt=S.clock+10;
    return false;
  }
  const b=place.dest;
  if (Math.max(Math.hypot(e.x-o.x,e.z-o.z),Math.hypot(e.x-b.x,e.z-b.z))<=1.8) {
    e.an.speed=0;
    G.cell.tidyIn=0;
  } else C.moveToward(e,(o.x+b.x)/2,(o.z+b.z)/2,spd*.48,dt,.15);
  return true;
}
