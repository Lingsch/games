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
