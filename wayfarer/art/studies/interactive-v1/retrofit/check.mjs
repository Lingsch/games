import fs from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {attachStudy} from './visibility.mjs'
const base=pathToFileURL(resolve(process.argv[2])+'/')
const {GLTFLoader}=await import(new URL('js/gltf/GLTFLoader.js',base))
globalThis.ProgressEvent=class {}
const read=p=>JSON.parse(fs.readFileSync(p))
let count=0
for(const [stem,stats] of Object.entries(read('inventory.json'))){
 const doc=read(stem+'.objects.json')
 const data=fs.readFileSync('work/'+stem+'.glb')
 const load=async()=> (await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene
 const model=await load()
 assert.equal(doc.objects.length,stats.placements)
 const {nodes,apply}=attachStudy(model,doc)
 model.updateMatrixWorld(true)
 for(const row of doc.objects){
  const obj=nodes.get(row.id)
  const v=obj.getWorldPosition(obj.position.clone()).toArray()
  assert(v.every((a,i)=>Math.abs(a-row.position_m[i])<.00003),row.id)
  const missing=apply([row.id])
  for(const [id,o] of nodes)assert.equal(o.visible,!missing.has(id))
  assert(!obj.visible)
  apply([])
  assert(obj.visible)
  count++
 }
 // Recreate a slot with caller-supplied state, including linked emitters.
 const old=doc.objects.find(o=>o.asset==='decor.lantern')||doc.objects[0]
 const gone=apply([old.id],false)
 assert(!model.visible)
 const fresh=attachStudy(await load(),doc)
 assert.deepEqual(fresh.apply([old.id]),gone)
 if(doc.anchor==='store'){
  fresh.apply(['street_apple_07'])
  assert(!fresh.nodes.get('street_apple_07').visible)
  assert(fresh.nodes.get('street_apple_08').visible)
  assert(fresh.nodes.get('bin_01').visible)
 }
}
console.log('PASS',count,'placements, visibility, parent transforms and fresh loads')
