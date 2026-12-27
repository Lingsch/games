import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import './scene-fixture.mjs';

// Load the shipped removable stock without a GPU. Seller and player positions
// are staged. Interact, Trade, marking and the save round trip use game code.
const root = '../wayfarer/js/';
const { G, S, X, dayOf } = await import(root + 'core.js');
const R = await import(root + 'rules.js');
const Gm = await import(root + 'game.js');
const { NPCS, whereIs } = await import(root + 'people.js');
const { ITEMS } = await import(root + 'data.js');
const { orchard } = await import(root + 'orchard.js');
const { loadRoom, syncDisplay, stockOnDisplay, transferDisplay, displayInfo } = await import(root + 'objects.js');
const { GLTFLoader } = await import(root + 'gltf/GLTFLoader.js');
const { MeshoptDecoder } = await import(root + 'gltf/meshopt_decoder.module.js');
await import(root + 'screens.js');
await import(root + 'shops.js');
await import(root + 'wares.js');
X.toast = () => {};
delete X.sfx;
delete X.bark;

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const art = new URL('../wayfarer/art/', import.meta.url);
async function localModel(path) {
  const file = await readFile(new URL(path,art));
  return loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset + file.byteLength), '');
}
async function counter(key) {
  if (key === 'store') {
    const cell = {id:'in_store', roomAsset:{visible:true}};
    const manifest = await readFile(new URL('objects/in_store.objects.json',art));
    const fetch = globalThis.fetch;
    try {
      globalThis.fetch = async () => new Response(manifest);
      const room = await loadRoom({loadAsync:localModel}, cell);
      cell.display = room.nodes;
    } finally {
      globalThis.fetch = fetch;
    }
    syncDisplay(cell);
    return {cell, goods:[...cell.display.values()]};
  }
  const cell = {id:'vale', outdoor:true};
  const {scene} = await localModel('coast/near/' + key + '.glb');
  const at = whereIs(NPCS.dunstan, S.clock / 60 % 24);
  scene.position.set(at.x,0,at.z);
  orchard({key:'shore/'+key, inst:scene, cell, x:at.x, z:at.z});
  return {cell, goods:[...cell.markets.get(key).stock.values()]};
}
const report = {};
for (const [key,hour,count] of [['store',10,8],['orchard',10,9],['fishmongers',13,9],['spices',16,9]]) {
  R.newGame({name:key,people:'human',calling:'sellsword',look:{seed:'test'}});
  S.opts.art = true;
  S.clock = hour*60;
  S.gold = 200;
  const {cell,goods} = await counter(key);
  assert.equal(goods.length, count);
  const [paid,stolen,legacy,free] = goods;
  const merchant = {key:paid.owner, npc:NPCS[paid.owner], x:paid.x, z:paid.z};
  G.ents = [merchant];
  G.input = {};
  G.cell = cell;
  G.player = {x:paid.x,y:paid.y-1.3,z:paid.z,yaw:0,hp:100,mp:60,st:100,fx:[]};
  G.titleCam = false;
  const place = o => {
    Object.assign(G.player, {x:o.x, y:o.y-1.3, z:o.z, act:null});
    G.focus = {ob:o};
  };
  const cost = R.buyPrice(ITEMS[paid.item],merchant.npc);
  const initial = R.itemCount(paid.item);
  assert.equal(stockOnDisplay(merchant).length,count,key);
  place(paid);
  Gm.interact();
  assert.equal(R.itemCount(paid.item),initial+1);
  assert.equal(S.gold,200-cost);
  assert.equal(S.npc[paid.owner].gold,merchant.npc.gold+cost);
  assert.ok(!transferDisplay(paid,merchant));
  assert.equal(S.stats.stolen,0);
  assert.equal(paid.mesh.visible,false);
  assert.equal(S.world.sold?.[paid.id],dayOf(),key+' needs a paid restock date');
  (S.world.biz ||= {})[paid.owner] = {shut:1};
  assert.ok(!transferDisplay(stolen,merchant));
  place(stolen);
  assert.equal(displayInfo(stolen).verb,'Shop is shut');
  Gm.interact();
  assert.ok(stolen.mesh.visible);
  G.player.sneak = true;
  assert.equal(displayInfo(stolen).verb,'Steal');
  Gm.interact();
  G.player.sneak = false;
  assert.equal(S.gold,200-cost);
  const mark = S.inv.find(i=>i.id===paid.item).origins[0];
  assert.equal(mark.owner,merchant.key);
  assert.equal(mark.source,stolen.id);
  assert.equal(S.stats.stolen,1);
  assert.equal(S.world.sold[stolen.id],undefined);
  S.world.taken[legacy.id] = 1;
  S.world.allMine = true;
  assert.ok(transferDisplay(free,null));
  S.world.allMine = false;
  assert.equal(S.world.sold[free.id],undefined);
  assert.ok(R.save() && R.load());
  const visit = async () => {
    const next = await counter(key);
    G.cell = next.cell;
    return stockOnDisplay(merchant).map(o=>o.id);
  };
  delete S.world.biz[paid.owner].shut;
  S.clock += 4*1440;
  assert.equal((await visit()).length,count-4);
  S.clock += 1440;
  S.world.biz[paid.owner].shut = dayOf();
  assert.deepEqual(await visit(),[]);
  assert.ok(S.world.taken[paid.id]);
  delete S.world.biz[paid.owner].shut;
  S.npc[paid.owner].dead = true;
  assert.deepEqual(await visit(),[]);
  assert.ok(S.world.taken[paid.id]);
  delete S.npc[paid.owner].dead;
  S.world.moved = {[paid.owner]:{to:'west',day:dayOf()}};
  assert.deepEqual(await visit(),[]);
  assert.ok(S.world.taken[paid.id]);
  delete S.world.moved[paid.owner];
  const open = await visit();
  assert.ok(open.includes(paid.id),key+' did not restock');
  assert.equal(open.length,count-3);
  assert.ok([stolen,legacy,free].every(o=>S.world.taken[o.id]));
  assert.equal(S.world.sold[paid.id],undefined);
  assert.equal(S.world.missing[0].uid,mark.uid);
  assert.equal(S.gold,200-cost);
  assert.ok(R.save() && R.load());
  assert.deepEqual(await visit(),open);
  const again = stockOnDisplay(merchant).find(o=>o.id===paid.id);
  assert.ok(transferDisplay(again,merchant));
  assert.equal(S.world.sold[paid.id],dayOf());
  assert.equal(S.stats.shelf,2);
  report[key] = {count, item:paid.item, cost, remaining:open.length};
}
console.log(JSON.stringify(report));
process.exit(0);
