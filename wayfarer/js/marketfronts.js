import * as THREE from './three.js';

// Each tile of the contact sheet is sampled from the near model at ground level.
// [tile number, local Z]. The atlas is requested once, on the first visit.
const tiles = {"inn": [0, 7.01], "temple": [1, 9.13], "bank": [2, 6.7], "store": [3, 6.6], "smithy": [4, 6.13], "watch": [5, 6.12], "registrar": [6, 6.03], "tanner": [7, 6.33], "hobb": [8, 5.98]};
let contact;
function shadow(key) {
  if (!contact) {
    const url = new URL('../art/halwick/contact.png',import.meta.url).href;
    const map = new THREE.TextureLoader().load(url, () => { contact.visible = true; });
    contact = new THREE.MeshBasicMaterial({ alphaMap:map, color:0x17122b,
      transparent:true, visible:false, opacity:.85, depthWrite:false });
  }
  const [i,z] = tiles[key];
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
  inn:[[-1.46,2.53,7.09],[1.46,2.53,7.09]],
  temple:[[-2.4,2.15,9.59],[2.4,2.15,9.59]],
  store:[[-1.53,2.55,6.62],[1.53,2.55,6.62]],
  smithy:[[-2.76,1.55,6.56],[4.216,2.94,5.66]],
  watch:[[-2.09,3.12,6.36]],
  hobb:[[-3.68,2.89,5.97],[3.68,2.89,5.97]]
};
export function marketFront(parent) {
  const { b, cell, holder, x, z } = parent, boxes = fronts[b.key];
  if (!boxes) return null;
  const yaw = b.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw);
  const solids = boxes.map(([l,r,a,f]) => {
    const dx = (l+r)/2, dz = (a+f)/2;
    return cell.col.add({ x: x+dx*c+dz*s, z: z-dx*s+dz*c, yaw, hw:(r-l)/2, hd:(f-a)/2, low:true, off:true });
  });
  const strength = {inn:.49, store:.43, temple:.68, smithy:.78, watch:.8, hobb:.86}[b.key];
  const lamps=(glass[b.key] || []).map(([dx,dy,dz])=>({
    x:x+dx*c+dz*s, y:holder.position.y+dy, z:z-dx*s+dz*c, strength, on:false
  }));
  (cell.quayLamps ||= []).push(...lamps);
  let shade;
  return { key:'front/'+b.key, parent, cell, holder, x, z, solids,
    files:['halwick/near/'+b.key+'.glb', 'halwick/far/'+b.key+'.glb'],
    hide: visible => {
      for (const col of solids) col.off = !visible;
      for (const lamp of lamps) lamp.on=visible;
      if (visible && !shade) { shade = shadow(b.key); holder.add(shade); }
      if (!visible && shade) { holder.remove(shade); shade.geometry.dispose(); shade = null; }
    } };
}
