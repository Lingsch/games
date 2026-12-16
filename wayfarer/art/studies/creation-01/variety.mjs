import {js,CHARS} from './survey.mjs'
import assert from 'node:assert/strict'
const {G,S}=await js('core'),{portraitFor}=await js('charmodels')
const {makeLook}=await js('chars'),{resident,options,disasters}=await js('lineage')
const {clean,farLook}=await js('creation')
S.opts={newPeople:true,quality:1}
const seen=new Set()
for(let gx=0;gx<100;gx++)for(let id=-1;id<11;id++){
 const l={seed:199,gx,gy:42,zone:'isles'},o=farLook(l,id)
 assert.deepEqual(o,farLook({...l},id))
 for(const [i,k] of disasters.entries())assert.deepEqual(farLook(l,id,k).creation,{...o.creation,ruin:i})
 seen.add(JSON.stringify(o))
}
console.log('Distinct records',seen.size,'of 1200')
assert.equal(seen.size,1200)
async function get(f,m,o){
 const L=makeLook('sample',{creation:clean({form:f.k,v:1,variant:m.f,...o})})
 for(let i=0;i<300;i++){
  const t=portraitFor(L)
  if(t){
   assert(t.P.every(Number.isFinite)&&t.N.every(Number.isFinite)&&t.C.every(Number.isFinite))
   return t
  }
  await new Promise(r=>setTimeout(r,5))
 }
 throw Error(m.f)
}
let total=0,max=0
for(const f of CHARS){
 for(const m of f.models)for(const touch of [false,true]){
  G.touch=touch
  for(let ruin=1;ruin<=5;ruin++){
   const t=await get(f,m,{ruin,horns:1+ruin%4,antenna:1+ruin%3,gills:1+ruin%3,crest:1+ruin%3,tattoo:ruin,wings:1+ruin%4})
   const added=(t.creation.first-t.creation.ornament)/3
   assert(added>100);max=Math.max(max,added);total++
  }
 }
 console.log(f.n,total,max)
}
for(const k of ['cut','tattoo','horns','gills','antenna','crest','wings']){
 for(let i=1;i<options[k].length;i++){
  const t=await get(CHARS[0],CHARS[0].models[0],{[k]:i})
  if(k!=='cut'||i>1)assert(t.creation.first>t.creation.ornament,k+i)
 }
}
console.log('PASS',total,'corrupted models. Max additional triangles in stress test',max)
