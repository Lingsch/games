// Local side-window measurements from the near models. Keep additions on the
// instance so switching detail levels never changes the shared GLB.
import * as T from './three.js';
import {G,S,X} from './core.js';
const sides = {
  houseB:4.27, houseB2:3.77, houseC:3.77, houseD:3.27, houseE:3.77,
  houseF:3.77, wallside:3.77, wenlock:3.77, store:5.27,
  cotA:3.52, cotB:3.52, cotC:3.77, cotD:3.27,
  shouseB:3.61, shouseC:3.86, shouseD:3.61
};
const cube = new T.BoxGeometry(), bud = new T.IcosahedronGeometry(1,0);
const paints = new Map();
function part(parent,color,x,y,z,w,h,d,shape=cube){
  if(!paints.has(color)) paints.set(color,new T.MeshBasicMaterial({color}));
  const m=new T.Mesh(shape,paints.get(color));
  m.position.set(x,y,z); m.scale.set(w,h,d); parent.add(m);
  return m;
}
function group(parent,x,y,z){
  const g=new T.Group(); parent.add(g); g.position.set(x,y,z); return g;
}
export function mountSills(s){
  const offset=sides[s.key];
  if(!offset || !s.b) return;
  const coastal=s.key.startsWith('shouse'), shop=s.key==='store';
  const w=shop ? .67 : s.key==='houseB' ? .59 : .51;
  const targets=new Map(), list=[], moving=[];
  const c=s.cell;
  function bind(node,id,props){
    const {x,y,z}=node.getWorldPosition(new T.Vector3());
    const o={id,x,y,z,r:1.85,sill:true,source:node,...props};
    list.push(o); targets.set(node,o); c.objs.push(o);
    return o;
  }
  for(const side of [-1,1]) for(const bay of shop?[-2.6,2.6]:[0]){
    const id='vale/sill/'+s.key+'/'+side+'/'+bay;
    const frame=group(s.inst,side*offset,coastal?2.07:1.84,bay);
    frame.rotation.y=side*Math.PI/2;
    const o=bind(frame,id,{kind:'casement',name:'Window shutters',house:s.b,crops:[]});
    const leaves=[];
    part(frame,0x241d29,0,0,0,2*w,1.22,.04);
    for(const dir of [-1,1]){
      const leaf=group(frame,dir*w,0,.05);
      leaves.push([leaf,dir]);
      for(let i=0;i<3;i++)
        part(leaf,i===1?0x41736b:0x37645e,-dir*w*(i+.5)/3,0,0,w/3-.009,1.2,.052);
      for(const y of [-.42,.42])
        part(leaf,0x623e2a,-dir*w/2,y,0,w,.09,.085);
      part(leaf,0xe7ae55,-dir*w*.82,0,0,.055,.07,.11);
    }
    o.open=!!S.world.flags[id];
    moving.push({o,leaves,t:+o.open});
    part(frame,0x643e2d,0,-.91,.16,1.24,.24,.36);
    part(frame,0xb57145,0,-.8,.16,1.3,.065,.4);
    for(const dir of [-1,1]){
      const bush=dir===1;
      const plant=group(frame,.34*dir,-.72,.29);
      for(const a of [-1,1]) part(plant,0x55943b,.09*a,0,0,.15,.055,.09,bud).rotation.z=a*.4;
      const crop=group(plant,0,.09,.06);
      if(bush){
        for(const a of [-1,0,1]) part(crop,0xd13745,a*.082,a===0 ? .05 : 0,0,.065,.07,.064,bud);
      }else{
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          part(crop,0xffd73e,.085*Math.cos(a),.085*Math.sin(a),0,.07,.07,.042,bud);
        }
        part(crop,0xbb591b,0,0,.035,.065,.065,.05,bud);
      }
      const herb=bind(plant,id+'/'+dir,{kind:'plant',name:bush?'Hollinberry Bush':'Sunwort',plant:{kind:bush?'hollin':'sunwort',mesh:crop}});
      o.crops.push(herb);
      crop.visible=!X.picked(herb.id);
    }
  }
  (c.frontages??=new Set()).add(s);
  s.targets=targets;
  s.animate=dt=>{
    for(const a of moving){
      const dest=+a.o.open;
      a.t+=Math.sign(dest-a.t)*Math.min(Math.abs(dest-a.t),dt*2.5);
      for(const [leaf,dir] of a.leaves) leaf.rotation.y=dir*a.t*a.t*(3-2*a.t)*2.95;
    }
  };
  s.refresh=()=>{
    for(const a of moving) if(G.player) a.o.source.visible=Math.hypot(G.player.x-a.o.x,G.player.z-a.o.z)<16;
    for(const o of list) if(o.plant) o.plant.mesh.visible=!X.picked(o.id);
    else o.open=!!S.world.flags[o.id];
  };
  s.animate(0);
  s.clearStock=()=>{
    c.frontages.delete(s);
    for(const o of list){o.gone=true;const i=c.objs.indexOf(o);if(i>=0)c.objs.splice(i,1);}
    delete s.targets;delete s.animate;delete s.refresh;delete s.clearStock;
  };
}
