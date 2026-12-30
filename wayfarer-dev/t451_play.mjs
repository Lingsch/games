// Deterministic Fair dungeon run, Node 24. Each campaign starts at the
// entrance with a representative pack. No grants or position edits in play.
// Run from the repo: node wayfarer-dev/t451_play.mjs melee,ranged,magic 1
// Optional third argument: comma-separated dungeon ids. One JSON line per floor.
// EXPLORE=1 visits the lamp, shortcut and cache. UNSTEADY=1 adds hesitations,
// earlier bow releases and missed guards, still using the in-game target lock.
// DETOUR=1 sidesteps low cover during a stalled pursuit. Keep the direct
// chase as the baseline for comparisons against earlier floor runs.
// SOUTH_HEARTS=1 also fights the last room after steps and thronedeep,
// following the mandatory route with the same supplies. Stage the relevant
// quest before departure. Fight Ixmel and sing at the altar after the Green Father falls.
// The navigator knows the route. This cannot measure blind discovery or FPS.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {planPath} from './delve-walk.mjs';
import './scene-fixture.mjs';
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
for(const name of ['quests','grades','magic','saltplaces','seadungeons','saltstory','saltwar','saltend','west','westwar','south','east','delve','guide','tut','elements','bow2','arcana','perks','fight','foes','armory','perkwork']) await import(root+name+'.js');
const {calling,outfit}=await import('./delve-party.mjs');
const {loadProps,hasProp}=await import(root+'props.js');
const fallback=globalThis.fetch;
globalThis.fetch=async url=>{
  if (!String(url).startsWith(new URL('../wayfarer/art/props/',import.meta.url).href)) return fallback(url);
  try{return new Response(await readFile(fileURLToPath(url)))}catch{return fallback(url)}
};
await Promise.all(['deep','deep2'].map(k=>loadProps(k)));
assert.ok(hasProp('w_pier'),'Dungeon prop packs required');
const D=X.delveTest.DELVE, debug=process.env.TRACE, unsteady=!!process.env.UNSTEADY;
const {Q}=await import(root+'quests.js');
const detour=!!process.env.DETOUR;
const heartRun=id=>!!process.env.SOUTH_HEARTS&&(id==='thronedeep'||id==='steps');
const builds=(process.argv[2]||'melee,ranged,magic').split(',');
const seeds=(process.argv[3]||'1').split(',').map(Number);
const ids=process.argv[4]?.split(',')||Object.keys(D);
const dt=.05, pos=o=>[+o.x.toFixed(1),+o.z.toFixed(1)], blank=()=>({mx:0,my:0,camDX:0,camDY:0,zoom:0});
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), round=x=>Math.round(x*10)/10;
const trace=(...args)=>{if(debug)console.error(...args)};
let st,mode,p,rand,drinkAt,held=0,frames=0,drawAt,drinkDelay,missGuard;
X.toast=(line,...args)=>{if(/goes straight through|arrows|mana|too heavy|flame|last one|shakes|quest failed/i.test(line))trace('text',line)};
X.hud=()=>{}; delete X.sfx;delete X.bark;
Gm.initWorld(document.createElement('canvas'));
G.titleCam=false;G.input=blank();
const ammo=()=>R.itemCount('arrow_iron')+R.itemCount('arrow_silver')+R.itemCount('arrow_crow');
function step(input=blank()){
  const hp=p.hp, mp=p.mp, cell=G.cell, aim=p.aim, act=p.act;
  const boss=G.ents.find(e=>e.mini&&!e.dead&&!e.yielded), was=boss?.hp;
  G.input=input; Gm.update(dt); X.questTick(dt); frames++;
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
  if(frames>20*540)throw Error('time limit');
  if(cell!==G.cell)throw Error('unexpected travel');
}
function quaff(id){
  if(frames<drinkAt||!R.itemCount(id)||!R.useItem(id))return false;
  drinkAt=frames+drinkDelay;
  if(id==='p_heal')st.heals++;
  if(id==='p_mana')st.mana++;
  return true;
}
function hazards(x,z) {
  const dv=G.cell.dv;
  if(!dv)return false;
  return dv.spikes.some(o=>Math.abs(o.x-x)<2&&Math.abs(o.z-z)<2)||
    [...dv.blades,...dv.darts,...dv.crumble].some(o=>Math.hypot(o.x-x,o.z-z)<2);
}
function back(I,foe){
  const a=G.camYaw+Math.PI;
  for (const [mx,my] of [[0,-1],[1,0],[-1,0]]) {
    const q={x:p.x+(Math.sin(a)*my-Math.cos(a)*mx)*2.6,z:p.z+(Math.cos(a)*my+Math.sin(a)*mx)*2.6};
    if(hazards(q.x,q.z)||G.cell.col.blocksBlow(p,q)||G.cell.col.resolve(q,.45)||range(q,foe)<range(p,foe))continue;
    I.mx=mx;I.my=my;return;
  }
}
const cost=id=>C.spellCost(SPELLS[id]);
const available=id=>S.spells.includes(id)&&p.mp>=cost(id)&&!C.overRank(SPELLS[id]);
function choose(foe) {
  const cold=foe.mk==='magmaling'||foe.mk==='firewisp'||foe.mk==='ashhound';
  const order=cold?['icespear','frost','spark']:foe.def.weakFire?['firebolt','spark']:['lightning','firebolt','spark'];
  const good=order.filter(available);
  return good.find(id=>foe.hp>SPELLS[id].dmg*.62)||good.at(-1);
}
function encounter(foe,foes,chase) {
  const I=blank(),d=range(p,foe), free=!p.act&&!(p.stun>0);
  const melee=mode==='melee';
  G.camYaw=Math.atan2(foe.x-p.x,foe.z-p.z)-Math.PI;
  if(G.lockOn!==foe){
    if(G.lockOn)Gm.toggleLock();
    Gm.toggleLock();
    if(G.lockOn&&(!C.hostile(G.lockOn,p)||G.cell.col.blocksBlow(p,G.lockOn)))Gm.toggleLock();
  }
  const threat=foes.map(e=>e.act).filter(a=>a?.tgt===p&&!a.done&&!a.shot).map(a=>a.hitU*a.dur-a.t);
  const imminent=threat.some(t=>t>=0&&t<.3);
  if (p.hp<R.maxHp()*.43)quaff('p_heal');
  if(melee){
    const near=d<(ITEMS[S.eq.weapon]?.reach||1)+Math.max(.1,foe.r-.10);
    if(unsteady&&imminent&&missGuard==null)missGuard=rand()<.32;
    if(!imminent)missGuard=null;
    I.alt=imminent&&!missGuard&&rand()>.15&&d<4;
    if(!near&&!I.alt) {
      I.my=1;
      // A clear shot over a low obstacle doesn't give a swordsman a clear run.
      // Watch displacement, not velocity, which remains high against a collider.
      chase.stall=detour&&free&&chase.from&&range(p,chase.from)<.024?chase.stall+1:0;
      chase.from={x:p.x,z:p.z};
      if(chase.stall>=16){
        chase.path=planPath(G.cell,p,foe,1.6);
        chase.until=frames+24;chase.stall=0;
        st.detours=(st.detours||0)+1;
        trace('chase detour',foe.name,frames,pos(p),pos(foe),chase.path?.slice(0,3).map(pos));
      }
      while(chase.path?.length&&range(p,chase.path[0])<.38)chase.path.shift();
      const via=frames<chase.until&&chase.path?.[0];
      if(via)G.camYaw=Math.atan2(via.x-p.x,via.z-p.z)-Math.PI;
      else if(free&&Math.hypot(p.vx,p.vz)<.25&&frames%24<12)I.mx=1;
    }
    const tap=near&&!imminent&&(free||p.act?.swing&&p.act.done&&p.act.t/p.act.dur>.78);
    I.atk=!!tap; I.atkDown=tap&&!held;held=I.atk;
    if(p.st<10&&near)quaff('p_stam');
  }else{
    if(d<6.5)back(I,foe);
    if(d<3.5&&imminent&&free&&p.st>24&&(I.mx||I.my)&&rand()<.45){I.roll=true;}
    else if(mode==='ranged'){
      if(!ammo()&&!p.act)throw Error('out of arrows');
      // Save silver arrows for incorporeal foes. Switch between draws.
      const special=R.itemCount('arrow_silver')>0;
      if(free&&!p.aim&&special){
        const choice=foe.def.ghostly||!R.itemCount('arrow_iron')?'arrow_silver':'arrow_iron';
        if(S.eq.ammo!==choice)R.equip(choice,true);
      }
      if(!held)drawAt=unsteady?(rand()<.4?1:.61+rand()*.32):(rand()<.73?1:.73+rand()*.22);
      I.atk=free&&!(p.aim>=drawAt);
      I.atkDown=I.atk&&!held;held=I.atk;
    }else if(free){
      if(p.mp<cost('spark')*1.3)quaff('p_mana');
      const k=choose(foe);
      if(k){S.spell=k;I.cast=true;}
      else {st.dry++;if(!I.mx&&!I.my)I.alt=true;}
    }
  }
  step(I);
}
function walk(o,reach=1.4,focus=false){
  if(!o)throw Error('missing objective');
  let path=null,stall=0,wait=0,old=null,replans=0,tracking=null,noticed=0,freeAt=0,chase;
  const start=frames, label=o.name||o.id||pos(o).join();
  st.goal=label; trace('goal',label,pos(o),frames,pos(p),round(p.hp),round(p.mp));
  while(frames-start<5000){
    if(o.throneBattle&&o.dead)return;
    const c=G.cell;
    const foes=G.ents.filter(e=>e.mk&&!e.dead&&!e.gone&&!e.yielded&&C.hostile(e,p)
      &&range(p,e)<(mode==='melee'&&e.ai?.tgt!==p?8.5:17.5)&&!c.col.blocksBlow(p,e)).sort((a,b)=>range(p,a)-range(p,b));
    const e=foes.includes(tracking)&&range(p,tracking)<range(p,foes[0])+1.4?tracking:foes[0];
    if(e){
      if(tracking!==e){tracking=e;chase={};noticed=frames+(unsteady?7:3)+Math.floor(rand()*(unsteady?8:5));trace('saw',e.name,round(e.hp),round(range(p,e)),frames);}
      st.pack=Math.max(st.pack,foes.length);
      const guard=foes.find(v=>v.mini);
      if(guard){st.bossSeen??=frames;st.seenHP??=round(guard.hp);st.bossFrames=(st.bossFrames||0)+1;}
      st.combat++;
      if(frames<noticed)step();else encounter(e,foes,chase);
      path=null;old=null;wait=0;stall=0;
      continue;
    }
    G.lockOn=null;held=false;tracking=null;
    if(p.act||p.aim>0||p.stun>0){step();continue;}
    if(p.hp<R.maxHp()*.39)quaff('p_heal');
    if(p.hp<R.maxHp()*.68&&available('mend')&&frames>=freeAt&&(mode!=='magic'||p.mp>R.maxMp()*.68)){
      S.spell='mend';step({...blank(),cast:true});freeAt=frames+32;continue;
    }
    const dist=range(o,p);
    if(dist<=reach+(focus ? .20 : .08)){
      if(!focus)return;
      const f=()=>(G.focus?.ob===o?G.focus:Gm.nearbyChoices().find(f=>f.ob===o));
      if(f())return;
      G.camYaw=Math.atan2(o.x-p.x,o.z-p.z)-Math.PI;
      step({...blank(),my:dist>.86?.34:.14});
      if(++wait>280){trace('focus?',G.combatT,G.threat,p.yaw,dist,pos(p),pos(o));throw Error('no focus');}
      continue;
    }
    if(!path?.length){
      path=planPath(c,p,o,reach);
      // A stagger can end on a crumbling slab. Step to the nearer edge
      // before waiting for the nine-second reset, or it cannot come back.
      const slab=!path&&c.dv?.crumble.find(q=>q.gone&&range(p,q)<3.2);
      if(slab&&wait<12){
        wait++;
        const out=Math.atan2(p.x-slab.x,p.z-slab.z)-Math.PI;
        for(let i=0;i<6;i++){G.camYaw=out;step({...blank(),my:1});}
        continue;
      }
      if(!path&&c.dv?.crumble.some(q=>q.gone)&&wait<12){
        wait++;for(let i=0;i<18;i++)step();continue;
      }
      // A roll or a shove can leave us touching a prop at a corner.
      // Find open ground a step away, walk there, and try plotting again.
      if(!path&&replans<4){
        let angle,score=-Infinity;
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,q={x:p.x+Math.sin(a)*1.65,z:p.z+Math.cos(a)*1.65};
          if(c.dv&&!c.dv.floor(q.x,q.z)||hazards(q.x,q.z)||c.col.resolve(q,p.r+.18))continue;
          const v=-range(q,o);
          if(v>score){score=v;angle=a;}
        }
        if(angle!=null){
          trace('sidestep',label,pos(p),angle);replans++;
          for(let i=0;i<6;i++){G.camYaw=angle-Math.PI;step({...blank(),my:1});}
          continue;
        }
      }
      if(!path){trace('no path',label,pos(p),pos(o),c.dv?.crumble.filter(q=>q.gone).map(pos));throw Error('no path');}
      if(!path.length)path=[o];
      if(debug)trace('path',path.length,path.slice(0,2).map(pos));
    }
    while(path.length>1&&range(p,path[0])<.38)path.shift();
    const next=path[0], d=range(p,next);
    const I=blank(); G.camYaw=Math.atan2(next.x-p.x,next.z-p.z)-Math.PI;
    I.my=d<.52?.6:1;
    I.sprint=d>5&&p.st>38;
    if(d<.22){I.my=.53;G.camYaw=Math.atan2(o.x-p.x,o.z-p.z)-Math.PI;}
    if(old&&range(old,p)<.024)stall++;else stall=0;
    old={x:p.x,z:p.z};
    if(stall>8){path=null;stall=0;if(++replans>6)throw Error('obstructed');}
    step(I);
  }
  throw Error('objective timeout');
}
const obj=s=>G.cell.objs.find(o=>o.id===G.cell.id+'_'+s);
function use(o){
  walk(o,Math.min(1.3,o.r-.18),true);
  const f=(G.focus?.ob===o?G.focus:Gm.nearbyChoices().find(f=>f.ob===o));
  assert.ok(f,'interaction out of range'); G.focus=f;Gm.interact();
}
function runHeart(id){
  assert.equal(G.cell.id,id);
  const find=key=>G.cell.objs.find(o=>o.id===key);
  if(id==='steps'){
    use(find('godtablet'));close();
    assert.equal(Q.st('south6'),100);
    return;
  }
  const altar=find('greenaltar');
  use(altar);press('fight');
  for(const boss of ['ix','gf']){
    const e=X.southTest[boss]();
    assert.ok(e,boss);
    const start=frames;
    while(!e.dead&&frames-start<4000){
      walk(e,1.4);
      if(!e.dead)step();
    }
    if(!e.dead)throw Error('duel timeout');
    st[boss]=round((frames-start)*dt);
    st[boss+'Calls']=e.ai.reinforced||0;
    if(boss==='ix')for(let i=0;i<60&&!X.southTest.gf();i++)step();
  }
  assert.equal(Q.st('south11'),20);
  use(altar);press('sleep');
  assert.equal(Q.st('south11'),100);
}
function runFloor(id,f){
  if(f>D[id].floors)return runHeart(id);
  const c=G.cell,T=c.dv;
  if(id==='toll'){
    for(let k=0;k<3;k++){use(obj('cell0'));press('force');}
    use(obj('kit'));
    trace('kit',S.eq,S.spells);
  }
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
  if(process.env.EXPLORE){
    const mark=obj('mark'),latch=obj('latch');
    if(latch)use(latch);
    st.shortcut=!!T.gates.find(g=>g.optional)?.open;
    if(!st.shortcut)throw Error('no shortcut');
    use(mark);close();use(obj('seam'));st.secret=T.seam.open;
    if(!st.secret)throw Error('wall remains closed');
    walk(T.cache,1.4,true); st.cache=!T.cache.gone;
    if(!st.cache)throw Error('missing cache');
  }
  const exit=c.objs.find(o=>o.delve);
  walk(exit,1.35,true);
  const boss=G.ents.find(e=>e.mini&&!e.dead&&!e.yielded);
  if(boss){walk(boss,1.6);walk(exit,1.35,true);}
  use(exit);
  if(G.cell.id!==(f<D[id].floors?id+'_d'+(f+1):id==='toll'?'vale':id))throw Error('failed stair');
}
function begin(id,f,seed){
  Object.assign(G,{time:0,slowT:0,hitStop:0,detected:false,aware:0,threat:false,combatT:0,lockOn:null,focus:null,input:blank()});
  C.shots.length=0;
  G.player=null;G.combatT=G.hitStop=0;G.lockOn=null;G.threat=false;
  R.newGame({name:'Ash',people:'human',calling:calling(mode),look:{seed:'test'}});
  S.seed=seed;S.opts.hints=false; assert.equal(S.opts.diff??1,1);
  outfit(id,mode);
  if(heartRun(id)){
    if(id==='steps')Q.set('south6',10);
    else {Q.set('south9',100); Q.set('south10',10);}
  }
  if(id!=='toll'){
    S.world.flags.tutDone=1;
    S.cell=id+'_d'+f;
    const {map,meta}=X.delveTest.layout(id,f);
    const j=map.findIndex(row=>/[Eu]/.test(row)), i=map[j].search(/[Eu]/);
    // Start exactly where enterCell normally spawns a new arrival.
    S.pos={x:(i-meta.N/2)*4+2,z:(j-meta.N/2)*4+2-(f===1?1:1.5),yaw:Math.PI};
  }
  Gm.startGame();p=G.player;
  if(id==='toll'){X.intro();press('go');}
  assert.equal(G.cell.id,id+'_d'+f);
}
for(const build of builds)for(const seed of seeds)for(const id of ids){
  mode=build;
  let restart=true;
  for(let f=1;f<=D[id].floors+(heartRun(id)?1:0);f++){
    const heart=f>D[id].floors;
    if(heart&&restart)break;
    const cid=heart?id:id+'_d'+f;
    let key=1709+seed*733;
    for (const s of cid)key=Math.imul(key,31)+s.charCodeAt(0);
    const {mulberry32}=await import(root+'core.js');
    rand=mulberry32(key+555);Math.random=mulberry32(key);
    if(restart)begin(id,f,seed);
    const mh=R.maxHp(),mp=R.maxMp(),boss=G.ents.find(e=>e.mini),kills=S.stats.kills,arrows=ammo();
    frames=0;held=0;missGuard=null;drinkAt=-1;drinkDelay=Math.round(28+rand()*12);
    st={cid,build,seed,unsteady,lvl:S.lvl,isolated:f>1&&restart,explore:!!process.env.EXPLORE,hp:mh,mp,initial:round(p.hp),startMP:round(p.mp),startAmmo:arrows,min:p.hp,
      damage:0,burst:0,combat:0,hits:0,pack:0,dry:0,spent:0,heals:0,mana:0,rest:0,swings:0,spells:0,mends:0,rolls:0,shots:0,boss:boss?.name,bossHP:boss?.hpMax};
    try{runFloor(id,f);st.status='clear';restart=false;}
    catch(e){
      st.status=e.message;st.at=pos(p);st.near=G.ents.filter(e=>e.mk&&!e.dead&&range(e,p)<18).map(e=>[e.name,round(e.hp),pos(e)]);restart=true;
      if(!(e.constructor===Error))console.error(e.stack);
    }
    st.finish=round(p.hp);st.endMP=round(p.mp);st.min=round(st.min);st.damage=round(st.damage);st.burst=round(st.burst);st.spent=round(st.spent);
    st.kills=S.stats.kills-kills;st.arrows=arrows-ammo();st.sec=round(frames*dt);st.combat=round(st.combat*dt);st.dry=round(st.dry*dt);
    if(st.first!=null)st.bossSec=round((st.last-st.first+1)*dt);
    if(boss){st.left=round(Math.max(0,boss.hp));st.bossWin=!!(boss.dead||boss.yielded);st.bossActive=round((st.bossFrames||0)*dt);}
    console.log(JSON.stringify(st));
    if(st.status!=='clear'&&st.status!=='defeated')process.exitCode=1;
  }
}
