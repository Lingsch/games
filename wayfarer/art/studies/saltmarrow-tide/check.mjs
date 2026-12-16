import {G,S,X,vale,keys,inventory,syncUps,buildInterior,BUILDINGS} from './survey.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const expected=JSON.parse(fs.readFileSync('inventory.json')).sites
const {SLOTS,REACH}=X.artTest
const sync=()=>X.artSync()
async function until(condition,name){
 for(let i=0;i<160;i++){
  sync()
  if(condition())return
  if(window.wfArtErrors?.length)throw Error(String(wfArtErrors))
  await new Promise(r=>setTimeout(r,7))
 }
 throw Error(name+JSON.stringify(X.artTest.shown()))
}
G.cells.vale=G.cell=vale;G.player={x:0,z:0}
S.opts.art=false;sync()
const slots=[...SLOTS];SLOTS.clear()
for(const k of keys){
 const c=buildInterior(k)
 G.cells[c.id]=G.cell=c
 assert.deepEqual(JSON.parse(JSON.stringify(inventory(k,c))),expected[k],k)
 assert(c.roomBase?.visible,k)
 S.opts.art=true
 await until(()=>c.roomAsset?.visible&&!c.roomBase.visible,k)
 for(const u of c.ups||[])for(const on of [true,false]){
  S.world.flags[u.f]=on;syncUps(c)
  assert(u.meshes.every(m=>m.visible===on)&&u.obs.every(o=>o.gone===!on))
 }
 S.opts.art=false;sync()
 assert(c.roomBase.visible&&!c.roomAsset.visible)
}
console.log('rooms',keys.length)
G.cell=vale
const quays=slots.filter(s=>s.key?.startsWith('coast/'))
assert.equal(quays.length,10)
function path(b){
 return Array.from({length:25},(_,i)=>{
  const d=b.d/2+i*.216
  const v={x:b.x+Math.sin(b.yaw||0)*d,z:b.z+Math.cos(b.yaw||0)*d}
  vale.col.resolve(v,.32)
  return [v.x,v.z]
 })
}
for(const touch of [false,true]){
 G.touch=touch
 for(const k of [...keys,...quays.map(s=>s.key)]){
  const b=BUILDINGS[k]
  const t=slots.find(s=>s.key===(b?'tide/'+k:k))
  assert(t,k)
  const f=slots.find(s=>s.key==='front/'+k)
  if(b)SLOTS.add(t.parent)
  if(f)SLOTS.add(f)
  SLOTS.add(t)
  G.player.x=t.x;G.player.z=t.z+4
  S.opts.art=!!b
  if(b){
   SLOTS.delete(t)
   await until(()=>t.parent.cur&&(!f||f.cur),k)
   SLOTS.add(t)
  }
  const baseline=b&&path(b)
  S.opts.art=true
  await until(()=>t.cur===t.files[0],k)
  if(b)assert.deepEqual(path(b),baseline,k)
  if(k==='gullA'){
   S.world.flags.gullBurned=true;sync();assert(!t.cur)
   S.world.flags.gullBurned=false
  }
  G.player.z=t.z+(b?39:REACH().hd+12)
  await until(()=>t.cur===t.files[1],k)
  S.opts.art=false;sync();assert(!t.cur&&(!t.solids||t.solids.every(c=>c.off)))
  SLOTS.clear()
 }
 console.log('distance transitions',touch?'touch':'desktop')
}
for(const on of [false,true]){
 S.world.flags.lightLit=on;vale.sync()
 assert.equal(vale.lighthouse.visible,on)
}
for(const x of [-34,0,34]){
 assert(vale.objs.some(o=>o.kind==='fishing'&&o.x===x&&o.z===-1099))
 assert(vale.noBoat.some(o=>o.x===x&&o.z===-1080))
}
assert(!window.wfArtErrors?.length)
console.log('PASS')
