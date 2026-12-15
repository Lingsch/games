import * as THREE from './three.js';

// Each tile of the contact sheet is sampled from the near model at ground level.
// [tile number, local Z]. The atlas is requested once, on the first visit.
const tiles = {
  schapel:[0,8.65], shome:[1,6.1], squiet:[2,5.28], srose:[3,6.5],
  sforge:[4,5.63], shouseA:[5,5.4], shouseB:[6,5.17], shouseC:[7,5.4],
  shouseD:[8,5], sadmiralty:[9,7.7], schandler:[10,5.39], swrights:[11,7.01],
  scompany:[12,7.02], ssaltcellar:[13,7.69]
};
let contact;
function shadow(key) {
  if (!contact) {
    const url = new URL('../art/salt/contact.png',import.meta.url).href;
    const map = new THREE.TextureLoader().load(url, () => { contact.visible = true; });
    contact = new THREE.MeshBasicMaterial({ alphaMap:map, color:0x17122b,
      transparent:true, visible:false, opacity:.85, depthWrite:false });
  }
  const [i,z] = tiles[key], wide = key === 'sadmiralty';
  const geo = new THREE.PlaneGeometry(wide ? 26 : 13,6).rotateX(-Math.PI/2);
  const uv = geo.attributes.uv;
  for (let n=0; n<uv.count; n++)
    uv.setXY(n, (i%4 + uv.getX(n))/4, (3-Math.floor(i/4) + uv.getY(n))/4);
  const m = new THREE.Mesh(geo,contact);
  m.position.set(wide ? 3 : 0, .165, z);
  return m;
}

// Match the lit glass in the Blender exports. These compete for the existing
// three scene lights, so a lantern near the player still takes priority.
const glass = {
  schapel:[[-4.25,1,8.85],[4.25,1,8.85]],
  shome:[[-3.55,2.35,6.85],[3.55,2.35,6.85]],
  squiet:[[-1.8,1.5,5.3],[1.8,2,5.5]],
  sforge:[[3,1.7,6.3]],
  shouseB:[[-3,2.1,5.15],[3,2.1,5.15]],
  sadmiralty:[[1.68,2.54,7.7],[10.68,2.48,9.25],[-7.32,2.6,6.15],[4.38,1.78,7.95]],
  schandler:[[3.35,1.35,5.3]]
};

// Saltmarrow displays use building-local coordinates. These are the solid parts of the
// Blender sets at walking height, inset from the edges of leaves, cloth and rope.
// Each row holds [left, right, back, front]. Keep the middle lane free for doors.
const fronts = {
  schapel: [[-4.55,-1.55,8.2,9.1],[1.55,4.55,8.2,9.1]],
  shome: [[-4.2,-1.4,6,6.9],[1.4,4.2,5.8,6.9]],
  squiet: [[-3.9,-1.25,4.4,6.3],[1.25,3.85,4.4,6.3]],
  srose: [[-3.95,-1.18,5.7,6.7],[-3.1,-1.9,6.7,7.4],[1.18,3.95,5.7,6.7],[2,3.6,6.7,7.2]],
  sforge: [[-3.7,-1.45,5,6.2],[2,4.7,4.85,6.4]],
  shouseA: [[-3.8,-1.3,4.9,5.9],[1.4,3.8,4.35,5.95]],
  shouseB: [[-3.6,-1.2,4.7,5.8],[1.18,3.88,4.4,5.9]],
  shouseC: [[-4.05,-3.6,4.2,6.6],[-3.6,-1.12,4.18,4.54],[1.7,4.4,4.3,6.4]],
  shouseD: [[-4.15,-1.86,4.1,5.88],[1.38,4.2,4.1,5.88]],
  sadmiralty: [[-6,-4.9,7.1,8.1],[.92,1.61,7.45,8.2],[2,4.8,7.15,8.05],[5.1,6,7.4,8.2],[7.1,8,7.05,8],[11.9,13,8.1,9]],
  schandler: [[-3.08,-1.72,4.98,5.32],[1.5,3.9,4.8,5.5]],
  swrights: [[-5,-2.42,6.55,7.7],[-1.83,-1.54,7.55,7.8],[1.62,5.3,6.38,7.55]],
  scompany: [[-4.6,-2,6.62,7.45],[1.8,4.75,6.25,7.75]],
  ssaltcellar: [[-4.9,-1.5,6.86,8],[1.83,4.95,7,7.96]]
};

export function saltFront(parent) {
  const { b, cell, holder, x, z } = parent, boxes = fronts[b.key];
  if (!boxes) return null;
  const yaw = b.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw);
  const solids = boxes.map(([l,r,a,f]) => {
    const dx = (l+r)/2, dz = (a+f)/2;
    return cell.col.add({ x: x+dx*c+dz*s, z: z-dx*s+dz*c, yaw, hw:(r-l)/2, hd:(f-a)/2, low:true, off:true });
  });
  const lamps = (glass[b.key] || []).map(([dx,dy,dz]) => ({
    x:x+dx*c+dz*s, y:holder.position.y+dy, z:z-dx*s+dz*c, on:false
  }));
  (cell.quayLamps ||= []).push(...lamps);
  let shade;
  return { key:'front/'+b.key, parent, cell, holder, x, z, solids,
    files:['salt/near/'+b.key+'.glb', 'salt/far/'+b.key+'.glb'],
    hide: visible => {
      for (const col of solids) col.off = !visible;
      for (const q of lamps) q.on = visible;
      if (visible && !shade) { shade = shadow(b.key); holder.add(shade); }
      if (!visible && shade) { holder.remove(shade); shade.geometry.dispose(); shade = null; }
    } };
}
