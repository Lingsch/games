import assert from 'node:assert/strict';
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
const root='../wayfarer/js/';
const {S,G,X,emit}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js');
const {Q}=await import(root+'quests.js');
await import(root+'guide.js');
await import(root+'delve.js');
await import(root+'tut.js');
await import(root+'east.js');
await import(root+'shops.js');
await import(root+'supplies.js');
const {NPCS}=await import(root+'people.js');
const {stock}=await import(root+'shopstock.js');
X.toast=()=>{};
delete X.bark;
delete X.sfx;
X.hud=()=>{};
Gm.initWorld(document.createElement('canvas'));
R.newGame({name:'Route',people:'human',calling:'sellsword',look:{seed:'test'}});
S.seed=100042;
Gm.startGame();
let st=stock({key:'fenna',npc:NPCS.fenna});
const {day}=st.delivery;
S.clock=(day-1)*1440+420;
Gm.enterCell('vale',{x:-213,z:36,yaw:Math.PI/2});
G.input={mx:0,my:0,camDX:0,camDY:0};
const findCarrier = () => G.ents.find(e => e.key === 'linnetford');
let carrier = findCarrier();
assert.deepEqual([carrier.x,carrier.z],[-214,34]);
assert.ok(carrier.produceCrate);
const departs = [carrier.x,carrier.z];
const watched = [];
for (let i=0; i<5400 && !S.stats.produceDeliveries; i++) {
  // The observer stays several paces behind. Moving the observer keeps
  // town AI within its normal active distance without moving the carrier.
  if (i % 40 === 0) {
    carrier = findCarrier();
    G.player.x = carrier.x - 4;
    G.player.z = carrier.z + 3;
    G.player.y = G.cell.hgt(G.player.x, G.player.z);
  }
  Gm.update(.05);
  if (i % 30 === 0) emit('time',0,false);
  if (i % 600 === 0) watched.push([+carrier.x.toFixed(1),+carrier.z.toFixed(1)]);
}
assert.ok(watched.some(([x,z])=>x > -165 && x < -70 && z > 1));
assert.equal(S.stats.produceDeliveries,1);
assert.ok(Math.hypot(carrier.x+5.6,carrier.z-10)<2.4);
assert.equal(carrier.produceCrate,null);
assert.ok(st.delivery.day>day);
const before=S.stats.produceDeliveries;
assert.ok(R.save()&&R.load());
emit('time',0,false);
assert.equal(S.stats.produceDeliveries,before);
console.log(JSON.stringify({departs,watched,arrives:[carrier.x,carrier.z],deliveries:S.stats.produceDeliveries}));
process.exit(0);
