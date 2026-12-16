import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const base=pathToFileURL(resolve(process.argv[2])+'/')
globalThis.ProgressEvent=class {}
const {GLTFLoader}=await import(new URL('js/gltf/GLTFLoader.js',base))
const {MeshoptDecoder}=await import(new URL('js/gltf/meshopt_decoder.module.js',base))
const data=fs.readFileSync(new URL('art/salt/near/sadmiralty.glb',base))
const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
g.scene.updateMatrixWorld()
g.scene.traverse(o=>{
 if(!o.isMesh)return
 const {position:p,color:c}=o.geometry.attributes
 const pos=[],colors=[]
 for(let i=0;i<p.count;i++){
  pos.push(o.getVertexPosition(i,o.position.clone()).applyMatrix4(o.matrixWorld).toArray())
  colors.push([c.getX(i),c.getY(i),c.getZ(i),c.getW(i)])
 }
 fs.writeFileSync('work/quay.json',JSON.stringify([pos,Array.from(o.geometry.index.array),colors]))
})
