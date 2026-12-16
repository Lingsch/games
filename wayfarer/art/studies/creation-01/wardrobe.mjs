import {js,CHARS} from './survey.mjs'
import assert from 'node:assert/strict'
const {S,G}=await js('core'),{portraitFor}=await js('charmodels')
const {makeLook,buildHuman,disposeModel,animate}=await js('chars'),{studio}=await js('studio')
const {clean}=await js('creation')
S.opts={newPeople:true,quality:1}
let index=0,max=0
for(const [i,f] of CHARS.entries()){
 const ui=studio()
 ui.change('form',i)
 for(const [j,m] of f.models.entries())for(const touch of [true,false]){
  G.touch=touch
  ui.change('variant',j)
  const settings={coat:index%6+1,cloth:index%10,border:index%6,mantle:index%4+1,belt:index%5+1,badge:index%5+1,ruin:index%6}
  for(const [k,v] of Object.entries(settings))ui.change(k,v)
  const o=clean(JSON.parse(JSON.stringify(ui.save())))
  for(const [k,v] of Object.entries(settings))assert.equal(o[k],v)
  const L=makeLook('dress',{creation:o})
  let t
  for(let k=0;k<300&&!t;k++){t=portraitFor(L);if(!t)await new Promise(r=>setTimeout(r,10))}
  assert(t&&t.P.every(Number.isFinite)&&t.N.every(Number.isFinite)&&t.C.every(Number.isFinite),m.f)
  const n=(t.creation.first-t.creation.ornament)/3
  assert(n>100);max=Math.max(n,max)
  const a=buildHuman(L)
  for(const state of [{},{speed:3},{speed:7},{sit:true},{sleep:true},{talk:true}]){
   animate(a,1/30,state);a.root.updateMatrixWorld(true)
   assert(a.root.userData.skin.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
  }
  disposeModel(a);index++
 }
 console.log(f.n,index)
}
console.log('PASS',index,'dressed forms, max added triangles including corruption',max)
