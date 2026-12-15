import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
for(let key of ['inn','temple','bank','store','smithy','watch','registrar','tanner','hobb']){
 let doc=await io.read('games/wayfarer/art/b/'+key+'.glb'),r=doc.getRoot()
 for(let ext of r.listExtensionsUsed())if(ext.extensionName==='EXT_meshopt_compression')ext.dispose()
 for(let m of r.listMeshes())for(let p of m.listPrimitives()){
  let a=p.getAttribute('COLOR_0'),v=[]
  for(let i=0;i<a.getCount();i++){
   a.getElement(i,v);v[3]=1;a.setElement(i,v)
  }
 }
 await io.write('vale/'+key+'.glb',doc)
}
