// Run with Node 24. Creator, Vale collapse, Rose, Salt Coast and epilogue.
// One character across fresh processes. Only the saved slot crosses stages.
// Uses known routes, UI actions, actual game combat and an accelerated fade.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {pilot} from './campaign-pilot.mjs';
import assert from 'node:assert/strict';
const phase=process.argv[2];
const stages=['beach','light','lamp','allies','pearl','mother','ship','siege','voyage','keep','ending'];
if(!phase){
 let input;
 for(const stage of ['rose',...stages]){
   const args=stage==='rose'?[fileURLToPath(new URL('t458_fall.mjs',import.meta.url)),'--export-rose']:[fileURLToPath(import.meta.url),stage];
   const child=spawnSync(process.execPath,args,{input,encoding:'utf8',maxBuffer:16*1024*1024});
   if(process.env.TRACE||child.status!==0)process.stderr.write(child.stderr||'');
   const lines=(child.stdout||'').trim().split('\n');
   for(const line of lines)if(!/^(ROSE|COAST)_SAVE /.test(line))console.log(line);
   assert.equal(child.status,0,'stopped at '+stage);
   input=lines.find(l=>/^(ROSE|COAST)_SAVE /.test(l))?.replace(/^[A-Z_]+ /,'');
   assert.ok(input,'missing slot after '+stage);
 }
 console.log('Salt Coast completed and reloaded.');
 process.exit(0);
}
assert.ok(stages.includes(phase));
const {G,S,X,dayOf,hourOf,R,ITEMS,NPCS,Q,p,D,step,walk,use,talk,checkpoint,press,close,objTo,runFloor,pos,range,trace}=await pilot({coast:true});
const ob=id=>G.cell.objs.find(o=>o.id===id||o.cid===id);
const spot=id=>G.cells.vale.spots[id];
const inside=id=>{use(objTo('in_'+id));assert.equal(G.cell.id,'in_'+id);};
const out=()=>{use(objTo('vale'));assert.equal(G.cell.id,'vale')};
function settle(){
 for(let i=0;i<240 && (G.combatT>0||p.act);i++)step();
}
function wait(h){
 settle();
 X.wait();
 assert.equal(G.menu,'rest');
 const input=document.getElementById('rSl');
 assert.ok(h>=1&&h<=24);input.value=String(h);input.oninput();
 const before=S.clock,timeout=globalThis.setTimeout;
 try{
   globalThis.setTimeout=(fn,ms,...args)=>ms===650?fn(...args):timeout(fn,ms,...args);
   press('go');
 }finally{globalThis.setTimeout=timeout;}
 assert.ok(Math.abs(S.clock-before-60*h)<.001);
 step();
}
function until(hour){const h=(hour-Math.floor(hourOf())+24)%24;if(h)wait(h);}
function train(){while(S.lvlReady)R.levelUp(["str","end","agi"]);}
function mark(note){checkpoint(note);trace('time',dayOf(),hourOf(),pos(p),S.track,G.menu);}
function fight(m){assert.ok(m,'no opponent');walk(m,1.45,false,()=>m.dead||m.yielded);assert.ok(m.dead||m.yielded)}
function stairs(id){
 trace('stairs',G.cell.id);
 assert.equal(G.cell.id,id+'_d1');
 for(let f=1;f<=D[id].floors;f++)runFloor(id,f);
 assert.equal(G.cell.id,id);assert.equal(S.world.delved[id],1);
}
function save(){
 assert.ok(R.save());process.stdout.write('COAST_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
}
step();train();mark('arrival');
if(phase==='beach'){
 inside('ssaltcellar');
 talk('brina','A man from the Vale');
 assert.equal(Q.st('salt3'),20);
 until(20);out();
 const g=spot('gullsend');trace('gullsend',g);
 walk(g,6);
 for(let i=0;i<260&&Q.st('salt3')===20;i++)step();
 assert.equal(Q.st('salt3'),30);
 while(Q.st('salt3')===30){
   const next=G.ents.filter(e=>e.dkey?.startsWith('gullsend_raid_')&&!e.dead).sort((a,b)=>range(a,p)-range(b,p))[0];
   if(next)fight(next);else step();
 }
 assert.equal(Q.st('salt3'),40);mark('Gullsend');
 until(10);
 talk('tolly','The beach is clear');
 mark('Tin');save();
}
if(phase==='light'){
 inside('sadmiralty');talk('admiral','A man from the Vale walked','I will serve');
 assert.equal(Q.st('salt5'),10);out();
 talk('rose','Travel with me');assert.ok(S.followers.includes('rose'));
 inside('schandler');talk('tamsin','Trade');for(let k=0;k<4;k++)press('buy','p_heal');close();out();mark('Supplies');
 coastRoad(-1);
 use(ob('lightdoor'));stairs('lighthouse');train();mark('stair');save();
}
if(phase==="lamp"){
 fight(G.ents.find(e=>e.mk==='drownedkeeper'));
 use(ob('greatlamp'));assert.equal(Q.st('salt5'),50);
 mark('Light');use(ob('keeperchest'));press('all');if(G.menu)close();
 out();coastRoad(1);inside('sadmiralty');talk('admiral','The Gullwatch Light burns');out();
 assert.equal(Q.st('salt5'),100);mark('Council');save();
}
function coastRoad(dir){
 const route=[{x:-86,z:-976},{x:-365,z:-966},{x:-517,z:-962}];
 for(const q of dir===-1?route:route.reverse())walk(q,5);
}
function passage(dest){
 until(10);
 if(dest==='Blackwater Cove')talk('tolland','Passage on the Kestrel',dest);
 else {
   const fare=S.gold;
   use(ob('sig_saltquay'));
   press('go',{'Shellhome':'shellhome','Gull Isle':'gullisle'}[dest]);
   assert.equal(S.gold,fare-15);
 }
 step();trace('landing',dest,pos(p));
}
function home(from){
 use(ob('sig_'+from));press('go','saltquay');step();
 assert.ok(range(p,spot('saltquay'))<55);
}
function chest(id){
 use(ob(id));press('all');if(G.menu)close();train();
}
function eastRoad(dir){
 const route=[{x:128,z:-940},{x:365,z:-900}];
 for(const q of dir===1?route:route.reverse())walk(q,5);
}
if(phase==='allies'){
 passage('Blackwater Cove');
 inside('bwA');talk('redd','The Admiral wants your ships');out();
 assert.equal(Q.st('salt6'),20);home('bwlanding');
 inside('sforge');talk('gorm','Trade');press('buy','w_sword_silver');close();mark('Silver');assert.ok(R.itemCount('w_sword_silver'));R.equip('w_sword_silver');out();
 trace('fort',spot('fortgrim'));eastRoad(1);
 use(ob('fortgrimdoor'));stairs('grim');train();mark('Grimhold');
 fight(G.ents.find(e=>e.mk==='drownedcap'));chest('grimbox');
 assert.equal(Q.st('salt6'),30);out();eastRoad(-1);
 passage('Blackwater Cove');
 inside('bwA');talk('redd',"The Drowned Captain's log");out();home('bwlanding');
 assert.equal(Q.st('salt6'),100);
 talk('tolland','Travel with me');assert.ok(S.followers.includes('tolland'));
 mark('Captains');save();
}
if(phase==='pearl'){
 R.equip('sh_under');inside('schandler');talk('tamsin','Trade');for(let i=0;i<3;i++)press('buy','p_heal');close();out();mark('Provisions');
 walk({x:-86,z:-976},5);walk({x:-365,z:-966},5);
 talk('siv','Will Shellhome fight?');assert.equal(Q.st('salt7'),20);
 walk({x:-517,z:-962},5);use(ob('seacave'));stairs('seacave');train();mark('Mother');save();
}
if(phase==='mother'){
 walk({x:-11,z:2},2);walk({x:12,z:2},2);walk({x:-12,z:-5},2);mark('Bends');
 fight(G.ents.find(e=>e.mk==='merrowqueen'));chest('merrowhoard');
 assert.equal(Q.st('salt7'),30);out();coastRoad(1);
 passage('Shellhome');use(ob('grotto'));assert.equal(Q.st('salt7'),100);
 home('shellhome');mark('Shellhome');save();
}
function buy(key,id,n){
 const shop=S.npc[key];
 while(R.itemCount(id)<n){
   const count=R.itemCount(id),stock=shop.stock.find(row=>row[0]===id)?.[1];
   const price=R.buyPrice(ITEMS[id],NPCS[key]);
   if(!stock||price>S.gold)break;
   const before=S.gold;
   press('buy',id);
   assert.deepEqual([R.itemCount(id),S.gold],[count+1,before-price]);
 }
 trace('supplies',id,R.itemCount(id),S.gold);
}
function sell(id){
 while(R.itemCount(id)){
   const before=R.itemCount(id);
   press('sell',id);
   if(R.itemCount(id)===before)break;
 }
}
if(phase==='ship'){
 until(10);inside('schandler');talk('tamsin','Trade');
 sell('gem_pearl');sell('w_sword_iron');close();out();
 inside('sforge');talk('gorm','Trade');sell('w_sword_steel');sell('sh_round');sell('w_dagger_machine');sell('w_bow_bright');
 buy('gorm','g_iron',6);close();out();mark('Forge');
 inside('swrights');
 const parts={m_wood:30,m_cloth:10,g_iron:10};
 const supplies=()=>Object.entries(parts).every(([id,n])=>R.itemCount(id)>=n);
 for(let day=0;day<8&&!supplies();day++){
   if(day)wait(24);
   talk('wright','Trade');
   for(const [id,count] of Object.entries(parts))buy('wright',id,count);
   close();
   mark('Shipyard');
 }
 assert.ok(supplies()&&S.gold>=300,'missing hull materials or wages');
 talk('wright','I need a warship','The makings, and 300');
 assert.equal(Q.st('salt8'),20);
 wait(24);wait(24);talk('wright','Is she ready?','The Lantern');
 assert.equal(Q.st('salt8'),100);
 assert.equal(S.world.shipName,'The Lantern');out();
 mark('Launch');save();
}
if(phase==='siege'){
 until(10);inside('sadmiralty');talk('admiral','You had an order for me','I will get them out');
 assert.equal(Q.st('salt11'),10);
 assert.ok(Q.flag('gullMoved')&&!Q.flag('gullBurned'));
 wait(24);until(20);out();
 walk({x:0,z:-1057},3,false,()=>Q.st('salt11')===50);
 for(let i=0;i<900&&Q.st('salt11')===10;i++){
   const wave=X.warTest.siege();
   const target=wave?.ents.filter(e=>!e.gone&&!e.dead&&!e.yielded).sort((a,b)=>range(p,a)-range(p,b))[0];
   if(target)fight(target);else step();
 }
 assert.equal(Q.st('salt11'),50);assert.equal(R.itemCount('k_mourne'),1);
 assert.ok(Q.flag('terrothy'));mark('Quay');
 inside('ssaltcellar');until(10);out();inside('sadmiralty');talk('admiral','Saltmarrow held');
 talk('admiral','You wanted to talk','Tear it up.');out();
 assert.equal(Q.st('salt13'),10);
 assert.equal(S.world.adm.final,'ally');mark('Bargain');save();
}
if(phase==='voyage'){
 inside('sforge');talk('gorm','Trade');buy('gorm','k_whet',3);close();out();
 const {sailToMourne}=await import('./coast-sail.mjs');
 inside('schandler');talk('tamsin','Trade');sell('gem_pearl');
 buy('tamsin','p_heal',6);buy('tamsin','p_stam',3);close();out();
 walk({x:0,z:-1084},.6);
 console.log('Fleet',sailToMourne({step,log:trace}));
 mark('Mourne');save();
}
if(phase==='keep'){
 if(R.itemCount('k_whet'))assert.ok(R.useItem('k_whet'));
 use(ob('mournekeep'));stairs('mournkeep');train();
 mark('Keep');save();
}
if(phase==='ending'){
 if(R.itemCount('k_whet'))assert.ok(R.useItem('k_whet'));
 for(const x of [20,-20]){walk({x,z:14},2);walk({x,z:1},2);walk({x,z:14},2);mark('Flank');}
 train();if(R.itemCount('k_whet'))assert.ok(R.useItem('k_whet'));
 fight(G.ents.find(e=>e.mk==='gravelord'));
 assert.equal(Q.st('salt16'),10);mark('Orvane');
 out();home('mournelanding');until(10);inside('sadmiralty');
 const purse=S.gold;
 talk('admiral','It is over');
 assert.equal(S.gold,purse+800);assert.equal(Q.st('salt16'),100);
 assert.ok(R.save()&&R.load());
 assert.equal(S.world.saltTitle,'the Salt-Warden');
 assert.ok(Q.flag('ownSaltHouse')&&S.world.unlocked.d_shome);
 assert.equal(R.itemCount('w_tidebreaker'),1);
 assert.equal(S.gold,purse+800);
 mark('Salt-Warden');save();
}
