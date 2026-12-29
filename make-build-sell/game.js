'use strict';
const E=Sim,$=id=>document.getElementById(id),panel=$('panel'),body=$('body'),key='garage.1977.v1',portable=document.documentElement.hasAttribute('data-portable');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US'),short=n=>n>999999?(n/1e6).toFixed(1)+'M':n>=10000?(n/1e3).toFixed(1)+'k':n.toLocaleString('en-US');
const brief=p=>E.briefs[p.genre],pic=p=>'<img alt="" src="'+poster(brief(p).id,p.art||0)+'">',hero=(p,l='')=>'<div class="hero">'+pic(p)+'<div><span>'+esc(l||brief(p).label)+'</span><h2>'+esc(p.title)+'</h2></div></div>',mini=(p,t)=>'<div class="split">'+pic(p)+'<div><b>'+esc(p.title)+'</b><p class="small">'+t+'</p></div></div>';
const button=(text,act,cls,off=false)=>'<button class="'+cls+'" data-act="'+act+'" '+(off?'disabled':'')+'>'+text+'</button>',btn=(t,a,c='',d=false)=>button(t,a,'btn '+c,d),flat=(t,a)=>button(t,a,'flat'),two=(a,b)=>'<div class="two">'+a+b+'</div>',three=(arr,fn)=>'<div class="three">'+arr.map(fn).join('')+'</div>';
const row=(l,r,c='')=>'<div class="row"><span>'+l+'</span><b class="'+c+'">'+r+'</b></div>',small=t=>'<p class="small">'+t+'</p>',title=t=>'<h3>'+t+'</h3>',box=(t,c='')=>'<div class="box '+c+'">'+t+'</div>',line=(t,r='')=>'<div class="line"><span>'+t+'</span><span>'+r+'</span></div>',bar=(v,m,c='')=>'<div class="meter '+c+'"><i style="width:'+Math.min(100,Math.max(0,v*100/m))+'%"></i></div>';
const select=(label,id,arr,val)=>'<label>'+label+'<select id="'+id+'">'+arr.map((x,i)=>'<option value="'+i+'" '+(val===i?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>';
const entry=(label,id,value,len=20)=>'<label>'+label+'<input type="text" id="'+id+'" maxlength="'+len+'" value="'+esc(value)+'"></label>';
const stages=['design','tech','style','testing','deal'],steps=['Game design','Engineering','Art & sound','Testing','Distribution'],levels=['Easy','Standard','Expert'];
let s, page='studio', modal='', timer, offline=false, storeOk=true, pending, draft, choice, editor, deal, reveal, delay=0, audio,queued=0;
function valid(o){
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const num=n=>Number.isSafeInteger(n)&&Math.abs(n)<1e12, nat=(n,max=1e12)=>num(n)&&n>=0&&n<=max;
 const txt=x=>typeof x==='string'&&x.length<250&&!!x.trim(), flags=(x,keys)=>keys.every(k=>typeof x[k]==='boolean');
 const list=(a,n,check)=>Array.isArray(a)&&a.length===n&&a.every(check);
 const choice=n=>nat(n,2), pct=n=>nat(n,100), rating=n=>Number.isFinite(n)&&n>=0&&n<=10;
 if(!obj(o)||o.v!==1||!txt(o.name)||!txt(o.owner)||!flags(o,['started','met','muted','bankrupt']))return false;
 if(!num(o.cash)||!num(o.seed)||!nat(o.day,99000000)||!nat(o.fans)||!nat(o.job)||![0,900].includes(o.debt))return false;
 if(!['hard','goal','lab','bench','line','clock'].every(k=>choice(o[k]))||!nat(o.staff,3)||![1,3,8].includes(o.speed)||!list(o.roles,6,pct))return false;
 if(!Array.isArray(o.books)||o.books.length>60||!o.books.every(x=>obj(x)&&num(x.n)&&txt(x.why)&&num(x.bal)&&nat(x.day,o.day)))return false;
 if(!Array.isArray(o.marks)||!o.marks.every(txt)||![o.lastSale,o.badge].every(x=>x===null||txt(x)))return false;
 if(!obj(o.skills)||!Object.entries(o.skills).every(([k,x])=>/^(shooter|racer|puzzle)-[01](-[012])?$/.test(k)&&obj(x)&&pct(x.quality)&&txt(x.technique)&&(x.mastered===undefined||typeof x.mastered==='boolean')))return false;
 if(!Array.isArray(o.library)||!(o.report===null||nat(o.report,o.library.length)))return false;
 const {p,t,library}=o,latest=library[0],capacity=2+2*o.line;
 if((p!==null&&!obj(p))||(t!==null&&!obj(t))||(o.bankrupt&&t))return false;
 function project(x,no,n){
  return obj(x)&&x.no===no&&(x.rebate===undefined||nat(x.rebate,160))&&(x.trial===undefined||choice(x.trial))&&
   ['designMaster','codeMaster','handsOn'].every(k=>x[k]===undefined||typeof x[k]==='boolean')&&nat(x.parent,no-1)&&(x.board===undefined||nat(x.board,1))&&txt(x.title)&&num(x.seed)&&nat(x.start,o.day)&&nat(x.expense)&&
   ['genre','audience','feature','art','audio','briefMarket'].every(k=>choice(x[k]))&&
   list(x.steps,n,txt)&&list(x.records,Math.min(2,n),txt)&&list(x.scores,[0,1,2,4,4][n],pct)&&
   (n===4?nat(x.fix,3):x.fix===-1)
 }
 function sale(x){
  const m=x.market;
  return (x.route==='license'?x.qty===0&&x.price===900:x.route==='make'&&nat(x.qty)&&x.qty>0&&[700,900,1100].includes(x.price))&&
   [450,395,340].includes(x.unit)&&nat(x.demand)&&nat(x.up,1950)&&x.up>=450&&[100,140].includes(x.royalty)&&
   obj(m)&&choice(m.hot)&&choice(m.rivalGenre)&&nat(m.turn)&&nat(m.days,45)&&m.days>0&&txt(m.rival)&&txt(m.headline)&&
   flags(x,['aligned','fatigue','stable','audible','clear'])&&rating(x.rating)&&
   list(x.rev,3,r=>Array.isArray(r)&&r.length===3&&txt(r[0])&&rating(r[1])&&txt(r[2]))
 }
 if(!library.every((x,i)=>project(x,library.length-i,4)&&x.stage==='released'&&sale(x)&&
  nat(x.end,o.day)&&x.end>=x.start&&num(x.net)&&['sold','stock','backlog','fans','receipts'].every(k=>nat(x[k]))&&
  (x.route==='license'?x.stock===0&&x.backlog===0&&x.sold===x.demand:x.sold+x.stock===x.qty)))return false;
 if(t&&(!txt(t.title)||!nat(t.total,16)||!nat(t.days,t.total)||!t.days))return false;
 if(t?.stop!==undefined&&(!p||t.next!=='style'||p.trial!==undefined||t.stop!==Math.floor(t.total/2)||t.days<t.stop))return false;
 // Accept original garage saves as a unit. New saves must contain a complete
 // home division, with no dangling catalog entries or simultaneous jobs.
 const fields=['studio','kit','ports','port','portReport'];
 if(fields.some(k=>k in o)){
  const {studio,kit,ports,port,portReport}=o;
  if(typeof studio!=='boolean'||!choice(kit)||!Array.isArray(ports)||ports.length>library.length*2||
    (studio?library.length<2:kit!==0||ports.length!==0||port!==null)||
    (portReport!==null&&(!ports.length||portReport!==ports.length||port||p)))return false;
  const seen=new Set(),exclusive=new Set();
  function cartridge(x,no,done){
   if(!obj(x)||x.no!==no||!nat(x.source,library.length)||!x.source||!nat(x.platform,1)||x.platform>kit||
     !choice(x.edition)||!pct(x.quality)||!txt(x.technique)||!txt(x.detail)||!num(x.seed)||
     !nat(x.start,o.day)||x.start<library[library.length-x.source].end||!nat(x.expense)||!nat(x.fee)||
     !nat(x.days,13)||x.days<5||x.fee>x.expense||typeof x.delegated!=='boolean')return false;
   const key=x.source+'-'+x.platform;
   if(seen.has(key)||exclusive.has(x.source)||(x.route===1&&seen.has(x.source+'-'+(1-x.platform))))return false;
   seen.add(key);if(x.route===1)exclusive.add(x.source);
   if(done?x.stage!=='released':!['adapt','deal','shipping'].includes(x.stage))return false;
   if(x.stage!=='adapt'&&(!rating(x.rating)||!list(x.rev,2,r=>Array.isArray(r)&&r.length===3&&txt(r[0])&&rating(r[1])&&txt(r[2]))))return false;
   if(x.stage==='adapt'||x.stage==='deal')return x.route===undefined;
   if(!choice(x.route)||!nat(x.lo)||!nat(x.hi)||!nat(x.demand,x.hi)||x.demand<x.lo||
    ![5,7,9].includes(x.unit)||!nat(x.feeOnSigning,1070)||x.spent!==x.qty*x.unit)return false;
   if(x.route===2?(![60,120,200].includes(x.qty)||![20,25,30].includes(x.price)||x.feeOnSigning!==0||x.royalty!==0):
    (x.qty!==0||x.price!==25||!x.feeOnSigning||![3,4,6,7].includes(x.royalty)))return false;
   if(!done)return true;
   return nat(x.end,o.day)&&x.end===x.start+x.days+4&&nat(x.sold)&&nat(x.fans)&&nat(x.receipts)&&nat(x.clearance)&&num(x.net)&&
    x.sold===(x.route===2?Math.min(x.qty,x.demand):x.demand)&&x.clearance===(x.route===2?(x.qty-x.sold)*2:0)&&
    x.receipts===(x.route===2?x.sold*x.price+x.clearance:x.feeOnSigning+x.sold*x.royalty)&&x.net===x.receipts-x.expense-x.spent
  }
  if(!ports.every((x,i)=>cartridge(x,ports.length-i,true)))return false;
  if(port!==null){
   if(p||!cartridge(port,ports.length+1,false))return false;
   if(o.bankrupt)return !t;
   if(port.stage==='deal')return !t&&o.day===port.start+port.days;
   const adapting=port.stage==='adapt';
   return !!t&&t.next===(adapting?'portDeal':'portSale')&&t.total===(adapting?port.days:4)&&
    o.day===port.start+(adapting?0:port.days)+t.total-t.days
  }
 }
 if(!p){
  if(!t)return true;
  if(t.next==='job')return (t.total===6&&t.reward===260)||(t.total===16&&t.reward===610);
  return t.next==='restock'&&t.total===3&&latest?.route==='make'&&nat(t.num,Math.min(capacity,latest.backlog))&&t.num>0&&t.spent===t.num*(450-55*o.line)
 }
 const stage=['design','tech','style','testing','deal'].indexOf(p.stage);
 if(stage<0||!project(p,library.length+1,Math.min(4,stage+Number(!!t||o.bankrupt))))return false;
 if(t&&(t.next!==['tech','style','testing','deal','sales'][stage]||
  ![[7-2*o.bench,5-2*o.bench],[9,7],[6],[p.fix===3?1:4],[4]][stage].includes(t.total)))return false;
 if(t?.next==='sales'||(o.bankrupt&&stage===4&&p.route!==undefined))return sale(p)&&p.qty<=capacity;
 return p.route===undefined
}
try{const x=JSON.parse(localStorage.getItem(key));if(valid(x))s=x}catch{}
s=E.migrate(s||E.fresh());let paused=!!s.t;
function save(){try{localStorage.setItem(key,JSON.stringify(s));storeOk=true}catch{storeOk=false}}
function toast(msg){const e=$('toast');clearTimeout(timer);e.textContent=msg;e.classList.add('up');timer=setTimeout(()=>e.classList.remove('up'),2600)}
function sound(i=3){
 if(s.muted)return;
 try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
 const t=audio.currentTime,n=audio.createOscillator(),g=audio.createGain(),d=[.15,.23,.15,.045,.32][i];
 n.type=['square','sine','sawtooth','triangle','square'][i];n.frequency.setValueAtTime([1150,530,300,430,280][i],t);
 n.frequency.exponentialRampToValueAtTime([155,1350,34,320,895][i],t+d);g.gain.setValueAtTime(.038,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 n.connect(g);g.connect(audio.destination);n.start(t);n.stop(t+d)}catch{}
}
// Keep the live nodes when drilling down. Text edits, focusable controls,
// event handlers and partially solved workshops survive Back.
let trail=[],resumePanel=null;
function panelFrame(){
 return {modal,head:$('head').textContent,nodes:body.childNodes?Array.from(body.childNodes):null,html:body.innerHTML,
  top:body.scrollTop,day:s.day,project:s.p,portDraft,work:body.dataset?.work}
}
function restorePanel(f){
 modal=f.modal;$('head').textContent=f.head;
 if(f.nodes)body.replaceChildren(...f.nodes);else body.innerHTML=f.html;
 body.scrollTop=f.top;
 if(body.dataset)body.dataset.work=f.work||'';
 $('panelBack').focus({preventScroll:true})
}
function goBack(){
 if(!trail.length)return leave();
 clearInterval(reveal);
 if(modal==='work'||modal==='portMap')resumePanel=panelFrame();
 const last=trail.pop();
 if(last.day!==s.day){leave();return}
 restorePanel(last)
}
function show(name,head,html){
 clearInterval(reveal);
 if(modal&&modal!==name){
  if(trail.at(-1)?.modal===name){goBack();return}
  if(trail.length>=16)trail.shift();
  trail.push(panelFrame())
 }
 modal=name;$('head').textContent=head;body.innerHTML=html;body.scrollTop=0;
 if(body.dataset)body.dataset.work='';
 if(!panel.open){panel.showModal();document.body.style.overflow='hidden'}$('panelBack').focus({preventScroll:true})
}
function hide(){
 clearInterval(reveal);trail=[];resumePanel=null;
 if(panel.open)panel.close();modal='';document.body.style.overflow='';body.innerHTML='';page='studio'
}
panel.addEventListener('cancel',e=>{e.preventDefault();goBack()});
function scene(){(s.studio?window.drawStudio:window.drawGarage)($('garage'),{...s,ports:s.ports.length,releases:s.library.length,working:!!s.t&&!paused},performance.now()/1000)}
function render(){
 $('name').textContent=s.name;
 $('cash').innerHTML=icon('cash')+(s.cash<0?'−':'')+'$'+short(Math.abs(s.cash));$('fans').innerHTML=icon('heart')+short(s.fans);
 $('date').innerHTML=icon('date')+E.date(s).replace(',','');
 $('top').innerHTML='<button data-act="sound" aria-label="'+(s.muted?'Turn on sound':'Mute sound')+'">'+icon(s.muted?'muted':'sound')+'</button><button data-act="menu" aria-label="Menu and saves">'+icon('menu')+'</button>';
 $('place').className=s.studio?'loft':'';
 $('garage').ariaLabel=s.studio?'Your loft studio and cartridge lab':'Your arcade development garage';
 $('location').textContent=(s.studio?'Brick loft':'Garage '+(1+s.bench+s.lab+s.line))+' / '+(s.staff+1)+' crew';
 $('nav').innerHTML=['studio','build','games','market'].map(id=>button(icon(id)+id,id,id===page?'active':'')).join('');
 $('strip').innerHTML=button(icon('person')+' Team & roles','roles','')+button(icon('cash')+' '+money(E.cost(s))+' / day','ledger','')+(E.timeForBench(s)?button('Rebate ›','benchWork','rebate'):button('Guide','guide',''));
 $('home').innerHTML=mainCard()+(!storeOk?small('Storage unavailable. Export your save before leaving.'):'');scene()
}
function badge(){
 const a=E.ambitions[s.goal],v=E.progress(s);return button(line(icon('star')+' '+a.name,s.met?'Achieved':(s.goal===1?money(v):v)+' / '+(s.goal===1?money(a.goal):a.goal))+bar(s.met?a.goal:v,a.goal)+small(a.desc+(s.met?' · Keep playing':' · Change ambition')),'goals','box')
}
function mainCard(){
 if(s.bankrupt)return line('Insolvent','Studio closed')+'<h1>Out of credit</h1><p>Your balance dropped below the supplier credit limit. Keep your techniques and open a new company in 30 days.</p>'+btn('Review accounts','ledger')+btn('Start over with skills','recover','main');
 const p=s.p,t=s.t,g=s.library[0],m=E.market(s);
 if(t){
  const due=E.trialDue(s),days=t.days-(t.stop||0),stage=p?stages.indexOf(p.stage):-1;
  const note=p&&stage<2?p.records[stage]:'';
  const next=t.stop?'prototype test':p?['programming','art & sound','testing','distribution','sales'][stage]:t.next==='portDeal'?'publisher offers':'results';
  return line(icon('clock')+(due?'Decision ready':paused?'Paused':'In production'),t.days+' days left')+
   (p?hero(p,t.title):s.port?hero(Home.source(s,s.port.source),t.title):'<h1>'+esc(t.title)+'</h1>')+
   bar(t.total-t.days,t.total,'working')+
   (note?small('<b>'+p.scores[stage]+'% '+(stage?'engineering':'design')+'</b>'+(p[stage?'codeMaster':'designMaster']?' · Mastered, saved 2 days':'')+'<br>'+esc(note)):'')+
   (due?btn('Choose a field test','field','main')+small('Work is paused. Use the prototype for instructions, an operator demo or neither.'):
    small('Next up · '+next+' in '+days+' days. Overhead '+money(days*E.cost(s))+' at any speed.')+
    two(btn(paused?'Resume':'Pause','pause'),btn('Next decision','skip','main'))+
    (t.stop?btn('Plan the field test now','field','slim'):'')+
    three([1,3,8],n=>btn(n+'×','speed:'+n,s.speed===n&&!paused?'sel':''))+
    (E.timeForBench(s)?button(line('While the team works','Up to $160')+'<b>Earn a parts rebate ›</b>'+small('Optional board puzzle. Offer ends when art is finished.'),'benchWork','ticket'):p?.rebate?small('Parts rebate earned · '+money(p.rebate)):''))+
   (s.cash-t.days*E.cost(s)<-180?small('Warning! This shift could exceed your $180 credit limit.'):'')
 }
 if(p){
  let i=stages.indexOf(p.stage);
  return line(steps[i],(i+1)+' / 5')+hero(p,brief(p).features[p.feature])+bar(i+1,5)+
  '<p>'+['Arrange the opening so players learn the trick before the challenge.','Edit the rules, run examples and find the line behind each failed test. A perfect program saves two days.','Pick the cabinet art and audition the warning effects.','Read the test results. Decide what deserves one last pass.','Manufacture a batch or take a licensing deal. Compare the cash at risk.'][i]+'</p>'+
  btn(['Plan the opening','Program the game','Direct the style','Review findings','Choose a deal'][i],'task','main')+
  '<div class="row"><span class="small">Project cost '+money(p.expense)+'</span>'+flat('Project file','file')+'</div>'
 }
 if(s.port||s.portReport)return homeStatus();
 if(g&&s.report)return line('Release report',g.rating.toFixed(1)+' / 10')+hero(g,g.route==='make'?'Manufactured':'Licensed')+row('Receipts',money(g.receipts),'good')+row('Project cash result',money(g.net),g.net<0?'bad':'good')+small(outlook(g))+btn('Read the reviews','report','main')+flat('Return to studio','dismiss');
 const end=g?(g.stock||g.backlog?btn(g.backlog?'Fill '+g.backlog+' orders':'Clear '+g.stock+' in stock','orders'):flat('View last release','report')):small('Start with a garage, a workbench and one unfinished arcade cabinet.');
 return line('Studio floor',g?'Arcade '+(g.no+1):'Year '+(new Date(Date.UTC(1977,0,1+s.day)).getUTCFullYear()-1976))+'<h1>'+(g?'What’s next?':'Your first game')+'</h1>'+
 (s.lastSale?'<p class="good">'+esc(s.lastSale)+'</p>':'')+(g?'':end)+btn(icon('plus')+(g?'New project':'Start a project'),'new','main',s.cash<E.base(s))+
 (g?careerButton()+end:'')+(s.cash<E.base(s)?'<p class="bad">You need '+money(E.base(s)-s.cash)+' more for a new game.</p>':'')+
 (s.cash<1350?btn('Find contract work','jobs'):'')+
 (g?badge():button(line(icon('market')+' Market watch',m.days+' days')+'<b>'+m.headline+'</b><span class="small extra">Scout the market before committing your budget.</span>','market','ticket'))+(g?'':button(icon('star')+' '+E.ambitions[s.goal].desc,'goals','flat extra'))
}
function commit(act,msg){
 const before=s.t;hide();act?.();if(s.t&&s.t!==before){paused=false;delay=0}E.check(s);save();render();window.scrollTo(0,0);if(msg)toast(msg)
}
function leave(){hide();render();checkResult()}
function profile(open=false){
 show('profile',open?'Open your studio':'Studio profile',line(s.studio?'Brick loft':'Garage studio',E.date(s))+entry('Company name','studioName',s.name,19)+entry('Founder','owner',s.owner,18)+select('Career ambition','goal',E.ambitions.map(a=>a.desc),s.goal)+
 (open?select('How do you like to play?','preset',['Hands-on · make the game','Producer · delegate creative work','Director · mix both approaches','Use my existing settings'],s.roles.join()===E.fresh().roles.join()?0:3)+small('You can change roles, difficulty and pace anytime. Delegating uses the founder’s skill until you hire specialists. Hands-on work can beat their score and save time.'):'')+btn(open?'Choose a concept':'Save changes','profileSave:'+(open?1:0),'main'))
}
function changeGoal(i){if(s.goal!==i){s.goal=i;s.met=false}}
function saveProfile(launch){
 s.name=$('studioName').value.trim()||s.name;s.owner=$('owner').value.trim()||s.owner;changeGoal(+$('goal').value);
 if(launch){let n=+$('preset').value;if(n!==3)s.roles=[[100,100,50,50,50,100],[0,0,0,0,0,100],[100,0,50,50,0,50]][n];s.started=true}
 if(launch){save();render();newProject()}else commit()
}
function nextTitle(i){let n=s.library.filter(x=>x.genre===i).length;return E.briefs[i].title+(n?' '+(n+1):'')}
function newProject(parent=0){
 if(!Home.free(s)||s.cash<E.base(s))return;
 if(!s.started)return profile(true);
 let prev=s.library.find(p=>p.no===parent),genre=prev?prev.genre:E.market(s).hot;
 draft={genre,feature:prev?(prev.feature+1)%3:0,audience:prev?prev.audience:0,board:0,title:prev?prev.title.replace(/ (II|[0-9]+)$/,'').slice(0,16)+' '+(s.library.filter(x=>x.genre===genre).length===1?'II':s.library.filter(x=>x.genre===genre).length+1):nextTitle(genre),parent};
 concept()
}
function concept(){
 let g=brief(draft);
 show('concept','Choose a concept',line('Game brief',money(s.cash)+' available')+
 three(E.briefs,(b,i)=>button('<img class="cover" src="'+poster(b.id,0)+'" alt=""><b>'+b.label+'</b>','genre:'+i,'choice '+(draft.genre===i?'sel':''),!!draft.parent&&draft.genre!==i))+
 entry('Title','gameTitle',draft.title,22)+select('Signature mechanic','feature',g.features,draft.feature)+'<p id="pitch" class="small">'+g.pitch[draft.feature]+'</p>'+
 select('Target audience','audience',E.target,draft.audience)+'<div id="fit" class="small"></div>'+btn('Review budget','budget','main'));
 $('feature').onchange=()=>{draft.feature=+$('feature').value;$('pitch').textContent=g.pitch[draft.feature];fit()};$('audience').onchange=()=>{draft.audience=+$('audience').value;fit()};$('gameTitle').oninput=()=>draft.title=$('gameTitle').value;
 function fit(){$('fit').textContent=(draft.genre===E.market(s).hot?'In demand. ':'')+(draft.audience===draft.feature?'Strong fit for this audience.':'Risky pairing. Reviewers may disagree.')};fit()
}
function budget(){
 draft.title=draft.title.trim()||nextTitle(draft.genre);
 let n=E.base(s,draft.board),total=n+E.cost(s)*(30-2*s.bench)+100,g=s.library[0];
 show('budget','Approve the brief',hero(draft,brief(draft).features[draft.feature])+select('Hardware budget','hardware',['Standard board · $300','Expanded board · $420'],draft.board)+small('The expanded board adds 5 engineering points. If you choose the hardware puzzle, it also adds 2 CPU and 2 memory.')+
 box(row('Creative work',money(E.base(s)-300))+row('Prototype parts',money(draft.board?420:300))+row('Due now',money(n))+row('Left after deposit',money(s.cash-n)))+
 small('Budget another '+money(total-n)+' for up to '+(30-s.bench*2)+' studio days and a final fix. Manufacturing is separate. You can license for no parts cost.')+
 (s.cash-total<0?'<p class="bad">Tight budget. Below −$180 your studio goes bankrupt. Consider a contract or a bridge loan first.</p>':'')+
 (g&&(g.stock||g.backlog)?'<p class="bad">Starting this title closes the previous order window. '+(g.backlog?'Unfilled orders expire.':'You lose the opportunity to clear leftover cabinets.')+'</p>'+btn('Handle previous orders','orders'):'')+
 btn('Begin for '+money(n),'begin','main',s.cash<n)+flat('Revise the brief','back'));
 $('hardware').onchange=()=>{draft.board=+$('hardware').value;budget()}
}
function task(){
 if(!s.p||s.t||s.bankrupt)return;
 const p=s.p,i=stages.indexOf(p.stage),b=brief(p);
 if(i<2){
  let skill=E.memory(s,i),who=s.staff>i?['Designer','Engineer'][i]:s.owner,days=i?9:7-2*s.bench;
  show('task',steps[i],hero(p,steps[i])+
  '<p>'+(i?'Write the rules for '+b.features[p.feature].toLowerCase()+'. Tap code to change it, then run tests to see the results.':'Teach '+b.features[p.feature].toLowerCase()+' before the first real challenge. Test the opening to see where players quit.')+'</p>'+
  line('Workshop',levels[s.hard])+btn(i?'Write & test the rules':'Arrange the sequence','work:'+i,'main')+
  small('A perfect solution takes '+(days-2)+' days instead of '+days+', impresses reviewers and can be reused.')+
  (skill?btn('Reuse '+esc(skill.technique)+' · '+skill.quality+'%','reuse:'+i)+small('Reuse takes '+(days-2)+' days.'):'')+
  btn('Delegate to '+esc(who),'delegate:'+i)+small('Expected work quality '+E.delegated(s,i)+'% · '+days+' days. Experienced hires improve this result.')+
  flat('Change roles or difficulty','roles'))
 }else if(i===2){choice={art:p.genre,audio:p.audience};styles()}
 else if(i===3)qa();
 else{deal={route:s.cash>=E.unit(s)?'make':'license',qty:Math.max(1,Math.min(E.cap(s),Math.floor(s.cash/E.unit(s)))),price:900};deals()}
}
function work(i){
 const p=s.p;if(!p||s.t)return;
 const mode=i?'logic':'opening';
 show('work',i?'Program the rules':'Design workshop','<div id="workshop"></div>');
 if(resumePanel?.project===p&&resumePanel.work===mode){restorePanel(resumePanel);resumePanel=null;return}
 if(body.dataset)body.dataset.work=mode;
 const mount=i?mountProgramming:mountWorkshop;
 mount($('workshop'),{type:i?'tech':'design',genre:brief(p).id,difficulty:s.hard,seed:p.seed,feature:p.feature,board:p.board||0},r=>{
  if(s.p===p&&!s.t&&modal==='work'){
   const mastery=r.quality===100;
   commit(()=>E.runTask(s,i,{...r,authored:true}),r.quality+'% · '+(mastery?'Mastered! Saved 2 days':'Technique saved'));sound(1)
  }
 })
}
function benchWork(){
 if(!E.timeForBench(s))return;
 const p=s.p;
 show('benchWork','Parts rebate',small('The supplier refunds up to $160 once per project. Tap parts to add their appeal without exceeding CPU or memory. Tap again to remove them. The clock waits for you.')+'<div id="supplier"></div>');
 mountWorkshop($('supplier'),{type:'tech',genre:brief(p).id,difficulty:s.hard,seed:p.seed,feature:p.feature,board:p.board||0,rebate:true},r=>{
  if(s.p===p&&modal==='benchWork'&&E.benchWork(s,r.quality))commit(null,money(p.rebate)+' credited to your project')
 })
}
function fieldTest(){
 const p=s.p;
 if(!p||s.t?.stop===undefined)return;
 const n=p.codeMaster?2:1;
 show('field','Prototype test',line('One test slot',money(s.cash))+
  mini(p,brief(p).features[p.feature]+' · Engineering '+p.scores[1]+'%')+
  small((p.codeMaster?'Every rule passed. Two venues want a demo. ':'One venue wants a demo. ')+(s.lab===2?'Your lab already handles readability.':E.issue(p)[0]))+
  button(row('<b>Add instructions</b>','$45')+small(s.lab===2?'Already covered by your lab.':E.issue(p)[1]+' This fixes readability and leaves the final test free for another issue.'),'trial:0','choice',s.cash<45||s.lab===2)+
  button(row('<b>Demo for operators</b>','$75')+small('Add '+n+' guaranteed cabinet order'+(n>1?'s':'')+' to launch demand. You still need to supply the cabinets or license the game.'),'trial:1','choice',s.cash<75)+
  btn('Keep the cash · No field test','trial:2')+small('You get one choice. Test again in the lab before release.'))
}
function styles(){
 const p=s.p,art=['Neon','Orchard','Voltage'],fx=['Pulse','Chime','Crunch'];
 show('style','Art & sound',hero({...p,art:choice.art},'Cabinet artwork')+
 (manual(2)?line('Choose a palette')+three(art,(x,i)=>button('<img class="cover" alt="" src="'+poster(brief(p).id,i)+'"><b>'+x+'</b>','palette:'+i,'choice '+(choice.art===i?'sel':'')))+
 small(['Bright neon separates shots from the dark sky.','Warm contrasts make road markers stand out.','Electric blues set off bright gem shapes.'][p.genre]):box(row('Art delegated',art[choice.art])))+
 (manual(3)?line('Audition a warning',s.muted?'Muted':'Tap to hear')+three(fx,(x,i)=>btn(x,'cue:'+i,choice.audio===i?'sel':''))+
 small('Pulse cuts through fast action, Chime is friendly to families, and Crunch suits experts.'):box(row('Sound delegated',fx[choice.audio])))+btn('Approve art & sound','finishStyle','main')+flat('Delegate both','autoStyle'))
}
function qa(){
 let p=s.p,b=brief(p);
 show('qa','Cabinet test',line('One final pass',money(s.cash))+
 '<p>Pick the most important fix. Your choice will reach the critics.</p>'+
 [[...E.issue(p),80],['Heavy scenes slow down input.','Optimize the board to '+b.hard+'.',100],[b.alarm,'Give alarms top priority.',65]].map(([issue,fix,price],i)=>{
 let passed=[s.lab===2||p.trial===0,p.scores[1]>=82,p.audio===p.audience||s.lab>0][i];
 return button(row('<b>'+['Readability','Performance','Audio'][i]+'</b>',passed?'Passed':money(price),'good')+small(passed?'No change needed.':issue+' '+fix),'fix:'+i,'choice',passed)
 }).join('')+small('A fix takes 4 studio days. Signing off unchanged takes 1 day. Overhead is '+money(E.cost(s))+' a day.')+two(btn('Sign off as is','fix:3'),btn('Delegate','fix:-1','dark')))
}
function games(){
 show('games','Game shelf',homeShelf()+line('Arcade',s.library.length+(s.library.length===1?' release':' releases'))+
 (s.p?mini(s.p,'In development · '+steps[stages.indexOf(s.p.stage)])+btn('Current project','desk'):'')+
 (s.library.map((p,i)=>button(mini(p,p.rating.toFixed(1)+' / 10 · '+money(p.receipts)+' earned · '+p.fans+' fans'),'instant:'+p.no,'choice')+(!i&&Home.free(s)?two(btn('Sequel','sequel:'+p.no,'slim',s.cash<E.base(s)),p.stock||p.backlog?btn('Orders','orders','slim'):btn('New idea','new','slim',s.cash<E.base(s))):'')).join('')||(!s.p?'<p>Your finished games will appear here with cover art, critic reviews, sales and cash results.</p>'+(!s.bankrupt?btn('Start a project','new','main',!!s.t||s.cash<E.base(s)):''):''))+
 title('Company techniques')+(Object.values(s.skills).map(x=>row(esc(x.technique),x.quality+'%')).join('')||small('Finish a design or programming assignment to save it. Reuse a mastered solution when the mechanic returns to save two days.')))
}
function projectFile(){
 let p=s.p;if(!p)return;
 show('file','Project file',hero(p)+box(row('Mechanic',brief(p).features[p.feature])+row('Audience',E.target[p.audience])+row('Hardware',p.board?'Expanded':'Standard')+row('Cost to date',money(p.expense))+row('Days worked',s.day-p.start)+(p.rebate?row('Parts rebate',money(p.rebate)):''))+title('Production notes')+(p.steps.length?p.steps.map((x,i)=>box('<b>'+esc(x)+'</b>'+small(esc(p.records[i]||'Approved')))).join(''):small('Your first assignment is ready.'))+btn('Back to work','close','main'))
}
function build(){
 show('build',s.studio?'Expand the studio':'Expand the garage',line('Cash '+money(s.cash),'Overhead '+money(E.cost(s))+'/day')+
 facilities()+small(s.port?'Finish your port before installing upgrades.':s.t?'Finish the current shift before installing upgrades.':'Improvements appear on the studio floor. Keep cash for the next game.')+
 E.upgrades.map(([k,area,names,prices,desc],i)=>{
 let rank=s[k],cost=E.upgradeCost(s,i);
 return box(line(area,rank+' / '+names.length)+bar(rank,names.length)+small(desc)+(cost?btn(names[rank]+' · '+money(cost),'buy:'+i,'slim',!!s.t||!!s.port||s.cash<cost||s.bankrupt):'<b class="good">Fully upgraded</b>'))
 }).join('')+flat('View finances','ledger'))
}
function market(){
 const m=E.market(s);
 show('market','Market watch',line('Arcade report',E.date(s))+'<h2>'+m.headline+'</h2>'+small('Forecast changes in '+m.days+' studio days. Market conditions lock when you sign a deal.')+
 E.briefs.map((x,i)=>box(mini({genre:i,art:0,title:x.label},m.hot===i?'Strong demand':m.rivalGenre===i?'New competition':'Steady demand')+(i===m.rivalGenre?small(m.rival+' is preparing a rival release.'):''))).join('')+
 homeMarket()+two(btn('Contracts','jobs','',s.bankrupt),btn('Finances','ledger'))+(Home.free(s)?btn('Start a project','new','main',s.cash<E.base(s)):''))
}
function jobs(){
 show('jobs','Contract work',line('Earn working capital')+small('Take a job between projects. You pay overhead before settlement. A balance below −$180 ends this company.')+
 (!Home.free(s)?'<p>Finish the current project or shift to take another job.</p>':[6,16].map((d,i)=>box(title(i?'Wire a local arcade':'Repair a cabinet')+row('Gross payment',money(i?610:260))+row('Overhead · '+d+' days',money(d*E.cost(s)))+row('Net',money((i?610:260)-d*E.cost(s)),'good')+btn('Take contract','job:'+i,'dark',s.cash-d*E.cost(s)<-180))).join(''))+flat('View finances','ledger'))
}
function ledger(){
 show('ledger','Studio finances',box(row('Cash',money(s.cash))+row('Outstanding loan',money(s.debt))+row('Operating cost per day',money(E.cost(s)))+row('Supplier credit limit','−$180'))+
 small('Below −$180 the studio closes. A $900 loan adds $3 per studio day until repaid. You can borrow or repay between shifts.')+
 (!s.bankrupt?two(btn(s.debt?'Repay $900':'Borrow $900','loan','',!!s.t||!!s.debt&&s.debt>s.cash),btn('Contracts','jobs','',!Home.free(s))):'')+
 title('Latest transactions')+(s.books.slice(0,36).map(x=>row('<span class="small">D'+(x.day+1)+' · '+esc(x.why)+'</span>',money(x.n),x.n>0?'good':'')).join('')||small('Opening funds of $2,400. No transactions yet.')))
}
function goals(){
 show('goals','Career ambitions',small('Earn a milestone, then keep building. Change your target whenever you like.')+E.ambitions.map((a,i)=>button(row('<b>'+a.name+'</b>',s.goal===i?'Selected':'Choose')+small(a.desc)+bar(E.progress({...s,goal:i}),a.goal),'goal:'+i,'choice '+(s.goal===i?'sel':''))).join('')+
 title('Milestones')+(s.marks.length?s.marks.map(x=>line(icon('star')+esc(x))).join(''):small('Release your first title to start the collection.')))
}
function roles(){
 editor=[...s.roles];
 show('roles','Team & roles',line(esc(s.owner)+' + '+s.staff+' staff',money(E.cost(s))+'/day')+small('0% hands every assignment to your team. At 100% you decide each time. Between them, you take that share of projects. Staff improve delegated results. Perfect hands-on work saves time.')+
 E.roles.map((x,i)=>'<label><span class="row">'+x+'<b id="rp'+i+'">'+editor[i]+'%</b></span><input type="range" aria-label="'+x+'" id="role'+i+'" min="0" max="100" step="10" value="'+editor[i]+'"></label>').join('')+
 select('Challenge difficulty','hard',levels,s.hard)+select('Work clock while menus are open','clock',['Pause','Slow to 25%','Keep running'],s.clock)+small('Time advances only during booked shifts. A shift finishing in a menu waits for you to return.')+btn('Apply settings','roleSave','main'));
 E.roles.forEach((_,i)=>$('role'+i).oninput=e=>{$('rp'+i).textContent=e.target.value+'%';editor[i]=+e.target.value})
}
function guide(){
 show('guide','How to play',line('Garage Years','v0.2')+
 title('Make your first game')+small('Tap Start a project. Back revisits your previous screen. The × closes the window. Paid actions are final. Choose a name, ambition and role. Pick a genre, a signature mechanic and an audience. Check Market before paying for development.')+
 title('Run the team')+small('Use Team & roles to take on just the jobs you want. At 0% your team takes every assignment. At 100% you decide each time. Delegate any workshop or adapt a technique on a later project.')+
 title('Write a rule')+small('Tap a field in the program to edit it. Run tests. Compare the expected result to the actual result and inspect the first failed event. Revise as often as you like. A perfect solution saves two days and earns stronger reviews.')+
 title('Work during a shift')+small('During design, programming or artwork, tap Earn a parts rebate. Fit components within both limits. The supplier refunds up to $160. Skip to testing and this offer expires.')+
 title('Try a prototype')+small('When you do hands-on work and keep testing, the clock pauses during programming. Pay for an instruction strip to solve readability, secure orders with a demo or save your cash. Perfect code gets two demo orders instead of one.')+
 title('Control the clock')+small('Every booked day costs '+money(E.cost(s))+' at your current overhead. Next decision jumps to the next choice at the same cost. Work pauses for a field test even at top speed. The clock waits at decisions and while you’re away.')+
 title('Sell the game')+small('Manufacturing gives you the full price but you pay for every cabinet. License for a guaranteed fee and royalties instead. Fill outstanding orders before a new project closes the sales window.')+
 title('Build your company')+small('Use Build to hire staff or improve the garage. Games holds reviews, techniques and sequel options. Play on after meeting your ambition.')+
 title('Move into the loft')+small('Ship two arcade titles and save $1,800. Tap Build to move. Rent adds $5 a day. Keep your team, techniques, equipment and open orders.')+
 title('Bring a game home')+small('Choose a game from your shelf, adapt it for a console and assign moves to the controller. Use the Design, Programming and Business sliders to hand off those steps. Only starting a new arcade title closes arcade orders.')+
 small('Orchid pays royalties and leaves other platforms open. Summit pays more up front but takes exclusive home rights to that game. Self-publishing puts the cost and profit of every cartridge in your hands.')+
 title('Running short of cash?')+small('Check Finances for a loan, or take a contract through Market between projects. Below −$180, you’ll need to open a fresh studio. You keep your learned techniques.')+btn('Back to studio','close','main'))
}
function replaceSave(x){s=E.migrate(x);pending=null;queued=0;paused=!!s.t;delay=0;hide();save();render();window.scrollTo(0,0)}
function manual(i){const pct=s.roles[i];return pct>0&&(pct===100||((s.p.no-1)*37+i*11)%100<pct)}
function checkResult(){
 if(modal||s.bankrupt)return;
 if(queued){let n=queued;queued=0;if(s.report===n){sound(4);report(n);return}}
 if(s.badge){
  const a=s.badge;s.badge=null;save();sound(4);
  show('milestone','Ambition achieved',line(icon('star')+' Milestone')+'<h1>'+esc(a)+'</h1><p>You did it! Your catalog, technology and cash stay with you. Keep growing the studio.</p>'+btn('Keep playing','close','main')+flat('Choose another ambition','goals'));return
 }
 if(s.t)return;
 if(s.port){
  if(s.port.stage==='deal'&&!Home.manual(s,5)){
   const o=Home.auto(s);
   if(o?.can)commit(()=>Home.launch(s,o.route,o.price,o.qty))
  }
  return
 }
 if(!s.p)return;
 switch(s.p.stage){
  case 'design': if(!manual(0))commit(()=>E.runTask(s,0));break;
  case 'tech': if(!manual(1))commit(()=>E.runTask(s,1));break;
  case 'style': if(!manual(2)&&!manual(3))commit(()=>E.style(s,s.p.genre,s.p.audience));break;
  case 'testing':if(!manual(4))commit(()=>E.fix(s,-1));break;
  case 'deal':if(!manual(5))commit(autoShip);break
 }
}
function tick(skip=false){
 if(!s.t||s.bankrupt||E.trialDue(s))return;
 const prev=s.library.length,kind=s.t.next;
 E.advance(s,skip?s.t.days:1);
 if(E.trialDue(s)){
  paused=true;delay=0;save();render();if(!modal)fieldTest();return
 }
 if(!s.t){
  delay=0;paused=false;
  if(s.library.length>prev)queued=s.report;
  if(!s.bankrupt&&(kind==='job'||kind==='restock'))sound(1);
  if(kind==='portSale'&&s.portReport&&!modal){sound(4);portResults(s.portReport)}
 }
 save();render();checkResult()
}
function action(a,b){
 const i=Number(b);
 switch(a){
  case 'back':goBack();break;
  case 'studio':case 'close':leave();break;
  case 'build':case 'market':case 'games':if(!modal){page=a;render()}({build,market,games})[a]();break;
  case 'profile':profile();break;
  case 'profileSave':saveProfile(!!i);break;
  case 'sound':s.muted=!s.muted;save();render();if(!s.muted)sound(1);break;
  case 'menu':menu();break;
  case 'guide':guide();break;
  case 'goals':goals();break;
  case 'goal':commit(()=>changeGoal(i));break;
  case 'roles':roles();break;
  case 'roleSave':s.roles=editor;s.hard=+$('hard').value;s.clock=+$('clock').value;commit(null,'Team settings updated');break;
  case 'desk':if(s.t||s.bankrupt)leave();else if(s.p)task();else if(s.port)portOffers();else if(s.cash<E.base(s))jobs();else newProject();break;
  case 'new':newProject();break;
  case 'sequel':newProject(i);break;
  case 'genre':if(!draft.parent){const auto=!draft.title.trim()||draft.title===nextTitle(draft.genre);draft.genre=i;if(auto)draft.title=nextTitle(i);concept()}break;
  case 'budget':budget();break;
  case 'field':fieldTest();break;
  case 'trial':if(modal==='field'&&E.trial(s,i)){paused=false;delay=0;commit(null,['Instructions added','Operator orders secured','Cash kept'][i])}break;
  case 'benchWork':benchWork();break;
  case 'begin':commit(()=>{if(E.begin(s,draft))s.lastSale=null});break;
  case 'task':task();break;
  case 'work':work(i);break;
  case 'reuse':commit(()=>E.runTask(s,i,{reuse:true,interactive:true}));break;
  case 'delegate':commit(()=>E.runTask(s,i));break;
  case 'palette':choice.art=i;styles();break;
  case 'cue':choice.audio=i;sound(i);styles();break;
  case 'finishStyle':commit(()=>E.style(s,choice.art,choice.audio));break;
  case 'autoStyle':commit(()=>E.style(s,s.p.genre,s.p.audience));break;
  case 'fix':commit(()=>E.fix(s,i));break;
  case 'route':deal.route=b;deals();break;
  case 'batch':deal.qty=Math.min(E.cap(s),Math.max(1,deal.qty+i));deals();break;
  case 'price':deal.price=i;deals();break;
  case 'ship':commit(()=>E.launch(s,deal.route,deal.qty,deal.price));break;
  case 'autoShip':commit(autoShip);break;
  case 'file':projectFile();break;
  case 'report':report();break;
  case 'instant':report(i,true);break;
  case 'dismiss':commit(()=>s.report=null);break;
  case 'orders':orders();break;
  case 'clear':commit(()=>{if(E.restock(s,0,true))s.report=s.portReport=null});break;
  case 'restock':commit(()=>{if(E.restock(s,i))s.report=s.portReport=null});break;
  case 'buy':{
   const [k,area,names,,desc]=E.upgrades[i],n=E.upgradeCost(s,i);
   show('buy',names[s[k]],line(area,'Level '+(s[k]+1))+small(desc)+box(row('Current cash',money(s.cash))+row('Cost',money(n))+row('Remaining cash',money(s.cash-n)))+
   (s.cash-n<E.base(s)?small('This leaves you short of the next project deposit. You can take on contract work.'):small('Available as soon as you confirm.'))+
   btn((i===3?'Hire for ':'Buy for ')+money(n),'confirmBuy:'+i,'main')+flat('Back to upgrades','build'));break
  }
  case 'confirmBuy':if(!s.t&&!s.bankrupt&&modal==='buy')commit(()=>E.upgrade(s,i),'Studio upgraded');break;
  case 'jobs':jobs();break;
  case 'job':if(!s.bankrupt)commit(()=>{if(E.contract(s,!!i))s.report=null});break;
  case 'ledger':ledger();break;
  case 'loan':if(!s.bankrupt)commit(()=>E.loan(s));break;
  case 'recover':if(s.bankrupt)replaceSave(E.restart(s));break;
  case 'pause':if(s.t){paused=!paused;render()}break;
  case 'speed':if(s.t){s.speed=i;paused=false;save();render()}break;
  case 'skip':tick(true);break;
  default:if(!careerAction(a,b))saveAction(a,b);
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');
 if(!el||el.disabled||!el.isConnected||(panel.open&&!panel.contains(el)))return;
 const [a,b]=el.dataset.act.split(':');
 if(!['cue','sound','pause','speed'].includes(a))sound();
 action(a,b);checkResult()
});
let last=performance.now(),paint=0;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function loop(now){
 const elapsed=Math.min(500,now-last);last=now;
 if(!document.hidden){
  if(s.t&&!paused&&!E.trialDue(s)&&modal!=='benchWork'&&modal!=='field'){
   delay+=elapsed*s.speed*(modal?[0,.25,1][s.clock]:1);
   if(delay>=11000){delay-=11000;tick()}
  }
  if(!reduced.matches&&now-paint>=125&&!modal){scene();paint=now}
 }
 requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)save()});
document.addEventListener('DOMContentLoaded',()=>{save();render();checkResult();requestAnimationFrame(loop);prepareOffline()});
