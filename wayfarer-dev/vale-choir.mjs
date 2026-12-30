// One route through Wick's investigation and Ned's count, the Shrine Road
// and the Ossuary. Take every quest item through the live interaction menu.
import assert from 'node:assert/strict';

export async function earn(ctx) {
 const {G,S,Q,R,dayOf,hourOf,step,walk,use,talk,checkpoint,press,close,modal,
        objTo,Gm,focusFor,trace,inside,out,until,train,ob,fight,stairs}=ctx;
 const enemy=key=>G.ents.find(e=>e.mk===key&&!e.gone);
 const midday=()=>{if(hourOf()<9||hourOf()>=17)until(10);};
 const all=target=>{use(target);press('all');if(G.menu)close();};
 const mark=label=>{
   checkpoint(label);
   trace('Choir',dayOf(),hourOf(),S.quests.graves,S.quests.lamps,S.quests.ned,S.quests.bones);
 };
 assert.deepEqual(['graves','lamps','ned','bones'].map(id=>Q.st(id)),[0,0,0,0]);
 out();midday();
 walk({x:2,z:1});walk({x:0,z:-103});
 talk('wick','Singing?');
 talk('ned','The dead getting up');
 assert.deepEqual([Q.st('graves'),Q.st('ned')],[10,10]);
 walk({x:0,z:-45});walk({x:2,z:1});
 talk('wenlock','The lamps on the Shrine Road');
 assert.ok(S.quests.lamps.v.length);
 for(const id of S.quests.lamps.v){
   assert.ok(S.world.lampsOut[id]);
   use(ob(id));assert.ok(!S.world.lampsOut[id]);
 }
 assert.equal(Q.st('lamps'),20);
 // Wenlock's forty coins cover the difference for Brakka's bribe and
 // two healing draughts brewed from Granny's stock.
 walk({x:2,z:1});talk('wenlock','The lamps are lit');
 assert.equal(S.gold,140);
 talk('granny','Trade');
 for(const id of ['i_tuskroot','i_hollin']){
   press('buy',id);press('buy',id);
   assert.equal(R.itemCount(id),2);
 }
 close();
 use(G.cell.objs.find(o=>o.st==='alch'));
 press('add','i_hollin');press('add','i_tuskroot');
 press('brew');press('brew');close();
 assert.equal(R.itemCount('p_heal'),4);
 ctx.recruit();
 walk({x:-250,z:94});walk({x:2,z:1});
 mark('Shrine Road');

 // Keep the night wait in town. Waiting right beside a spawn suppresses it.
 until(21);
 walk({x:0,z:-100});walk({x:15,z:-134});
 assert.ok(Q.st('graves')>=20);
 const tom=enemy('oldtom');
 fight(tom);all(tom);
 assert.equal(R.itemCount('w_spade_ned'),1);
 mark('Old Tom');
 until(9);
 talk('wick','About the singing');
 assert.ok(R.itemCount('k_crypt'));
 use(objTo('catacombs'));stairs('catacombs');
 const deacon=enemy('deacon');
 fight(deacon);all(deacon);
 assert.ok(R.itemCount('k_deacon'));
 all(ob('deaconchest'));assert.equal(Q.st('graves'),60);
 train();mark('The Deacon');
 out();midday();
 assert.equal(Q.st('ned'),20);
 talk('ned','Six of them are down');talk('ned','Your good spade');
 talk('ned','What becomes of the six','Pay Wick to rebury them.');
 assert.equal(Q.flag('nedEnd'),'rebury');
 walk({x:0,z:-45});inside('watch');
 talk('ilse',"The Choir's map");out();
 R.equip('sh_watch');
 inside('temple');talk('maren','The crypt is still open');out();
 mark('The Choir map');

 // Cut the Deacon's rune into a purchased steel sword to hit spirits.
 talk('hetta','Trade');press('buy','w_sword_steel');close();
 R.equip('w_sword_steel');
 assert.equal(S.eq.weapon,'w_sword_steel');
 inside('hobb');use(G.cell.objs.find(o=>o.st==='rune'));
 const bench=modal.firstElementChild;
 assert.ok(bench.markup.includes('data-a="cut" data-id="r_blood" data-k="weapon"'));
 bench.click({target:{closest:()=>({dataset:{a:'cut',id:'r_blood',k:'weapon'}})}});
 close();assert.ok(R.runesOn(S.eq.weapon).includes('blood'));out();

 walk({x:-200,z:40});talk('jory','The woman with the lantern');
 walk({x:-248,z:90});until(21);walk({x:-196,z:28});
 fight(enemy('widow'));assert.equal(Q.st('lamps'),50);
 walk({x:2,z:1});midday();
 talk('wenlock','The Lantern Widow');talk('wenlock','Which lamps matter','Teach me.');
 assert.equal(Q.flag('lampsTaught'),'me');
 mark('The Lantern Widow');

 // Gharro recognizes the coins and supplies the second clue.
 talk('thorne','Bone coins');
 for(let n=0;n<20&&Q.st('bones')===0;n++)step();
 assert.equal(Q.st('bones'),10);

 // Hire a second fighter at the Folly. Restock on the road before the
 // descent. The blade needs repairs to stay useful through both floors.
 talk('gh1','Travel with me');
 assert.ok(S.followers.includes('gh1'));
 talk('gant','Trade');
 for(let i=0;i<4;i++)press('buy','k_whet');
 press('buy','k_armorkit');
 for(const id of ['r_blood','w_sword_iron','sh_round','sb_necro'])
   if(R.itemCount(id))press('sell',id);
 close();assert.ok(R.itemCount('k_whet')>=3);
 if(R.itemCount('j_deaconring'))R.equip('j_deaconring');
 walk({x:2,z:1});inside('watch');talk('ilse','The Ossuary');out();
 inside('temple');talk('maren','The Ossuary');
 talk('maren','Trade');
 const heals=R.itemCount('p_heal');
 const count=Math.min(4,Math.floor(S.gold/R.buyPrice(ctx.ITEMS.p_heal,ctx.NPCS.maren)));
 for(let i=0;i<count;i++)press('buy','p_heal');
 close();out();
 assert.equal(R.itemCount('p_heal'),heals+count);
 assert.ok(R.itemCount('k_ossuary'));train();
 walk({x:0,z:-45});walk({x:0,z:-200});

 // Approach the raised platform from its southern edge, within reach of the seal.
 const door=objTo('ossuary');
 walk({x:door.x,z:door.z+5.8},.38);
 walk(door,door.r-.15,true);
 G.focus=focusFor(door);assert.ok(G.focus);Gm.interact();
 mark('Ossuary stairs');
 stairs('ossuary');
 assert.ok(enemy('bonewright').delveStep);
 train();mark('The Bonewright');
 fight(enemy('bonewright'));
 use(G.cell.objs.find(o=>o.item==='x_die'));assert.equal(Q.st('bones'),30);
 out();walk({x:0,z:-200});walk({x:0,z:-45});midday();
 inside('watch');talk('ilse','The coin die');step();
 assert.equal(Q.flag('bonesEnd'),'watch');
 assert.equal(R.itemCount('w_sword_lamp'),1);
 assert.equal(S.world.choir.end.proper,'sealed');
 mark('The Third Article');
}

export async function explore({X,S,Q,talk,step,witness,modal}){
 assert.equal(X.playerLand(),'north');
 assert.equal(X.tracked().id,'salt2');
 talk('rose','I came over the pass');step();
 assert.deepEqual([Q.st('salt2'),Q.st('salt3'),S.track],[100,10,'salt3']);
 witness('ilse');
 talk('ilse','Why did you break the coin die yourself?');
 assert.match(modal.firstElementChild.markup,/hammer/);
}
