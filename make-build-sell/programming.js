/* The cabinet workshop runs a four-instruction event program, never user-supplied JS.
   An input can fire both state instructions. Output events only read the register. */
(()=>{
 const mechanics={
  shooter:[
   {
    title:'Bank shots',counter:'bounces',events:['Launch','Wall','Miss','Hit','Shield'],unit:'pts',
    rule:'Launch a shot with zero bounces. Count each wall once. Pay 10 points, doubled for every bounce. A shield requires at least one bounce.',
    start:0,step:1,limit:1,base:10,formula:'× 2ᴺ'
   },{
    title:'Rapid fire',counter:'ammo',events:['Reload','Fire','Aim','Gauge','Burst'],unit:'rounds',
    rule:'Reload four rounds. Firing spends one. Report all remaining rounds. A burst needs at least two left.',
    start:4,step:-1,limit:2,base:1,formula:'× N'
   },{
    title:'Gravity wells',counter:'pull',events:['Launch','Well','Coast','Radar','Orbit'],unit:'px',
    rule:'Start with one unit of pull. Add two for every gravity well. Bend the shot three pixels per unit. Orbit needs at least five units.',
    start:1,step:2,limit:5,base:3,formula:'× N'
   }
  ],
  racer:[
   {
    title:'Drift chains',counter:'drifts',events:['Spin','Drift','Brake','Gate','Bonus'],unit:'sec',
    rule:'A spin breaks the chain back to zero. Count each drift once. Award two seconds per drift. A bonus gate requires at least two drifts.',
    start:0,step:1,limit:2,base:2,formula:'× N'
   },{
    title:'Coastal cruise',counter:'speed',events:['Start','Bend','Horn','Radar','Tunnel'],unit:'mph',
    rule:'Start at 60 mph. Lose 10 mph on each bend. Return the current speed. The tunnel allows 40 mph or less.',
    start:60,step:-10,limit:40,comparison:'≤',base:0,formula:'+ N'
   },{
    title:'Split tracks',counter:'fuel',events:['Refill','Fork','Brake','Map','Shortcut'],unit:'mi',
    rule:'Refill six fuel cells. Each fork costs one cell. Show five miles of range per cell. A shortcut requires at least four cells.',
    start:6,step:-1,limit:4,base:5,formula:'× N'
   }
  ],
  puzzle:[
   {
    title:'Chain clears',counter:'clears',events:['Drop','Clear','Slide','Score','Combo'],unit:'pts',
    rule:'Drop a new gem to reset the chain to zero. Count each clear once. Double five points for each clear. A combo needs at least two clears.',
    start:0,step:1,limit:2,base:5,formula:'× 2ᴺ'
   },{
    title:'Color match',counter:'links',events:['Pick','Match','Scan','Score','Clear'],unit:'pts',
    rule:'Pick one gem to begin a link. Each match adds one gem. Score 10 points per gem. Clearing requires at least three linked gems.',
    start:1,step:1,limit:3,base:10,formula:'× N'
   },{
    title:'Shifting gravity',counter:'turns',events:['Spawn','Turn','Slide','Angle','Latch'],unit:'°',
    rule:'Spawn at zero turns. Count each turn once. Rotate 90 degrees per turn. The latch needs at least two turns.',
    start:0,step:1,limit:2,base:90,formula:'× N'
   }
  ]
 };
 const css=`
 .pg{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;color:#152949;font:500 14px/1.35 system-ui,sans-serif}
 .pg .pg-bar,.pg .pg-row{display:flex;align-items:center;justify-content:space-between;gap:6px}
 .pg .pg-bar strong{font:800 16px/1.25 ui-monospace,monospace;color:#096858}
 .pg .pg-muted{font-size:13px;color:#425470}
 .pg .pg-editor{background:#152949;color:#fff8e7;padding:8px;border-radius:9px;box-shadow:0 3px #071932;font:700 14px/1.2 ui-monospace,monospace}
 .pg .pg-register{display:flex;justify-content:space-between;color:#8df4d0;padding:2px 2px 7px}
 .pg .pg-row{justify-content:flex-start;gap:5px;min-height:49px;border-top:1px solid #405672;flex-wrap:wrap}
 .pg .pg-no{font-size:13px;color:#adbed6;min-width:13px}
 .pg .pg-code{display:inline-flex;align-items:center;gap:4px}
 .pg .pg-fixed{color:#9eeadf}
 .pg select{width:auto;max-width:100%;min-width:44px;min-height:44px;border:0;border-radius:5px;background:#ffca47;color:#142843;font:750 16px/1.1 system-ui,sans-serif;padding:4px 17px 4px 6px;box-shadow:inset 0 -3px #cb8e2c;appearance:none;cursor:pointer}
 .pg .pg-field{position:relative;display:inline-flex}
 .pg .pg-field:after{content:'';pointer-events:none;position:absolute;right:5px;top:calc(50% - 2px);border:4px solid transparent;border-top:5px solid #152949}
 .pg .pg-notes{font:500 13px/1.3 system-ui,sans-serif;color:#dce8fa;padding:5px 2px 2px;border-top:1px solid #405672}
 .pg button{min-height:44px;padding:5px 10px;border:2px solid #152949;border-radius:7px;box-shadow:0 2px #152949;color:#152949;background:#fffdf6;font:750 14px/1.15 system-ui,sans-serif;touch-action:manipulation}
 .pg button:active:not(:disabled){box-shadow:none}
 .pg button:disabled{opacity:.55;cursor:default}
 .pg button.pg-run{flex:1;background:#ffca47}
 .pg button.pg-ship{background:#096858;color:white}
 .pg .pg-log{display:grid;gap:7px;background:#fffdf6;border:2px solid #152949;border-radius:8px;padding:8px}
 .pg .pg-ok{color:#096858}.pg .pg-bad{color:#a93732}
 .pg .pg-summary{font-weight:750;border-radius:5px;padding:6px 8px;background:#d9f8e8}
 .pg .pg-summary.pg-bad{background:#ffe5d5}
 .pg .pg-cases{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 .pg .pg-cases button{padding:2px;border-width:1px;box-shadow:0 1px #152949}
 .pg .pg-cases button[aria-pressed=true]{background:#152949;color:#fff8e7}
 .pg .pg-trace{width:100%;table-layout:fixed;border-collapse:collapse;font:650 13px/1.28 ui-monospace,monospace;text-align:left}
 .pg .pg-trace th,.pg .pg-trace td{padding:4px 2px;border-bottom:1px solid #e7dece}
 .pg .pg-trace th:first-child{width:27%}.pg .pg-trace th:last-child{width:24%}
 .pg .pg-trace th{color:#425470;font:700 13px/1.2 system-ui,sans-serif}
 .pg .pg-mark{background:#622d38;border-radius:4px}.pg .pg-mark .pg-no{color:#ffdf8a}
 @media(max-width:360px){.pg .pg-row{gap:4px}.pg .pg-editor{font-size:13px;padding:6px}.pg button{padding:5px 7px}}
 `;
 function install(){
  if(document.getElementById('pg-css'))return;
  const style=document.createElement('style');
  style.id='pg-css';style.textContent=css;document.head.append(style)
 }
 const unique=a=>[...new Set(a)];
 const nearby=(n,d=1)=>unique([Math.max(0,n-d),n,n+d,n+2*d]).sort((a,b)=>a-b);
 const fields={
  reset:'Reset event',start:'Starting value',change:'Update event',op:'Update operator',step:'Update amount',
  comparison:'Comparison',limit:'Required value',base:'Output base',formula:'Output operation'
 };
 const comparisonNotes={'≥':'at least','>':'more than','=':'exactly','≤':'at most','<':'less than'};
 const formulaNotes={
  '× 2ᴺ':'Double the base N times. At N = 0, keep the base.',
  '× N':'Multiply the base by N.', '+ N':'Add N to the base.', '− N':'Subtract N from the base.', 'flat':'Always return the base.'
 };
 function lesson(opts){
  const genre=mechanics[opts.genre]||mechanics[['shooter','racer','puzzle'][opts.genre]]||mechanics.shooter;
  const m=genre[opts.feature]||genre[0];
  const [reset,change,idle]=m.events;
  const level=[0,1,2].includes(opts.difficulty)?opts.difficulty:1;
  const target={reset,start:m.start,change,op:m.step>0?'+':'−',step:Math.abs(m.step),
   comparison:m.comparison||'≥',limit:m.limit,base:m.base,formula:m.formula};
  const events=[reset,change,idle];
  const choices={
   reset:events,start:nearby(m.start,Math.abs(m.step)),change:events,op:['+','−','×'],
   step:m.step===-10?[5,10,15]:[1,2,3],comparison:['≥','>','=','≤','<'],limit:nearby(m.limit,Math.abs(m.step)),
   base:nearby(m.base,m.base>=10?5:1),
   formula:['× N','+ N',m.formula==='× 2ᴺ'?'× 2ᴺ':'− N','flat']
  };
  let seed=((opts.seed||0)+37*(opts.feature||0)+101*level+17*(opts.board||0))>>>0;
  const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
  const editable=['op','comparison','formula'];
  if(level>=1)editable.push('reset','step','limit','base');
  if(level>=2)editable.push('start','change');
  // Shuffle block palettes and vary the broken instructions between projects.
  for(const key of ['reset','change']){
   choices[key]=[...events];
   for(let i=2;i>0;i--){const j=pick(i+1);[choices[key][j],choices[key][i]]=[choices[key][i],choices[key][j]]}
  }
  const initial={...target},pool=[...editable];
  for(let i=0;i<[2,3,5][level];i++){
   const key=pool.splice(pick(pool.length),1)[0];
   const alternatives=choices[key].filter(x=>x!==target[key]);
   initial[key]=alternatives[pick(alternatives.length)]
  }
  // Probe both sides of the gate, repeated updates, an idle event and a restart.
  const tests=[[0,3],[0,4],[0,1,4],[0,1,1,4],[0,1,1,1,4],[0,1,2,1,3],[0,1,1,2,0,3],[0,1,0,1,4]];
  return {m,editable,choices,initial,target,tests}
 }
 function compare(n,op,t){
  switch(op){
   case '≥':return n>=t;
   case '>':return n>t;
   case '=':return n===t;
   case '≤':return n<=t;
   case '<':return n<t;
  }
 }
 function calculate(n,code){
  switch(code.formula){
   case '× 2ᴺ':return code.base*2**n;
   case '× N':return code.base*n;
   case '+ N':return code.base+n;
   case '− N':return code.base-n;
   case 'flat':return code.base;
  }
 }
 function execute(m,code,sequence){
  let n=0;
  return sequence.map(id=>{
   const event=m.events[id],ops=[];
   if(event===code.reset){n=code.start;ops.push('N = '+n)}
   if(event===code.change){
    ops.push(n+' '+code.op+' '+code.step);
    n=code.op==='+'?n+code.step:code.op==='−'?n-code.step:n*code.step;
    // Saturating cabinet register. Limit repeated doubling to nine shifts.
    n=Math.min(m.formula==='× 2ᴺ'?9:999,Math.max(0,n))
   }
   const allowed=id!==4||compare(n,code.comparison,code.limit);
   if(id===4)ops.push(n+' '+code.comparison+' '+code.limit+(allowed?' ✓':' ✕'));
   const output=id>=3&&allowed?calculate(n,code):null;
   if(output!==null)ops.push(code.base+' '+code.formula.replace('N',n).replace('2ᴺ','2^'+n));
   return {event,n,allowed,output,ops:ops.join(' → ')||'No change'}
  })
 }
 function testRun(lesson,code){
  const {m,target,tests}=lesson;
  return tests.map(sequence=>{
   const actual=execute(m,code,sequence),expected=execute(m,target,sequence);
   const bug=actual.findIndex((a,i)=>a.n!==expected[i].n||a.allowed!==expected[i].allowed||a.output!==expected[i].output);
   let why='',line=0;
   if(bug>=0){
    const a=actual[bug],e=expected[bug];
    if(a.n!==e.n){
     const unexpectedChange=a.event===code.change&&a.event!==target.change;
     const reset=!unexpectedChange&&(a.event===target.reset||a.event===code.reset);
     line=reset?1:2;
     why='Line '+line+' · '+a.event+' left N at '+a.n+'. It should be '+e.n+'. '+(reset?'Check when N resets and its starting value.':unexpectedChange?'This event should not trigger an update.':'Check the event and how it changes N.')
    }else if(a.allowed!==e.allowed){
     line=3;
     why='Line 3 · At N = '+a.n+', your condition '+(a.allowed?'let the event through. It should be blocked.':'blocked this event. It should pass.')
    }else{
     line=4;
     why='Line 4 · At N = '+a.n+', the formula returned '+a.output+' instead of '+e.output+'. '+formulaNotes[code.formula]
    }
   }
   return {actual,expected,bug,why,line}
  })
 }
 const html=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function trace(result){
  const {actual,expected,bug}=result;
  const body=actual.map((step,i)=>'<tr'+(i===bug?' class="pg-bad"':'')+'><td>'+step.event+'</td><td>'+html(step.ops)+'</td><td>'+step.n+' / '+expected[i].n+'</td></tr>').join('');
  return '<table class="pg-trace"><thead><tr><th>Event</th><th>Your code</th><th>N / goal</th></tr></thead><tbody>'+body+'</tbody></table>'
 }
 window.mountProgramming=(el,opts,done)=>{
  install();
  const plan=lesson(opts);
  const {m,choices,editable,initial,tests}=plan;
  const history=[];
  let code={...initial},results=null,active=0,used=false;
  const field=key=>{
   if(!editable.includes(key))return '<span class="pg-fixed">'+html(code[key])+'</span>';
   const options=choices[key].map((value,i)=>'<option value="'+i+'"'+(value===code[key]?' selected':'')+'>'+html(value)+'</option>').join('');
   return '<span class="pg-field"><select data-pg-field="'+key+'" aria-label="'+fields[key]+'">'+options+'</select></span>'
  };
  const button=(key,label,cls='',attrs='')=>'<button type="button" data-pg="'+key+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
  const status=()=>results.filter(r=>r.bug<0).length;
  const quality=()=>Math.round(100*status()/tests.length);
  const value=step=>step.allowed?step.output+m.unit.replace(/^([^°])/,' $1'):'Blocked';
  function debuggerView(){
   const r=results[active],passed=status();
   const buttons=results.map((t,i)=>button('case-'+i,(i+1)+(t.bug<0?' ✓':' ✕'),t.bug<0?'pg-ok':'pg-bad',
    'aria-label="Test '+(i+1)+(t.bug<0?' passed':' failed')+'" aria-pressed="'+(i===active)+'"')).join('');
   const actual=value(r.actual.at(-1)),goal=value(r.expected.at(-1));
   return `<div class="pg-log">
    <div class="pg-bar"><b aria-live="polite">${passed}/${tests.length} passed · ${quality()}%</b><span class="pg-muted">Tap a test</span></div>
    <div class="pg-cases">${buttons}</div>
    <div class="pg-bar"><b class="${r.bug<0?'pg-ok':'pg-bad'}">Got ${actual}</b><b>Goal ${goal}</b></div>
    <div class="pg-summary ${r.bug<0?'pg-ok':'pg-bad'}" aria-live="polite">${r.why||(passed===tests.length?'All eight runs match. Save your code to cut two workdays.':'This run matches. Tap a ✕ to inspect a bug.')}</div>
    ${trace(r)}
   </div>
   ${button('save',passed===tests.length?'Save code · 100%':'Use code with '+(tests.length-passed)+' failed test'+(tests.length-passed===1?'':'s')+' · '+quality()+'%',passed===tests.length?'pg-ship':'')}`
  }
  function run(){
   results=testRun(plan,code);
   active=Math.max(0,results.findIndex(r=>r.bug>=0))
  }
  function revise(next){
   code=next;
   if(results)results=testRun(plan,code);
   draw()
  }
  function press(key){
   if(used)return;
   if(key==='run')run();
   if(key==='next'&&results){
    for(let i=1;i<=tests.length;i++){
     const index=(active+i)%tests.length;
     if(results[index].bug>=0){active=index;break}
    }
   }
   if(key.startsWith('case-')&&results)active=+key.slice(5);
   if(key==='undo'&&history.length)return revise(history.pop());
   if(key==='reset'){history.push(code);return revise({...initial})}
   if(key==='save'&&results){
    used=true;
    const detail=m.title+' · '+status()+'/'+tests.length+' tests · '+code.reset+' N='+code.start+', '+code.change+' N=N'+code.op+code.step+', '+m.events[4]+' if N'+code.comparison+code.limit+', return '+code.base+' '+code.formula;
    done({quality:quality(),detail,technique:m.title+' routine'});
    return
   }
   draw()
   if(key==='run'||key==='next')el.querySelector?.('.pg-summary')?.scrollIntoView?.({block:'nearest'})
  }
  function draw(){
   const focus=el.contains(document.activeElement)?document.activeElement?.dataset:null;
   const row=i=>'<div class="pg-row'+(results?.[active]?.line===i?' pg-mark':'')+'"><span class="pg-no">'+i+'</span>';
   const dirty=editable.some(key=>initial[key]!==code[key]);
   const runButton=!results?button('run','Run 8 tests','pg-run'):status()<tests.length?button('next','Next bug','pg-run'):button('run','Run again','pg-run');
   el.innerHTML=`<div class="pg">
    <div class="pg-bar"><strong>${m.title}</strong><span class="pg-muted">${opts.board===1?'Expanded':'Standard'} board</span></div>
    <div>${m.rule}</div>
    <div><b>Tap gold blocks to edit.</b> ${results?'Tests now run on every edit.':'Run the code to find the first bug.'}</div>
    <div class="pg-editor">
     <div class="pg-register"><span>N = ${m.counter}</span><span>${results?'LIVE':'READY'}</span></div>
     ${row(1)}ON ${field('reset')}<span class="pg-code">N = ${field('start')}</span></div>
     ${row(2)}ON ${field('change')}<span class="pg-code">N = N ${field('op')}${field('step')}</span></div>
     ${row(3)}${m.events[4]} IF <span class="pg-code">N ${field('comparison')}${field('limit')}</span></div>
     ${row(4)}RETURN ${field('base')}${field('formula')} ${m.unit}</div>
     <div class="pg-notes">${m.events[3]} always runs line 4. ${m.events[4]} requires N to be ${comparisonNotes[code.comparison]} ${code.limit}. ${formulaNotes[code.formula]}</div>
    </div>
    <div class="pg-bar">${runButton}${button('undo','Undo','',history.length?'':'disabled')}${button('reset','Reset','',dirty?'':'disabled')}</div>
    ${results?debuggerView():''}
    <div class="pg-muted">Pass all tests to save two workdays and improve reviews. Reuse this code to speed up future games with the same mechanic.</div>
   </div>`;
   const buttons=Array.from(el.querySelectorAll('[data-pg]'));
   const selectors=Array.from(el.querySelectorAll('[data-pg-field]'));
   for(const b of buttons)b.onclick=()=>press(b.dataset.pg);
   for(const select of selectors)select.onchange=()=>{
    const key=select.dataset.pgField,value=choices[key][Number(select.value)];
    if(used||value===undefined||value===code[key])return;
    history.push(code);
    revise({...code,[key]:value})
   };
   if(focus){
    const next=focus.pgField?selectors.find(s=>s.dataset.pgField===focus.pgField):buttons.find(b=>b.dataset.pg===focus.pg);
    (next||buttons[0]).focus({preventScroll:true})
   }
  }
  draw()
 }
})();
