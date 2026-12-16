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
const toggles=['wallsideAlch','wallsideRune','wallsideBox']
for(const key of ['houseF','wallside']){
 const b=BUILDINGS[key],isHome=key==='wallside'
 assert.equal(b.owner,isHome?'nobody':'tobin')
 const entry=vale.objs.find(o=>o.to==='in_'+key)
 assert(entry);assert.equal(b.lock,isHome?3:1)
 assert.equal(b.o.lock,isHome?3:1)
 const c=buildInterior(key)
 G.cell=c;G.cells[c.id]=c
 assert(c.roomBase.visible)
 await tick()
 assert(c.roomAsset.visible&&!c.roomBase.visible)
 assert(c.objs.some(o=>o.kind==='bed') && c.objs.some(o=>o.st==='cook'))
 assert.equal(c.objs.filter(o=>o.kind==='seat').length,2)
 assert.equal(c.objs.find(o=>o.kind==='door').to,'vale')
 assert.equal(c.loose.length,isHome?2:3)
 console.log(key,c.loose.map(o=>o.item),c.pots?.length)
 assert(!c.col.resolve({...c.spots.in},.32))
 if(isHome){
  for(const mask of [-1,0,1,2,3,4,5,6,7,0]){
   S.world.flags.ownWallside=mask>=0
   toggles.forEach((f,i)=>S.world.flags[f]=mask>0&&!!(mask&(1<<i)))
   c.sync()
   assert.equal(c.ups.length,3)
   for(const u of c.ups){
    const on=S.world.flags[u.f]
    assert(u.meshes.every(m=>m.visible===on))
    assert(u.cols.every(k=>k.off===!on))
    assert(u.obs.every(o=>o.gone===!on))
   }
   assert(c.objs.some(o=>o.cid==='home_wallside_box'&&o.gone===!S.world.flags.wallsideBox))
  }
 }
 const size=new T.Box3().setFromObject(c.roomAsset).getSize(new T.Vector3())
 assert(size.x>8&&size.x<8.5&&size.z>7&&size.z<7.5)
 S.opts.art=false;await tick()
 assert(!c.roomAsset.visible&&c.roomBase.visible)
 S.opts.art=true
}
G.cells.vale=G.cell=vale
G.player={x:0,z:0}
S.opts.art=false;X.artSync()
// Retain the actual buildings, terrain and collision grid. Limit requests to this batch.
const {SLOTS,FILES}=X.artTest
for(const slot of SLOTS)if(!['houseF','wallside','front/houseF','front/wallside'].includes(slot.key)) SLOTS.delete(slot)
assert.equal(SLOTS.size,4)
for(const touch of [false,true])for(const key of ['houseF','wallside']){
 G.touch=touch
 const b=BUILDINGS[key],slot=[...SLOTS].find(s=>s.key==='front/'+key)
 const approach=()=>Array.from({length:25},(_,i)=>4+i/8).filter(d=>vale.col.resolve({x:b.x+d*Math.sin(b.yaw),z:b.z+d*Math.cos(b.yaw)},.32))
 S.opts.art=false;await tick()
 const before=approach()
 for(const [d,lod] of [[5,'near'],[43,'far']]){
  G.player={x:b.x+d,z:b.z}
  S.opts.art=true
  for(let j=0;j<10;j++)await tick()
  assert.equal(slot.cur,'halwick/'+lod+'/'+key+'.glb')
  assert(slot.solids.every(o=>!o.off))
  assert.deepEqual(approach(),before)
 }
 console.log(key,touch,'existing approach obstructions',before)
 S.opts.art=false;await tick()
 assert(!slot.cur&&slot.solids.every(o=>o.off)&&b.mesh.visible)
}
console.log(window.wfArtErrors?.slice(0,2))
assert(!window.wfArtErrors?.length)
console.log('PASS')
