import {js} from './survey.mjs'
import assert from 'node:assert/strict'
const {TRADES}=await js('farwords'),{resident}=await js('lineage'),{posture}=await js('trades')
const {farLook}=await js('creation')
const {S}=await js('core'),{makeLook,buildHuman,animate,disposeModel}=await js('chars'),{portraitFor}=await js('charmodels')
S.opts={newPeople:true,quality:1}
const original=process.argv.includes('--compare')?(await js('old')).resident:null
let count=0
const outfits=new Set()
for(let gx=0;gx<120;gx++){
 const land={seed:399,gx,gy:7,zone:'canyon',folkNames:Array.from({length:10},(_,i)=>({trade:TRADES[(gx+i)%TRADES.length]}))}
 for(const id of [-1,0,1,2,3,4,100,101,102,103,104,'envoy']){
  const a=resident(land,id),b=resident(land,id,'green')
  assert.deepEqual(b,{...a,ruin:3})
  if(original)for(const [k,v] of Object.entries(original(land,id)))assert.equal(a[k],v,k)
  if(id===0)outfits.add([a.coat,a.mantle,a.belt,a.badge,a.bearing].join(','))
  if(id>=100)assert.equal(a.coat,resident(land,id-95).coat)
  count++
 }
}
assert.equal(outfits.size,TRADES.length)
for(const [i,trade] of TRADES.entries()){
 const look=makeLook(trade,farLook({seed:9,gx:i,gy:1,folkNames:[{trade}]},0))
 let t
 for(let k=0;k<300&&!t;k++){t=portraitFor(look);if(!t)await new Promise(r=>setTimeout(r,10))}
 assert(t)
 const m=buildHuman(look)
 assert.equal(m.creation.bearing,look.creation.bearing)
 for(const state of [{},{speed:3},{speed:6},{talk:true},{sit:true},{sleep:true}]){
  animate(m,.03,state);m.root.updateMatrixWorld(true)
  assert(m.root.userData.skin.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
 }
 const pose={spine:[0,0,0],head:[0,0,0]}
 posture(m,pose,{act:true},1,4)
 assert.deepEqual(pose.spine,[0,0,0])
 disposeModel(m)
}
console.log('PASS',count,'identities,',outfits.size,'trade outfits and postures, baseline comparison',!!original)
