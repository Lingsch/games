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
buildPlaces(buildVale(new T.Scene()));
G.cam=new T.PerspectiveCamera(52,1,.2,100);
G.renderer={domElement:{getBoundingClientRect:()=>({width:800,height:800,left:0,top:0})}};
G.input.precise=true;G.player={x:0,y:0,z:0,fx:[]};G.titleCam=false;
for(const k of ['mayor','school','cotA','cotB','cotC','cotD']){
 const c=G.cell=buildInterior(k);
 syncDisplay(c);c.roomAsset=new T.Group();c.cutaway=[5,5,5,5,5];c.group.updateMatrixWorld(true);
 moveCursor({clientX:400,clientY:400});
 for(const [i,f] of c.fixtures.entries()){
  const o=f.ob, z=i===0?-2.84:o.z;
  G.cam.position.set(o.x+(i===5 ? .28 : 0),4,z+.01);G.cam.lookAt(o.x+(i===5 ? .28 : 0),0,z);
  G.player.x=o.x+3;G.player.z=o.z;
  pointDisplay();assert.equal(G.focus?.ob===o,true,k+i);assert(G.focus.tooFar);assert(useDisplay());
  G.player.fx=[{id:'farhand'}];pointDisplay();assert.equal(G.focus.tooFar,o.kind!=='container');assert.equal(useDisplay(),o.kind!=='container');
  G.player.fx=[];G.player.x=o.x+.8;pointDisplay();assert(!G.focus.tooFar);assert(!useDisplay());
 }
 console.log(k,'eight fixture reach checks passed')
}

// Exercise repeated save restores across the grid origin. Reindexing must
// neither leak colliders nor leave a blocked spot after the chair moves.
const room = G.cell, chair = room.chair, grid = room.col;
const count = grid.all.length;
const blocks = (x,z) => grid.resolve({x:x+.05,z},.1);
assert.equal(room.id,'in_cotD');
S.world.flags.ownCottage=1;
for (let i=0;i<100;i++) {
 const x = i%2 ? -1 : 1, z = -1;
 S.world.displayPositions[chair.id]={x,y:0,z,turn:i%12};
 syncDisplay(room);
 assert.equal(chair.x,x);
 assert.equal(chair.mesh.position.x,x);
 assert.equal(chair.mesh.rotation.y,chair.yaw);
 assert.equal(grid.all.length,count);
 assert.equal([...grid.m.values()].flat().filter(c=>c===chair.collider).length,1);
 assert(blocks(x,z) && !blocks(-x,z));
}
for (const bad of [{x:0,z:1.7},{x:1.44,z:.4},{x:9,z:9},{x:-1,z:-1,turn:50},{x:null,z:0}]) {
 S.world.displayPositions[chair.id]={y:0,turn:0,...bad};
 syncDisplay(room);
 assert.equal(chair.x,chair.home.x);
 assert(blocks(chair.home.x,chair.home.z));
}
console.log('Chair reindexing and invalid save fallback passed');

const {relative,tableSpot}=await import('../../wayfarer/js/furniture.js');
const table=room.table, saved=S.world.displayPositions;
const [cheese,cup,apple,necklace,book,tag]=room.loose;
delete saved[chair.id];
delete saved[apple.id];
delete S.world.taken[cheese.id];
saved[cup.id]={x:-.55,y:0,z:-1,surface:'floor',turn:1};
saved[apple.id]={x:1.84,y:.82,z:.6,surface:'table',turn:2};
for (let i=0;i<100;i++) {
 const at={x:1.12,y:.023,z:-1.15,turn:(i%4)*3};
 saved[table.id]=at;
 syncDisplay(room);
 assert.equal(table.turn,at.turn);
 assert.equal(table.z,at.z);
 assert.equal(grid.all.length,count);
 assert(blocks(table.x,table.z) && !blocks(1.44,.4));
 assert.equal(cup.x,-.55);
 assert.equal(cup.z,-1);
 assert.equal(necklace.z,-3.1);
 for(const o of [cheese,apple,book,tag]){
   const local=relative(table,o,true);
   assert(Math.abs(local.x-o.onTable.x)<1e-6 && Math.abs(local.z-o.onTable.z)<1e-6);
   assert.equal(local.turn,o.onTable.turn);
   assert.equal(o.mesh.position.z,o.z);
 }
 assert(!tableSpot(room,at,[{x:at.x,z:at.z,r:.36}]));
}
assert(!tableSpot(room,{x:0,y:0,z:1.55,turn:0},[]));
assert(!tableSpot(room,{x:-.55,y:0,z:-1,turn:0},[]));
saved[table.id]={x:1,y:0,z:-1,turn:1};
syncDisplay(room);
assert.equal(table.x,table.home.x);
console.log('Table rotation, contents, floor items, obstructions and legacy saves passed');
const original=[apple.item,apple.owner,apple.id];
saved[apple.id]={x:1.84,y:.82,z:.6,surface:'table',turn:2,owner:'other',item:'gold',id:'other'};
saved[chair.id]={x:-1,y:0,z:-1,turn:2};
S.world.flags.ownCottage=0;
syncDisplay(room);
assert.equal(chair.x,chair.home.x);
assert.deepEqual([apple.item,apple.owner,apple.id],original);
for(const bad of [undefined,'old',[],null]) {
 S.world.displayPositions=bad;
 syncDisplay(room);
 assert.equal(apple.x,apple.home[0]);
}
console.log('Unowned furniture, old placement data and identity checks passed');
