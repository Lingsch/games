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
const keys=['granny','wickhut','fisher','tower']
for(const [i,key] of keys.entries()){
 const b=BUILDINGS[key],tower=key==='tower'
 assert.equal(b.owner,['granny','wick','aldous','corwin'][i])
 assert.equal(vale.objs.find(o=>o.to==='in_'+key).lock,[0,1,1,0][i])
 const c=buildInterior(key)
 G.cell=c;G.cells[c.id]=c
 assert(c.roomBase.visible)
 for(let n=0;n<40&&!c.roomAsset;n++) await tick()
 assert(c.roomAsset?.visible&&!c.roomBase.visible)
 assert(c.objs.some(o=>o.kind==='bed'))
 assert(c.objs.some(o=>o.kind==='door'&&o.to==='vale'))
 assert(!c.col.resolve({...c.spots.in},.32))
 assert.equal(c.objs.filter(o=>o.kind==='container').length,tower?2:i===0?5:4)
 if(tower){
  assert.deepEqual(c.loose.map(o=>o.item),['b_socks','x_sock','x_sock','sb_elem'])
  for(const st of ['rune','alch'])assert(c.objs.some(o=>o.st===st))
 }else{
  assert(c.objs.some(o=>o.st==='cook'))
  assert.equal(c.objs.filter(o=>o.kind==='seat').length,2)
  assert.equal(c.pots.length,2)
  assert.equal(c.loose.length,i===0?5:3)
 }
 console.log(key,c.loose.map(o=>[o.id,o.item]))
 const size=new T.Box3().setFromObject(c.roomAsset).getSize(new T.Vector3())
 assert(Math.abs(size.x-([7,8,8,9][i]))<.5&&Math.abs(size.z-([6.5,7,7,9][i]))<.5)
 S.opts.art=false;await tick()
 assert(!c.roomAsset.visible&&c.roomBase.visible)
 S.opts.art=true
}
G.cells.vale=G.cell=vale
G.player={x:0,z:0}
S.opts.art=false;X.artSync()
const {SLOTS}=X.artTest
const wanted=['graveyard','shrine',...keys,...keys.map(k=>'front/'+k)]
for(const slot of SLOTS)if(!wanted.includes(slot.key)) SLOTS.delete(slot)
assert.equal(SLOTS.size,wanted.length)
const get=k=>[...SLOTS].find(s=>s.key===k)
for(const touch of [false,true])for(const key of keys){
 G.touch=touch
 const b=BUILDINGS[key],slot=get('front/'+key)
 const approach=()=>Array.from({length:25},(_,i)=>b.d/2+.75+i/8).filter(d=>vale.col.resolve({x:b.x+d*Math.sin(b.yaw),z:b.z+d*Math.cos(b.yaw)},.32))
 S.opts.art=false;await tick()
 const before=approach()
 for(const [d,lod] of [[5,'near'],[66,'far']]){
  G.player={x:b.x+d,z:b.z}
  S.opts.art=true
  for(let j=0;j<15;j++)await tick()
  assert.equal(slot.cur,'landmarks/'+lod+'/'+key+'.glb')
  assert(slot.solids.every(o=>!o.off))
  assert.deepEqual(approach(),before)
  if(key==='tower')assert(!vale.col.resolve({...vale.objs.find(o=>o.to==="in_tower")},.32))
 }
 console.log(key,touch,'baseline blocked samples',before)
 S.opts.art=false;await tick()
 assert(!slot.cur&&slot.solids.every(o=>o.off)&&b.mesh.visible)
}
assert.equal(vale.objs.filter(o=>o.kind==='grave').length,20)
const door=vale.objs.find(o=>o.to==='catacombs')
assert(door.lock===2&&door.key==='k_crypt'&&door.lockId==='d_crypt')
assert(vale.objs.some(o=>o.id==='yewdig'))
for(const key of ['shrine','graveyard']){
 const slot=get(key),p=vale.spots[key]
 assert(slot.x===p.x&&slot.z===p.z)
 for(const [d,lod] of [[5,'near'],[66,'far']]){
  G.player={x:p.x+d,z:p.z}
  S.opts.art=true
  for(let j=0;j<20;j++)await tick()
  assert.equal(slot.cur,'landmarks/'+lod+'/'+key+'.glb')
 }
 S.opts.art=false;await tick()
 assert(!slot.cur)
}
console.log(window.wfArtErrors?.slice(0,2))
assert(!window.wfArtErrors?.length)
console.log('PASS')
