import {inventory} from './sites.mjs'
import {G,S,X,T,vale} from '../saltmarrow-tide/survey.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const expected=JSON.parse(fs.readFileSync('coast.json'))
assert.deepEqual(inventory,expected)
const {SLOTS,FILES,REACH,decide}=X.artTest
G.cells.vale=G.cell=vale;G.player={x:0,z:0}
const sync=()=>X.artSync()
S.opts.art=false;sync()
const coast=[...SLOTS].filter(s=>s.shore)
SLOTS.clear()
assert.equal(coast.length,39)
assert.equal(Object.keys(vale.shoreBase).length,15)
for(const [k,m] of Object.entries(vale.shoreBase)){
 const [x,y,z]=inventory.sites[k].origin
 const bounds=new T.Box3().setFromObject(m)
 assert(bounds.getCenter(new T.Vector3()).distanceTo(new T.Vector3(x,y,z))<7,k)
}
const probes=vale.objs.filter(o=>inventory.objects.some(q=>q.x===o.x&&q.z===o.z))
function routes(){
 return probes.map(o=>Array.from({length:16},(_,i)=>{
  const v={x:o.x+Math.cos(i*Math.PI/8)*.65,z:o.z+Math.sin(i*Math.PI/8)*.65}
  vale.col.resolve(v,.32,o.y);return [v.x,v.z]
 }))
}
const base=routes()
async function until(fn,name){
 for(let i=0;i<400;i++){
  sync()
  if(window.wfArtErrors?.length)throw Error(String(window.wfArtErrors))
  if(fn())return
  await new Promise(r=>setTimeout(r,5))
 }
 throw Error(name+JSON.stringify(X.artTest.shown()))
}
for(const touch of [false,true]){
 G.touch=touch
 for(const t of coast){
  const key=t.key.split('/')[1],old=vale.shoreBase[key]
  SLOTS.add(t);G.player.x=t.x;G.player.z=t.z+4;S.opts.art=true
  await until(()=>t.cur===t.files[0],key)
  assert(!old?.visible)
  assert.deepEqual(routes(),base)
  if(t.skip){
   S.world.flags.gullBurned=true;sync();assert(!t.cur)
   S.world.flags.gullBurned=false
  }
  G.player.z=t.z+68
  await until(()=>t.cur===t.files[1],key)
  assert(!old?.visible)
  S.opts.art=false;sync();assert(!t.cur&&(!old||old.visible))
  SLOTS.clear()
 }
 for(const t of coast)SLOTS.add(t)
 S.opts.art=true;G.player.x=0;G.player.z=-1000
 await until(()=>coast.every(s=>!!s.cur===!!decide(s,Math.hypot(s.x,s.z+1000),REACH(),true)),'square')
 const hd=coast.filter(t=>t.cur===t.files[0]).length
 assert(hd>0&&hd<=(touch?2:4))
 console.log(touch?'touch':'desktop',hd,'HD at market')
 S.opts.art=false;sync();SLOTS.clear()
}
const t=coast.find(s=>s.key==='shore/packet')
SLOTS.add(t)
S.opts.art=true;G.player.x=t.x;G.player.z=t.z
for(const f of t.files)FILES.get(f).st='err'
sync()
assert(!t.cur&&vale.shoreBase.packet.visible)
console.log('PASS',probes.length,'nearby objects, 39 sites, 15 base swaps, missing-file fallback')
