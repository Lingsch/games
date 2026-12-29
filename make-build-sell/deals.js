'use strict';
// The forecast is public. Actual orders are revealed only after shipping.
function offer(route,qty,price){
 const lic=route==='license',fee=E.terms(s),unit=E.unit(s),overhead=4*E.cost(s);
 const {lo,hi}=E.forecast(s,s.p,lic?900:price);
 const parts=lic?0:qty*unit;
 const first=s.cash-parts+(lic?fee.up:0),floor=first-overhead;
 const cash=n=>floor+(lic?n*fee.royalty:Math.min(qty,n)*price);
 const cost=s.p.expense+overhead;
 let need=Math.max(0,Math.ceil((cost-(lic?fee.up:0)+parts)/(lic?fee.royalty:price)));
 if(!lic&&need>qty){
  // Additional batches incur both parts and three more days of staff costs.
  let gap=cost-qty*(price-unit);
  const margin=price-unit,cap=E.cap(s),fee=3*E.cost(s),batch=cap*margin-fee;
  const full=Math.ceil(gap/batch)-1;
  need=qty+full*cap+Math.ceil((gap-full*batch+fee)/margin)
 }
 return {route,qty,price,parts,first,floor,lo,hi,low:cash(lo),high:cash(hi),need}
}
function deals(){
 if(!s.p||s.t||s.bankrupt||s.p.stage!=='deal')return;
 const {price,qty}=deal,lic=deal.route==='license',unit=E.unit(s),cap=E.cap(s),fee=E.terms(s);
 const make=offer('make',qty,price),license=offer('license',0,900),pick=lic?license:make;
 const range=(a,b,format=x=>x)=>format(a)+(a===b?'':'–'+format(b));
 const cashRange=x=>x.first<0&&x.route==='make'?'Short '+money(-x.first):range(x.low,x.high,money);
 const affordable=lic||make.parts<=s.cash;
 const returnTo=modal==='deal'?body.scrollTop:0;
 const controls=lic?
  box(row('Fee paid today',money(fee.up),'good')+row('Royalty per sale',money(fee.royalty))+
    small('The partner sets a $900 price and fills every order. You pay no parts costs.')):
  line('Price per cabinet','Parts '+money(unit))+
  three([700,900,1100],n=>btn(money(n),'price:'+n,n===price?'sel':''))+
  small(price===700?'A low price attracts more arcades. Plan for extra orders.':price===900?'A middle price balances volume and margin.':'More profit per cabinet, but fewer arcades will order.')+
  '<div class="row">'+btn('− 1','batch:-1','slim',qty<=1)+'<b>Build '+qty+' of '+cap+'</b>'+btn('+ 1','batch:1','slim',qty>=cap)+'</div>';
 const extra=!lic&&pick.need>qty;
 const recovery=pick.need===0?'The license fee covers the project.':
  'Break even on the whole project at <b>'+pick.need+' sale'+(pick.need===1?'':'s')+'</b>'+
  (extra?', including '+(pick.need-qty)+' from later batches at current costs.':'.');
 const warning=!affordable?'You need '+money(-make.first)+' more for parts. Reduce the batch or license the game.':
  pick.floor< -180?'This deal would exceed your $180 credit limit before payment. Choose a smaller batch or license the game.':'';
 show('deal','Distribution',line('Cash '+money(s.cash),'4 days · '+money(4*E.cost(s)))+
  two(btn('Manufacture','route:make',lic?'slim':'sel slim'),btn('License','route:license',lic?'sel slim':'slim'))+
  controls+
  (s.p.trial===1?small('Includes '+(s.p.codeMaster?'two guaranteed demo orders.':'one guaranteed demo order.')):'')+
  box(row('Expected orders',range(pick.lo,pick.hi))+
   (lic?'':row('Parts due now',money(make.parts)))+
   row('Cash before sales',money(pick.floor),pick.floor<0?'bad':'')+small(recovery))+
  box(line('Cash after launch')+row('Build '+qty+' at '+money(price),cashRange(make),lic?'':'good')+
   row('License',cashRange(license),lic?'good':'')+
   small('Estimates include four days of overhead. You can fill extra orders before your next project.'))+
  (warning?'<p class="bad">'+warning+'</p>':'')+
  btn(lic?'Sign the license':'Build '+qty+' for '+money(make.parts),'ship','main',!!warning)+
  flat('Delegate distribution','autoShip')+
  small('Your producer compares prices, batches and licensing to maximize expected cash at launch.')+
  (warning?flat('View finances','ledger'):''));
 body.scrollTop=returnTo
}
function autoShip(){
 if(!s.p||s.t||s.bankrupt||s.p.stage!=='deal')return false;
 let best=offer('license',0,900);
 for(const price of [700,900,1100]){
  for(let n=1;n<=E.cap(s);n++){
   const x=offer('make',n,price);
   if(x.floor>=0&&x.low+x.high>best.low+best.high)best=x
  }
 }
 return E.launch(s,best.route,best.qty,best.price)
}
function outlook(g){
 if(g.route==='license')return 'Partner sales earned '+money(g.up)+' up front and '+money(g.sold*g.royalty)+' in royalties.';
 if(g.backlog)return g.backlog+' more orders. Fill them before the next arcade project.';
 if(g.stock)return g.stock+' left in stock. Clear them before the next arcade project.';
 if(g.sold>g.demand)return 'You cleared the unsold stock. The full batch is accounted for.';
 return 'Every cabinet sold. All orders are filled.'
}
function report(no=0,instant=false){
 const g=no?s.library.find(x=>x.no===no):s.library[0];
 if(!g)return;
 const current=g===s.library[0]&&Home.free(s),lic=g.route==='license';
 const open=current&&(g.stock||g.backlog),cleared=lic?0:Math.max(0,g.sold-g.demand);
 const headline=lic?'Licensed':'Manufactured';
 const mood=g.aligned?' liked the signature mechanic.':' wanted a different mechanic.';
 const market=g.market.hot===g.genre?'Market buzz helped demand.':g.market.rivalGenre===g.genre?'Another studio split the audience.':'';
 const history=!current&&(g.stock||g.backlog)?(g===s.library[0]&&!s.p&&(s.t||s.port)?'Orders are on hold during this shift.':'The order window has closed.'):outlook(g);
 show('report',g.title,hero(g,headline+' · Release '+g.no)+'<div id="critics" aria-live="polite"></div><div id="totals"></div>');
 const critics=$('critics'),totals=$('totals');
 let i=0;
 function finish(){
  clearInterval(reveal);
  totals.innerHTML=box(line('Press average','+'+g.fans+' fans')+'<h1>'+g.rating.toFixed(1)+' / 10</h1>'+
   row('Orders',g.demand)+
   (lic?row('Partner sales',g.sold)+row('License fee',money(g.up))+row('Royalties',money(g.sold*g.royalty)):
    row('Built',g.qty)+row('Sold at '+money(g.price),g.sold-cleared)+(cleared?row('Cleared at '+money(Math.floor(g.unit*.7)),cleared):'')+
    row('Stock remaining',g.stock)+row('Unfilled orders',g.backlog))+
   row('Total receipts',money(g.receipts),'good')+
   (g.rebate?row('Supplier rebate applied',money(g.rebate),'good'):'')+
   row('Development & overhead',money(g.expense))+
   (lic?'':row('Manufacturing',money(g.receipts-g.net-g.expense)))+
   row('Project cash result',money(g.net),g.net<0?'bad':'good')+small(history),g.net>=0?'positive':'')+
   '<div style="display:grid;gap:12px;margin-top:14px">'+
   (open?btn(g.stock?'Clear stock':'Fill '+g.backlog+' orders','orders','main'):'')+
   (g.designMaster||g.codeMaster?box(line('Workshop impact')+small((g.designMaster?'Perfect opening. The design critic rewarded your pacing. ':'')+(g.codeMaster?'Every rule passed. Arcade Desk rewarded your code. ':''))):'')+
   (g.trial===1?small('The operator demo added '+(g.codeMaster?'two guaranteed orders.':'one guaranteed order.')):'')+
   title('Audience report')+small(esc(E.target[g.audience])+mood+' '+
    (g.fatigue?'Your last game felt too similar. ':'')+
    (g.clear?'The opening made the rules clear. ':'New players missed the first lesson. ')+market)+
   (current?careerButton():'')+(current?btn('Return to studio','dismiss',open?'':'main'):btn('Back to catalog','games'))+'</div>'
 }
 function one(){
  const [name,score,quote]=g.rev[i++];
  critics.insertAdjacentHTML('beforeend','<div class="critic">'+row('<b>'+esc(name)+'</b>','<span class="score">'+score.toFixed(1)+'</span>')+small('“'+esc(quote)+'”')+'</div>');
  if(!instant)sound(1);
  if(i===g.rev.length)finish()
 }
 if(instant){while(i<g.rev.length)one()}
 else{
  totals.innerHTML=flat('Show all reviews','instant:'+g.no);
  one();reveal=setInterval(one,700)
 }
}
function orders(){
 const g=s.library[0];
 if(!g||!Home.free(s)||g.route!=='make')return;
 if(g.stock){
  const each=Math.floor(g.unit*.7),take=each*g.stock;
  show('orders','Clear stock',mini(g,g.stock+' unsold · '+money(g.unit)+' original parts cost each')+
   small('A reseller offers 70% of the parts cost for all unsold cabinets. The offer expires when your next project starts.')+
   box(row('Price per cabinet',money(each))+row('Cash back',money(take),'good')+row('New cash balance',money(s.cash+take))+row('Revised project result',money(g.net+take)))+
   btn('Clear stock for '+money(take),'clear','main')+flat('View release report','report'));
  return
 }
 const max=Math.min(E.cap(s),g.backlog),unit=E.unit(s),charge=3*E.cost(s);
 if(!max)return report();
 show('orders','Fill extra orders',mini(g,g.backlog+' orders at '+money(g.price)+' per cabinet')+
  box(row('Cash available',money(s.cash))+row('Parts per cabinet',money(unit))+row('3 days of overhead',money(charge)))+
  small('Buy parts now and collect payment in three days. You can repeat batches until the next arcade project starts. Unfilled orders then expire.')+
  Array.from({length:max},(_,i)=>{
   const n=i+1,parts=unit*n,net=g.price*n-parts-charge;
   return btn('Ship '+n+' · Pay '+money(parts)+' · Net +'+money(net),'restock:'+n,'',parts>s.cash)
  }).join('')+
  (s.cash<unit?'<p class="bad">You need '+money(unit-s.cash)+' more for one cabinet. A contract or loan could cover it.</p>':'')+
  flat('View finances','ledger')+flat('View release report','report'))
}
