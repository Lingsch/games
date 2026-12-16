import {js,T} from './survey.mjs'
import assert from 'node:assert/strict'
const {G,S}=await js('core'),{portraitFor}=await js('charmodels'),{studio}=await js('studio')
const {makeLook,buildHuman,setFace,disposeModel}=await js('chars')
const {forms,farLook,clean}=await js('creation')
const ui=studio(),shapes=new Set(),names=new Set()
S.opts={newPeople:true,quality:1}
let count=0,hidden=[]
for(const [i,f] of forms.entries()){
 ui.change('form',i);ui.change('tab',2)
 const generated=new Set()
 for(let gx=0;gx<2048&&generated.size<4;gx++){
  const land={seed:98,gx,gy:11,zone:'isles'}
  const a=farLook(land,0)
  if(a.creation.form===f.k)generated.add(a.creation.cutEye)
  assert.equal(a.creation.cutEye,farLook(land,0,'gold').creation.cutEye)
 }
 assert.equal(generated.size,4,f.n)
 assert.equal(clean({v:1,form:f.k}).cutEye,0)
 for(const [j,v] of f.models.entries())for(const lite of [false,true]){
  G.touch=lite
  ui.change('variant',j)
  for(let k=0;k<4;k++){
   ui.change('cutEye',k)
   const creation=clean(JSON.parse(JSON.stringify(ui.save())))
   assert.equal(creation.cutEye,k)
   const L=makeLook('check',{creation,hat:null})
   let t
   for(let wait=0;wait<300&&!t;wait++){
    t=portraitFor(L)
    if(!t)await new Promise(r=>setTimeout(r,10))
   }
   assert(t)
   const c=t.creation
   assert(t.P.every(Number.isFinite)&&t.C.every(Number.isFinite)&&t.N.every(Number.isFinite))
   assert.equal(c.eyes[0].design,f.cuts[k][0])
   if(j===0&&!lite){
    names.add(c.eyes[0].design)
    // Compare the first projected lid strip after removing translation and scale.
    const xy=[]
    for(let col=0;col<24;col++)for(const p of [0,5]){
     const idx=3*(c.first+col*6+p)
     xy.push(Math.round(1000*(t.P[idx+1]-c.eyes[0].cy)/c.eyes[0].rx))
    }
    shapes.add(xy.join(','))
    const m=buildHuman(L),attr=m.root.userData.skin.geometry.attributes
    const colors=attr.color.array.slice(),pos=attr.position.array.slice()
    setFace(m,'sleep')
    assert.notDeepEqual(attr.color.array.slice(c.first*3),colors.slice(c.first*3))
    setFace(m,'open')
    assert.deepEqual(attr.color.array,colors)
    assert.deepEqual(attr.position.array,pos)
    disposeModel(m)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(t.P,3))
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
   for(const e of c.eyes){
    const ray=new T.Raycaster(new T.Vector3(e.cx,e.cy,1),new T.Vector3(0,0,-1))
    if(!(ray.intersectObject(mesh)[0]?.faceIndex*3>=c.first))hidden.push([v.f,lite,k,e.side])
   }
   mesh.material.dispose();geo.dispose()
   count++
  }
 }
 console.log(f.n,count,'hidden',hidden.length)
}
console.log('Hidden samples',hidden.slice(0,12))
assert.equal(shapes.size,64);assert.equal(names.size,64);assert.equal(hidden.length,0)
console.log('PASS',count,'model and shape combinations, 64 unique contours')
