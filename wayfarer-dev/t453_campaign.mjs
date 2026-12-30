// Run node wayfarer-dev/t453_campaign.mjs. Creator through the Cinderlands.
// Default: Hydra. Use --titan or --neutral for one alternate ending, or
// --all for all three from the same unmodified pre-decision slot.
// The navigator knows the layout, quest choices and recipes. The headless
// scene fixture replaces storage and rendering. No character grants, quest
// edits, direct cell changes or clock manipulation.
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import './scene-fixture.mjs';
// One continuous character. Hand only the serialized slot between processes,
// so old scene objects, enemies and module closures cannot survive a reload.
const routes = {'--titan':['titan'], '--neutral':['neutral'], '--all':['war','titan','neutral']};
const exportHydra=process.argv.includes('--export-hydra');
const requested=process.argv.slice(2).find(a=>a!=='--export-hydra');
const phase=Object.hasOwn(routes,requested) ? null : requested;
if(!phase){
  const opening=fileURLToPath(new URL('t447_opening.mjs',import.meta.url));
  function child(args,input){
    const r=spawnSync(process.execPath,args,{input,encoding:'utf8',maxBuffer:8*1024*1024});
    if(process.env.TRACE||r.status!==0)process.stderr.write(r.stderr);
    const lines=r.stdout.trim().split('\n');
    for(const line of lines)if(!/^(OPENING|CAMPAIGN)_SAVE /.test(line))console.log(line);
    assert.equal(r.status,0,'Stopped at '+args[1]);
    return lines.find(s=>/^(OPENING|CAMPAIGN)_SAVE /.test(s))?.split(/^[A-Z_]+ /)[1];
  }
  let slot=child([opening,'--from-creator','--export']);
  for(const stage of ['vale','east','forge','deep']){
    assert.ok(slot,stage+' needs a prior save');
    slot=child([fileURLToPath(import.meta.url),stage],slot);
  }
  assert.ok(slot,'missing audience save');
  for(const route of routes[requested] || ['war']) {
    const result=child([fileURLToPath(import.meta.url),route,...(exportHydra&&route==='war'?['--export-hydra']:[])],slot);
    if (exportHydra && route==='war') {
      assert.ok(result);
      process.stdout.write('CAMPAIGN_SAVE '+result+'\n');
    }
    if (route==='neutral') {
      assert.ok(result,'missing heart entrance save');
      child([fileURLToPath(import.meta.url),'heart'],result);
    }
  }
  await new Promise(resolve=>process.stdout.write('',resolve));
  process.exit(0);
}
const {pilot}=await import('./campaign-pilot.mjs');
const {G,S,X,R,Q,p,ITEMS,NPCS,D,step,walk,use,talk,checkpoint,press,close,objTo,runFloor}=await pilot();
function delve(id,mob,quest){
  assert.equal(G.cell.id,id+'_d1');
  for(let f=1;f<=D[id].floors;f++){
    const cid=id+'_d'+f;
    assert.equal(G.cell.id,cid);
    checkpoint(cid);
    runFloor(id,f);
  }
  assert.equal(G.cell.id,id);
  assert.equal(S.world.delved[id],1);
  const boss=G.ents.find(e=>e.mk===mob);
  assert.ok(boss,mob);
  checkpoint('boss '+mob);if(mob==='emberlord'){assert.ok(R.useItem('p_fire'));assert.equal(R.fxP('resFire'),50);}
  walk(boss,1.7,false,()=>Q.st(quest)===100);
  assert.ok(boss.dead&&Q.st(quest)===100);
  checkpoint('defeated '+mob);
  use(objTo('vale'));
  assert.equal(G.cell.id,'vale');
}

