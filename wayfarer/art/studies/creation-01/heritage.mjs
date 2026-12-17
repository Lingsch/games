import {js} from './survey.mjs'
import assert from 'node:assert/strict'
const {S,G}=await js('core'),{studio}=await js('studio')
const {makeLook}=await js('chars'),{portraitFor}=await js('charmodels')
const {forms,clean,farLook}=await js('creation')
const {faceSurface}=await js('faceSurface'),{heritage,peoples,decorate}=await js('heritage')
S.opts={newPeople:true,quality:1}
const draft=studio(),keys=Object.keys(heritage),seen=new Set()
for(let gx=0;gx<120;gx++)for(let id=0;id<10;id++){
 const land={seed:87,gx,gy:4,zone:'jungle'},x=farLook(land,id).creation
 for(const k of keys)seen.add(k+x[k])
 for(const disaster of ['lich','green','titan','gold','wizard'])
  assert.deepEqual({...farLook(land,id,disaster).creation,ruin:0},x)
}
assert.equal(seen.size,28)
let count=0,peak=0
for(const [i,f] of forms.entries()){
 draft.change('form',i);draft.change('tab',12)
 const page=draft.page('')
 for(const label of peoples[i].slice(3).flatMap(a=>a.split('|')))assert(page.includes(label))
 for(const key of keys)assert.equal(clean({form:f.k,v:1})[key],0)
 for(const [j,v] of f.models.entries())for(const lite of [false,true]){
  G.touch=lite;draft.change('variant',j)
  const base=clean({form:f.k,v:1,variant:v.f})
  for(const [a,key] of keys.entries())draft.change(key,1+(i+j+a)%(heritage[key].length-1))
  const o=clean(JSON.parse(JSON.stringify(draft.save())))
  for(const key of keys)assert.equal(o[key],draft.save()[key])
  const L=makeLook('heritage',{creation:o,hat:null,beard:0})
  let t
  for(let n=0;n<300&&!t;n++){t=portraitFor(L);if(!t)await new Promise(r=>setTimeout(r,8))}
  assert(t&&t.P.every(Number.isFinite)&&t.C.every(Number.isFinite))
  const {P,J,jn,C,creation:c}=t,front=faceSurface(P,J,jn,c.ornament,c.eyeY)
  const args={front,C,faceY:c.eyeY,skull:1,lite}
  function sample(data){
   const out=[]
   decorate(data,{...args,direct:(x,y,z,...rest)=>out.push(x,y,z,...rest[0])})
   assert(out.every(Number.isFinite)&&out.length%18===0)
   return out
  }
  assert.equal(sample(base).length,0)
  const combined=sample(o)
  assert.equal(combined.length/18,(c.first-c.ornament)/3-(i===6?64:0))
  peak=Math.max(peak,combined.length/18)
  for(const key of ['growth','mantlePattern','mark']){
   const shapes=new Set()
   for(let k=1;k<heritage[key].length;k++){
    const out=sample({...base,[key]:k})
    assert(out.length>0,f.n+' '+j+' '+key+k)
    shapes.add(JSON.stringify(out))
    count++
   }
   assert.equal(shapes.size,heritage[key].length-1,f.n+' '+key)
  }
  for(const key of ['markPigment','markStrength']){
   const colors=new Set(heritage[key].map((_,k)=>JSON.stringify(sample({...base,mark:1,[key]:k}))))
   assert.equal(colors.size,heritage[key].length,f.n+' '+key)
  }
 }
 console.log(f.n,count,peak)
}
assert.equal(count,1898)
