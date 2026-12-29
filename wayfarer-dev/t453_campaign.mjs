// Run node wayfarer-dev/t453_campaign.mjs. Creator through the Cinderlands.
// Default: Hydra. Use --titan or --neutral for one alternate ending, or
// --all for all three from the same unmodified pre-decision slot.
// The navigator knows the layout, quest choices and recipes. The headless
// scene fixture replaces storage and rendering. No character grants, quest
// edits, direct cell changes or clock manipulation.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {planPath} from './delve-walk.mjs';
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
const elem=document.createElement;
document.createElement=tag=>{
 const el=elem(tag);
 if(tag==='template'){
   const node=el.content.firstChild;
   node.contains=()=>true;
   node.addEventListener=(key,handler)=>node[key]=handler;
   Object.defineProperty(el,'innerHTML',{set(v){node.markup=v}});
 }
 if(tag==='div'){
   el.children=[{style:{}},{style:{}},{style:{}}];el.firstChild=el.children[0];
   el.querySelector=q=>q===".xr"?el.children[0]:q===".xh"?el.children[2]:null;
 }
 return el;
};
const modal=document.getElementById('modal');
modal.appendChild=child=>modal.firstElementChild=child;
function press(a,id){
 const node=modal.firstElementChild;
 assert.ok(node?.markup.includes('data-a="'+a+'"'),a+' not offered in '+G.menu);
 node.click({target:{closest:()=>({dataset:{a,id}})}});
}
const root='../wayfarer/js/';
const {S,G,X}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js'), C=await import(root+'combat.js');
const {SPELLS,ITEMS}=await import(root+'data.js');
const {close}=await import(root+'ui.js');
for(const name of ['quests','screens','grades','magic','saltplaces','seadungeons','saltstory','saltwar','saltend','west','westwar','south','east','lines','vfall','arrive','marks','guide2','need','delve','guide','tut','elements','bow2','arcana','perks','fight','foes','armory','perkwork']) await import(root+name+'.js');

