import * as THREE from './three.js';

// Each tile of the contact sheet is sampled from the near model at ground level.
// [tile number, local Z]. The atlas is requested once, on the first visit.
const tiles = {"inn": [0, 7.01], "temple": [1, 9.13], "bank": [2, 6.7], "store": [3, 6.6], "smithy": [4, 6.13], "watch": [5, 6.12], "registrar": [6, 6.03], "tanner": [7, 6.33], "hobb": [8, 5.98]};
const homes = {houseB:[0,5.27], houseB2:[1,3.89], houseC:[2,4.07]};
const homes2 = {houseD:[0,4], wenlock:[1,4.17], houseE:[2,4.96]};
const homes3 = {houseF:[0,4.41], wallside:[1,4.41]};
const hollin = {
  mayor: {sheet:'green', tile:[0, 5.397]},
  school: {sheet:'green', tile:[1, 4.55]},
  cotA: {sheet:'green', tile:[2, 4.204]},
  cotB: {sheet:'cottages', tile:[0, 4.68]},
  cotC: {sheet:'cottages', tile:[1, 4.68]},
  cotD: {sheet:'cottages', tile:[2, 4.64]},
};
const rural = {
  farmN: {"folder": "farms", "sheet": "fields", "tile": [0, 5.12], "fronts": [[-3.18, -1.61, 4.8, 5.44], [1.57, 3.22, 4.8, 5.44]], "lamps": [[-1.712, 2.311, 5.12]]},
  farmW: {"folder": "farms", "sheet": "fields", "tile": [1, 4.98], "fronts": [[-3.18, -1.61, 4.66, 5.3], [1.57, 3.22, 4.66, 5.3]], "lamps": [[-1.712, 2.311, 4.98]]},
  farmW2: {"folder": "farms", "sheet": "fields", "tile": [2, 4.98], "fronts": [[-3.18, -1.61, 4.66, 5.3], [1.57, 3.22, 4.66, 5.3]], "lamps": [[-1.712, 2.311, 4.98]]},
  farmS: {"folder": "farms", "sheet": "fields", "tile": [3, 5.24], "fronts": [[-3.18, -1.61, 4.92, 5.56], [1.57, 3.22, 4.92, 5.56]], "lamps": [[-1.712, 2.311, 5.24]]},
  mill: {"folder": "farms", "sheet": "fields", "tile": [4, 4.91], "fronts": [[-3.18, -1.61, 4.59, 5.23], [1.57, 3.22, 4.59, 5.23]], "lamps": [[-1.712, 2.311, 4.91]]},
  granny: {"folder": "landmarks", "sheet": "wayside", "tile": [0, 3.93], "fronts": [[-2.442, -1.642, 3.53, 4.33], [1.642, 2.442, 3.53, 4.33]], "lamps": [[-2.042, 2.687, 3.93], [2.042, 2.687, 3.93]]},
  wickhut: {"folder": "landmarks", "sheet": "wayside", "tile": [1, 3.14], "fronts": [[-2.442, -1.642, 2.74, 3.54], [1.642, 2.442, 2.74, 3.54]], "lamps": [[-2.042, 2.437, 3.14], [2.042, 2.437, 3.14]]},
  fisher: {"folder": "landmarks", "sheet": "wayside", "tile": [2, 3.36], "fronts": [[-2.442, -1.642, 2.96, 3.76], [1.642, 2.442, 2.96, 3.76]], "lamps": [[-2.042, 2.417, 3.36], [2.042, 2.417, 3.36]]},
  tower: {"folder": "landmarks", "sheet": "wayside", "tile": [3, 4.06], "fronts": [[-2.72, -1.92, 3.66, 4.46], [1.92, 2.72, 3.66, 4.46]], "lamps": []},
};
const sheets = {};
function shadow(key) {
  const sheet = rural[key]?.sheet || hollin[key]?.sheet || (homes3[key] ? 'homes3' : homes2[key] ? 'homes2' : homes[key] ? 'homes' : 'contact');
  let contact = sheets[sheet];
  if (!contact) {
    const url = new URL('../art/'+(rural[key]?.folder || (hollin[key] ? 'hollin' : 'halwick'))+'/'+sheet+'.png',import.meta.url).href;
    const map = new THREE.TextureLoader().load(url, () => { contact.visible = true; });
    contact = sheets[sheet] = new THREE.MeshBasicMaterial({ alphaMap:map, color:0x17122b,
      transparent:true, visible:false, opacity:.85, depthWrite:false });
  }
  const [i,z] = rural[key]?.tile || hollin[key]?.tile || homes3[key] || homes2[key] || homes[key] || tiles[key];
  const geo = new THREE.PlaneGeometry(13,6).rotateX(-Math.PI/2);
  const uv = geo.attributes.uv;
  for (let n=0; n<uv.count; n++)
    uv.setXY(n, (i%4 + uv.getX(n))/4, (3-Math.floor(i/4) + uv.getY(n))/4);
  const m = new THREE.Mesh(geo,contact);
  m.position.set(0, .165, z);
  return m;
}

