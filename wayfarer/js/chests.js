// The hinged model presents the existing container record. Only the inventory
// code can transfer goods. Nothing displayed here becomes a loose world pickup.
import * as T from './three.js';
import {GB} from './geo.js';
import {M} from './toon.js';
import {TILE} from './atlas.js';
import {put} from './props.js';

export function buildChest(c,ob,yaw,itemMesh) {
  const root=new T.Group(), base=new GB(), lid=new GB();
  const wood=0x955328, brass=0xd49b40, iron=0x484253;
  // Build 16.38: the modelled chest, in the same two parts and on the same hinge
  const modelled=put(base,'chestb')&&put(lid,'chestl');
  function board(g,w,h,d,x,y,z,col=wood) {
    if(!modelled) g.box(w,h,d,{p:[x,y,z],col,tile:TILE.planks,uvS:1.2});
  }
  board(base,.9,.06,.55,0,.04,0,0x583022);
  for (const sign of [-1,1]) {
    board(base,.045,.4,.55,sign*.4275,.23,0);
    board(base,.81,.4,.045,0,.23,sign*.2525);
    if(!modelled) for (const x of [-.36,.36]) {
      base.box(.055,.42,.016,{p:[x,.23,sign*.28],col:iron});
      for (const y of [.09,.37]) base.sph(.015,6,4,{p:[x,y,sign*.29],col:brass});
    }
  }
  board(base,.81,.03,.46,0,.285,0,0x532835);
  if(!modelled) base.box(.115,.1,.028,{p:[0,.365,.29],col:brass});
  if(!modelled) base.box(.022,.047,.01,{p:[0,.364,.308],col:iron});
  // Pivot at the back rail. A shallow arched top clears the rear wall.
  for(let i=0;i<7;i++){
    const h=.077+.105*Math.sin(Math.PI*(i+.5)/7), z=(i+.5)*.08;
    board(lid,.92,h,.08,0,h/2,z,i%2?0x985425:0xad6937);
    if(!modelled) for(const x of [-.36,.36]) lid.box(.056,h+.012,.081,{p:[x,h/2,z],col:iron});
  }
  if(!modelled) lid.box(.115,.075,.025,{p:[0,.04,.57],col:brass});
  const body=base.mesh(M.worldIn), top=lid.mesh(M.worldIn), tray=new T.Group();
  root.position.set(ob.x,0,ob.z); root.rotation.y=yaw;
  top.position.set(0,.435,-.28);
  root.add(body,top,tray); c.group.add(root);
  const state={root,body,top,tray,ob,itemMesh,progress:0,open:false,rows:new Map(),
    close:{kind:'lid',name:'Chest',container:ob,x:ob.x,z:ob.z,r:ob.r}};
  state.movers=[top];
  state.pose=u=>{top.rotation.x=-1.67*u;};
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
    const m=s.itemMesh(row[0]), holder=new T.Group();
    const drawer=s.kind==='drawers', cabinet=s.kind==='cupboard';
    // Fit it to its place: once now, and again if a better model of it arrives.
    const seat=()=>{
      holder.remove(m); m.updateMatrixWorld(true);
      const bounds=new T.Box3().setFromObject(m), size=bounds.getSize(new T.Vector3()), center=bounds.getCenter(new T.Vector3());
      holder.add(m);
      const scale=Math.min((drawer?.33:cabinet?.27:.22)/size.x,(drawer?.077:cabinet?.24:.18)/size.z,(cabinet?.37:.123)/size.y,1.4);
      if (!Number.isFinite(scale)) return false;
      holder.scale.setScalar(scale);
      holder.position.set((i%3-1)*.265-center.x*scale,.302-bounds.min.y*scale,
        (i<3?-.106:.106)-center.z*scale);
      if (s.kind) holder.position.set((drawer?(i%2-.5)*.40:(i%3-1)*.31)-center.x*scale,
        (drawer?.125+Math.floor(i/2)*.26:.145+Math.floor(i/3)*.76)-bounds.min.y*scale,
        (drawer?.15:.025)-center.z*scale);
      m.traverse(o=>{if(o.isMesh)s.rows.set(o,target);});
      return true;
    };
    const target={kind:'contents',name:s.ob.name,source:m,container:s.ob,row,x:s.ob.x,z:s.ob.z,r:s.ob.r};
    if (!seat()) continue;
    m.userData.onArt=()=>{ if(holder.parent){const out=holder.position.z-holder.userData.originZ;seat();holder.userData.originZ=holder.position.z;holder.position.z+=out;} };
    holder.userData.originZ=holder.position.z;
    s.tray.add(holder);
  }
  if(s.kind==="drawers") s.pose(s.progress*s.progress*(3-2*s.progress));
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
  s.pose(u*u*(3-2*u));
}

