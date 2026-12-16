// One private index per active instance. Share read-only vertex buffers with the template.
// Call restore() before evicting the instance. Reapply saved IDs after every LOD switch.
export function isolate(T,mesh,manifest){
 const base=mesh.geometry, parts=mesh.userData.parts, rows=manifest.objects
 const ranges=rows.map(({id,parent})=>{
   if(!Object.hasOwn(parts,id))throw Error('missing '+id)
   const [start,count]=parts[id]
   return {id,parent,start,end:start+count}
 }).sort((a,b)=>a.start-b.start)
 const source=base.index.array,copy=new T.BufferGeometry()
 for(const [key,value] of Object.entries(base.attributes))copy.setAttribute(key,value)
 copy.boundingSphere=base.boundingSphere?.clone()??null
 copy.boundingBox=base.boundingBox?.clone()??null
 const index=new T.BufferAttribute(source.slice(),1)
 copy.setIndex(index)
 mesh.geometry=copy
 return {
  hide(ids){
    const hidden=new Set(ids)
    for(let changed=true;changed;){
      changed=false
      for(const {id,parent} of ranges)if(parent&&hidden.has(parent)&&!hidden.has(id)){
        hidden.add(id);changed=true
      }
    }
    let out=0,last=0
    for(const {id,start,end} of ranges)if(hidden.has(id)){
      index.array.set(source.subarray(last,start),out)
      out+=start-last;last=end
    }
    index.array.set(source.subarray(last),out)
    copy.setDrawRange(0,out+source.length-last)
    index.needsUpdate=true
    return hidden
  },
  restore(){mesh.geometry=base;copy.dispose()}
 }
}
