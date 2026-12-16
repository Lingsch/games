import assert from 'node:assert/strict'
import fs from 'node:fs'
import {isolate} from '../saltmarrow-tide/visibility.mjs'
import {T,js} from '../saltmarrow-tide/survey.mjs'
const read=f=>JSON.parse(fs.readFileSync(f+'.json'))
const {GLTFLoader}=await js('gltf/GLTFLoader')
const origins=Object.fromEntries(Object.entries(read('coast').sites).map(([k,v])=>[k,v.origin]))
let num=0,parts=0,worst=0
for(const group of ['coast']){
 for(const [file,entry] of Object.entries(read('bundles/'+group))){
  const key=file.split('/').pop().slice(0,-4)
  const m=read((group==='interiors'?'in_'+key:key+'.exterior')+'.objects')
  const scene=(await new GLTFLoader().loadAsync(new URL('game/'+file,import.meta.url).href)).scene
  scene.updateMatrixWorld()
  const mesh=scene.children[0], base=mesh.geometry
  const spans=mesh.userData.parts
  assert.equal(entry.placements,m.objects.length)
  assert.equal(base.index.count,entry.triangles*3)
  const state=isolate(T,mesh,m)
  for(const o of m.objects){
   const [first,count]=spans[o.id]
   const hidden=state.hide([o.id])
   assert.equal(mesh.geometry.drawRange.count,base.index.count-[...hidden].reduce((s,id)=>s+spans[id][1],0))
   if(!file.includes('/far/')){
    const box=new T.Box3(),point=new T.Vector3()
    for(let i=first;i<first+count;i++)box.expandByPoint(mesh.getVertexPosition(base.index.getX(i),point).applyMatrix4(mesh.matrixWorld))
    for(let j=0;j<3;j++){
     const center=o.position_m[j]+o.bounds.center_m[j]-(origins[key]?.[j]??0)
     for(const sign of [-1,1]){
      const error=Math.abs((sign<0?box.min:box.max).getComponent(j)-center-sign*o.bounds.size_m[j]/2)
      worst=Math.max(error,worst)
      assert(error<.00065,[file,o.id,j,error].join(' '))
     }
    }
    parts++
   }
  }
  state.hide([])
  assert.deepEqual(mesh.geometry.index.array,base.index.array)
  state.restore();assert.equal(mesh.geometry,base)
  num++
 }
}
console.log({num,parts,worst})
