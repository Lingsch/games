import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.window=globalThis;globalThis.ProgressEvent=class {}
globalThis.fetch=async r=>new Response(fs.readFileSync(new URL(r.url??r)))
const {pathToFileURL}=await import('node:url'),{resolve}=await import('node:path')
const game=pathToFileURL(resolve(process.argv[2]||'wayfarer')+'/')
const js=n=>import(new URL('js/'+n+'.js',game))
const {portraitFor}=await js('charmodels'),{makeLook}=await js('chars')
const {forms,clean,express}=await js('creation'),{G,S}=await js('core')
S.opts={newPeople:true,quality:1}
const {faceSurface}=await js('faceSurface');let overlaps=0,maxDepth=0;let count=0
for(const [i,f] of forms.entries())for(const lite of [false,true]){
 G.touch=lite
 const m=f.models[0]
 for(let ruin=0;ruin<6;ruin++)for(const extreme of [-2,2]){
 const o=clean({v:1,form:f.k,variant:m.f,ruin,height:extreme,frame:extreme,head:extreme,jaw:extreme,growth:3,mantlePattern:2,mark:2,coat:extreme===2?7:8,belt:4,antenna:i===12?2:0,gills:i===1?2:0,wings:i===14?1:0,crest:i===2?2:0})
 const L=makeLook('review'+i,{creation:o,hat:null})
 let v
 for(let attempt=0;attempt<150&&!v;attempt++){v=portraitFor(L);if(!v)await new Promise(r=>setTimeout(r,10))}
 assert(v,f.n+' failed to load')
 const attrs={position:{array:v.P,count:v.J.length},color:{array:v.C}}
 const model={pose:{},root:{userData:{skin:{geometry:{attributes:attrs}}}},creation:v.creation}
 const c=v.creation,front=faceSurface(v.P,v.J,v.jn,c.ornament,c.eyeY)
 for(const name of ['talk1','talk2','angry','happy','hurt','shut','open']){
  express(model,name)
  if(name==='shut')continue
  const n=lite?12:24
  for(const start of [c.first,(c.first+v.J.length)/2]){
   for(let j=start+18*n;j<start+24*n;j+=3){
    const [x,y,z]=v.P.subarray(3*j,3*j+3),over=front(x,y)-z
    if(over>.0004){overlaps++;maxDepth=Math.max(maxDepth,over)}
   }
  }
 }
 for(const k of ['P','N','C'])assert(v[k].every(Number.isFinite),f.k)
 if(process.env.WAYFARER_REVIEW_IMAGES&&!lite&&extreme===2){const key='images/'+String(i).padStart(2,'0')+'-'+ruin;for(const k of ['P','C'])fs.writeFileSync(key+k,Buffer.from(v[k].buffer));fs.writeFileSync(key+'.txt',f.n+'\n'+v.creation.eyeY)}
 count++
 }}
console.log({overlaps,maxDepth});assert.equal(overlaps,0);console.log(count+' mesh configurations, '+count*7+' expression transitions')
