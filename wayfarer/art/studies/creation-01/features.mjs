import {js,T} from './survey.mjs'
import assert from 'node:assert/strict'
const {S,G}=await js('core'),{features}=await js('features'),{studio}=await js('studio')
const {makeLook,buildHuman,setFace,disposeModel}=await js('chars'),{portraitFor}=await js('charmodels')
const {forms,clean,farLook}=await js('creation')
S.opts={newPeople:true,quality:1}
const draft=studio(),keys=Object.keys(features),hidden=[],unchanged=[]
let count=0
const seen=new Set()
for(let gx=0;gx<120;gx++)for(let id=0;id<10;id++){
 const land={seed:87,gx,gy:4,zone:'jungle'},x=farLook(land,id).creation
 for(const k of keys)seen.add(k+x[k])
 for(const disaster of ['lich','green','titan','gold','wizard']){
  const y=farLook(land,id,disaster).creation
  assert.deepEqual({...y,ruin:0},x)
 }
}
assert.equal(seen.size,24)
for(const [i,f] of forms.entries()){
 draft.change('form',i);draft.change('tab',10)
 for(const key of keys)assert.equal(clean({form:f.k,v:1})[key],0)
 for(const [j,v] of f.models.entries())for(const lite of [false,true]){
  G.touch=lite;draft.change('variant',j)
  for(let k=0;k<4;k++){
   draft.change('cutEye',k)
   for(const [a,key] of keys.entries())draft.change(key,1+(i+j+k+a)%5)
   const o=clean(JSON.parse(JSON.stringify(draft.save())))
   const L=makeLook('features',{creation:o,hat:null,beard:0})
   let t
   for(let n=0;n<300&&!t;n++){t=portraitFor(L);if(!t)await new Promise(r=>setTimeout(r,8))}
   assert(t&&t.P.every(Number.isFinite)&&t.N.every(Number.isFinite))
   const c=t.creation
   assert.equal(c.eyes[0].design,f.cuts[k][0])
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(t.P,3))
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
   for(const e of c.eyes){
    const ray=new T.Raycaster(new T.Vector3(e.cx,e.cy,1),new T.Vector3(0,0,-1))
    if(!(ray.intersectObject(mesh)[0]?.faceIndex*3>=c.first))hidden.push([v.f,lite,k,e.side])
   }
   mesh.material.dispose();geo.dispose()
   if(!j&&!lite&&!k){
    const m=buildHuman(L),p=m.root.userData.skin.geometry.attributes.position
    const rest=p.array.slice()
    for(const state of ['talk1','talk2','angry','hurt','shut','sleep','happy','open'])setFace(m,state)
    assert.deepEqual(p.array,rest);disposeModel(m)
    const orig={v:1,form:f.k,variant:v.f}
    const ref=portraitFor({...L,creation:orig})
    for(const key of keys)for(let q=1;q<=5;q++){
     const test=portraitFor({...L,creation:{...orig,[key]:q}})
     let delta=0
     for(let a=0;a<ref.creation.ornament*3;a++)delta=Math.max(delta,Math.abs(ref.P[a]-test.P[a]))
     if(delta<.0001)unchanged.push([f.k,key,q,delta])
    }
   }
   count++
  }
 }
 console.log(f.n,count,'hidden',hidden.length,'unchanged',unchanged.length)
}
console.log(hidden,unchanged)
assert.equal(hidden.length+unchanged.length,0)
console.log('PASS',count,'mixed cases, 320 single controls and 1,200 resident identities')
