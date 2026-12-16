import {js,T,CHARS} from './survey.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {G,S,X}=await js('core'),{portraitFor,BODY}=await js('charmodels')
const {makeLook,buildHuman,animate,setFace,disposeModel}=await js('chars')
const {clean,forms,fields}=await js('creation'),{studio,frame}=await js('studio')
S.opts={newPeople:true,quality:1}
const record=[],states=['shut','sleep','happy','angry','hurt','talk1','talk2','open']
async function get(look){
 for(let i=0;i<300;i++){
  const t=portraitFor(look)
  if(t)return t
  if(globalThis.wfArtErrors?.length)throw Error(String(wfArtErrors))
  await new Promise(r=>setTimeout(r,5))
 }
 throw Error('Load timed out '+look.creation.variant)
}
const draft=studio()
for(const [i,f] of forms.entries()){
 draft.change('form',i)
 assert.equal(draft.save().form,f.k)
 for(const [j,model] of f.models.entries()){
  draft.change('variant',j)
  const appearance=JSON.parse(JSON.stringify(draft.save()))
  assert.equal(appearance.variant,model.f)
  const look=makeLook('creator',{people:f.inGame||'human',creation:appearance,old:false,hat:null})
  for(const touch of [false,true]){
   G.touch=touch
   const t=await get(look)
   assert(t.P.every(Number.isFinite)&&t.N.every(Number.isFinite)&&t.C.every(Number.isFinite))
   assert(BODY.every(n=>t.joints[n]))
   const c=t.creation
   assert.equal(c.eyes.length,2)
   assert(c.eyes.every(e=>e.rx>.012&&e.ry>.012),model.n)
   const m=buildHuman(look)
   assert.equal(m.creation.form,f.k)
   const sk=m.root.userData.skin
   assert.equal(sk.geometry.attributes.position.count,t.J.length)
   const prev=t.P.slice()
   for(const name of states){
    setFace(m,name)
    assert(sk.geometry.attributes.position.array.every(Number.isFinite))
   }
   assert.deepEqual(sk.geometry.attributes.position.array,prev)
   for(const state of [{},{speed:3},{speed:6},{talk:true},{sleep:true},{sit:true},{hurt:.4}]){
    animate(m,1/30,state);m.root.updateMatrixWorld(true)
    assert(sk.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
   }
   const cam=new T.PerspectiveCamera(51,touch?.5:1.8,.05,50)
   for(const close of [true,false])for(let turn=0;turn<4;turn++){
    frame(cam,{x:0,y:0,z:0,yaw:0,model:m},{turn,close},!touch)
    assert(cam.position.toArray().every(Number.isFinite))
   }
   disposeModel(m)
   const altered=await get({...look,creation:{...appearance,trait:2}})
   const delta=t.P.reduce((d,v,k)=>Math.max(d,Math.abs(v-altered.P[k])),0)
   assert(delta>.001,model.n+' trait '+delta)
   if(!touch){
    const eyes=c.eyes.map(({side,joint,cx,cy,rx,ry,z})=>({side,joint,center:[cx,cy,z],radii:[rx,ry]}))
    record.push({form:f.k,variant:model.f,scale:c.scale,control:f.label,eyes,triangles:t.J.length/3})
   }
   if(!j)for(const value of [-2,2]){
    const alt=await get({...look,creation:{...appearance,...Object.fromEntries(fields.map(n=>[n,value]))}})
    assert(alt.P.every(Number.isFinite))
   }
  }
 }
 console.log('PASS',f.n,f.models.length)
}
assert(!clean({v:1,form:'unknown'}))
assert(!portraitFor({people:'human'}))
assert(!portraitFor({people:'human',creation:draft.save(),quayCourier:true}))
S.opts.newPeople=false
assert(!portraitFor({people:'human',creation:draft.save()}))
assert(!globalThis.wfArtErrors?.length)
const doc={version:1,stage:'draft',scope:'character attachments',space:'unscaled rig rest space, Y up, metres',objects:[],placements:record}
if(process.argv.includes('--write'))fs.writeFileSync('creation.placements.json',JSON.stringify(doc,(_,v)=>typeof v==='number'?+v.toFixed(6):v,2)+'\n')
else assert.deepEqual(JSON.parse(JSON.stringify(doc,(_,v)=>typeof v==='number'?+v.toFixed(6):v)),JSON.parse(fs.readFileSync('creation.placements.json')))
console.log('Variants',record.length)
