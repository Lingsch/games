import assert from 'node:assert/strict'
import fs from 'node:fs'
globalThis.window=globalThis
globalThis.ProgressEvent=class {}
globalThis.fetch=async r=>new Response(fs.readFileSync(new URL(r.url??r)))
const {pathToFileURL}=await import('node:url'),{resolve}=await import('node:path')
const game=pathToFileURL(resolve(process.argv[2]||'wayfarer')+'/')
const js=n=>import(new URL('js/'+n+'.js',game))
const {S,G}=await js('core'),R=await js('rules'),{Q}=await js('quests')
await js('baskets')
const {ITEMS}=await js('data'),{NPCS}=await js('people'),{markOf,books,tagMark}=await js('inscriptions')
const {marketGeometry}=await js('marketArt'),{loadRoom}=await js('objects')
let saved={}
globalThis.localStorage={getItem:key=>saved[key]??null,setItem:(k,v)=>saved[k]=v}
R.newGame({people:'human',calling:'farmer',maj:[]})
G.cell={id:'in_store',objs:[],loose:[]}
const {GLTFLoader}=await js('gltf/GLTFLoader'),{MeshoptDecoder}=await js('gltf/meshopt_decoder.module')
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const shop=await loadRoom(loader,G.cell,'objects/Odda.glb')
const original=await loader.loadAsync(new URL('art/objects/Odda.glb',game).href)
assert.equal(shop.nodes.size,8)
for(const [mesh,o] of shop.nodes){
 assert.equal(o.item,'f_apple');assert(o.movable && o.owner==='odda')
 const source=original.scene.getObjectByName(mesh.name)
 for(const g of [source.geometry,mesh.geometry])g.computeBoundingBox()
 for(const bound of ['min','max'])assert(source.geometry.boundingBox[bound].distanceTo(mesh.geometry.boundingBox[bound])<.00001)
 assert(!markOf(G.cell,o))
}
for(const id of ['f_apple','f_harryapple','f_bun','f_bread','f_cheese','f_jam','f_turnip','f_stew','f_chowder','f_beans'])assert(marketGeometry(id).attributes.position.array.every(Number.isFinite))
assert.equal(ITEMS.f_harryapple.name,ITEMS.f_apple.name)
const key='in_store/store/apple_01'
R.addItem('f_harryapple',1);S.world.taken[key]=true;S.world.flags.harryAppleSeen=true;S.world.flags.harryAppleLead=true
S.journal=[{d:1,t:'HARRY is cut around the stalk of a red apple at Odda’s. The leg of the first R bends back toward the A.'},{d:1,t:'Keep me'}]
const gold=S.gold
assert(R.save());assert(R.load());assert.equal(S.gold,gold);assert.equal(S.journal.length,1);assert(S.world.taken[key]);assert.equal(R.itemCount('f_harryapple'),1);assert(!('harryAppleLead' in S.world.flags))
assert(!Q.T.some(t=>t.q.includes('name is on this apple')))
const t=Q.T.find(t=>t.q==='What happened to your baskets?')
assert(t.when());t.then();assert.equal(Q.st('bellBaskets'),10)
for(const m of [...books,tagMark]){const o={id:m.id,item:m.item??'x_ledger'},cell={id:m.cell??'in_registrar',loose:[o]};assert.equal(markOf(cell,o),m)}
console.log('Passed ordinary display stock, bounds, old save, basket start, tag and ledgers')
const {makeLook,buildHuman,animate,disposeModel}=await js('chars'),{portraitFor,templateFor}=await js('charmodels'),{forms,clean}=await js('creation')
const {Vector3}=await js('three')
S.opts={newPeople:true,quality:1}
async function ready(fn){for(let k=0;k<150;k++){if(fn())return;await new Promise(r=>setTimeout(r,10))}throw Error('template failed '+window.wfArtErrors)}
let frames=0,named=0,worst=0,hitGap=0
for(const id of ['pim','tally','tam','ada','jory']){
 const L=makeLook('npc_'+id,NPCS[id].look)
 await ready(()=>templateFor(L,{}));const m=buildHuman(L,{})
 assert(m.B.spine.children.some(x=>x.isMesh))
 for(const sit of [false,true])animate(m,1/30,{sit,talk:true})
 disposeModel(m);named++
}
for(const f of forms)for(const h of [-2,2])for(const type of ['spear','sword']){
 const creation=clean({v:1,form:f.k,height:h,frame:h,coat:h===2?7:8,variant:f.models[0].f})
 const L=makeLook('fit',{creation})
 await ready(()=>portraitFor(L));const m=buildHuman(L,{weapon:{type}})
 const attacks=type==='spear'?[['thrust','spear.thrust'],['thrust','spear.triple'],['sweep','spear.sweep']]:[['slash1','sword.slash'],['slash2','sword.backhand'],['thrust','sword.thrust']]
 for(const [name,c] of attacks)for(let i=0;i<=20;i++){
  animate(m,1/30,{act:{name,c,u:i/20}})
  m.root.updateMatrixWorld(true);const hand=m.B.handL.getWorldPosition(new Vector3()),local=m.B.wR.worldToLocal(hand)
  assert(local.toArray().every(Number.isFinite));assert(m.mounts.weapon.position.length()===0)
  if(type==='spear'){worst=Math.max(worst,Math.hypot(local.x,local.z));if(i===11)hitGap=Math.max(hitGap,Math.hypot(local.x,local.z))}
  frames++
 }
 disposeModel(m)
}
assert(worst<.001);console.log({named,frames,worst,hitGap})