function save(){
  assert.ok(R.save());
  process.stdout.write('CAMPAIGN_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
}
if(phase==='vale'){
  assert.equal(S.gold,100);
  step();
  use(objTo('vale'));
  checkpoint('start');
  walk({x:2,z:1});
  talk('fenna','Trade');
  for(let i=0;i<8;i++)press('buy','f_apple');
  assert.equal(R.itemCount('f_apple'),8);
  close();
  const plants=G.cell.objs.filter(o=>o.kind==='plant'&&!o.owner&&Math.hypot(o.x+120,o.z-97)<25);
  const priority=['hollin','sunwort','tuskroot'];
  for(const o of plants.filter(o=>priority.includes(o.plant.kind)).sort((a,b)=>a.x-b.x)){
    use(o);assert.ok(X.picked(o.id));
  }
  checkpoint('harvest');
  talk('granny','Trade');
  for(let i=0;i<4;i++)press('buy','i_tuskroot');
  close();
  assert.equal(R.itemCount('i_tuskroot'),5);
  function alch(other,id,n){
    const first=R.itemCount(id);
    assert.ok(R.itemCount(other)>=n);
    assert.ok(R.itemCount('i_hollin')>=n);
    press('add','i_hollin');press('add',other);
    for(let i=0;i<n;i++)press('brew');
    if(R.itemCount('i_hollin'))press('un','i_hollin');
    if(R.itemCount(other))press('un',other);
    assert.equal(R.itemCount(id),first+n);
  }
  use(G.cell.objs.find(o=>o.st==='alch'));
  alch('i_tuskroot','p_heal',5);
  const stam=Math.min(R.itemCount('i_hollin'),R.itemCount('i_sunwort'));
  if(stam)alch('i_sunwort','p_stam',stam);
  close();
  checkpoint('provisions');

  talk('brakka','Slip them 20 coin');
  talk('brakka','Travel with me');
  assert.ok(S.followers.includes('brakka'));
  checkpoint('hired');
  walk({x:-250,z:94});
  walk({x:2,z:1});
  walk({x:200,z:5});
  walk({x:240,z:67});while(p.st<96)step();
  walk({x:271,z:92});
  const captain=G.ents.find(e=>e.mk==='sorrel'&&e.dead);
  assert.ok(captain,'Sorrel');
  use(captain);press('all');
  assert.equal(R.itemCount('x_spellbook'),1);
  checkpoint('notes recovered');

  use(objTo('in_tower'));
  talk('corwin','Your notes on stone');
  talk('corwin','What is under your floor?');
  assert.ok(!X.topics('corwin').some(t=>t.q==='Your floor hums'));
  talk('corwin','I will keep the ward myself','I will keep it');
  assert.equal(Q.st('door'),100);
  checkpoint('ward');

  save();
}
if(phase==='east'){
  step();
  // Sorrel always drops the helm, but her other equipment is rolled.
  // If we recovered armor instead of the sword, trade before leaving town.
  if(!R.itemCount('w_sword_steel')){
    use(objTo('vale'));
    talk('hetta','Trade');
    for(const id of ['a_cuirass_steel','sh_kite']){
      if(R.itemCount(id))press('sell',id);
    }
    const cost=R.buyPrice(ITEMS.w_sword_steel,NPCS.hetta), purse=S.gold;
    assert.ok(purse>=cost,'cannot afford the alternate steel sword');
    press('buy','w_sword_steel');
    assert.equal(S.gold,purse-cost);
    assert.equal(R.itemCount('w_sword_steel'),1);
    close();checkpoint('Halwick smith');
    use(objTo('in_tower'));
  }
  assert.ok(S.lvl<6);
  talk('corwin','Your floor hums','Not today.');
  assert.equal(Q.st('east1'),0);
  talk('corwin','Your floor hums','dangerous below level 6');
  assert.equal(Q.st('east1'),10);
  if(S.track!=='east1')X.follow('east1');
  const harron=G.ents.find(e=>e.mk==='harronboss');
  assert.ok(harron);
  walk(harron,1,false,()=>G.cell.id==='vale');
  assert.equal(Q.st('east1'),100);
  assert.equal(Q.st('east2'),10);
  checkpoint('ash circle');

  walk({x:-1377,z:-1477});
  walk({x:-1383,z:-1345});
  talk('gorrum','Where am I?');
  assert.equal(Q.st('east3'),10);
  use(objTo('in_cmine'));
  assert.equal(G.ents.filter(e=>e.mk==='magmaling').length,5);
  walk({x:0,z:0},1,false,()=>Q.st('east3')===20);
  assert.equal(Q.st('east3'),20);
  use(objTo('vale'));
  talk('gorrum','The Rock-Mouth is clear');
  talk('rokk','Travel with me');
  assert.ok(S.followers.includes('rokk'));
  checkpoint('cragholm');

  talk('voss','Who are you people?');
  talk('voss','Food for Last Ember');
  talk('voss','Travel with me');
  assert.ok(S.followers.includes('voss'));
  checkpoint('last ember');

  walk({x:-1375,z:-978});
  talk('thrain','Your chain');
  assert.equal(Q.st('east6'),10);
  checkpoint('deepforge');
  save();
}
if(phase==='forge'){
  step();
  while(S.lvlReady)R.levelUp(['str','end','agi']);
  for(const id of ['a_gilthelm','w_sword_steel']){assert.ok(R.itemCount(id));R.equip(id);assert.ok(R.isEquipped(id));}
  talk('thrain','Trade');
  assert.equal(G.menu,'barter');
  press('sell','w_sword_iron');
  assert.equal(R.itemCount('w_sword_iron'),0);
  for(const id of ['p_fire','p_heal','p_heal']){
    const cost=R.buyPrice(ITEMS[id],NPCS.thrain), balance=S.gold, n=R.itemCount(id);
    if(balance<cost&&id==='p_heal'&&n>0)break;
    const row=S.npc.thrain.stock.find(([k])=>k===id), stock=row[1], till=S.npc.thrain.gold;
    assert.ok(stock>0&&balance>=cost);
    press('buy',id);
    assert.deepEqual([S.gold,R.itemCount(id),row[1],S.npc.thrain.gold],[balance-cost,n+1,stock-1,till+cost]);
  }
  close();
  checkpoint('forge supplies');
  walk({x:-1366,z:-872});
  use(objTo('in_cmine'));
  use(G.cell.objs.find(o=>o.id==='emberstair'));
  save();
}
if(phase==='deep'){
  step();
  assert.equal(R.itemCount('p_fire'),1);
  assert.equal(S.npc.thrain.stock.find(([id])=>id==='p_fire')[1],1);
  assert.equal(R.itemCount('w_sword_iron'),0);
  assert.ok(R.isEquipped('w_sword_steel'));
  delve('emberdeep','emberlord','east6');
  assert.equal(R.itemCount('x_livingember'),1);
  talk('gorrum','I have a living ember');
  assert.equal(Q.st('east2'),100);
  checkpoint('circle lit');

  walk(G.cell.spots.hydrashore,5,false,()=>Q.st('east7')===100);
  assert.equal(G.menu,'hydra');press('close');
  assert.equal(Q.st('east7'),100);
  const seat=G.cell.objs.find(o=>o.id==='titanseat');
  assert.deepEqual(Q.QD.east8.mark(10),{x:seat.x,z:seat.z});
  use(seat);
  assert.equal(G.menu,'titan');press('close');
  assert.equal(Q.st('east8'),100);
  checkpoint('audiences');
  save();
}
if(phase==='titan'){
  step();
  assert.equal(Q.st('east9'),10);
  talk('gorrum','I have chosen','The Titan. Bind the Hydra.');
  assert.equal(Q.st('east10'),10);
  assert.equal(R.itemCount('x_hydrachain'),1);
  assert.equal(R.itemCount('x_livingember'),0);
  while(S.lvlReady)R.levelUp(['str','end','agi']);
  walk(G.cell.spots.hydrashore,5,false,()=>G.ents.some(e=>e.mk==='lavahydra'));
  const hydra=G.ents.find(e=>e.mk==='lavahydra');
  assert.ok(hydra);
  walk(hydra,1.6,false,()=>Q.st('east10')===100);
  assert.ok(hydra.dead);
  assert.equal(R.itemCount('x_hydrachain'),0);
  checkpoint('hydra defeated');
  finish('Titan-Friend');
}
if(phase==='neutral'){
  step();
  assert.equal(Q.st('east9'),10);
  talk('gorrum','I have chosen','Neither. End what brings them back.');
  assert.equal(Q.st('east10'),10);
  while(S.lvlReady)R.levelUp(['str','end','agi']);
  const crack=G.cell.objs.find(o=>o.id==='heartdoor');
  assert.deepEqual(Q.QD.east10.mark(10),{x:crack.x,z:crack.z});
  use(crack);
  assert.equal(G.cell.id,'titanheart_d1');
  save();
}
if(phase==='heart'){
  step();
  assert.equal(Q.st('east10'),10);
  assert.equal(S.world.east.side,'neither');
  assert.equal(D.titanheart.floors,3);
  delve('titanheart','warengine','east10');
  finish('Breaker of Chains');
}
if(phase==='war'){
  step();

  assert.equal(Q.st('east9'),10);
  talk('gorrum','I have chosen','The Hydra. Break the Titan.');
  assert.equal(Q.st('east10'),10);
  while(S.lvlReady)R.levelUp(['str','end','agi']);
  walk({x:-1490,z:-901});
  walk({x:-1512,z:-688});
  walk({x:-1533,z:-680});
  for(let i=0;i<150;i++)step();
  walk(G.cell.spots.titanseat,8,false,()=>G.ents.some(e=>e.mk==='titanking'));
  const king=G.ents.find(e=>e.mk==='titanking');
  assert.ok(king);
  walk(king,1.6,false,()=>Q.st('east10')===100);
  assert.ok(king.dead);
  checkpoint('titan defeated');
  finish('Hydra-Speaker');
}
function finish(title){
  assert.equal(Q.st('east11'),10);
  const gold=S.gold;
  talk('gorrum','It is over');
  assert.equal(S.gold,gold+800);
  assert.ok(!X.topics('gorrum').some(t=>t.q==='It is over'));
  checkpoint(title);
  assert.ok(R.save()&&R.load());
  assert.equal(S.world.eastTitle,title);
  assert.equal(R.itemCount('x_hydrachain'),0);
  assert.equal(R.itemCount('x_livingember'),title==='Titan-Friend'?0:1);
  if(title==='Breaker of Chains')assert.equal(S.world.delved.titanheart,1);
  assert.ok(Q.flag('eastDone'));
  for(let n=1;n<=11;n++)assert.equal(Q.st('east'+n),100,'east'+n);
  assert.equal(R.itemCount('a_basaltplate'),1);
  assert.equal(R.itemCount('w_cinderblade'),1);
  assert.equal(S.gold,gold+800);
  assert.equal(S.world.delved.emberdeep,1);
  assert.equal(S.npc.thrain.stock.find(([id])=>id==='p_fire')[1],1);
  console.log('Fair campaign passed through the Cinderlands reward and reload.',title);
  if(phase==='war' && exportHydra)
    process.stdout.write('CAMPAIGN_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
}
