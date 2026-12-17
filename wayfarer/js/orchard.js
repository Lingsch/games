// The nine measured stock ranges are the only removable parts of this stall.
// Copy attributes by index so neither the cached GLB nor the other LOD changes.
import * as T from './three.js';
import { S } from './core.js';

function cut(base,indices){
  const g=new T.BufferGeometry();
  for(const [key,a] of Object.entries(base.attributes)){
    const out=new Float32Array(indices.length*a.itemSize);
    indices.forEach((i,j)=>{
      for(let k=0;k<a.itemSize;k++)out[j*a.itemSize+k]=a[['getX','getY','getZ','getW'][k]](i);
    });
    g.setAttribute(key,new T.BufferAttribute(out,a.itemSize));
  }
  return g;
}

export function orchard(slot) {
  const key=slot.key.slice(6);
  const spec={orchard:['f_apple',384],fishmongers:['f_fish',528],spices:['g_spice',576]}[key];
  if(!spec) return;
  const [item,size]=spec;
  let mesh;
  slot.inst.traverse(m=>{if(m.isMesh && m.userData.parts?.[key+'_awning'])mesh=m;});
  if(!mesh?.geometry.index) return;
  const parts=mesh.userData.parts, base=mesh.geometry, indices=base.index.array;
  const fruit=Object.entries(parts).filter(([id])=>id.startsWith(key+'_') && /_tray_[0-2]_stock_[0-2]$/.test(id));
  if(fruit.length!==9 || fruit.some(([, [a,n]])=>n!==size || a<0 || a+n>indices.length))return;
  const taken=new Uint8Array(indices.length), stock=new Map();
  for(const [part,[first,count]] of fruit){
    const g=cut(base,indices.subarray(first,first+count));
    taken.fill(1,first,first+count);
    const apple=new T.Mesh(g,mesh.material);
    mesh.add(apple);
    apple.updateWorldMatrix(true,false);
    const pos=new T.Box3().setFromObject(apple,true).getCenter(new T.Vector3());
    const id='vale/'+key+'/'+part;
    apple.visible=!S.world.taken?.[id];
    stock.set(apple,{kind:'display',item,owner:'dunstan',market:true,
      id,mesh:apple,x:pos.x,y:pos.y,z:pos.z,r:1.85});
  }
  mesh.geometry=cut(base,indices.filter((_,i)=>!taken[i]));
  (slot.cell.markets??=new Map()).set(key,{stock,root:slot.inst,x:slot.x,z:slot.z});
  slot.clearStock=()=>{
    for(const m of stock.keys()){mesh.remove(m);m.geometry.dispose();}
    mesh.geometry.dispose();
    mesh.geometry=base;
    slot.cell.markets.delete(key);
    delete slot.clearStock;
  };
}
