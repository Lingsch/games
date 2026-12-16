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
const keys=['cotB','cotC','cotD']
for(const key of keys){
 const b=BUILDINGS[key]
 assert.equal(b.owner,({cotB:'ada',cotC:'jory',cotD:'nobody'})[key])
 const entry=vale.objs.find(o=>o.to==='in_'+key)
 assert(entry);console.log(key,b.lock,b.yaw,b.door)
 assert.equal(b.lock,key==='cotD'?2:1)
 const c=buildInterior(key)
 G.cell=c;G.cells[c.id]=c
 assert(c.roomBase.visible)
 for(let n=0;n<30&&!c.roomAsset;n++)await tick()
 assert(c.roomAsset.visible&&!c.roomBase.visible)
 assert(c.objs.some(o=>o.kind==='bed') && c.objs.some(o=>o.st==='cook'))
 assert.equal(c.objs.filter(o=>o.kind==='seat').length,2)
 assert.equal(c.objs.find(o=>o.kind==='door').to,'vale')
 assert.equal(c.loose.length,key==='cotD'?6:3)
 console.log(key,c.loose.map(o=>o.item),c.pots?.length)
 assert(!c.col.resolve({...c.spots.in},.32))
 assert.equal(c.pots.length,2)
 assert.equal(c.objs.filter(o=>o.kind==='container').length,4)
 if(key==='cotD'){
  assert.deepEqual(c.loose.slice(-3).map(o=>o.item),['x_necklace','b_wars','x_tag'])
  for(const mask of [-1,0,1,2,3]){
   S.world.flags={ownCottage:mask>=0,cotAlch:mask>0&&!!(mask&1),cotRune:mask>0&&!!(mask&2)}
   const room=buildInterior(key)
   const n=room.col.all.length,visible=()=>room.group.children.filter(m=>m.visible).length
   const v=visible()
   room.sync();room.sync()
   const count=Number(S.world.flags.cotAlch)+Number(S.world.flags.cotRune)
   assert.equal(room.col.all.length,n+count)
   assert.equal(visible(),v+count)
   for(const [name,f] of [['alch','cotAlch'],['rune','cotRune']])
    assert.equal(!room.objs.find(o=>o.st===name).gone,S.world.flags[f])
   assert.deepEqual(room.loose.map(o=>o.id),c.loose.map(o=>o.id))
   assert(!room.col.resolve({...room.spots.in},.32))
  }
 }
 console.log(c.objs.map(o=>o.cid||o.id||o.kind))
 const size=new T.Box3().setFromObject(c.roomAsset).getSize(new T.Vector3())
 assert(size.x>8&&size.x<9.5&&size.z>7&&size.z<7.5)
 S.opts.art=false;await tick()
 assert(!c.roomAsset.visible&&c.roomBase.visible)
 S.opts.art=true
}
G.cells.vale=G.cell=vale
G.player={x:0,z:0}
S.opts.art=false;X.artSync()
// Retain the actual buildings, terrain and collision grid. Limit requests to this batch.
const {SLOTS,FILES}=X.artTest
for(const slot of SLOTS)if(![...keys,...keys.map(k=>'front/'+k)].includes(slot.key)) SLOTS.delete(slot)
assert.equal(SLOTS.size,6)
for(const touch of [false,true])for(const key of keys){
 G.touch=touch
 const b=BUILDINGS[key],slot=[...SLOTS].find(s=>s.key==='front/'+key)
 const approach=()=>Array.from({length:25},(_,i)=>b.d/2+0.75+i/8).filter(d=>vale.col.resolve({x:b.x+d*Math.sin(b.yaw),z:b.z+d*Math.cos(b.yaw)},.32))
 S.opts.art=false;await tick()
 const before=approach()
 for(const [d,lod] of [[5,'near'],[43,'far']]){
  G.player={x:b.x+d,z:b.z}
  S.opts.art=true
  for(let j=0;j<10;j++)await tick()
  assert.equal(slot.cur,'hollin/'+lod+'/'+key+'.glb')
  assert(slot.solids.every(o=>!o.off))
  assert.equal(vale.quayLamps.filter(o=>o.on).length,[...SLOTS].filter(x=>x.cur&&['front/cotB','front/cotC'].includes(x.key)).length)
  assert.deepEqual(approach(),before)
 }
 console.log(key,touch,'existing approach obstructions',before)
 S.opts.art=false;await tick()
 assert(!slot.cur&&slot.solids.every(o=>o.off)&&b.mesh.visible)
}
console.log(window.wfArtErrors?.slice(0,2))
assert(!window.wfArtErrors?.length)
console.log('PASS')
