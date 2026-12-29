'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function host(build='index.html'){
 const reg={},queue={},saved={};
 class Stub{
  constructor(id){this.id=id;this.style={};this.classList={add(){},remove(){}};this.isConnected=true;this.open=false;this.value='';this.innerHTML=''}
  addEventListener(key,fn){this[key]=fn}
  focus(){} showModal(){this.open=true} close(){this.open=false}
  insertAdjacentHTML(_,html){this.innerHTML+=html}
  set innerHTML(v){this.html=v;for(const a of v.matchAll(/<[^>]*?id="([^"]+)"[^>]*?>/g)){const node=reg[a[1]]=new Stub(a[1]);node.value=a[0].match(/value="([^"]*)"/)?.[1]||''}}
  get innerHTML(){return this.html}
 }
 const html=read(build),root=new Stub();root.innerHTML=html.split('<script')[0];
 const document={body:root,documentElement:{hasAttribute:()=>build!=='index.html'},getElementById:id=>reg[id],addEventListener(k,cb){queue[k]=cb}};
 const ctx={document,performance:{now:()=>0},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},navigator:{},scrollTo(){},matchMedia:()=>({matches:true}),requestAnimationFrame(){},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v}};
 ctx.window=ctx;vm.createContext(ctx);
 for(const a of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g))vm.runInContext(a[1]?read(a[1].split('?')[0]):a[2],ctx,{filename:a[1]||build});
 ctx.drawGarage=ctx.drawStudio=()=>{};ctx.hardwareArt=ctx.poster=()=>'';queue.DOMContentLoaded();
 function act(...names){for(let name of names){
    const src=reg.panel.open?reg.body.innerHTML+(reg.body.innerHTML.includes('id="totals"')?reg.totals.innerHTML:''):reg.home.innerHTML;
    const allowed=src.includes('data-act="'+name+'"')||['back','close','games','market','roles','menu','build','ledger'].includes(name);
    assert.ok(allowed,'Missing '+name+' in '+src.slice(0,220));
    queue.click({target:{closest:()=>({disabled:false,isConnected:true,dataset:{act:name}})}});
 }}
 reg.panel.contains=()=>true;
 return {act,reg,state:()=>JSON.parse(saved['garage.1977.v1']),ctx}
}
for(const page of ['index.html','Garage-Years.html'])test('A two-title career, expenses, roles, file transfer and reset in '+page,async()=>{
 const {act,reg:r,state,ctx}=host(page);
 act('new');r.owner.value='Test';r.goal.value='0';r.preset.value='0';act('profileSave:1','budget','begin');
 assert.equal(state().cash,1350);
 act('task','delegate:0','skip','task','delegate:1','skip','task','palette:0','cue:0','finishStyle','skip','task','fix:0','skip','task','route:make','price:900','ship','skip','instant:1');
 assert.ok(r.totals.innerHTML.includes('Project cash result'));assert.equal(state().library.length,1);
 act('dismiss','roles');
 for(let j=0;j<5;j++)r['role'+j].oninput({target:{value:'0'}});
 r.hard.value='1';r.clock.value='0';act('roleSave','games','sequel:1','budget','begin','skip','skip','skip','skip','task','route:license','ship','skip','instant:2','dismiss');
 assert.equal(state().library[0].route,'license');const snap=state();
 act('menu','reset','reset:1');assert.equal(state().library.length,0);
 act('menu');let input={files:[{text:async()=>JSON.stringify(snap)}]};await r.upload.change({target:input});act('restore');
 assert.deepEqual(state(),snap);act('ledger','loan');assert.equal(state().cash,snap.cash+900);
 act('menu','paste');r.saveText.value='not json';act('paste:1');assert.equal(state().cash,snap.cash+900);assert.equal(r.saveNotice.hidden,false);
});

for(const page of ['index.html','Garage-Years.html'])test('Back, first project, loft and console publication in '+page,()=>{
 const {act,reg:r,state,ctx}=host(page);
 act('new');r.goal.value='1';r.preset.value='1';act('profileSave:1','budget','back');
 assert.match(r.head.textContent,/concept/);
 act('budget','begin');
 for(let i=0;i<2;i++){
  if(i)act('new','genre:1','budget','begin');
  act('skip','skip','skip','skip','task','route:license','ship','skip','instant:'+(i+1),'dismiss')
 }
 for(let i=0;i<10&&state().cash<3650;i++)act('market','jobs','job:1','skip');
 act('build','move','back');
 assert.match(r.head.textContent,/Expand/);assert.equal(state().studio,false);
 act('move','moveNow');assert.equal(state().studio,true);
 act('ports','portGame:1','portSystem:1-0','back');
 assert.match(r.head.textContent,/hardware/);
 act('portSystem:1-0','portTeam','skip','portOffers','portOffer:2','portPrice:30','portQty:60','back');
 assert.equal(state().port.stage,'deal');assert.equal(state().ports.length,0);
 act('portOffers','portOffer:0','portShip','skip');
 assert.equal(state().ports.length,1);assert.equal(state().ports[0].route,0);
 assert.ok(ctx.valid(state()));act('dismissPort','build','kit','buyKit');
 assert.equal(state().kit,1);
 act('games','ports','portGame:1','portSystem:1-1','portTeam','skip','portOffers','portOffer:2','portQty:60','portShip','skip','dismissPort');
 assert.equal(state().ports.length,2);assert.ok(ctx.valid(state()));
});
