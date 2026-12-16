import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
globalThis.window=globalThis
globalThis.ProgressEvent=class {}
globalThis.fetch=async r=>new Response(fs.readFileSync(new URL(r.url??r)))
export const base=pathToFileURL(resolve(process.argv[2])+'/'),js=n=>import(new URL('js/'+n+'.js',base))
export const {CHARS}=await js('charlist'),T=await js('three'),{GLTFLoader}=await js('gltf/GLTFLoader'),{MeshoptDecoder}=await js('gltf/meshopt_decoder.module')
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
export const load=f=>loader.loadAsync(new URL('art/chars/'+f,base).href)