// The original action, lock, collider and container ID stay in the room.
// The carcass and moving parts are separate from the temporary inventory tray.
export function buildCabinet(c,ob,yaw,itemMesh,kind) {
  const drawer=kind==='drawers', w=drawer?.95:1.1, h=drawer?.85:1.7;
  const root=new T.Group(), tray=new T.Group(), shell=new GB(), movers=[];
  const modelled=put(shell,drawer?'drawb':'cupb');
  const plank=(g,x,y,z,width,height,depth,col=0x86512f)=>
    modelled||g.box(width,height,depth,{p:[x,y,z],col,tile:TILE.planks,uvS:1});
  plank(shell,0,h/2,-.225,w,h,.045,0x482718);
  for (const sign of [-1,1]) plank(shell,sign*(w/2-.027),h/2,0,.054,h,.48);
  plank(shell,0,.045,0,w,.09,.49,0x532e19);
  plank(shell,0,h-.026,0,w+.06,.061,.55,0x62391f);
  if (!drawer) plank(shell,0,.861,0,w-.07,.063,.46);
  const body=shell.mesh(M.worldIn);
  root.add(body,tray);
  for(let i=0;i<(drawer?3:2);i++){
    const panel=new GB(), sign=i?1:-1;
    if(modelled) put(panel,drawer?'draw1':i?'cupdr':'cupdl');
    else if(drawer){
      plank(panel,0,.11,.225,.863,.229,.043,0xa16838);
      plank(panel,0,.02,0,.836,.04,.41,0x59321a);
      plank(panel,0,.077,-.182,.82,.125,.035);
      for(const side of [-1,1]) plank(panel,side*.401,.074,0,.032,.124,.391);
      panel.sph(.032,8,5,{p:[0,.11,.265],col:0xe9b54a});
    }else{
      const x=-sign*.251;
      plank(panel,x,.86,0,.497,1.53,.043);
      for(const y of [.49,1.23]) plank(panel,x,y,.025,.377,.605,.017,0xa56837);
      for(const y of [.28,1.44]) panel.box(.12,.052,.025,{p:[-sign*.064,y,.035],col:0x423f39});
      panel.sph(.036,8,6,{p:[-sign*.427,.866,.057],col:0xe9b54a});
    }
    const m=panel.mesh(M.worldIn);
    if(drawer)m.position.y=.078+i*.26;
    else m.position.set(sign*.507,0,.245);
    movers.push(m);
    root.add(m);
  }
  root.position.set(ob.x,0,ob.z);root.rotation.y=yaw;c.group.add(root);
  const state={kind,root,tray,body,movers,ob,itemMesh,open:false,progress:0,rows:new Map(),
    close:{kind:'lid',container:ob,name:ob.name,x:ob.x,z:ob.z,r:ob.r},
    pose(u){
      if(drawer){
        // Stagger the fronts so all three rows can be selected from above.
        const depth=i=>(.446-i*.108)*u;
        movers.forEach((m,i)=>{m.position.z=depth(i);});
        tray.children.forEach((holder,i)=>{
          holder.position.z=holder.userData.originZ+depth(Math.floor(i/2));
        });
      }else{
        movers[0].rotation.y=-1.72*u;
        movers[1].rotation.y=1.72*u;
      }
    }};
  (c.chests ||= new Map()).set(ob,state);
  (c.fixtures ||= []).push({mesh:body,ob,start:0,end:shell.count/3});
}
