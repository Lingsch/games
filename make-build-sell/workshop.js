/* Optional untimed design and programming assignments. All input is via native buttons. */
(()=>{
 const lessons={
  shooter:[
   ['Bank shots','Trace a bounce off the wall','Hit a stationary target','Bank around a shield','Bank twice to hit a dive bomber','Pay out the bounce bonus','Bounce paths','Shield collisions'],
   ['Rapid fire','Flash the fire button','Burst through a row of scouts','Introduce a short cooldown','Time two bursts against a swarm','Award the swarm bonus','Shot pooling','Cooldown lights'],
   ['Gravity wells','Trace a curved shot','Bend a shot past a rock','Add a second gravity well','Thread a shot between both wells','Count the slingshot bonus','Orbit tables','Curved trails']
  ],
  racer:[
   ['Drift chains','Mark the drift entry point','Slide around a wide curve','Link two gentle turns','Chain three hairpins on the clock','Add the chain time bonus','Slide physics','Skid marks'],
   ['Coastal cruise','Mark the coast road','Follow a wide seaside bend','Add a cliffside tunnel','Keep pace through a blind curve','Unlock the sunset overlook','Coast tiles','Tunnel lighting'],
   ['Split tracks','Show both routes on a map','Try an open fork','Introduce a narrow shortcut','Beat a rival through the shortcut','Award the route record','Branch maps','Rival timing']
  ],
  puzzle:[
   ['Chain clears','Highlight a ready match','Clear one row of gems','Set up a second falling match','Build a three-step cascade','Cash in the chain multiplier','Fall checks','Cascade counter'],
   ['Color match','Show a matching pair','Connect two adjacent gems','Add a third gem color','Connect all three colors in time','Light the rainbow trophy','Color lookup','Link flashes'],
   ['Shifting gravity','Show the rotation arrow','Turn the board once','Preview falling gems after a turn','Clear the corners in two turns','Award the rotation medal','Rotating grid','Fall previews']
  ]
 };
 const css=`
 .wk{--ink:#152949;--teal:#0f786c;--sun:#ffca47;font:500 14px/1.35 system-ui,sans-serif;color:var(--ink);display:grid;gap:9px}
 .wk *{box-sizing:border-box}.wk .wk-head,.wk .wk-stat,.wk .wk-actions{display:flex;gap:7px;align-items:center;justify-content:space-between}
 .wk .wk-head{background:var(--ink);color:#fff8e7;border-radius:8px;padding:10px 11px}
 .wk .wk-head b{font-size:16px;color:var(--sun)}
 .wk .wk-caption,.wk .wk-num,.wk .wk-chip,.wk .wk-cost,.wk .wk-stat{font:bold 14px/1.25 ui-monospace,monospace}
 .wk .wk-caption{text-transform:uppercase;letter-spacing:.07em}
 .wk .wk-choices{display:grid;gap:7px}
 .wk button{display:flex;align-items:center;justify-content:center;text-align:center;margin:0;min-height:44px;gap:7px;padding:6px 9px;color:var(--ink);border:2px solid var(--ink);border-radius:8px;box-shadow:0 2px 0 var(--ink);background:#fffdf5;font:750 14px/1.19 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
 .wk button:active:not(:disabled){transform:translateY(2px);box-shadow:none}.wk button:focus-visible{outline:3px solid var(--teal);outline-offset:3px}
 .wk button:disabled{opacity:.5;cursor:default}.wk .wk-primary{background:var(--sun);flex:1}
 .wk .wk-item{justify-content:flex-start;width:100%;text-align:left}.wk .wk-item[aria-pressed=true]{background:#d7f3e3;border-color:var(--teal);box-shadow:0 2px 0 var(--teal)}
 .wk .wk-num{flex:none;display:grid;place-items:center;color:white;background:var(--ink);border-radius:5px;width:24px;height:24px;font-size:14px}
 .wk [aria-pressed=true] .wk-num{background:var(--teal)}
 .wk .wk-item span:nth-child(2){flex:1}.wk .wk-chip{color:var(--teal);white-space:nowrap}
 .wk .wk-cost{display:block;font-size:13px;font-weight:600;opacity:.8;margin-top:2px}
 .wk .wk-note{background:#f4e8cc;border-radius:6px;padding:8px 10px;font-size:14px}
 .wk .wk-good{background:#d7f3e3;color:#075147}.wk .wk-warn{color:#8a3019;background:#ffe0ce}
 .wk .wk-meters{display:grid;grid-template-columns:1fr 1fr;gap:12px}
 .wk .wk-meter{border:1.5px solid var(--ink);background:#fffdf5;overflow:hidden;border-radius:3px;margin-top:4px;height:11px}
 .wk .wk-meter i{display:block;height:100%;background:var(--teal)}
 .wk .wk-over{color:#a33019}.wk .wk-over .wk-meter i{background:#db6443}
 `;
 function install(){
  if(document.getElementById('wk-css'))return;
  const style=document.createElement('style');style.id='wk-css';style.textContent=css;document.head.append(style)
 }
 function action(label,key,primary=false,disabled=false){
  return '<button type="button" data-wk="'+key+'" class="'+(primary?'wk-primary':'')+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 }
 function item(id,on,icon,label,suffix=''){
  return '<button type="button" data-wk="'+id+'" class="wk-item" aria-pressed="'+on+'"><span class="wk-num">'+icon+'</span><span>'+label+'</span><span class="wk-chip">'+suffix+'</span></button>'
 }
 const note=(text,tone='')=>'<div class="wk-note '+tone+'" role="status">'+text+'</div>';
 const actions=(...buttons)=>'<div class="wk-actions">'+buttons.join('')+'</div>';
 function design(view,finish,m,level,random){
  // Keep each brief coherent when the easier levels omit intermediate practice.
  const route=[[1,2,5],[1,2,4,5],[1,2,3,4,5]][level];
  const count=route.length;
  let order=route.slice(), selected=-1, result=null;
  do{
   for(let i=count-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]]
   }
  }while(order.join()===route.join());
  const initial=order.slice();
  function evaluate(){
   let errors=0, hint='';
   for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
    if(order[i]>order[j]){
     errors++;
     if(!hint)hint='Try “'+m[order[j]]+'” before “'+m[order[i]]+'”.'
    }
   }
   return {quality:Math.max(25,100-errors*[23,14,10][level]),hint}
  }
  function draw(){
   const cards=order.map((step,i)=>item(i,selected===i,i+1,m[step],level===0?['','Teach','Try','','','Reward'][step]:'')).join('');
   const feedback=result?note('<b>'+result.quality+'% quality</b> · '+(result.hint||'Players learn the rule before the challenge and earn the payoff.'),result.hint?'':'wk-good'):
    note(selected===-1?'Tap any two moments to swap them. You can test and revise freely.':'Choose another moment to swap with '+(selected+1)+', or tap again to cancel.');
   view('<div class="wk-head"><b>'+m[0]+'</b><span class="wk-caption">Opening round</span></div>'+
    '<div>Teach the trick, build up the challenge, then reward the player.</div><div class="wk-choices">'+cards+'</div>'+feedback+
    (result?actions(action('Revise','revise'),action('Use this opening','use',true)):actions(action('Reset','reset'),action('Test opening','test',true))),key=>{
     if(key==='use'&&result)return finish({quality:result.quality,technique:m[0]+' opening',detail:result.hint?'Some challenges arrive before players have practiced.':'The opening teaches '+m[0].toLowerCase()+' before raising the stakes.'});
     if(key==='test'){result=evaluate();selected=-1}
     else if(key==='revise'){result=null;selected=-1}
     else if(key==='reset'){order=initial.slice();result=null;selected=-1}
     else{
      result=null;
      const i=Number(key);
      if(selected===-1)selected=i;
      else{[order[i],order[selected]]=[order[selected],order[i]];selected=-1}
     }
     draw()
    })
  }
  draw()
 }
 function tech(view,finish,m,level,random,expanded){
  const names=[m[6],m[7],'Input buffer','Sprite cache','Score display','Sound queue','Tile compression'].slice(0,5+level);
  const bonus=expanded?2:0;
  const cpu=8+level+Math.floor(random()*3)+bonus;
  const mem=8+level+Math.floor(random()*3)+bonus;
  const parts=names.map((name,i)=>{
   const c=1+Math.floor(random()*4),r=1+Math.floor(random()*4);
   return {name,c,r,appeal:2+c+r+Math.floor(random()*4)+(i<2?1:0)}
  });
  function measure(mask){
   const t={c:0,r:0,appeal:0};
   parts.forEach((p,i)=>{if(mask&(1<<i)){t.c+=p.c;t.r+=p.r;t.appeal+=p.appeal}});
   return t
  }
  // Use the second-best feasible build on the original board so there are always
  // at least two perfect solutions. Extra hardware never raises the target.
  const scores=[];
  for(let i=1;i<(1<<parts.length);i++){
   const t=measure(i);
   if(t.c<=cpu-bonus&&t.r<=mem-bonus)scores.push(t.appeal)
  }
  scores.sort((a,b)=>b-a);
  const target=scores[1];
  let mask=0;
  function meter(label,val,max){
   return '<div class="'+(val>max?'wk-over':'')+'"><div class="wk-stat"><span>'+label+'</span><span>'+val+' / '+max+'</span></div><div class="wk-meter"><i style="width:'+Math.min(100,100*val/max)+'%"></i></div></div>'
  }
  function draw(){
   const t=measure(mask),over=t.c>cpu||t.r>mem,quality=Math.min(100,Math.round(t.appeal*100/target));
   const text=over?'Over budget by '+[t.c>cpu?(t.c-cpu)+' CPU':'',t.r>mem?(t.r-mem)+' memory':''].filter(Boolean).join(' and ')+'. Tap a fitted part to remove it.':
    !mask?'Tap parts to fit them. Reach '+target+' appeal within both limits for full quality.':
    quality===100?'Full quality. All selected parts fit.':'Add '+(target-t.appeal)+' appeal for full quality, or keep this build.';
   const rows=parts.map((p,i)=>{
    const on=!!(mask&(1<<i));
    return item(i,on,on?'✓':'+',p.name+'<span class="wk-cost">'+p.c+' CPU · '+p.r+' memory</span>','+'+p.appeal+' appeal')
   }).join('');
   view('<div class="wk-head"><b>'+t.appeal+' / '+target+' appeal</b><span class="wk-caption">'+(expanded?'Expanded':'Standard')+' board</span></div>'+
    '<div class="wk-meters">'+meter('CPU',t.c,cpu)+meter('Memory',t.r,mem)+'</div>'+note(text,over?'wk-warn':quality===100?'wk-good':'')+
    '<div class="wk-choices">'+rows+'</div>'+actions(action('Reset','reset'),action(over?'Over budget':mask?'Use build · '+quality+'%':'Use build','use',true,over||!mask)),key=>{
     if(key==='use'){
      if(over||!mask)return;
      return finish({quality,technique:['Board tuning','Memory packing','Processor routing'][level],
       detail:'Fitted '+names.filter((_,i)=>mask&(1<<i)).join(', ').toLowerCase()+' using '+t.c+'/'+cpu+' CPU and '+t.r+'/'+mem+' memory.'})
     }
     if(key==='reset')mask=0;
     else mask^=1<<Number(key);
     draw()
    })
  }
  draw()
 }
 window.mountWorkshop=(el,opts,done)=>{
  install();
  const level=[0,1,2].includes(opts.difficulty)?opts.difficulty:1;
  const genre=['shooter','racer','puzzle'].includes(opts.genre)?opts.genre:['shooter','racer','puzzle'][opts.genre]||'shooter';
  const scenario=lessons[genre][opts.feature]||lessons[genre][0];
  let seed=((opts.seed||0)+37*(opts.feature||0)+101*level)>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  let used=false;
  const finish=result=>{if(!used){used=true;done(result)}};
  const view=(html,act)=>{
   const focus=el.contains(document.activeElement)?document.activeElement?.dataset?.wk:null;
   el.innerHTML='<div class="wk">'+html+'</div>';
   const buttons=Array.from(el.querySelectorAll('[data-wk]'));
   for(const b of buttons)b.onclick=()=>{if(!used)act(b.dataset.wk)};
   if(focus)(buttons.find(b=>b.dataset.wk===focus)||buttons.at(-1)).focus({preventScroll:true})
  };
  if(opts.type==='design')design(view,finish,scenario,level,random);
  else tech(view,finish,scenario,level,random,opts.board===1)
 }
})();
