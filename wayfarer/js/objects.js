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
        ids.add(id);
        // Meshopt recenters geometry. Keep the authored pivot for reach checks.
        nodes.set(mesh, { kind:'display', id:[doc.cell, doc.anchor, id].join('/'),
          item, owner, mesh, x:pos[0], y:pos[1], z:pos[2], material:entry.material });
      }
      return { ...glb, nodes };
    } catch (error) {
      console.warn('Using original room', c.id, error);
    }
  }
  return loader.loadAsync(new URL(original, base).href);
}

export function syncDisplay(c) {
  c.display?.forEach(o => { o.mesh.visible = !S.world.taken[o.id]; });
}

const ray = new THREE.Raycaster();
const cursor = new THREE.Vector2();
let marker;
function aiming() {
  return !!(G.cell?.display && G.cell.roomAsset?.visible && S.opts.art !== false &&
    !G.menu && !G.creator && !G.titleCam && !G.player?.dead && !G.player?.carry);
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
function pick() {
  const c = G.cell, cam = G.cam;
  cam.updateMatrixWorld();
  c.roomAsset.updateWorldMatrix(true, true);
  ray.setFromCamera(cursor, cam);
  ray.near = cam.near;
  const [cx, cz, side, front, back] = c.cutaway;
  const eye = cam.position;
  const targets = [c.roomAsset];
  for (const o of c.loose || []) if (!o.gone && o.mesh?.visible) targets.push(o.mesh);
  for (const hit of ray.intersectObjects(targets, true)) {
    if (!hit.object.visible) continue;
    const { x, y, z } = hit.point;
    if (y > .025 && ((eye.z > cz && z > front) || (eye.z < -cz && z < -back) ||
        (eye.x > cx && x > side) || (eye.x < -cx && x < -side))) continue;
    return c.display.get(hit.object);
  }
}
function inRange(o) {
  const p = G.player;
  return Math.hypot(p.x-o.x, p.z-o.z, p.y+1.3-o.y) <= (R.hasFxP('farhand') ? 6 : 1.5);
}
export function pointDisplay() {
  if (!G.input.precise || !aiming()) {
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
  const ob = pick();
  marker.style.background = ob ? (G.player.sneak ? '#ef6956' : '#ffce63') : 'transparent';
  G.focus = ob ? { ob } : null;
}
function seller(o) {
  return G.ents.find(e => e.key === o.owner && e.npc && !e.dead && !e.gone &&
    !e.asleep && !e.hostilePC && npcAlive(o.owner));
}
export function displayInfo(o) {
  const d = ITEMS[o.item], owner = NPCS[o.owner], red = !!G.player.sneak;
  const verb = !inRange(o) ? 'Move closer' : red ? 'Steal' : !seller(o) ? 'Seller unavailable' :
    'Buy · ' + R.buyPrice(d, owner) + ' coin';
  return { name:d.name, verb, red, sub:owner.name + ' · ' + d.wt + ' wt', val:d.val };
}
export function stockOnDisplay(e) {
  if (!G.cell?.display || !G.cell.roomAsset.visible || S.opts.art === false) return [];
  return [...G.cell.display.values()].filter(o => o.owner === e.key && !S.world.taken[o.id]);
}
export function transferDisplay(o, merchant, stolen = false) {
  if (!G.cell?.display || G.cell.display.get(o.mesh) !== o || !o.mesh.visible ||
      !G.cell.roomAsset.visible || S.opts.art === false || S.world.taken[o.id]) return false;
  const d = ITEMS[o.item];
  if (!stolen) {
    if (!merchant || merchant !== seller(o)) return false;
    const price = R.buyPrice(d, merchant.npc);
    if (S.gold < price) { X.toast('Not enough coin.', 'warn'); return false; }
    X.payDisplay(merchant, price);
  }
  S.world.taken[o.id] = 1;
  o.mesh.visible = false;
  G.focus = null;
  R.addItem(o.item, 1, stolen);
  if (!stolen) R.gain('merc', .3 + R.buyPrice(d, merchant.npc) / 60);
  X.sfx?.(stolen ? 'pick' : 'coin');
  X.toast?.(d.name, 'loot');
  emit('take', o.item);
  return true;
}
export function useDisplay(commit) {
  if (!G.input.precise || !aiming()) return false;
  const o = G.focus?.ob;
  if (o?.kind !== 'display' || pick() !== o || !inRange(o) || G.player.act) return true;
  const stolen = !!G.player.sneak;
  if (transferDisplay(o, seller(o), stolen)) {
    G.player.act = { name:'pickup', t:0, dur:.32, hitU:2 };
    if (stolen) commit('theft', ITEMS[o.item].val);
  }
  return true;
}
