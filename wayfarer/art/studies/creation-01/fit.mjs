import assert from 'node:assert/strict'
import {js,T} from './survey.mjs'
const {S}=await js('core'),{forms,clean,fields}=await js('creation'),{portraitFor}=await js('charmodels')
S.opts={newPeople:true}
for(const f of forms){
 const look={creation:clean({v:1,form:f.k}),people:f.inGame||'human',hairStyle:2}
 let t
 for(let i=0;i<400&&!t;i++){
  t=portraitFor(look)
  if(!t)await new Promise(r=>setTimeout(r,8))
 }
 assert(t)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(t.P,3))
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 let hit=0,total=0
 for(const e of t.creation.eyes)for(const x of [-.6,-.3,0,.3,.6])for(const y of [-.5,0,.5]){
  const ray=new T.Raycaster(new T.Vector3(e.cx+e.rx*x,e.cy+e.ry*y,1),new T.Vector3(0,0,-1))
  const visible=ray.intersectObject(mesh)[0]?.faceIndex*3>=t.creation.first
  if(visible)hit++
  if(!x&&!y)assert(visible,f.n+' pupil hidden')
  total++
 }
 for(const k of [...fields,'mood','iris','pupil',...(f.inGame==='human'?[]:['tone'])]){
  const a=portraitFor({...look,creation:{...look.creation,[k]:k==='pupil'&&f.pupil==='slit'?1:2}})
  assert(t.creation.scale!==a.creation.scale||t.P.some((v,i)=>v!==a.P[i])||t.C.some((v,i)=>v!==a.C[i]),f.n+' unchanged '+k)
 }
 assert(t.creation.mouth.length>0)
 console.log(f.n,hit+'/'+total,'front eye rays',t.creation.mouth.length,'expression vertices')
}
