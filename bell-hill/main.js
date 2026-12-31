import {clock,record} from './engine/core.js';
import {controls} from './engine/input.js';
import {makeView} from './engine/render.js';
import {start,step,choose,upgrades} from './game/run.js';

const $=id=>document.getElementById(id);
let save;
const test=new URLSearchParams(location.search).has('test');
let runMode='brawl';
const bestKey=()=>runMode==='quick'?kind:'brawl_'+kind;
const label=k=>upgrades[k]?.[0]||k;
function text(id,value){
  const target=$(id);if(target.textContent!==value)target.textContent=value;
}
function pct(el,ratio){
  const v=Math.round(100*Math.min(1,Math.max(0,ratio)))+'%';
  if(el.style.width!==v)el.style.width=v;
}
function offline(){
  if(location.protocol==='file:'||!('serviceWorker' in navigator)||test)return;
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
    .then(()=>navigator.serviceWorker.ready).then(()=>text('offline','Ready offline')).catch(()=>{});
}
async function loadProfile(){
  // Only use the existing shelf integration if the player already set it up.
  const sync=!test&&window.RodSync;
  try{if(sync&&sync.key()){await sync.start({game:'bell-hill',keys:['bellhill.brawl.v1'],wait:2700});sync.arm()}}catch{}
  save=record();
}
let audio=null,kind='mags',run=start(kind),mode='home',focus=0,view,input,damage=0,frames=0,seed=41;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('touch',touch);
function unlock(){
  if(!save.data.sound)return;
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function effect(k){
  if(!audio||!save.data.sound)return;
  const times={swing:[250,70,.085,.04],slam:[120,25,.28,.15],hit:[81,34,.21,.12],level:[390,990,.18,.044],warning:[540,340,.14,.055]};
  if(!times[k])return;
  const [freq,to,t,gain]=times[k],o=audio.createOscillator(),a=audio.createGain(),at=audio.currentTime;
  o.type=k==='swing'||k==='hit'?'triangle':'sine';
  o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(to,at+t);
  a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(gain,at+.008);a.gain.exponentialRampToValueAtTime(.0001,at+t);
  o.connect(a);a.connect(audio.destination);o.start(at);o.stop(at+t+.01);
}
function sound(){
  $('audio').setAttribute('aria-label',save.data.sound?'Mute sound':'Enable sound');
  $('audio').setAttribute('aria-pressed',String(save.data.sound));
}
$('audio').onclick=()=>{if(save){save.save({sound:!save.data.sound});unlock();sound()}};
function profile(k){
  kind=k;run=start(kind,seed,runMode);
  $('mags').setAttribute('aria-pressed',String(k==='mags'));$('bruno').setAttribute('aria-pressed',String(k==='bruno'));
  $('desc').textContent=k==='mags'?'Shears swing automatically. Slide or slam through marigolds to burst them.':'A heavy mallet and a wider slam. Drop from the terraces to hit harder.';
  const big=save?.data['brawl_'+k]||0,small=save?.data[k]||0;
  text('best',[big?'Brawl best '+big:'',small?'Quick best '+small:''].filter(Boolean).join(' / '));
}
$('mags').onclick=()=>profile('mags');$('bruno').onclick=()=>profile('bruno');
function change(m){
  input.clear((mode==='pick'&&m==='live')||(mode==='live'&&m==='pick'));mode=m;focus=0;damage=0;$('damage').style.opacity=0;
  $('home').hidden=m!=='home';$('hud').hidden=m!=='live';$('shade').hidden=m==='live'||m==='home';
  if(m==='home')profile(kind);
  if(m==='live'){hud();return}
  if(m==='home')return;
  const items=$('choices');items.replaceChildren();
  $('kit').replaceChildren();$('kit').hidden=true;
  document.querySelector('.panel').scrollTop=0;
  const btn=(text,fn,cls='minor')=>{
    const b=document.createElement('button');b.className=cls;b.textContent=text;b.onclick=fn;items.append(b);return b;
  };
  if(m==='pick'){
    const passive=run.pickType==='passive';
    text('tag',passive?'Milestone   /   '+run.passiveIndex+' of 2':'Level '+run.level+'   /   Upgrade');
    text('title',passive?'Choose a passive':'Pick a boost');
    text('note',passive?'This ability lasts until the end of the brawl.':'Time is paused. Choose one upgrade.');
    run.offers.forEach((key,i)=>{
      const b=btn('',()=>get(i),'pick');
      for(const [tag,txt] of [['em',['tacks','wreath'].includes(key)?'WEAPON   /   RANK '+(1+(run.perks[key]||0)):passive?'PASSIVE':'0'+(i+1)],['strong',upgrades[key][0]],['small',upgrades[key][1]]]){
        const el=document.createElement(tag);el.textContent=txt;b.append(el);
      }
    });
  }else{
    const pause=m==='pause';
    const quick=runMode==='quick',timeout=!quick&&run.time>=run.duration&&run.hp>0;
    text('tag',(kind==='mags'?'Mags Brier':'Bruno')+'   /   '+(quick?'Quick':'Brawl')+'   /   Level '+run.level);
    text('title',pause?'Paused':m==='won'?(quick?'You held the hill!':'Stamp defeated!'):timeout?'Time’s up':'Knocked out');
    const goal=quick?'Survive 90 seconds.':run.boss?'Defeat the Rubber Stamp before time runs out.':'Grab keepsakes and beat the boss in the last minute.';
    const tips=touch?'Left thumb to move. Drag right to look. Jump and tap Slam.':'WASD or left stick to move. Space or A to jump. Shift or B to slide or slam.';
    text('note',pause?goal+' '+tips:run.kills+' knockouts, '+run.pins+' collisions, '+run.slams+' slams. Best streak of '+run.best+'.');
    for(const [key,count] of Object.entries(run.perks)){
      const item=document.createElement('span');item.textContent=label(key)+(count>1?' ×'+count:'');
      if(run.found.includes(key))item.className='loot';$('kit').append(item);
    }
    $('kit').hidden=!$('kit').childElementCount;
    if(!pause)save.save({[bestKey()]:Math.max(save.data[bestKey()]||0,run.kills)});
    btn(pause?'Resume':'Play again',pause?()=>{unlock();change('live')}:()=>begin(false),'primary');
    btn('Retry layout',()=>begin(true));btn('Characters',()=>change('home'));
    if(pause&&touch){
      const caption=()=>view.look.follow?'Camera follow on':'Camera follow off';
      const follow=btn(caption(),()=>{
        view.look.follow=!view.look.follow;save.save({follow:view.look.follow});
        follow.textContent=caption();follow.setAttribute('aria-pressed',String(view.look.follow));
      },'minor slim');
      follow.setAttribute('aria-pressed',String(view.look.follow));
    }
  }
}
function begin(retry,choice=runMode){
  if(!view)return;
  unlock();runMode=choice;
  if(!retry)seed=(seed+277)>>>0;
  run=start(kind,seed,runMode);view.look.yaw=0;view.look.pitch=touch?.37:.32;change('live');
}
function get(i){if(mode!=='pick')return;choose(run,i);change('live')}
function menu(k){
  if(k==='blur'){if(mode==='live')change('pause');return true}
  if(k==='pause'){if(mode==='live')change('pause');else if(mode==='pause')change('live');return true}
  if(k==='retry'&&(mode==='won'||mode==='lost'||mode==='pause')){begin(true);return true}
  if(mode==='live')return false;
  const digit=['one','two','three'].indexOf(k);
  if(mode==='home'){
    if(k==='jump')begin(false,'brawl');
    if(k==='slide')begin(false,'quick');
    if(['prev','next','up','down'].includes(k))profile(kind==='mags'?'bruno':'mags');
    if(digit===0||digit===1)profile(digit===0?'mags':'bruno');
    return true;
  }
  if(mode==='pick'&&digit>=0)get(digit);
  const buttons=Array.from($('choices').children);
  if(buttons.length&&['prev','next','up','down'].includes(k)){
    focus=(focus+buttons.length+(['prev','up'].includes(k)?-1:1))%buttons.length;
    buttons.forEach((el,j)=>el.classList.toggle('focus',focus===j));
  }
  if(k==='jump'&&buttons[focus])buttons[focus].click();
  return true;
}
function hud(){
  const s=Math.max(0,Math.ceil(run.duration-run.time)),p=run.player,b=run.boss;
  text('time',Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));
  text('name',(kind==='mags'?'Mags':'Bruno')+'  Lv '+run.level);
  text('hp',Math.ceil(run.hp)+' HP');pct($('health'),run.hp/run.max);pct($('xp'),run.xp/run.need);
  text('kos',run.kills+' KOs');
  $('boss').hidden=!b;
  if(b)pct($('boss').querySelector('i'),b.hp/b.maxHp);
  const target=b||run.keepsakes.reduce((near,o)=>!near||Math.hypot(o.x-p.x,o.z-p.z)<Math.hypot(near.x-p.x,near.z-p.z)?o:near,null);
  let showArrow=false;
  if(target){
    const dx=target.x-p.x,dz=target.z-p.z;
    const a=Math.atan2(dx,-dz)-view.look.yaw;
    showArrow=Math.cos(a)<.7&&Math.hypot(dx,dz)>4;
    if(showArrow){
      $('bearing').style.transform='translate(-50%,-50%) rotate('+(a-Math.PI/2)+'rad)';
      $('bearing').style.color=b?'#ff7465':'#ffda67';
    }
  }
  $('bearing').hidden=!showArrow;
  const msg=run.notice||(run.mode==='brawl'&&run.time<4?'Find four keepsakes around the market':'');
  text('notice',msg);$('notice').hidden=!msg;
  text('chain',run.chainTime>0&&run.chain>=4&&!b&&!msg?run.chain+' in a row!':'');
  text('slide',p.air?'Slam':'Slide');
  if($('slide').dataset.ready!==String(p.air||p.lock<=0))$('slide').dataset.ready=String(p.air||p.lock<=0);
  $('hint').hidden=run.time>7;
  const danger=run.warning&&Math.hypot(p.x-run.warning.x,p.z-run.warning.z)<2.85;
  const status=danger?'Leave the red circle':p.air?'Slam ready':p.lock>0?'Slide recharging':'Slide ready';
  text('status',status);$('status').style.color=danger?'#ff9b7f':'';
}
$('pause').onclick=()=>menu('pause');
async function boot(){
  offline();
  await loadProfile();sound();
  view=makeView($('game'));input=controls($('game'),menu);
  if(touch&&typeof save.data.follow==='boolean')view.look.follow=save.data.follow;
  change('home');
  $('play').innerHTML='Brawl <span>6 min</span>';
  $('play').disabled=$('quick').disabled=false;
  $('play').onclick=()=>begin(false,'brawl');$('quick').onclick=()=>begin(false,'quick');
  $('game').addEventListener('webglcontextlost',e=>{e.preventDefault();menu('blur')});
  let then=performance.now(),lastMode='',now=0,homeTime=0;
  const tick=clock(dt=>{
    if(mode!=='live'){input.poll();return}
    const command=input.sample(view.look,dt);if(mode!=='live')return;
    step(run,command);
    for(const k of run.events){effect(k);if(k==='hit')damage=.46}
    if(run.phase!=='live')change(run.phase);
  },(alpha,dt)=>{
    if(mode==='live'){
      hud();damage=Math.max(0,damage-dt*1.8);$('damage').style.opacity=String(damage);
    }
    homeTime+=dt;
    if(mode==='live'||(mode==='home'&&(!touch||homeTime>=1/24))||lastMode!==mode){
      homeTime=0;
      view.draw(run,alpha,dt,mode==='home',now);frames++;
    }
    lastMode=mode;
  });

  function loop(stamp){
    const dt=document.hidden?0:Math.min(.18,Math.max(0,(stamp-then)*.001));then=stamp;now+=dt;
    tick(dt);requestAnimationFrame(loop);
  }
  // Deterministic frame stepping for browser acceptance tests.
  if(test){
    window.hill={frame:dt=>tick(dt),get state(){return run},get mode(){return mode},get frames(){return frames}};
    tick(1/60);
  }else requestAnimationFrame(loop);
  addEventListener('resize',()=>{lastMode='';if(test)tick(.01)});
}
boot().catch(e=>{
  text('play','3D unavailable');text('desc','Open this link in Safari or another browser with WebGL enabled. Reload to try again.');
  console.error(e);
});
