import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
globalThis.ProgressEvent=class {}
globalThis.fetch=async r=>new Response(fs.readFileSync(new URL(r.url??r)))
const js=n=>import(new URL('js/'+n+'.js',pathToFileURL(resolve(process.argv[2])+'/')))
const T=await js('three'),{GLTFLoader}=await js('gltf/GLTFLoader'),{MeshoptDecoder}=await js('gltf/meshopt_decoder.module')
const {sites}=JSON.parse(fs.readFileSync('inventory.json'))
const roofs={}
for(const [k,{shell:[w,d]}] of Object.entries(sites)){
 const model=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(pathToFileURL(resolve(process.argv[2],'art/b/'+k+'.glb')).href)).scene
 model.updateMatrixWorld(true);model.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide})
 const ray=new T.Raycaster()
 function hit(x,z){
  ray.set(new T.Vector3(x,40,z),new T.Vector3(0,-1,0))
  const p=ray.intersectObject(model,true)[0]?.point
  return p?[x,p.y,z].map(v=>+v.toFixed(4)):null
 }
 const ridges=[],slopes=[]
 for(const axis of [0,1]){
  const W=axis?d:w,D=axis?w:d,pts=[]
  const sample=(x,z)=>axis?hit(z,x):hit(x,z)
  for(let i=0;i<=32;i++){
   const u=(i/32-.5)*(W-.12)
   const c=sample(u,0),a=sample(u,-.55),b=sample(u,.55)
   pts.push(c&&a&&b&&Math.min(c[1]-a[1],c[1]-b[1])>.074?c:null)
  }
  ridges.push(pts)
  for(const s of [-1,1]){
   const row=[]
   for(let i=0;i<23;i++){
    const u=(i/22-.5)*(W-.24),t=s*(D/2-.05)
    const a=sample(u,t),b=sample(u,t-s*.52)
    row.push(a&&b&&b[1]-a[1]>.08&&b[1]-a[1]<.97?[a,b]:null)
   }
   slopes.push(row)
  }
 }
 roofs[k]={ridges,slopes}
 console.log(k,ridges.map(a=>a.filter(Boolean).length).join('/'),slopes.map(a=>a.filter(Boolean).length).join('/'))
}
fs.writeFileSync('roofs.json',JSON.stringify(roofs)+'\n')
