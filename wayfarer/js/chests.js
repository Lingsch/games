// The hinged model presents the existing container record. Only the inventory
// code can transfer goods. Nothing displayed here becomes a loose world pickup.
import * as T from './three.js';
import {GB} from './geo.js';
import {M} from './toon.js';
import {TILE} from './atlas.js';

export function buildChest(c,ob,yaw,itemMesh) {
  const root=new T.Group(), base=new GB(), lid=new GB();
  const wood=0x955328, brass=0xd49b40, iron=0x484253;
  function board(g,w,h,d,x,y,z,col=wood) {
    g.box(w,h,d,{p:[x,y,z],col,tile:TILE.planks,uvS:1.2});
  }
  board(base,.9,.06,.55,0,.04,0,0x583022);
  for (const sign of [-1,1]) {
    board(base,.045,.4,.55,sign*.4275,.23,0);
    board(base,.81,.4,.045,0,.23,sign*.2525);
    for (const x of [-.36,.36]) {
      base.box(.055,.42,.016,{p:[x,.23,sign*.28],col:iron});
      for (const y of [.09,.37]) base.sph(.015,6,4,{p:[x,y,sign*.29],col:brass});
    }
  }
  board(base,.81,.03,.46,0,.285,0,0x532835);
  base.box(.115,.1,.028,{p:[0,.365,.29],col:brass});
  base.box(.022,.047,.01,{p:[0,.364,.308],col:iron});
  // Pivot at the back rail. A shallow arched top clears the rear wall.
  for(let i=0;i<7;i++){
    const h=.077+.105*Math.sin(Math.PI*(i+.5)/7), z=(i+.5)*.08;
    board(lid,.92,h,.08,0,h/2,z,i%2?0x985425:0xad6937);
    for(const x of [-.36,.36]) lid.box(.056,h+.012,.081,{p:[x,h/2,z],col:iron});
  }
  lid.box(.115,.075,.025,{p:[0,.04,.57],col:brass});
  const body=base.mesh(M.worldIn), top=lid.mesh(M.worldIn), tray=new T.Group();
  root.position.set(ob.x,0,ob.z); root.rotation.y=yaw;
  top.position.set(0,.435,-.28);
  root.add(body,top,tray); c.group.add(root);
  const state={root,body,top,tray,ob,itemMesh,progress:0,open:false,rows:new Map(),
    close:{kind:'lid',name:'Chest',container:ob,x:ob.x,z:ob.z,r:ob.r}};
  c.chest ||= state;
  (c.chests ||= new Map()).set(ob,state);
  c.fixtures ||= [];
  c.fixtures.push({mesh:body,start:0,end:base.count/3,ob});
}
export function fillChest(s,list) {
  for (const m of s.tray.children) m.traverse(o=>o.geometry?.dispose());
  s.tray.clear(); s.rows.clear();
  const live=list.filter(a=>a[1]>0);
  for (const [i,row] of live.slice(0,6).entries()) {
    const m=s.itemMesh(row[0]), bounds=new T.Box3().setFromObject(m);
    const size=bounds.getSize(new T.Vector3()), center=bounds.getCenter(new T.Vector3());
    const scale=Math.min(.22/size.x,.18/size.z,.123/size.y,1.4);
    if (!Number.isFinite(scale)) continue;
    const holder=new T.Group();
    holder.add(m); holder.scale.setScalar(scale);
    holder.position.set((i%3-1)*.265-center.x*scale,.302-bounds.min.y*scale,
      (i<3?-.106:.106)-center.z*scale);
    const target={kind:'contents',name:s.ob.name,source:m,container:s.ob,row,x:s.ob.x,z:s.ob.z,r:s.ob.r};
    m.traverse(o=>{if(o.isMesh)s.rows.set(o,target);});
    s.tray.add(holder);
  }
}
export function tickChest(c,p,dt) {
  if (!c.chests) return;
  for (const s of c.chests.values()) animate(s,p,dt);
}
function animate(s,p,dt) {
  if (!s.open && !s.progress) return;
  if (Math.hypot(p.x-s.ob.x,p.z-s.ob.z)>7 || p.dead) s.open=false;
  const u=s.progress=Math.max(0,Math.min(1,s.progress+(s.open?1:-1)*dt/.45));
  if (!u) fillChest(s,[]);
  s.top.rotation.x=-1.67*u*u*(3-2*u);
}
