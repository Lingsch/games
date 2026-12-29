/* Home releases share their arcade source, never its inventory or sales.
   Costs are debited when work is booked. Only the clock can settle a run. */
globalThis.Home=(()=>{
 'use strict';
 const E=globalThis.Sim;
 const moveCost=1800,kits=[850,1350],systems=['Ember 8','Vista 16'],editions=['Score attack','Family night','Challenge pack'];
 const formats=['Keep the coin-op pace and add local high scores.','Add practice rounds, extra lives and easier restarts.','Build tougher variations and hidden bonus stages.'];
 const prices=[20,25,30],runs=[60,120,200],deals=['Orchid Press','Summit exclusive','Self-publish'];
 const roll=z=>{const a=Math.sin(z*.749+37.6)*37107.31;return a-Math.floor(a)};
 const source=(s,no)=>s.library[s.library.length-no];
 const free=s=>!s.p&&!s.t&&!s.port&&!s.bankrupt;
 function move(s){
  if(!free(s)||s.studio||s.library.length<2||s.cash<moveCost)return false;
  E.pay(s,-moveCost,'Brick loft · moving costs');s.studio=true;s.report=null;
  s.lastSale='Welcome to the loft. Pick an arcade game to bring home.';E.check(s);return true
 }
 function upgrade(s){
  const price=kits[s.kit];
  if(!free(s)||!s.studio||!price||s.cash<price)return false;
  E.pay(s,-price,['Adapter kit','Cartridge press'][s.kit++]);E.check(s);return true
 }
 function locked(s,no,platform){
  if(!s.studio||!Number.isInteger(no)||!source(s,no)||![0,1].includes(platform))return 'Unavailable';
  const existing=s.ports.filter(p=>p.source===no);
  if(existing.some(p=>p.platform===platform))return 'Released';
  if(existing.some(p=>p.route===1))return 'Exclusive';
  if(platform===1&&!s.kit)return 'Needs adapter kit';
  return ''
 }
 function platformFit(platform,edition){return [1,2][platform]===edition?1:edition===0?0:-1}
 function fit(g,platform,edition){
  return (g.audience===edition?2:0)+(g.feature===edition?1:0)+platformFit(platform,edition)+(edition===1&&!g.clear?1:0)
 }
 function recommended(g,k){
  return [0,1,2].sort((a,b)=>fit(g,k,b)-fit(g,k,a))[0]
 }
 function quote(s,platform,edition){
  const fee=370+platform*130+[0,65,110][edition]-s.kit*35;
  const days=9+platform*2+edition-s.kit*2;
  return {days,fee,cost:fee+E.cost(s)*days}
 }
 function seed(s,no,k){return s.seed+no*199+k*31+s.ports.length*7}
 function manual(s,i){return s.roles[i]>(s.ports.length*37+i*11)%100}
 function start(s,no,k,edition,result){
  if(!free(s)||locked(s,no,k)||![0,1,2].includes(edition))return false;
  const {days,fee,cost}=quote(s,k,edition);
  if(s.cash<fee||s.cash-cost< -180)return false;
  const id=seed(s,no,k),g=source(s,no);
  if(result&&(!Number.isInteger(result.quality)||result.quality<0||result.quality>100||
    ![result.technique,result.detail].every(x=>typeof x==='string'&&x.trim()&&x.length<250)))return false;
  const quality=result?.quality??Math.min(100,66+(s.staff>=2?12:0)+s.kit*5+Math.min(9,s.ports.length*3)+Math.floor(roll(id)*19));
  const technique=result?.technique||'Crew layout',detail=result?.detail||'The team adapted the cabinet controls to the home pad.';
  s.port={no:s.ports.length+1,source:no,platform:k,edition,quality,technique,detail,seed:id,
   stage:'adapt',start:s.day,expense:fee,days,fee,delegated:!result};
  E.pay(s,-fee,'Port · '+g.title);s.t={days,total:days,title:'Adapting for '+systems[k],next:'portDeal'};
  s.lastSale=s.portReport=s.report=null;return true
 }
 function review(g,p){
  const q=p.quality,ed=p.edition,match=fit(g,p.platform,ed),b=E.briefs[g.genre],feature=b.features[g.feature].toLowerCase();
  const score=n=>Math.max(1,Math.min(10,Math.round(n*10)/10));
  const rev=[
    ['Pad & Pixel',score(.34*g.rating+.066*q+(g.stable?.25:0)),(q>=90?'The pad feels as natural as the stick.':q>=72?'The layout works, but quick combinations take practice.':'Awkward inputs keep breaking the rhythm.')+' '+(g.stable?'The arcade timing carries over.':'The cabinet’s slowdown followed it home.')],
    ['Living Room',score(.74*g.rating+1.05+.49*match+(ed===1||g.clear?.35:-.5)),
      (ed===1&&!g.clear?'Practice finally explains '+feature+'. ':g.audience===ed?'Fans of '+feature+' will feel at home. ':'Veterans might miss the old rhythm. ')+
      (platformFit(p.platform,ed)<0?'A tough fit for this console’s audience.':['Chasing a best score keeps the pad moving.','Extra lives make it easy to share the TV.','The bonus stages reward obsessive play.'][ed])]
  ];
  return {rev,rating:score((rev[0][1]+rev[1][1])/2)}
 }
 // Publishers pay a fee on signing, then per-copy royalties. Direct runs
 // liquidate leftovers for $2 each so the full expense is accounted for.
 function terms(s,p,route,price=25,qty=120){
  if(!p||p.stage!=='deal'||![0,1,2].includes(route))return null;
  if(route===1&&s.ports.some(x=>x.source===p.source))return null;
  const g=source(s,p.source),k=p.platform,own=route===2;
  if(own&&(!runs.includes(qty)||!prices.includes(price)))return null;
  if(!own){qty=0;price=25}
  const unit=7+k*2-(s.kit===2?2:0),fee=[210,720,0][route]+(own?0:Math.min(350,Math.floor(g.sold*12)));
  const royalty=own?0:[6,3][route]+(s.staff>=3?1:0);
  const appeal=Math.max(12,(p.rating-4)*26+Math.min(60,g.sold*2)+Math.min(64,Math.sqrt(s.fans)*1.65));
  const est=appeal*(1+.12*platformFit(k,p.edition))*(k?.92:1)*[1.06,1.25,.84][route]*Math.pow(25/price,1.9);
  const lo=Math.floor(est*.7),hi=Math.ceil(est*1.3),days=4,spent=unit*qty;
  const net=n=>fee+(own?Math.min(n,qty)*price+Math.max(0,qty-n)*2:n*royalty)-spent-p.expense-days*E.cost(s);
  return {route,feeOnSigning:fee,royalty,price,qty,unit,spent,days,lo,hi,low:net(lo),high:net(hi),
   beforeSale:s.cash+fee-spent-E.cost(s)*days,can:(!own||s.cash>=spent)&&s.cash+fee-spent-E.cost(s)*days>=-180}
 }
 function auto(s){
  const p=s.port;
  // Keep the second platform open. Risk a print run only with ample reserves.
  const safe=terms(s,p,0);
  if(!safe)return null;
  const options=prices.flatMap(price=>runs.map(qty=>terms(s,p,2,price,qty)))
   .filter(o=>o.can&&o.beforeSale>=E.base(s)&&o.low>safe.low);
  return options.sort((a,b)=>b.low-a.low)[0]||safe
 }
 function launch(s,route,price,qty){
  if(s.p||s.t||s.bankrupt)return false;
  const p=s.port,o=terms(s,p,route,price,qty);
  if(!o?.can)return false;
  const {days,low,high,can,beforeSale,...booking}=o;
  Object.assign(p,booking,{stage:'shipping',demand:Math.round(o.lo+(o.hi-o.lo)*roll(p.seed+13))});
  if(o.spent)E.pay(s,-o.spent,'Cartridge run · '+systems[p.platform]);
  else E.pay(s,o.feeOnSigning,'Signing fee · '+deals[route]);
  s.t={days,total:days,title:'Shipping cartridges',next:'portSale'};return true
 }
 function finish(s,next){
  const p=s.port;if(!p||s.t||s.bankrupt)return;
  if(next==='portDeal'&&p.stage==='adapt'){
   p.stage='deal';Object.assign(p,review(source(s,p.source),p));return
  }
  if(next!=='portSale'||p.stage!=='shipping')return;
  const own=p.route===2;
  p.sold=own?Math.min(p.demand,p.qty):p.demand;
  p.clearance=own?(p.qty-p.sold)*2:0;
  p.receipts=own?p.sold*p.price+p.clearance:p.feeOnSigning+p.royalty*p.sold;
  p.net=p.receipts-p.spent-p.expense;
  p.fans=Math.max(0,Math.round((p.rating-3)*p.sold*.18));s.fans+=p.fans;
  E.pay(s,p.receipts-p.feeOnSigning,(own?'Home sales':'Home royalties')+' · '+source(s,p.source).title);
  p.end=s.day;p.stage='released';s.ports.unshift(p);s.portReport=p.no;s.port=null;
 }
 return {moveCost,kits,systems,editions,formats,prices,runs,deals,free,source,move,upgrade,locked,fit,recommended,quote,seed,manual,start,terms,auto,launch,finish};
})();
