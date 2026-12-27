const storage = new Map();
globalThis.localStorage = {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
globalThis.window = {addEventListener(){}};
globalThis.addEventListener=()=>{};
globalThis.document = {body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}},head:{appendChild(){}},addEventListener(){},createElement(){return {style:{},appendChild(){}}},getElementById(){return null}};
globalThis.requestAnimationFrame=()=>0;
globalThis.matchMedia=()=>({matches:false});
globalThis.Image=class {};
const assert=(await import('node:assert/strict')).default;
const {G,S,X,emit}=await import('../wayfarer/js/core.js');
const R=await import('../wayfarer/js/rules.js');
const {ITEMS}=await import('../wayfarer/js/data.js');
const {NPCS}=await import('../wayfarer/js/people.js');
const {Q}=await import('../wayfarer/js/quests.js');
await import('../wayfarer/js/guide.js');
await import('../wayfarer/js/east.js');
delete X.toast;
delete X.sfx;
const start=name=>{
  G.player=null;
  R.newGame({name,people:'human',calling:'sellsword',look:{seed:'face1'}});
  S.seed=100042;
  G.cell={id:'vale'};
  G.cells.vale={spots:{temple:{x:29,z:-13},tower:{x:203,z:-40}}};
  G.player={x:2,z:62,yaw:0,hp:R.maxHp(),mp:R.maxMp(),st:R.maxSt(),fx:[]};
};
const find=(who,prompt)=>X.topics(who).find(t=>t.q===prompt);
const say=(who,prompt,choose)=>{
  const line=find(who,prompt);assert.ok(line,who+' / '+prompt);
  if(choose!=null){const reply=line.opts.find(o=>o.t===choose);assert.ok(reply,choose);return reply.then();}
  line.then?.();
  return line;
};
R.useSlot(0);
start('Rowan');
assert.equal(S.gold,30);
assert.equal(S.opts.diff??1,1);
X.guideStart(20);
say('ilse','Raiders are holding people under the toll-house');
assert.equal(S.gold,70);
const request=say('maren','Anything need carrying?');
request.then();
assert.equal(R.itemCount('x_marenjam'),1);
assert.equal(R.itemCount('f_jam'),0);
assert.equal(ITEMS.x_marenjam.quest,1);
assert.ok(!R.useItem('x_marenjam'));
assert.equal(R.itemCount('x_marenjam'),1);
assert.equal(Q.QD.jam.mark(10).x,203);
const handover=say('corwin','Jam, from Sister Maren');
handover.then();
assert.equal(R.itemCount('x_sock'),1);
assert.equal(R.itemCount('x_marenjam'),0);
const payday=say('maren','He said it was adequate');
payday.then();
assert.deepEqual([S.gold,S.lvl,Q.st('jam')],[100,1,100]);
assert.ok(S.spells.includes('mend'));

// Exercise earned cash in the quest layer. Boss and item pickup events are
// supplied here. This scenario does not model navigation or a fight.
emit('kill',{mk:'greymane'},true);
say('ilse','Bounty: Old Greymane');
assert.equal(S.gold,160);
say('edwin','Can I help?');
R.addItem('x_ledger2');
say('edwin',"Tally's second ledger");
assert.equal(S.gold,240);
R.addItem('x_die');
say('ilse','The coin die');
assert.equal(S.gold,640);
assert.equal(Q.st('bones'),100);
assert.equal(Q.flag('bonesEnd'),'watch');
const armorPrice=R.buyPrice(ITEMS.w_sword_steel,NPCS.hetta)+R.buyPrice(ITEMS.sh_kite,NPCS.hetta);
assert.ok(armorPrice>160&&armorPrice<=S.gold);
assert.ok(R.save());
const rowan=localStorage.getItem(R.KEY);

R.useSlot(1);
start('Legacy');
Q.set('jam',10);
R.addItem('f_jam');
assert.ok(R.save()&&R.load());
assert.ok(!find('maren','Anything need carrying?'));
say('corwin','Jam, from Sister Maren');
say('maren','He said it was adequate');
assert.equal(S.gold,60);
assert.equal(Q.st('jam'),100);

R.useSlot(2);
start('Missing jar');
Q.set('jam',10);
assert.ok(R.save()&&R.load());
assert.ok(!find('corwin','Jam, from Sister Maren'));
assert.equal(Q.QD.jam.mark(10).x,29);
assert.match(Q.QD.jam.stages[10](),/replacement/);
say('maren','Anything need carrying?');
assert.equal(R.itemCount('x_marenjam'),1);
assert.ok(!find('maren','Anything need carrying?'));

// A legacy type 'food' quest item must not count toward the ration test.
ITEMS.f_quest_fixture={...ITEMS.f_bread,id:'f_quest_fixture',quest:1};
R.addItem('f_quest_fixture');
R.addItem('f_bread',7);
Q.set('east4',20);
assert.equal(R.itemCount('f_bread'),9);
assert.ok(!find('voss','Food for Last Ember'));
R.addItem('f_bread');
say('voss','Food for Last Ember');
assert.equal(R.itemCount('f_quest_fixture'),1);
assert.equal(R.itemCount('x_marenjam'),1);
assert.equal(R.itemCount('f_bread'),0);
assert.ok(Q.flag('vossTrust'));
assert.equal(localStorage.getItem(R.SLOTS[0]),rowan);
R.useSlot(0);
assert.ok(R.load());
assert.equal(S.gold,640);
assert.equal(Q.st('bones'),100);
console.log(JSON.stringify({starter:30,watch:70,jam:100,greymane:160,ledger:240,ossuary:S.gold,armorPrice,
  reward:'Warden choice',level:S.lvl,threeSlots:true,donation:true,legacyRecovery:true}));
process.exit(0);
