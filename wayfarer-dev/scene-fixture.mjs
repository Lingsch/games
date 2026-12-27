import { registerHooks } from 'node:module';

// Scene and collision code are exercised. The WebGL draw calls and network art
// loads are omitted so this check can run on Node with a disposable state.
registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    if (!url.endsWith('/wayfarer/js/three.js')) return loaded;
    return { ...loaded, source: String(loaded.source) + `
export class WebGLRenderer {
  constructor({canvas}={}){this.domElement=canvas||document.createElement('canvas');this.shadowMap={};this.info={render:{frame:0}};}
  setPixelRatio(){}
  setSize(){}
  render(){this.info.render.frame++;}
}
` };
  }
});
const storage = new Map();
globalThis.localStorage = {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
globalThis.window = {addEventListener(){}};
globalThis.addEventListener=()=>{};
globalThis.document = {body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}},head:{appendChild(){}},addEventListener(){},createElement(){return {style:{},appendChild(){}}},getElementById(){return null}};
globalThis.requestAnimationFrame=()=>0;
globalThis.matchMedia=()=>({matches:false});
globalThis.Image=class {};

globalThis.innerWidth=950;
globalThis.innerHeight=700;
globalThis.devicePixelRatio=1;
globalThis.fetch=async()=>({ok:false,status:404});
const gradient={addColorStop(){}};
const element=tag=>{
  const classes=new Set();
  const e={tagName:tag.toUpperCase(),style:{},dataset:{},appendChild(){},getClientRects(){return[];},addEventListener(){},
    remove(){},setAttribute(){},querySelectorAll(){return[]},querySelector(){return null},
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,b)=>b?classes.add(k):classes.delete(k)},
  };
  if(tag==='canvas'){ e.width=64;e.height=64; e.getContext=()=>new Proxy({
     canvas:e,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient, createPattern:()=>null,
     getImageData:(x,y,w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
     createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   },{get:(target,key)=>target[key]??(()=>{})});}
  if(tag==='template')e.content={firstChild:element('div')};
  return e;
};
document.createElement=element;
document.createElementNS=(_,tag)=>element(tag);
const ids=new Map();
document.getElementById=k=>{if(!ids.has(k))ids.set(k,element('div'));return ids.get(k);};
let seed = 100042;
Math.random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
