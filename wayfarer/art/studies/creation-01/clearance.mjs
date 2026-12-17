import {js} from './survey.mjs'
import assert from 'node:assert/strict'
const {S,G}=await js('core'),{features}=await js('features'),{studio}=await js('studio')
const {makeLook}=await js('chars'),{portraitFor}=await js('charmodels')
const {forms,clean,farLook}=await js('creation')
S.opts={newPeople:true,quality:1}
const {faceSurface}=await js('faceSurface'),{complexion}=await js('complexion')
let checks=0,lips=0,extra=0
const draft=studio(),keys=Object.keys(complexion)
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
assert.equal(seen.size,28)
for(const [i,f] of forms.entries()){
 draft.change('form',i);draft.change('tab',11)
 for(const key of keys)assert.equal(clean({form:f.k,v:1})[key],0)
 for(const [j,v] of f.models.entries())for(const lite of [false,true]){
  G.touch=lite;draft.change('variant',j)
  for(let k=0;k<4;k++){
   draft.change('cutEye',k)
   for(const [key,n] of Object.entries({growth:3,mantlePattern:4,mark:6}))draft.change(key,1+(i+j+k)%n)
   for(const [a,key] of keys.entries())draft.change(key,1+(i+j+k+a)%(complexion[key].length-1))
   for(const [a,key] of Object.keys(features).entries())draft.change(key,1+(i+j+k+a)%5)
   const o=clean(JSON.parse(JSON.stringify(draft.save())))
   for(const key of keys)assert.equal(o[key],draft.save()[key])
   const L=makeLook('features',{creation:o,hat:null,beard:0})
   let t
   for(let n=0;n<300&&!t;n++){t=portraitFor(L);if(!t)await new Promise(r=>setTimeout(r,8))}
   assert(t&&t.P.every(Number.isFinite)&&t.N.every(Number.isFinite))
   const c=t.creation
   assert.equal(c.eyes[0].design,f.cuts[k][0])
   const {P,J,jn}=t,front=faceSurface(P,J,jn,c.ornament,c.eyeY)
   const decorated=faceSurface(P,J,jn,c.first,c.eyeY)
   const n=lite?12:24
   for(const start of [c.first,(c.first+J.length)/2]){
    for(let col=0;col<=n;col++){
     const a=3*(start+(col===n?6*n-5:6*col)),b=a+(col===n?3:15)
     for(const h of [.25,.5,.75]){
      const y=P[a+1]*(1-h)+P[b+1]*h,z=P[a+2]*(1-h)+P[b+2]*h
      assert(z>decorated(P[a],y),f.n+" "+j+" "+k+" "+col)
      checks++
     }
    }
   }
   if(i===6){
    for(let q=c.ornament;q<c.ornament+192;q++){
     const x=P[q*3],y=P[q*3+1],z=P[q*3+2]
     assert(Math.abs(z-front(x,y)-.004)<.0001&&z>.12)
    }
    lips++
   }
   const triangles=(c.first-c.ornament)/3-(i===6?64:0)
   assert(triangles>0)
   extra=Math.max(extra,triangles)
   count++
  }
 }
 console.log(f.n,count,checks,lips,extra)
}
assert.equal(count,584)
assert.equal(lips,96)
