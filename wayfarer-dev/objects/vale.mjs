// Isolate the action ranges from room art and cutaways. The browser test covers actual camera visibility.
import assert from 'node:assert/strict';
globalThis.window=globalThis;
globalThis.document={getElementById(){return {appendChild(){}}},createElement(){return {style:{}}}};
const {G,S}=await import('../../wayfarer/js/core.js');
const {syncDisplay,pointDisplay,useDisplay,moveCursor}=await import('../../wayfarer/js/objects.js');
const {buildVale}=await import('../../wayfarer/js/world.js');
const {buildPlaces,buildInterior}=await import('../../wayfarer/js/places.js');
const T=await import('../../wayfarer/js/three.js');
S.opts={art:true};S.world={flags:{},unlocked:{},taken:{},displayPositions:{}};
await import("../../wayfarer/js/saltplaces.js");
buildPlaces(buildVale(new T.Scene()));
G.cam=new T.PerspectiveCamera(52,1,.2,100);
G.renderer={domElement:{getBoundingClientRect:()=>({width:800,height:800,left:0,top:0})}};
G.input.precise=true;G.player={x:0,y:0,z:0,fx:[]};G.titleCam=false;
const {inspectTarget}=await import('../../wayfarer/js/objects.js');
const {markOf}=await import('../../wayfarer/js/inscriptions.js');
const {readFileSync}=await import('node:fs');
const art=readFileSync(new URL('../../wayfarer/js/art.js',import.meta.url),'utf8').split('const interiors = {')[1].split('};')[0];
const keys=[...art.matchAll(/in_(\w+):/g)].map(m=>m[1]);
assert.equal(keys.length,59);
let total=0, hits=0,hinges=0,movable=0;
const point=new T.Vector3(),bounds=new T.Box3();
for (const key of keys) {
 const c=G.cell=buildInterior(key);
 syncDisplay(c);
 if(key==="store") c.display=new Map();
 assert(c.display,key);
 c.roomAsset=new T.Group();c.cutaway=[100,100,100,100,100];c.group.updateMatrixWorld(true);
 moveCursor({clientX:400,clientY:400});
 const list=[...(c.loose||[]),...(c.fixtures||[]).map(f=>f.ob)];
 if(c.table)list.push(c.table);
 assert.equal(list.length,new Set(list).size);
 assert.equal(new Set((c.loose||[]).map(o=>o.id)).size,c.loose?.length||0);
 const misses=[];
 for(const o of list) {
  assert(c.objs.includes(o)||o===c.table);
  const f=c.fixtures?.find(q=>q.ob===o);
  const chest=c.chests?.get(o);
  if (chest && !chest.kind) hinges++;
  if(o.movable||o.collider)movable++;
  if(chest||o.mesh)bounds.setFromObject(chest?.root||o.mesh,true);
  else {
   const a=c.fixtureMesh.geometry.attributes.position;
   assert(f.start<f.end && f.end*3<=a.count);
   bounds.makeEmpty();
   for(let i=f.start*3;i<f.end*3;i++)bounds.expandByPoint(point.fromBufferAttribute(a,i));
  }
  const v=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  G.player.x=o.x;G.player.z=o.z;
  let found=false;
  for(const dx of [0,.3,-.3])for(const dz of [0,.3,-.3]){
    if(found)break;
    const x=v.x+dx*size.x,z=v.z+dz*size.z;
    G.cam.position.set(x,5,z+.001);G.cam.lookAt(x,0,z);pointDisplay();
    if (G.focus?.ob===o) {assert(inspectTarget()?.source);found=true;}
  }
  total++;
  if(found)hits++;else misses.push(o.name||o.item);
  if(o.item==='x_tag'){
   assert(markOf(c,o));
   assert(!markOf(c,{...o}));
  }
 }
 console.log(key,list.length,misses.join(','));
}
console.log({total,hits,hinges,movable});
assert.deepEqual([total,hits,hinges,movable],[684,684,60,118]);
// Simultaneous vault lids and different inventory records cannot alias.
const {fillChest,tickChest}=await import('../../wayfarer/js/chests.js');
const bank=G.cell=buildInterior('bank');
const boxes=[...bank.chests.values()];
assert.equal(boxes.length,3);
assert.equal(new Set(boxes.map(s=>s.ob.cid)).size,3);
const records=boxes.map((s,i)=>[['gold',i+1],['x_cup',2]]);
for(const [i,s] of boxes.entries()){
 s.open=true;
 fillChest(s,records[i]);
 assert.equal([...s.rows.values()][0].row,records[i][0]);
}
G.player.x=boxes[1].ob.x;G.player.z=boxes[1].ob.z;
tickChest(bank,G.player,1);
boxes[0].open=false;
tickChest(bank,G.player,1);
assert.equal(boxes[0].rows.size,0);
assert.equal(boxes[2].progress,1);
assert.equal(boxes[1].tray.children.length,2);
assert.equal(records[0][0][1],1);
G.player.dead=true;tickChest(bank,G.player,1);
assert(boxes.every(s=>!s.progress && !s.open && !s.rows.size));
G.player.dead=false;
console.log('Independent lids, records and closure OK');