const {Q}=await import(root+'quests.js');
const {NPCS}=await import(root+'people.js');
const {mulberry32}=await import(root+'core.js');
Math.random=mulberry32(110);
const {loadProps,hasProp}=await import(root+'props.js');
const fallback=globalThis.fetch;
globalThis.fetch=async url=>{
  if (!String(url).startsWith(new URL('../wayfarer/art/props/',import.meta.url).href)) return fallback(url);
  try{return new Response(await readFile(fileURLToPath(url)))}catch{return fallback(url)}
};
await Promise.all(['deep','deep2'].map(k=>loadProps(k)));
assert.ok(hasProp('w_pier'),'Dungeon prop packs required');
const D=X.delveTest.DELVE, debug=process.env.TRACE, unsteady=!!process.env.UNSTEADY;
const dt=.05, pos=o=>[+o.x.toFixed(1),+o.z.toFixed(1)], blank=()=>({mx:0,my:0,camDX:0,camDY:0,zoom:0});
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), round=x=>Math.round(x*10)/10;
const trace=(...args)=>{if(debug)console.error(...args)};
let st,mode,p,rand,drinkAt,held=0,frames=0,drawAt,drinkDelay,missGuard;
X.toast=(line,...args)=>{if(/goes straight through|arrows|mana|too heavy|flame|last one|shakes|quest failed/i.test(line))trace('text',line)};
X.hud=()=>{}; delete X.sfx;delete X.bark;
Gm.initWorld(document.createElement('canvas'));
G.titleCam=false;G.input=blank();
function step(input=blank()){
  const hp=p.hp, mp=p.mp, cell=G.cell, aim=p.aim, act=p.act;
  const boss=G.ents.find(e=>e.mini&&!e.dead&&!e.yielded), was=boss?.hp;
  G.input=input; const delta = input.sprint && !G.threat && G.cell.outdoor ? .13:dt;Gm.update(delta); X.questTick(delta); frames++;
  if(!Number.isFinite(G.cam.position.lengthSq()+p.x+p.z+p.hp+p.mp))throw Error('invalid world state');
  if(boss&&boss.hp<was&&st.bossSeen==null){
    trace("early",st.cid,frames,boss.name,round(was-boss.hp),pos(boss),pos(p),round(range(boss,p)),boss.lastBy?.name, G.lockOn?.name);
  }
  if(boss&&boss.hp<was&&st.bossSeen!=null){
    st.first??=frames;
    st.last=frames;
    if (boss.dead || boss.yielded) st.bossWin=true;
  }
  if(p.hp<hp-.1){
    st.damage+=hp-p.hp; st.hits++;
    st.burst=Math.max(st.burst,hp-p.hp);
    trace('hit',frames,pos(p),round(hp-p.hp),round(p.hp));
  }
  st.min=Math.min(st.min,p.hp);
  if(p.mp<mp-1)st.spent+=mp-p.mp;
  if(aim>.2&&!p.aim&&p.act?.name==='loose') st.shots++;
  if(p.act&&p.act!==act){
    if(p.act.swing)st.swings++;
    if(p.act.name==='cast')st.spells++;
    if(p.act.name==='castSelf')st.mends++;
    if(p.act.roll)st.rolls++;
  }
  if(p.dead)throw Error('defeated');
  if(frames>180000)throw Error('time limit');
  if(cell!==G.cell&&Q.st('east2')!==10)throw Error('unexpected travel');
}
function quaff(id){
  if(frames<drinkAt||!R.itemCount(id)||!R.useItem(id))return false;
  drinkAt=frames+drinkDelay;
  if(id==='p_heal')st.heals++;
  if(id==='p_mana')st.mana++;
  return true;
}
const cost=id=>C.spellCost(SPELLS[id]);
const available=id=>S.spells.includes(id)&&p.mp>=cost(id)&&!C.overRank(SPELLS[id]);
function encounter(foe,foes) {
  const I=blank(),d=range(p,foe), free=!p.act&&!(p.stun>0);
  const melee=mode==='melee';
  G.camYaw=Math.atan2(foe.x-p.x,foe.z-p.z)-Math.PI;
  if(G.lockOn!==foe){
    if(G.lockOn)Gm.toggleLock();
    Gm.toggleLock();
    if(G.lockOn&&(!C.hostile(G.lockOn,p)||G.cell.col.blocksBlow(p,G.lockOn)))Gm.toggleLock();
  }
  if (G.cell.dungeon && p.st>19 && (free||p.act?.swing&&(p.act.done||p.act.t/p.act.dur<.22)) && C.shots.some(shot=>{
    if(shot.owner===p||shot.owner?.follower)return false;
    const x=p.x-shot.x,z=p.z-shot.z,t=(x*shot.vx+z*shot.vz)/(shot.vx*shot.vx+shot.vz*shot.vz);
    return t>=0&&t<.23&&Math.hypot(x-shot.vx*t,z-shot.vz*t)<.95;
  })){I.roll=true;I.my=1;step(I);return;}
  const threat=foes.map(e=>e.act).filter(a=>a?.tgt===p&&!a.done&&!a.shot).map(a=>a.hitU*a.dur-a.t);
  const imminent=threat.some(t=>t>=0&&t<.3);
  if(['titanking','lavahydra','warengine'].includes(foe.mk)){
    if(frames%25===0)trace('titan',round(foe.hp),round(p.st),round(d),G.ents.filter(e=>e.follower).map(e=>[e.key,round(e.hp),round(range(p,e))]));
    if(threat.some(t=>t>=0&&t<.22)&&p.st>16&&(free||p.act?.swing&&(p.act.done||p.act.t/p.act.dur<.22))){I.roll=true;I.mx=1;step(I);return;}
  }
  if(free && p.hp<R.maxHp()*.68 && available('mend') && !imminent){ S.spell='mend';C.castSpell('mend');step(I);return; }
  if(G.cell.id==='vale'&&p.x>190&&p.z>45&&frames%32===0) trace('battle',foe.name,round(foe.hp),round(p.st),G.lockOn?.name,actor('brakka')?.hp,st.swings);
  if(p.hp<R.maxHp()*.45)quaff('p_heal');
  {
    const near=d<(ITEMS[S.eq.weapon]?.reach||1)+Math.max(.1,foe.r-.10);
    if(unsteady&&imminent&&missGuard==null)missGuard=rand()<.32;
    if(!imminent)missGuard=null;
    I.alt=threat.some(t=>t>=0&&t<.181)&&d<4;
    if(!near&&!I.alt) {
      I.my=1;if(G.cell.dungeon&&d>3)I.sprint=p.st>34;
      if(free&&Math.hypot(p.vx,p.vz)<.25&&frames%24<12)I.mx=1;
    }
    if(foe.def.ai==='caster'&&G.cell.dungeon){
      I.my=d>1.15?1:0;I.sprint=p.st>10;
      if(frames%30===0)trace('caster',foe.name,round(foe.hp),round(d),p.act?.name,round(p.st),round(p.mp),G.ents.filter(e=>e.follower).map(e=>[e.key,round(e.hp),round(range(e,p)),e.ai.tgt?.name]));
    }
    const tap=near&&!imminent&&(free||p.act?.swing&&p.act.done&&p.act.t/p.act.dur>.78);
    I.atk=!!tap; I.atkDown=tap&&!held;held=I.atk;
    if(p.st<10&&near)quaff('p_stam');
  }
  step(I);
}
function pathFor(c,p,o,reach){
  if(c.grid)return planPath(c,p,o,reach);
  const x0=Math.min(p.x,o.x)-24,z0=Math.min(p.z,o.z)-24;
  const cols=12+Math.ceil(Math.abs(o.x-p.x)/4),rows=12+Math.ceil(Math.abs(o.z-p.z)/4);
  const px=i=>x0+4*i+2,pz=j=>z0+4*j+2;
  const at=(i,j)=>i<1||j<1||i>=cols-1||j>=rows-1?'#':'.';
  return planPath({col:c.col,grid:{cols,rows,px,pz,at}},p,o,reach);
}
const focusFor=o=>[G.focus,...Gm.nearbyChoices()].find(f=>f?.ob===o||f?.ent===o);
function walk(o,reach=1.4,focus=false,stop=null){
  if(!o)throw Error('missing objective');
  let path=null,stall=0,wait=0,old=null,replans=0,tracking=null,noticed=0,freeAt=0;
  const start=frames, label=o.name||o.id||pos(o).join();
  st.goal=label; trace('goal',label,pos(o),frames,pos(p),round(p.hp),round(p.mp));
  while(frames-start<13000){
    const c=G.cell;
    if(stop?.())return;
    const foes=G.ents.filter(e=>e.mk&&!e.dead&&!e.gone&&!e.yielded&&C.hostile(e,p)
      &&range(p,e)<(mode==='melee'&&e.ai?.tgt!==p?8.5:17.5)&&!c.col.blocksBlow(p,e)).sort((a,b)=>range(p,a)-range(p,b));
    const e=foes.includes(tracking)&&range(p,tracking)<range(p,foes[0])+1.4?tracking:foes[0];
    if(e){
      if(tracking!==e){tracking=e;noticed=frames+(unsteady?7:3)+Math.floor(rand()*(unsteady?8:5));trace('saw',e.name,round(e.hp),round(range(p,e)),frames);}
      st.pack=Math.max(st.pack,foes.length);
      const guard=foes.find(v=>v.mini);
      if(guard){st.bossSeen??=frames;st.seenHP??=round(guard.hp);st.bossFrames=(st.bossFrames||0)+1;}
      st.combat++;
      if(frames<noticed)step();else encounter(e,foes);
      path=null;old=null;wait=0;stall=0;
      continue;
    }
    G.lockOn=null;held=false;tracking=null;
    if(p.act||p.aim>0||p.stun>0){step();continue;}
    if(p.hp<R.maxHp()*.39)quaff('p_heal');
    const clear = !c.dv||![...c.dv.spikes,...c.dv.blades,...c.dv.darts,...c.dv.crumble].some(q=>range(p,q)<4);
    if(clear&&p.hp<R.maxHp()*.68&&available('mend')&&frames>=freeAt&&(mode!=='magic'||p.mp>R.maxMp()*.68)){
      S.spell='mend';step({...blank(),cast:true});freeAt=frames+32;continue;
    }
    if(clear&&G.cell.dungeon&&(p.hp<R.maxHp()*.92||p.mp<R.maxMp()*.94)&&!G.threat){step();continue;}
    const dist=range(o,p);
    if(dist<=reach+(focus ? .20 : .08)){
      if(!focus)return;
      const f=()=>focusFor(o);
      if(f())return;
      G.camYaw=Math.atan2(o.x-p.x,o.z-p.z)-Math.PI;
      step({...blank(),my:dist>.86?.34:.14});
      if(++wait>280){trace('focus?',G.combatT,G.threat,p.yaw,dist,pos(p),pos(o));throw Error('no focus');}
      continue;
    }
    if(!path?.length){
      path=pathFor(c,p,o,reach);
      // A stagger can end on a crumbling slab. Step to the nearer edge
      // before waiting for the nine-second reset, or it cannot come back.
      const slab=!path&&(c.dv?.crumble||[]).find(q=>q.gone&&range(p,q)<3.2);
      if(slab&&wait<12){
        wait++;
        const out=Math.atan2(p.x-slab.x,p.z-slab.z)-Math.PI;
        for(let i=0;i<6;i++){G.camYaw=out;step({...blank(),my:1});}
        continue;
      }
      if(!path&&(c.dv?.crumble||[]).some(q=>q.gone)&&wait<12){
        wait++;for(let i=0;i<18;i++)step();continue;
      }
      // A roll or a shove can leave us touching a prop at a corner.
      // Find open ground a step away, walk there, and try plotting again.
      if(!path&&c.dv&&replans<4){
        let angle,score=-Infinity;
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,q={x:p.x+Math.sin(a)*1.65,z:p.z+Math.cos(a)*1.65};
          if(!c.dv.floor(q.x,q.z)||c.col.resolve(q,p.r+.18))continue;
          const v=-range(q,o);
          if(v>score){score=v;angle=a;}
        }
        if(angle!=null){
          trace('sidestep',label,pos(p),angle);replans++;
          for(let i=0;i<6;i++){G.camYaw=angle-Math.PI;step({...blank(),my:1});}
          continue;
        }
      }
      if(!path){trace('no path',label,pos(p),pos(o),(c.dv?.crumble||[]).filter(q=>q.gone).map(pos));throw Error('no path');}
      if(!path.length)path=[o];
      if(debug)trace('path',path.length,path.slice(0,2).map(pos));
    }
    while(path.length>1&&range(p,path[0])<.38)path.shift();
    const next=path[0], d=range(p,next);
    const I=blank(); G.camYaw=Math.atan2(next.x-p.x,next.z-p.z)-Math.PI;
    I.my=d<.52?.6:1;
    if(stall>3&&c.outdoor)I.jumpTap=true;
    I.sprint=d>5&&p.st>38;
    if(d<.22){I.my=.53;G.camYaw=Math.atan2(o.x-p.x,o.z-p.z)-Math.PI;}
    if(old&&range(old,p)<.024)stall++;else stall=0;
    old={x:p.x,z:p.z};
    if(stall>8){trace("stalled",pos(p),pos(next),p.st,p.swim);path=null;stall=0;if(++replans>6)throw Error('obstructed');}
    step(I);
  }
  throw Error('objective timeout');
}
const obj=s=>G.cell.objs.find(o=>o.id===G.cell.id+'_'+s);
function use(o){
  assert.ok(o,'missing object');walk(o,o.t?2.25:Math.min(1.45,(o.r||1.8)-.18),true);
  const f=focusFor(o);
  assert.ok(f,'interaction out of range'); G.focus=f;Gm.interact();
}
function runFloor(id,f){
  const c=G.cell,T=c.dv;
  const main=T.gates.filter(g=>!g.optional).sort((a,b)=>a.k-b.k);
  for(const g of main){
    if(g.open)continue;
    if(g.type==='lever')use(obj('lev'+g.k));
    if(g.type==='key'){use(obj('key'+g.k));use(obj('door'+g.k));}
    if(g.type==='brazier'){
      const todo=T.braz.filter(b=>b.rk===g.k);
      while(todo.length){todo.sort((a,b)=>range(p,a)-range(p,b));use(obj('br'+todo.shift().key));}
    }
    if(g.type==='block'){
      const b=T.blocks[0],plate=T.plates[0];
      walk({x:b.x-2.55,z:b.z},.4);
      for(let n=0;n<100&&!g.open;n++){G.camYaw=-Math.PI/2;step({...blank(),my:1});}
      if(!g.open)throw Error('block '+pos(b)+' plate '+pos(plate));
    }
    if(!g.open)throw Error('unopened '+g.type);
  }
  const fire=c.objs.find(o=>o.name==='A Fire Somebody Left');
  if(fire&&(id==='toll'||p.hp<R.maxHp()*.75||p.mp<R.maxMp()*.5)){
    walk(fire,1.4,true);
    for(let n=0;n<172&&G.combatT>0&&!G.threat;n++)step();
    if(!G.threat&&!(G.combatT>0)){use(fire);st.rest++;}
  }
  const exit=c.objs.find(o=>o.delve);
  walk(exit,1.35,true);
  const boss=G.ents.find(e=>e.mini&&!e.dead&&!e.yielded);
  if(boss){walk(boss,1.6);walk(exit,1.35,true);}
  use(exit);
  if(G.cell.id!==(f<D[id].floors?id+'_d'+(f+1):id==='toll'?'vale':id))throw Error('failed stair');
}
localStorage.setItem(R.KEY,readFileSync(0,'utf8'));
assert.ok(R.load());
assert.deepEqual([S.seed,S.name,S.calling,Q.st('first'),Q.st('jam')],[100042,'Rowan','sellsword',100,100]);
assert.ok(!S.opts.noDelve);
assert.equal(S.opts.diff??1,1);
Gm.startGame();p=G.player;mode='melee';rand=mulberry32(473);drinkAt=-1;drinkDelay=23;
st={min:p.hp,damage:0,burst:0,combat:0,hits:0,pack:0,spent:0,heals:0,rest:0,swings:0,spells:0,mends:0,rolls:0};
const objTo=to=>G.cell.objs.find(o=>o.to===to);
const actor=key=>G.ents.find(e=>e.key===key&&!e.dead);
const arrive=key=>{
 if(!actor(key))walk(NPCS[key].work,12);
 assert.ok(actor(key),key);
 return actor(key);
};
function talk(key,title,choice){
 const npc=arrive(key);
 use(npc);
 function choose(line){
   const html=modal.firstElementChild.markup;
   const m=[...html.matchAll(/data-a="(a\d+)">([\s\S]*?)<\/button>/g)].find(m=>m[2].includes(line));
   assert.ok(m,line+' unavailable: '+html.slice(-580));
   press(m[1]);
 }
 choose(title);
 if(choice)choose(choice);
 if(title==="Trade")return;
 if(G.menu)close();
}
function checkpoint(stage){
  console.log(stage,JSON.stringify({frames,cell:G.cell.id,level:S.lvl,coin:S.gold,hp:round(p.hp),heals:R.itemCount('p_heal'),stamina:R.itemCount('p_stam'),kills:S.stats.kills}));
}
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
