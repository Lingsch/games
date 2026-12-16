import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.window=globalThis
globalThis.ProgressEvent=class {}
globalThis.fetch=async r=>new Response(fs.readFileSync(new URL(r.url)))
const T=await import('../../../wayfarer/js/three.js')
T.TextureLoader.prototype.load=function(url,cb){assert(fs.existsSync(new URL(url)));queueMicrotask(cb);return new T.Texture()}
const {G,S,X}=await import('../../../wayfarer/js/core.js'),{BUILDINGS,buildInterior}=await import('../../../wayfarer/js/places.js')
await import('../../../wayfarer/js/art.js')
S.opts={art:true};S.world={flags:{},unlocked:{}}
const {buildVale}=await import('../../../wayfarer/js/world.js'), {buildPlaces}=await import('../../../wayfarer/js/places.js')
const vale=buildVale(new T.Scene())
buildPlaces(vale)
const tick=async()=>{X.artSync();await new Promise(r=>setTimeout(r,12))}
const keys=['farmN','farmW','farmW2','farmS','mill']
for(const [i,key] of keys.entries()){
 const b=BUILDINGS[key],mill=key==='mill'
 assert.equal(b.owner,['hartley','barrow','ysolde','colm','haskett'][i])
 assert.equal(b.lock,mill?0:1)
 const c=buildInterior(key)
 G.cell=c;G.cells[c.id]=c
 assert(c.roomBase.visible)
 for(let n=0;n<40&&!c.roomAsset;n++) await tick()
 assert(c.roomAsset?.visible&&!c.roomBase.visible)
 assert(c.objs.some(o=>o.kind==='bed'))
 assert(c.objs.some(o=>o.kind==='door'&&o.to==='vale'))
 assert(!c.col.resolve({...c.spots.in},.32))
 assert.equal(c.objs.filter(o=>o.kind==='container').length,mill?5:4)
 if(mill){
  assert.deepEqual(c.loose.map(o=>o.item),['f_ghostloaf','f_ghostloaf'])
  assert(c.objs.some(o=>o.to==='millrace'))
 }else{
  assert(c.objs.some(o=>o.st==='cook'))
  assert.equal(c.objs.filter(o=>o.kind==='seat').length,2)
  assert.equal(c.pots.length,2)
  assert.equal(c.loose.length,3)
 }
 console.log(key,c.loose.map(o=>[o.id,o.item]))
 const size=new T.Box3().setFromObject(c.roomAsset).getSize(new T.Vector3())
 assert(Math.abs(size.x-(mill?9:8))<.5&&Math.abs(size.z-(mill?8:7))<.5)
 S.opts.art=false;await tick()
 assert(!c.roomAsset.visible&&c.roomBase.visible)
 S.opts.art=true
}
G.cells.vale=G.cell=vale
G.player={x:0,z:0}
S.opts.art=false;X.artSync()
const {SLOTS}=X.artTest
const wanted=['wheel',...keys,...keys.map(k=>'front/'+k),...keys.slice(0,4).map(k=>k+'_barn')]
for(const slot of SLOTS)if(!wanted.includes(slot.key)) SLOTS.delete(slot)
assert.equal(SLOTS.size,wanted.length)
const get=k=>[...SLOTS].find(s=>s.key===k)
for(const touch of [false,true])for(const key of keys){
 G.touch=touch
 const b=BUILDINGS[key],slot=get('front/'+key),barn=get(key+'_barn')
 const approach=()=>Array.from({length:25},(_,i)=>b.d/2+.75+i/8).filter(d=>vale.col.resolve({x:b.x+d*Math.sin(b.yaw),z:b.z+d*Math.cos(b.yaw)},.32))
 S.opts.art=false;await tick()
 const before=approach()
 for(const [d,lod] of [[5,'near'],[66,'far']]){
  G.player={x:b.x+d,z:b.z}
  S.opts.art=true
  for(let j=0;j<15;j++)await tick()
  assert.equal(slot.cur,'farms/'+lod+'/'+key+'.glb')
  assert(slot.solids.every(o=>!o.off))
  assert.deepEqual(approach(),before)
  if(barn){
   const fallback=vale.barns.find(k=>k.key===barn.key).mesh
   assert.equal(barn.cur,'farms/'+lod+'/'+barn.key+'.glb')
   assert(!fallback.visible)
   assert.equal(barn.holder.position.distanceTo(fallback.position),0)
  }else{
   const wheel=get('wheel')
   assert(wheel.inst)
   vale.millWheel.rotation.x=1.234
   X.questTick(.333)
   assert.equal(wheel.holder.rotation.x,1.234)
  }
 }
 console.log(key,touch,'baseline blocked samples',before)
 S.opts.art=false;await tick()
 assert(!slot.cur&&slot.solids.every(o=>o.off)&&b.mesh.visible)
 if(barn)assert(vale.barns.find(k=>k.key===barn.key).mesh.visible)
}
console.log(window.wfArtErrors?.slice(0,2))
assert(!window.wfArtErrors?.length)
console.log('PASS')