// Solid parts of the market displays. Leave the doorway free.
const fronts = {
  mayor:[[-3.54, -1.49, 5.16, 5.64], [1.63, 3.51, 5.1, 5.7]],
  school:[[-3.38, -1.51, 4.37, 4.73], [1.58, 3.33, 4.36, 4.74]],
  cotA:[[-3.03, -1.45, 4.02, 4.39], [1.44, 2.98, 3.86, 4.55]],
  cotB:[[-3.02, -1.47, 4.33, 5.03], [1.47, 3.02, 4.33, 5.03]],
  cotC:[[-3.04, -1.49, 4.43, 4.99], [1.46, 3.01, 4.31, 5.05]],
  cotD:[[-2.9, -1.47, 4.35, 4.93], [1.47, 2.9, 4.35, 4.93]],

  houseF:[[-3.09,-1.33,4.24,4.58],[1.49,2.98,4.1,4.72]],
  wallside:[[-3.01,-1.45,4.01,4.81],[1.43,3.03,4.03,4.79]],
  houseD:[[-2.36,-1.5,3.59,4.32],[1.21,2.36,3.59,4.32]],
  wenlock:[[-3.09,-2.29,3.78,4.57],[2,3.38,3.89,4.46]],
  houseE:[[-3.28,-1.42,4.83,5.08],[1.42,3.12,4.55,5.36]],
  houseB:[[-3.58,-1.33,4.87,5.66],[1.6,3.58,4.87,5.66]],
  houseB2:[[-3.16,-1.48,3.76,4.44],[1.23,1.58,3.95,4.25],[1.91,2.72,3.69,4.51]],
  houseC:[[-2.69,-1.94,3.73,4.46],[1.18,3.22,3.76,4.44]],
  inn:[[-5.62,-1.52,6.55,7.58],[1.72,4.75,6.24,7.63],[4.75,5.62,6.9,7.63]],
  temple:[[-5.08,-1.13,8.48,9.57],[1.13,5.08,8.48,9.57]],
  bank:[[-4.7,-1.25,6.32,7.12],[1.21,4.7,6.2,7.12]],
  store:[[-4.61,-2.3,5.9,6.83],[-1.88,-1.3,6.83,7.4],[1.46,4.75,5.92,7.16]],
  smithy:[[-4.38,-1.6,5.42,6.33],[-4.33,-3.35,6.33,7],[1.6,4,5.6,6.87]],
  watch:[[-5.01,-1.99,5.6,5.9],[2.45,4.39,5.64,6.48]],
  registrar:[[-4.34,-1.32,5.5,6.47],[1.4,4.34,5.47,6.49]],
  tanner:[[-4.09,-1.57,5.49,6.27],[-3.6,-1.87,6.27,6.96],[1.22,4.33,5.71,6.7]],
  hobb:[[-2.86,-1.51,5.19,5.99],[-3.94,-3.43,6.12,6.65],[1.36,3.45,5.41,6.22],[3.43,3.94,6.12,6.65]]
};
// Centers just outside the glass in building-local coordinates.
// Share the existing night fade and three-light limit with the street lamps.
const glass = {
  mayor:[[-1.649, 2.762, 5.397]],
  school:[[-1.666, 2.474, 4.55]],
  cotA:[[-1.606, 2.434, 4.204]],
  cotB:[[-1.596, 2.346, 4.68]],
  cotC:[[-1.618, 2.202, 4.68]],

  houseF:[[-1.48,2.71,4.41]], wallside:[[-1.596,2,4.41]],
  houseD:[[1.348,1.76,4.006]], wenlock:[[-2.69,2.82,4.173],[2.69,2.82,4.173]], houseE:[[-1.521,2.69,4.954]],
  houseB:[[-1.437,1.88,5.257]], houseB2:[[1.406,1.88,4.097]], houseC:[[1.315,1.88,4.097]],
  inn:[[-1.46,2.53,7.09],[1.46,2.53,7.09]],
  temple:[[-2.4,2.15,9.59],[2.4,2.15,9.59]],
  store:[[-1.53,2.55,6.62],[1.53,2.55,6.62]],
  smithy:[[-2.76,1.55,6.56],[4.216,2.94,5.66]],
  watch:[[-2.09,3.12,6.36]],
  hobb:[[-3.68,2.89,5.97],[3.68,2.89,5.97]]
};
export function marketFront(parent) {
  const { b, cell, holder, x, z } = parent, site = rural[b.key], boxes = site?.fronts || fronts[b.key];
  if (!boxes) return null;
  const yaw = b.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw);
  const solids = boxes.map(([l,r,a,f]) => {
    const dx = (l+r)/2, dz = (a+f)/2;
    return cell.col.add({ x: x+dx*c+dz*s, z: z-dx*s+dz*c, yaw, hw:(r-l)/2, hd:(f-a)/2, low:true, off:true });
  });
  const strength = site ? .47 : hollin[b.key] ? .48 : {houseF:.47, wallside:.45, houseD:.42, wenlock:.57, houseE:.44, houseB:.42, houseB2:.39, houseC:.41, inn:.49, store:.43, temple:.68, smithy:.78, watch:.8, hobb:.86}[b.key];
  const lamps=(site?.lamps || glass[b.key] || []).map(([dx,dy,dz])=>({
    x:x+dx*c+dz*s, y:holder.position.y+dy, z:z-dx*s+dz*c, strength, on:false
  }));
  (cell.quayLamps ||= []).push(...lamps);
  const folder = site ? site.folder+'/' : hollin[b.key] ? 'hollin/' : 'halwick/';
  let shade;
  return { key:'front/'+b.key, parent, cell, holder, x, z, solids,
    files:[folder+'near/'+b.key+'.glb', folder+'far/'+b.key+'.glb'],
    hide: visible => {
      for (const col of solids) col.off = !visible;
      for (const lamp of lamps) lamp.on=visible;
      if (visible && !shade) { shade = shadow(b.key); holder.add(shade); }
      if (!visible && shade) { holder.remove(shade); shade.geometry.dispose(); shade = null; }
    } };
}
