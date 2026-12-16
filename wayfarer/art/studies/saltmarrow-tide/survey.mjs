import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const game=pathToFileURL(resolve(process.argv[2])+'/')
export const js=name=>import(new URL('js/'+name+'.js',game))
globalThis.window=globalThis
globalThis.ProgressEvent=class {}
globalThis.fetch=async r=>new Response(fs.readFileSync(new URL(r.url??r)))
export const T=await js('three')
T.TextureLoader.prototype.load=function(url,cb){if(!fs.existsSync(new URL(url)))throw Error(url);queueMicrotask(cb);return new T.Texture()}
export const {G,S,X}=await js('core'),{BUILDINGS,buildInterior,buildPlaces,syncUps}=await js('places')
await js('art')
S.opts={art:true};S.world={flags:{},unlocked:{}}
const {buildVale,flat}=await js('world')
export const vale=buildVale(new T.Scene())
buildPlaces(vale)
export const keys=Object.keys(BUILDINGS).filter(k=>BUILDINGS[k].o?.saltKey||/^(gull[A-D]|bram[AB]|crag[ABC]|bw[ABC]|lkeeper)$/.test(k))
export const dims={inn:[14,11],watch:[12,9],temple:[11,15],smithy:[9,8],workshop:[9,8],store:[10,8],house:[8,7],home:[8,7]}
export const pick=({kind,x,y,z,id,cid,owner,item,st,to,name,lock,lockId,r,hours})=>({kind,x,y,z,id,cid,owner,item,st,to,name,lock,lockId,r,hours})
export function inventory(k,c=buildInterior(k)){
 const b=BUILDINGS[k]
 return {key:k,name:b.name,origin:[b.x,b.artY??b.y-.12,b.z,b.yaw],shell:[b.w,b.d,b.o?.h,b.o?.floors],door:pick(vale.objs.find(o=>o.to===c.id)),owner:b.owner,kind:c.kind,size:dims[c.kind],objects:c.objs.map(pick),stock:(c.loose||[]).map(pick),spots:c.spots,fires:c.fires,pots:(c.pots||[]).map(pick)}
}
if(process.argv[3]==='survey'){
 const sites=Object.fromEntries(keys.map(k=>[k,inventory(k)]))
 fs.writeFileSync('inventory.json',JSON.stringify({sites,flats:Object.fromEntries(['salt','lighthouse','cragwick','gullsend','bramble','fortkell','fortgrim','blackwater'].map(k=>[k,flat(k)])),harbour:vale.objs.filter(o=>Math.abs(o.x)<62&&o.z<-940&&o.z>-1102).map(pick)},null,2)+'\n')
 const {GLTFLoader}=await js('gltf/GLTFLoader'),{MeshoptDecoder}=await js('gltf/meshopt_decoder.module')
 const bounds={}
 for(const k of keys){
  const model=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('art/b/'+k+'.glb',game).href)).scene
  model.updateMatrixWorld()
  const byHeight={}
  model.traverse(o=>{
   if(!o.isMesh)return
   const p=o.geometry.attributes.position
   for(let i=0;i<p.count;i++){
    const v=o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld)
    const y=Math.floor(v.y*2)/2,t=byHeight[y]??=[0,0,0,0,0]
    t[0]=Math.max(t[0],Math.abs(v.x));t[1]=Math.max(t[1],v.z)
    t[2]=Math.max(t[2],-v.z)
    if(Math.abs(v.x)<1)t[3]=Math.max(t[3],v.z)
    if(Math.abs(v.x)>1.3)t[4]=Math.max(t[4],v.z)
   }
  })
  bounds[k]=byHeight
 }
 fs.writeFileSync('work/bounds.json',JSON.stringify(bounds))
 console.log(keys)
}
