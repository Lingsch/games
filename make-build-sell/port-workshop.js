/* Optional port workshop. Every gesture is assigned with one tap, even a hold. */
(()=>{
 const games={
  shooter:[
   ['Bank shots','Fire','Aim guide','Flip mirror','Shield','Swap ammo'],
   ['Rapid fire','Vent heat','Rapid fire','Drop mine','Lock aim','Swap ammo'],
   ['Gravity wells','Launch','Bend shot','Pulse','Anchor ship','Flip orbit']
  ],
  racer:[
   ['Drift chains','Kick clutch','Drift','Gear shift','Throttle','Rear view'],
   ['Coastal cruise','Flash lights','Cruise','Horn','Signal turn','Check map'],
   ['Split tracks','Mark fork','Scan route','Gear shift','Throttle','Check map']
  ],
  puzzle:[
   ['Chain clears','Drop gem','Preview','Rotate','Slow fall','Swap gem'],
   ['Color match','Link gems','Show hints','Cycle color','Pause timer','Undo link'],
   ['Shifting gravity','Turn board','Preview','Drop gem','Lock row','Flip axis']
  ]
 };
 const css=`
 .pw{display:grid;gap:8px;color:#152949;font:500 14px/1.3 system-ui,sans-serif}
 .pw .pw-head{background:#152949;border-radius:8px;color:#fff8e7;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px}
 .pw .pw-head svg{width:45%;max-width:145px;height:auto}
 .pw .pw-head strong{display:block;font:800 18px/1.2 ui-monospace,monospace;color:#ffca47}
 .pw button{min-height:44px;font:750 14px/1.2 system-ui,sans-serif;touch-action:manipulation;color:#152949;background:#fffdf6;border:2px solid #152949;box-shadow:0 2px #152949;border-radius:8px;padding:5px;cursor:pointer}
 .pw button:disabled{cursor:default;opacity:.58}
 .pw button:active:not(:disabled){box-shadow:none;transform:translateY(2px)}
 .pw .pw-move{display:flex;gap:5px;align-items:center;justify-content:space-between;padding:4px 9px;text-align:left}
 .pw .pw-move small{display:block;font-size:13px;color:#425470;font-weight:600}
 .pw .pw-move b{white-space:nowrap;font:bold 14px ui-monospace,monospace}
 .pw button[aria-pressed=true]{background:#cff5e6;border-color:#096858;box-shadow:0 2px #096858}
 .pw button.pw-fault{border-color:#a93732;box-shadow:0 2px #a93732}
 .pw .pw-fault b{color:#a93732}
 .pw .pw-grid,.pw .pw-actions{display:grid;gap:7px;grid-template-columns:auto 1fr}
 .pw .pw-grid button{padding:2px;font-size:13px}
 .pw .pw-grid button[aria-pressed=true]:not(.pw-good){background:#ffca47}
 .pw button.pw-good{background:#cff5e6;color:#096858;border-color:#096858}
 .pw button.pw-busy{background:#e5e1d8;color:#425470}
 .pw .pw-actions .pw-primary{background:#ffca47}
 .pw .pw-actions button{padding:6px 12px}
 .pw .pw-readout{background:#ede6d5;border-radius:6px;padding:7px 9px}
 .pw .pw-readout.pw-pass{color:#075646;background:#cff5e6}
 .pw .pw-readout.pw-error{color:#842719;background:#ffe1cc}
 `;
 function install(){
  if(document.getElementById('pw-css'))return;
  const style=document.createElement('style');
  style.id='pw-css';style.textContent=css;document.head.append(style)
 }
 // Original 88 × 40 art. Illuminate the physical input for the last edit.
 function controller(vista,lit){
  const shell=vista?'#a4baff':'#fff2c5',shade=vista?'#5a72bd':'#c78657';
  const face=(key,x,y,color,edge)=>`<g transform="translate(${x} ${y})">
   <path fill="${lit===key?'#ffdc46':'#34405e'}" d="M4 0h10v2h2v2h2v10h-2v2h-2v2H4v-2H2v-2H0V4h2V2h2z"/>
   <path fill="${edge}" d="M5 3h8v2h2v8h-2v2H5v-2H3V5h2z"/>
   <path fill="${color}" d="M5 3h8v2h2v6h-2v2H5v-2H3V5h2z"/>
   <path fill="#fff8e7" d="${key==='A'?'M6 12V6h1V5h4v1h1v6h-2v-2H8v2zM8 7v1h2V7z':'M6 5h5v1h1v2h-1v1h1v2h-1v1H6zM8 6v2h2V6zM8 9v2h2V9z'}" fill-rule="evenodd"/>
  </g>`;
  return `<svg viewBox="0 0 88 40" aria-hidden="true" shape-rendering="crispEdges">
   <path fill="${shade}" d="M6 4h76v2h4v4h2v22h-2v4h-4v2H62v-2h-4v-2H30v2h-4v2H6v-2H2v-4H0V10h2V6h4z"/>
   <path fill="${shell}" d="M6 2h76v2h4v4h2v20h-2v4h-4v2H62v-2h-4v-2H30v2h-4v2H6v-2H2v-4H0V8h2V4h4z"/>
   <path fill="#fff" d="M6 2h76v2H6zM2 4h4v2H2z"/>
   <path fill="#142843" d="M13 7h8v7h7v8h-7v7h-8v-7H6v-8h7z"/>
   <path fill="#475573" d="M14 8h6v7h7v5h-7v7h-6v-7H7v-5h7z"/>
   <path fill="${lit==='Up'?'#ffdb3e':'#d5e8ff'}" d="M14 13v-1h1v-1h1v-1h2v1h1v1h1v1z"/>
   <path fill="${lit==='Down'?'#ffdb3e':'#d5e8ff'}" d="M14 22h6v1h-1v1h-1v1h-2v-1h-1v-1h-1z"/>
   <path fill="${vista?'#2876ae':'#f5913f'}" d="M33 7h15v2H33zM33 10h11v2H33z"/>
   <path fill="#34405e" d="M34 21h3v4h-3zM39 21h3v4h-3zM44 21h3v4h-3z"/>
   ${vista?face('B',50,13,'#008b80','#075361'):''}
   ${face('A',vista?68:62,vista?6:9,'#e54739','#a52636')}
  </svg>`
 }
 function brief(opts){
  const genre=['shooter','racer','puzzle'].includes(opts.genre)?opts.genre:['shooter','racer','puzzle'][opts.genre]||'shooter';
  const [name,...moves]=games[genre][opts.feature]||games[genre][0];
  const difficulty=[0,1,2].includes(opts.difficulty)?opts.difficulty:1;
  let seed=((opts.seed||0)+37*(opts.feature||0)+101*difficulty)>>>0;
  const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
  // Each pair can fire together, one per thumb. Invert the second pair's
  // rhythm on Ember so its one face button can cover both moves.
  const pairs=pick(2)?[0,2]:[2,0],first=pick(2),last=pick(2)?'Up':'Down';
  const rows=[];
  for(const [i,p] of pairs.entries()){
   const right=i===0?first:opts.platform===1&&difficulty===1?pick(2):1-first;
   for(let j=0;j<2;j++){
    const motion=j===right,solo=i===1&&difficulty===0;
    if(solo&&j===1)continue;
    const gesture=j?'Hold':'Tap',pad=solo||!motion;
    const clue=solo?'on the pad':motion?'while moving':'with '+moves[p+right];
    rows.push({move:moves[p+j],gesture,pad,clue:gesture+' '+clue})
   }
  }
  if(difficulty===2)rows.push({move:moves[4],gesture:'Tap',pad:true,key:last,clue:'Tap '+last+' only'});
  for(let i=rows.length-1;i>0;i--){
   const j=pick(i+1);[rows[i],rows[j]]=[rows[j],rows[i]]
  }
  return {name,rows}
 }
 window.mountPortWorkshop=(el,opts,done)=>{
  install();
  const vista=opts.platform===1,system=vista?'Vista 16':'Ember 8',kit=opts.kit||0;
  const keys=vista?['Up','Down','A','B']:['Up','Down','A'];
  const controls=['Tap','Hold'].flatMap(gesture=>keys.map(key=>({gesture,key,pad:key.length>1,label:gesture+' '+key})));
  const {name,rows}=brief(opts);
  const bindings=rows.map(()=>null);
  let selected=0,used=false,report=null,lit='',notice='';
  function issue(row,c){
   if(row.gesture!==c.gesture)return row.move+' needs a '+row.gesture.toLowerCase()+'.';
   if(row.key&&row.key!==c.key)return row.move+' needs '+row.key+' on the pad.';
   if(row.pad!==c.pad)return row.pad?row.move+' needs the pad. Free the button thumb.':row.move+' needs a button. The pad is steering.';
   const reserved=rows.find(r=>r!==row&&r.key===c.key&&r.gesture===c.gesture);
   if(reserved)return 'Save '+c.label+' for '+reserved.move+'.';
   return ''
  }
  function check(){
   const errors=bindings.map((c,i)=>c?issue(rows[i],c):'');
   const faults=errors.filter(Boolean).length;
   return {errors,quality:Math.round(100*(rows.length-faults)/rows.length)}
  }
  function hint(c){
   if(issue(rows[selected],c))return false;
   const owner=bindings.indexOf(c);
   return owner<0||owner===selected||!!issue(rows[owner],c)
  }
  function assign(c){
   const owner=bindings.indexOf(c),previous=bindings[selected];
   notice='';
   if(owner>=0&&owner!==selected){
    bindings[owner]=previous;
    notice=previous?'Swapped with '+rows[owner].move+'. ':rows[owner].move+' needs a new control. '
   }
   bindings[selected]=c;
   lit=c.key;
   const next=bindings.indexOf(null);
   if(next>=0)selected=next;
   report=null
  }
  function press(id){
   if(used)return;
   const [action,index]=id.split('-');
   if(action==='move'){selected=+index;lit=bindings[selected]?.key||'';notice=''}
   if(action==='bind')assign(controls[index]);
   if(action==='reset'){bindings.fill(null);selected=0;lit='';report=null;notice=''}
   if(action==='test'&&bindings.every(Boolean)){
    report=check();notice='';
    const first=report.errors.findIndex(Boolean);
    if(first>=0){selected=first;lit=bindings[first].key}
   }
   if(action==='use'&&report){
    used=true;
    const detail=system+' · '+rows.map((row,i)=>row.move+' on '+bindings[i].label).join(', ');
    done({quality:report.quality,detail:detail.slice(0,179),technique:name+' controls'});
    return
   }
   draw()
  }
  function draw(){
   const focus=el.contains(document.activeElement)?document.activeElement?.dataset?.pw:null;
   const filled=bindings.filter(Boolean).length;
   const result=report||(kit?check():null);
   const fault=result?.errors[selected]||result?.errors.find(Boolean);
   const tip=kit>=2?'Green keys fit this move. ':kit?'Conflicts appear in red. ':'';
   const feedback=report?'<b>'+report.quality+'% fit</b> · '+(fault||'Every move works, even in pairs.'):
    notice+(fault||tip+'Choose a move, then a control. Reusing one swaps moves.');
   el.innerHTML=`<div class="pw">
    <div class="pw-head"><div><strong>${system}</strong>${name} · ${filled}/${rows.length}</div>${controller(vista,lit)}</div>
    <div>Left thumb steers or presses Up / Down. Right thumb presses ${vista?'A or B':'A'}. Paired moves need opposite thumbs.</div>
    ${rows.map((row,i)=>`<button type="button" data-pw="move-${i}" class="pw-move${result?.errors[i]?' pw-fault':''}" aria-pressed="${selected===i}"><span>${row.move}<small>${row.clue}</small></span><b>${result?.errors[i]?'! ':''}${bindings[i]?.label||'—'}</b></button>`).join('')}
    <b>Assign ${rows[selected].move}</b>
    <div class="pw-grid" style="grid-template-columns:repeat(${keys.length},1fr)">
    ${controls.map((c,i)=>`<button type="button" data-pw="bind-${i}" class="${kit>=2&&hint(c)?'pw-good':bindings.includes(c)&&bindings[selected]!==c?'pw-busy':''}" aria-pressed="${bindings[selected]===c}">${c.label}</button>`).join('')}
    </div>
    <div aria-live="polite" class="pw-readout ${fault?'pw-error':report?'pw-pass':''}">${feedback}</div>
    <div class="pw-actions"><button type="button" data-pw="reset">Reset</button>
    ${report?`<button type="button" data-pw="use" class="pw-primary">Use layout · ${report.quality}%</button>`:`<button type="button" data-pw="test" class="pw-primary"${filled<rows.length?' disabled':''}>Test layout</button>`}</div>
   </div>`;
   const buttons=Array.from(el.querySelectorAll('[data-pw]'));
   for(const b of buttons)b.onclick=()=>press(b.dataset.pw);
   if(focus)(buttons.find(b=>b.dataset.pw===focus)||buttons.at(-1)).focus({preventScroll:true})
  }
  draw()
 }
})();
