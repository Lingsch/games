// Shared input, movement, pathfinding and combat for Fair campaign replays.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {planPath} from './delve-walk.mjs';
import './scene-fixture.mjs';
export async function pilot({vale=false,south=vale,west=south,coast=west,slot=readFileSync(0,'utf8')}={}){
if(vale)document.querySelectorAll=()=>[];
const elem=document.createElement;
document.createElement=tag=>{
 const el=elem(tag);
 if(south&&tag==='canvas')el.toDataURL=()=>''; // No raster data in the test browser.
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
const {S,G,X,dayOf,hourOf}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js'), C=await import(root+'combat.js');
const {SPELLS,ITEMS}=await import(root+'data.js');
const {close}=await import(root+'ui.js');
for(const name of ['quests','screens','grades','magic','saltplaces','seadungeons','saltstory','saltwar','saltend','west','westwar','south','east',...(vale?['choir','choir2','since']:[]),'lines','vfall','arrive','marks','guide2','need','delve','guide','tut','elements','bow2','arcana','perks','fight','foes','armory','perkwork']) await import(root+name+'.js');

if(west)for(const name of ['westlife','shops','supplies','realms'])await import(root+name+'.js');
else if(coast)for(const name of ['saltfleet','saltcomp','saltside','saltguilds','shops','supplies','realms'])await import(root+name+'.js');
if(south)for(const name of ['bell','picto','homes'])await import(root+name+'.js');
if(vale)for(const name of ['survive','companions','locks','travel','saltfleet','saltcomp','saltside','saltguilds','talk3'])await import(root+name+'.js');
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
if(vale){
 const packs=['props','vale','deep','deep2','fall','coast','west','east','south','town_halwick','town_hollin','town_salt','town_redmesa','town_landing'];
 assert.ok((await Promise.all(packs.map(k=>loadProps(k)))).every(Boolean),'Vale replay needs prop packs');
}else await Promise.all((south?['deep','deep2','south','town_landing','town_itzala','town_moontemple']:west?['deep','deep2','west']:coast?['deep','deep2','coast','sea']:['deep','deep2']).map(k=>loadProps(k)));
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
function step(input=blank(),elapsed){
  const hp=p.hp, mp=p.mp, cell=G.cell, aim=p.aim, act=p.act;
  const boss=G.ents.find(e=>e.mini&&!e.dead&&!e.yielded), was=boss?.hp;
  G.input=input; const delta = elapsed ?? (input.sprint && !G.threat && G.cell.outdoor ? .13:dt);Gm.update(delta); X.questTick(delta); frames++;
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
  if(!coast&&cell!==G.cell&&Q.st('east2')!==10)throw Error('unexpected travel');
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
  if(coast&&frames%50===0)trace("battle",foe.name,round(foe.hp),round(p.hp),round(p.st),G.lockOn?.name,foes.length,R.itemCount("p_heal"));
  const I=blank(),d=range(p,foe), free=!p.act&&!(p.stun>0);
  if(coast&&G.cell.dungeon&&foes.length>1&&d<4&&!foe.act&&free&&foe.def.ai!=='caster')I.my=-1;
  const melee=mode==='melee';
  G.camYaw=Math.atan2(foe.x-p.x,foe.z-p.z)-Math.PI;
  if(G.lockOn!==foe){
    if(G.lockOn)Gm.toggleLock();
    Gm.toggleLock();
    if(G.lockOn&&(!C.hostile(G.lockOn,p)||G.cell.col.blocksBlow(p,G.lockOn)))Gm.toggleLock();
  }
  const duel=south?(['steps','thronedeep'].includes(G.cell.id)||Q.st('south7')===10):west?(G.cell.id==='deepcut'||Q.st('west9')===10):coast&&['mournkeep','seacave'].includes(G.cell.id);
  const caster=duel&&foes.find(e=>e.act?.name==='cast'&&e.act.tgt===p&&!e.act.done&&range(p,e)<7);
  if(caster){
    const impact=caster.act.dur*caster.act.hitU-caster.act.t;
    if(impact<.17&&impact>0&&p.st>=14&&(free||p.act?.swing&&p.act.done)){
      I.roll=true;I.mx=1;step(I);return;
    }
    if(free&&impact>0){step(I);return;}
  }
  if ((G.cell.dungeon||west&&duel) && p.st>19 && (free||p.act?.swing&&(p.act.done||p.act.t/p.act.dur<.22)) && C.shots.some(shot=>{
    if(shot.owner===p||shot.owner?.follower)return false;
    const x=p.x-shot.x,z=p.z-shot.z,t=(x*shot.vx+z*shot.vz)/(shot.vx*shot.vx+shot.vz*shot.vz);
    return t>=0&&t<.23&&Math.hypot(x-shot.vx*t,z-shot.vz*t)<.95;
  })){I.roll=true;I.my=1;step(I);return;}
  const threat=foes.map(e=>e.act).filter(a=>a?.tgt===p&&!a.done&&!a.shot).map(a=>a.hitU*a.dur-a.t);
  const imminent=threat.some(t=>t>=0&&t<.3);
  // Optionally miss a third of western defence windows. Keep the
  // decision for the whole swing instead of re-rolling every frame.
  if(west&&unsteady){
    if(!imminent)missGuard=null;
    else if(missGuard==null)missGuard=rand()<.32;
  }
  if((west&&foe.hpMax>=145)||['titanking','lavahydra','warengine','drownedkeeper','drownedcap','merrowqueen','gravelord','terrothy'].includes(foe.mk)){
    if(frames%25===0)trace('titan',round(foe.hp),round(p.st),round(d),G.ents.filter(e=>e.follower).map(e=>[e.key,round(e.hp),round(range(p,e))]));
    if(!(west&&missGuard)&&threat.some(t=>t>=0&&t<.22)&&p.st>16&&(free||p.act?.swing&&(p.act.done||p.act.t/p.act.dur<.22))){I.roll=true;I.mx=1;step(I);return;}
  }
  if(free && p.hp<R.maxHp()*.68 && available('mend') && !imminent){ S.spell='mend';C.castSpell('mend');step(I);return; }
  if(G.cell.id==='vale'&&p.x>190&&p.z>45&&frames%32===0) trace('battle',foe.name,round(foe.hp),round(p.st),G.lockOn?.name,actor('brakka')?.hp,st.swings);
  if(p.hp<R.maxHp()*.45&&!quaff('p_heal')&&coast)quaff('p_heal2');
  {
    const near=d<(ITEMS[S.eq.weapon]?.reach||1)+Math.max(.1,foe.r-.10);
    if(unsteady&&imminent&&missGuard==null)missGuard=rand()<.32;
    if(!imminent)missGuard=null;
    I.alt=!(west&&missGuard)&&threat.some(t=>t>=0&&t<.181)&&d<4;
    if(!near&&!I.alt&&!I.my) {
      I.my=1;if(G.cell.dungeon&&d>3)I.sprint=p.st>34;
      if(free&&Math.hypot(p.vx,p.vz)<.25&&frames%24<12)I.mx=1;
    }
    if(foe.def.ai==='caster'&&G.cell.dungeon){
      I.my=d>1.15?1:0;I.sprint=coast?d>3.2&&p.st>44:p.st>10;
      if(frames%30===0)trace('caster',foe.name,round(foe.hp),round(d),p.act?.name,round(p.st),round(p.mp),G.ents.filter(e=>e.follower).map(e=>[e.key,round(e.hp),round(range(e,p)),e.ai.tgt?.name]));
    }
    const tap=near&&(!coast||p.st>=(duel&&foe.def.ai==="caster"?24:12))&&!imminent&&(free||p.act?.swing&&p.act.done&&p.act.t/p.act.dur>.78);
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
    const e=!(coast&&foes.length>=2&&tracking?.def.ai==='caster')&&foes.includes(tracking)&&range(p,tracking)<range(p,foes[0])+1.4?tracking:foes[0];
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
    if(west&&X.condOf(S.eq.weapon)<.28&&R.itemCount('k_whet'))R.useItem('k_whet');
    if(west&&X.condOf(S.eq.chest)<.28&&R.itemCount('k_armorkit'))R.useItem('k_armorkit');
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
      if(!path&&(c.dv||west&&c.dungeon||south)&&replans<4){
        let angle,score=-Infinity;
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,q={x:p.x+Math.sin(a)*1.65,z:p.z+Math.cos(a)*1.65};
          if((c.dv&&!c.dv.floor(q.x,q.z))||c.col.resolve(q,p.r+.18))continue;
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
  assert.ok(o,'missing object');walk(o,o.t?2.25:south&&o.kind==="waystone"?2.35:west&&o.kind==="well"?2.16:Math.min(1.45,(o.r||1.8)-.18),true);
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
  if(fire&&(west||id==='toll'||p.hp<R.maxHp()*.75||p.mp<R.maxMp()*.5)){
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
localStorage.setItem(R.KEY,slot);
assert.ok(R.load());
assert.deepEqual([S.seed,S.name,S.calling,Q.st('first'),coast&&!west?Q.st('salt2'):Q.st('jam')],[100042,'Rowan','sellsword',100,100]);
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
 const npc=west&&key==='plumb'&&!S.world.moved?.plumb?G.cell.objs.find(o=>o.id==='folly'&&o.kind==='sealed'):arrive(key);
 use(npc);
 function choose(line){
   const html=modal.firstElementChild.markup;
   const m=[...html.matchAll(/data-a="(a\d+)">([\s\S]*?)<\/button>/g)].find(m=>m[2].includes(line));
   assert.ok(m,line+' unavailable: '+html.slice(-580));
   press(m[1]);
 }
 choose(title);
 if(choice)choose(choice);
 if(title==="Trade"||title==="Persuade")return;
 if(G.menu)close();
}
function checkpoint(stage){
  console.log(stage,JSON.stringify({frames,cell:G.cell.id,level:S.lvl,coin:S.gold,hp:round(p.hp),heals:R.itemCount('p_heal'),stamina:R.itemCount('p_stam'),kills:S.stats.kills}));
}
return {G,S,X,dayOf,hourOf,Gm,R,C,ITEMS,NPCS,Q,p,D,step,walk,use,talk,checkpoint,press,modal,close,objTo,actor,runFloor,blank,pos,range,trace,focusFor,st};
}
