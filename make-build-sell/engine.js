/* Make, Build, Sell. All money is integer dollars. Dates count days since Jan 1 1977.
   A production ticket advances only once, so resuming an interrupted shift is safe. */
globalThis.Sim=(()=>{
 const briefs=[
 {id:'shooter',title:'Ricochet',label:'Space shooter',features:['Bank shots','Rapid fire','Gravity wells'], pitch:['Double the score for each wall bounce.','Clear the screen with a burst of shots.','Curve shots around moving targets.'],fault:'The first shield stops direct shots without explaining the trick.',repair:'Repaint the shield and demonstrate a bank shot.',alarm:'The dive warning is buried by gunfire.',moment:'lining up a double bounce',hard:'group enemy movement'},
 {id:'racer',title:'Switchback',label:'Road racer',features:['Drift chains','Coastal cruise','Split tracks'],pitch:['Chain tight turns for a time bonus.','Learn the bends on a gentle seaside course.','Risk a narrow shortcut to steal the lead.'],fault:'The sharpest bend has no warning before the turn.',repair:'Add distance markers before the hairpin.',alarm:'The engine drowns out the skid warning.',moment:'slipping through the last hairpin',hard:'reuse roadside tiles'},
 {id:'puzzle',title:'Gem Vault',label:'Block puzzle',features:['Chain clears','Color match','Shifting gravity'],pitch:['Stack clears for a rising multiplier.','Connect gems by matching their colors.','Rotate the board to reveal new paths.'],fault:'Two gems look identical on darker screens.',repair:'Give each gem a different outline.',alarm:'Chain sounds smother the last-move warning.',moment:'setting up a three-step cascade',hard:'share tile patterns'}
 ];
 const issues=[
  [null,['It is hard to tell when the cannon will overheat.','Mark the danger zone on the heat gauge.'],['The first planet bends shots with no path indicator.','Draw a short preview of the curve.']],
  [null,['The first lane change comes without a clear signal.','Paint arrows before the parked van.'],['The shortcut looks like a dead end.','Add a sign at the first fork.']],
  [null,['Color pairs blur together on a dim screen.','Give each color a distinct shape.'],['Players miss the first gravity shift.','Show a direction arrow before the turn.']]
 ];
 function issue(p){return issues[p.genre][p.feature]||[briefs[p.genre].fault,briefs[p.genre].repair]}
 const target=['Score chasers','Families','Enthusiasts'];
 const roles=['Design','Programming','Art','Sound','Testing','Business'];
 const ambitions=[{name:'Breakout hit',goal:500,desc:'Win 500 fans',unit:'fans'},{name:'Independent',goal:8500,desc:'Hold $8,500 after debt',unit:'cash'},{name:'Arcade legend',goal:4,desc:'Ship four games rated 8+',unit:'hits'}];
 const upgrades=[
 ['bench','Workbench',['Layout tools','Drafting table'],[480,940],'Cut two days from future projects per level and boost design quality.'],
 ['lab','Test lab',['Spare monitor','Test station'],[460,900],'Improve engineering quality. The first level catches audio issues. The second also fixes readability.'],
 ['line','Assembly',['Parts station','Assembly line'],[600,1450],'Cut unit cost by $55 and add room for two more cabinets per level.'],
 ['staff','Crew',['Designer','Engineer','Producer'],[520,750,1050],'Hire in order. Each employee costs $2 a day and improves their specialty.']
 ];
 const limit=(x,a=0,b=100)=>Math.max(a,Math.min(x,b));
 const roll=(z)=>{let x=Math.sin(z*123.4567+3.21)*45255.69;return x-Math.floor(x)};
 const extensions=()=>({studio:false,kit:0,ports:[],port:null,portReport:null});
 const migrate=s=>s.studio===undefined?Object.assign(s,extensions()):s;
 const fresh=(seed=77)=>({v:1,...extensions(),seed:Math.floor(seed),name:'Bolt Arcade',owner:'Alex',started:false,day:0,cash:2400,fans:0,debt:0,bench:0,lab:0,line:0,staff:0,goal:0,met:false,marks:[],roles:[100,100,50,50,50,100],hard:1,speed:1,clock:0,muted:false,books:[],library:[],skills:{},p:null,t:null,bankrupt:false,job:0,report:null,badge:null,lastSale:null});
 const date=s=>new Date(Date.UTC(1977,0,1+s.day)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const cost=s=>5+2*s.staff+(s.debt?3:0)+(s.studio?5:0);
 const unit=s=>450-55*s.line, cap=s=>2+s.line*2;
 function market(s){
  const turn=Math.floor(s.day/45),hot=turn%3;
  return {hot,turn,days:(turn+1)*45-s.day,rival:['Comet Works','Ribbon Soft','Apex Games'][turn%3],rivalGenre:(turn+1)%3,
  headline:['Space shooters fill the arcades','Drivers want a new time to beat','Puzzle cabinets are drawing crowds'][hot]};
 }
 const overdraft=180;
 function check(s){
  if(s.cash < -overdraft){s.bankrupt=true;s.t=null;return}
  const n=progress(s);
  if(n>=ambitions[s.goal].goal&&!s.met){s.met=true;s.badge=ambitions[s.goal].name}
  for(const [text,v] of [['First release',s.library.length],['100 fans',s.fans>=100],['Staff of two',s.staff],['In production',s.line],['Four titles',s.library.length>=4],['Licensed hit',s.library.some(x=>x.route==='license'&&x.rating>=8)],['Five figures',s.cash-s.debt>=10000],['A perfect 10',s.library.some(x=>x.rating>=10)],['First studio',s.studio],['On the living room TV',s.ports?.length],['Two platforms',s.ports?.some(x=>x.platform===0)&&s.ports.some(x=>x.platform===1)],['1,000 cartridges',s.ports?.reduce((n,x)=>n+x.sold,0)>=1000]]){
    if(v&&!s.marks.includes(text))s.marks.push(text)
  }
 }
 function progress(s){return [s.fans,Math.max(0,s.cash-s.debt),s.library.filter(x=>x.rating>=8).length][s.goal]}
 function pay(s,n,why){s.cash+=n;s.books.unshift({why,n,day:s.day,bal:s.cash});s.books=s.books.slice(0,60)}
 function job(s,title,total,next,extra={}){s.t={title,total,days:total,next,...extra}}
 function base(s,board=0){return 1050-40*Math.min(3,s.library.length)+(board===1?120:0)}
 function begin(s,b){
  const board=b.board??0, deposit=base(s,board);
  if(s.p||s.port||s.t||s.cash<deposit||s.bankrupt||![0,1].includes(board))return false;
  let m=market(s);
  s.p={...b,board,no:s.library.length+1,seed:s.seed+103*s.library.length+9*s.day,start:s.day,stage:'design',briefMarket:m.hot,expense:deposit,steps:[],scores:[],records:[],art:0,audio:0,fix:-1};
  pay(s,-deposit,'Development · '+b.title);s.report=null;s.portReport=null;return true
 }
 function delegated(s,i){let p=s.p,skill=(i===0&&s.staff>=1||i===1&&s.staff>=2||i>=2&&s.staff>=3)?11:0;return limit((i?59:63)+skill+Math.min(14,s.library.length*3)+Math.floor(roll(p.seed+7*i)*17),0,94)}
 const skillKey=(s,i)=>briefs[s.p.genre].id+'-'+i;
 function memory(s,i){
  const key=skillKey(s,i);
  const exact=s.skills[key+'-'+s.p.feature],general=s.skills[key];
  return !exact||general?.quality>exact.quality?general:exact
 }
 function learn(s,i,result){
  const k=skillKey(s,i)+'-'+s.p.feature,v=s.skills[k];
  if(!v||result.quality>v.quality)s.skills[k]={quality:result.quality,technique:result.technique,mastered:result.quality===100}
 }
 function timeForBench(s){
  return !!s.p&&!!s.t&&s.p.rebate===undefined&&!trialDue(s)&&['tech','style','testing'].includes(s.t.next)
 }
 function benchWork(s,quality){
  if(!timeForBench(s)||!Number.isInteger(quality)||quality<1||quality>100)return false;
  const p=s.p;
  p.rebate=Math.floor(quality*1.6);p.expense-=p.rebate;
  pay(s,p.rebate,'Supplier rebate · '+p.title);check(s);return true
 }
 function trialDue(s){return !!s.t&&s.t.stop===s.t.days}
 function trial(s,id){
  const p=s.p,t=s.t;
  if(!p||p.trial!==undefined||!t||t.next!=='style'||t.stop===undefined||![0,1,2].includes(id))return false;
  const outlay=[45,75,0][id];
  if(outlay>s.cash&&outlay>0)return false;
  if(outlay){pay(s,-outlay,['Instruction strip','Operator demo'][id]);p.expense+=outlay}
  p.trial=id;delete t.stop;return true
 }
 function runTask(s,i,result){
  let p=s.p;if(!p||s.t||p.stage!==['design','tech'][i])return false;
  let k=skillKey(s,i), memo=memory(s,i),q=result?.quality??delegated(s,i),uses=result?.reuse&&memo;
  if(uses)q=memo.quality;
  q=limit(Math.round(q));
  const label=uses?memo.technique:result?.technique||[target[p.audience]+' introduction','Shared hardware routines'][i];
  const authored=result?.authored===true,mastered=uses?!!memo.mastered:authored&&q===100;
  if(authored)learn(s,i,{quality:q,technique:label});
  else if(!uses&&!authored&&(!s.skills[k]||q>s.skills[k].quality))s.skills[k]={quality:q,technique:label};
  if(mastered)p[i?'codeMaster':'designMaster']=true;
  if(authored||uses&&result.interactive)p.handsOn=true;
  const duration=(i?9:7)-(i?0:s.bench*2)-(uses||mastered?2:0);
  p.scores[i]=limit(q+(i?s.lab:s.bench)*4+(i===1&&p.board===1?5:0));p.steps.push((uses?'Reused':result?'Made':'Delegated')+' · '+label);
  p.records.push(result?.detail||label);
  job(s,i?'Programming the board':'Mapping the opening',duration,i?'style':'tech');
  if(i&&p.handsOn&&s.roles[4]>((p.no-1)*37+44)%100)s.t.stop=Math.floor(duration/2);
  return true
 }
 function style(s,art,audio){
  if(!s.p||s.t||s.p.stage!=='style')return false;
  let p=s.p;p.art=art;p.audio=audio;
  p.scores[2]=limit(67+(art===p.genre?13:4)+(art===p.audience?7:0)+s.bench*3+Math.floor(roll(p.seed+13)*11));
  p.scores[3]=limit(68+(audio===p.audience?14:4)+s.lab*4+Math.floor(roll(p.seed+15)*14));
  p.steps.push(['Neon','Orchard','Voltage'][art]+' art · '+['Pulse','Chime','Crunch'][audio]+' sound');
  job(s,'Drawing the marquee',6,'testing');return true
 }
 function fix(s,id){
  const p=s.p;if(!p||s.t||p.stage!=='testing')return false;
  if(id===-1)id=p.scores[1]<70?1:s.lab<2&&p.trial!==0?0:p.scores[1]<82?1:3;
  let price=[80,100,65,0][id];
  pay(s,-price,['Readability pass','Board optimization','Audio mix','Test sign-off'][id]);p.expense+=price;
  p.fix=id;p.steps.push(['Visual tutorial','Optimized timing','Remixed alerts','Launch build'][id]);
  job(s,'Testing the cabinet',id===3?1:4,'deal');check(s);return true
 }
 function assess(s,p){
  const b=briefs[p.genre],aligned=p.feature===p.audience;
  const [d,t,a,u]=p.scores;
  const clear=p.trial===0||p.fix===0||s.lab===2, stable=p.fix===1||t>=82, audible=p.fix===2||s.lab>0||p.audio===p.audience;
  const fatigue=s.library[0]?.genre===p.genre&&s.library[0]?.feature===p.feature&&!p.parent;
  const mod=(aligned?5:-3)-(fatigue?9:0)+(p.parent?2:0);
  const finish=.875+.02*(s.bench+s.lab);
  const grade=x=>Math.round(limit((x+mod)*finish,18,100))/10;
  const rev=[
    ['Coin Journal',grade(.64*d+.18*t+.18*a+(aligned?3:0)+(p.designMaster?4:0)),d<60?'The big trick arrives before the basics make sense.':fatigue?'This feels an awful lot like the last release.':(aligned?'A perfect fit for '+target[p.audience].toLowerCase()+'. ':'A tough sell to '+target[p.audience].toLowerCase()+'. ')+'The '+b.features[p.feature].toLowerCase()+' mechanic gives each round its own rhythm.'],
    ['Arcade Desk',grade(.4*d+.4*t+.2*a+(clear?6:-9)+(stable?2:-9)+(p.codeMaster?6:0)),(p.trial===0?'The instruction strip makes the opening clear.':clear?'Newcomers can read the first challenge immediately.':issue(p)[0])+(p.codeMaster?' The '+b.features[p.feature].toLowerCase()+' routine holds up under pressure.':stable?' The controls stay sharp.':' Crowded stages start to drag.')],
    ['Sound Circuit',grade(.44*a+.42*u+.14*t+(audible?4:-9)),(audible?'Warnings cut cleanly through the action.':b.alarm)+(a>82?' The marquee deserves a second look.':' The cabinet could use a bolder identity.')]
  ];
  let rating=Math.round(rev.reduce((sum,r)=>sum+r[1],0)/3*10)/10;
  return {rating,rev,clear,stable,audible,fatigue,aligned};
 }
 function forecast(s,p,price=900){
  const {rating,fatigue,aligned}=assess(s,p),m=market(s);
  const demand=Math.max(.15,(rating-5.5)*1.35+(m.hot===p.genre?.85:0)-(m.rivalGenre===p.genre?.5:0)+Math.log(1+s.fans/90)*1.6+(p.parent?.6:0)+(aligned?.2:0)-(fatigue?.45:0));
  const predicted=demand*Math.pow(900/price,2.7);
  const reach=roll(p.seed+19),sales= Math.max(0,Math.round(predicted*(.64+reach*.72)));
  const extra=p.trial===1?(p.codeMaster?2:1):0;
  return {lo:Math.floor(predicted*.64)+extra,hi:Math.ceil(predicted*1.36)+extra,sales:sales+extra};
 }
 function terms(s){return {up:450+Math.min(1500,Math.floor(s.fans*.8)),royalty:100+(s.staff>=3?40:0)}}
 function launch(s,route,num,price){
  const p=s.p;if(!p||s.t||p.stage!=='deal')return false;
  const lic=route==='license';
  if(!lic&&(route!=='make'||!Number.isInteger(num)||num>cap(s)||num<1||num*unit(s)>s.cash||![700,900,1100].includes(price)))return false;
  Object.assign(p,assess(s,p),{route,qty:lic?0:num,price:lic?900:price,unit:unit(s),market:market(s),...terms(s)});
  p.demand=forecast(s,p,p.price).sales;
  if(lic)pay(s,p.up,'License fee · '+p.title);else pay(s,-num*p.unit,'Parts · '+p.title);
  job(s,lic?'Signing the license':'Shipping cabinets',4,'sales');return true;
 }
 function sell(s){
  let p=s.p,lic=p.route==='license';
  p.sold=lic?p.demand:Math.min(p.qty,p.demand);p.stock=lic?0:p.qty-p.sold;p.backlog=lic?0:p.demand-p.sold;
  p.receipts=lic?p.sold*p.royalty+p.up:p.sold*p.price;
  p.fans=Math.max(0,Math.round((p.rating-3)*p.sold*4));s.fans+=p.fans;
  pay(s,lic?p.receipts-p.up:p.receipts,(lic?'Royalties':'Shipments')+' · '+p.title);
  p.end=s.day;p.net=p.receipts-p.expense-p.unit*p.qty;p.stage='released';s.library.unshift(p);s.report=p.no;s.p=null;
 }
 function restock(s,num,clearance=false){
  let p=s.library[0];if(!p||s.t||s.p||s.port||s.bankrupt||p.route!=='make')return false;
  if(clearance){
    if(!p.stock)return false;
    const n=p.stock,inc=n*Math.floor(p.unit*.7);pay(s,inc,'Clearance · '+p.title);p.stock=0;p.sold+=n;p.receipts+=inc;p.net+=inc;return true;
  }
  if(!Number.isInteger(num)||num<1||num>Math.min(cap(s),p.backlog)||s.cash<num*unit(s))return false;
  pay(s,-num*unit(s),'Extra parts · '+p.title);job(s,'Filling orders',3,'restock',{num,spent:num*unit(s)});return true
 }
 function advance(s,n=1){
  let t=s.t;if(!t||s.bankrupt)return;
  const daily=cost(s);
  if(s.cash < -overdraft){check(s);return}
  n=Math.min(Math.floor(n),t.days-(t.stop||0),Math.floor((s.cash+overdraft)/daily)+1);
  if(!(n>0))return;
  t.days-=n;s.day+=n;
  let v=n*daily;pay(s,-v,'Overhead · '+n+'d');if(s.p)s.p.expense+=v;if(s.port)s.port.expense+=v;
  if(s.cash < -overdraft){check(s);return}
  if(!t.days){
    s.t=null;
    if(t.next==='portDeal'||t.next==='portSale')globalThis.Home.finish(s,t.next);
    else if(t.next==='sales')sell(s);
    else if(t.next==='job'){s.job++;pay(s,t.reward,'Contract paid');s.lastSale='Contract complete. You collected $'+t.reward+'.'}
    else if(t.next==='restock'){
      let p=s.library[0],n=t.num,inc=n*p.price;p.qty+=n;p.sold+=n;p.backlog-=n;p.receipts+=inc;p.net+=inc-t.spent-3*cost(s);p.expense+=3*cost(s);
      let earned=Math.round(n*p.rating*2);p.fans+=earned;s.fans+=earned;pay(s,inc,'Backorders · '+p.title);s.lastSale=n+' more shipped. $'+inc+' collected.'
    }else s.p.stage=t.next
  }
  check(s)
 }
 function contract(s,long=false){if(s.t||s.p||s.port||s.bankrupt)return false;s.portReport=null;job(s,long?'Wiring the arcade':'Repairing a cabinet',long?16:6,'job',{reward:long?610:260});return true}
 function upgradeCost(s,i){let [k,,names,prices]=upgrades[i];return prices[s[k]]??0}
 function upgrade(s,i){
  let a=upgrades[i],price=upgradeCost(s,i);if(!price||s.cash<price||s.t||s.port||s.bankrupt)return false;
  let name=a[2][s[a[0]]];pay(s,-price,name);s[a[0]]++;check(s);return true
 }
 function loan(s){if(s.t||s.bankrupt||s.debt&&s.cash<900)return false;let amt=s.debt?-900:900;pay(s,amt,s.debt?'Repaid loan':'Bridge loan');s.debt+=amt;check(s);return true}
 function restart(s){
  const a=fresh(s.seed+1);
  if(s.bankrupt)Object.assign(a,{started:true,name:s.name,owner:s.owner,day:s.day+30,roles:s.roles,goal:s.goal,hard:s.hard,muted:s.muted,skills:s.skills,job:s.job,lastSale:'A new garage. You kept your techniques and lost the previous company.'});
  return a
 }
 return {briefs,issue,target,roles,ambitions,upgrades,fresh,migrate,date,cost,unit,cap,market,check,progress,pay,base,begin,delegated,skillKey,memory,timeForBench,benchWork,trialDue,trial,runTask,style,fix,assess,forecast,terms,launch,restock,advance,contract,upgradeCost,upgrade,loan,restart}
})();
