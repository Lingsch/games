'use strict';
// The unconfirmed print settings stay local to the offer screen. Requote at signing.
let portSelection;
function portOffers(route=0,price=25,qty=120){
 const p=s.port;
 if(s.p||s.t||s.bankrupt||p?.stage!=='deal')return;
 const g=Home.source(s,p.source),other=Home.systems[1-p.platform];
 const offers=Home.deals.map((_,i)=>Home.terms(s,p,i,price,qty));
 const pick=offers[route],auto=Home.auto(s),own=route===2;
 if(!pick)return;
 portSelection={p,route,price,qty};
 const scroll=modal==='portOffers'?body.scrollTop:0;
 function card(o,i){
  const label=Home.deals[i];
  if(!o)return button(row(label,'Unavailable')+small('Already on '+other+'. Summit needs exclusive rights.'),'portOffer:'+i,'choice offer',true);
  const range=money(o.low)+(o.high===o.low?'':' to '+money(o.high));
  const terms=i===2?money(o.unit)+' per copy · Keep the sale price':
   money(o.feeOnSigning)+' now + '+money(o.royalty)+' per sale';
  return button(row('<b>'+(route===i?'✓ ':'')+label+'</b>',range,o.low>=0?'good':o.high<0?'bad':'')+
   small(terms),'portOffer:'+i,'choice offer'+(route===i?' sel':''));
 }
 const controls=own?
  line('Retail price',money(pick.unit)+' to make')+
  three(Home.prices,n=>btn(money(n),'portPrice:'+n,n===price?'sel slim':'slim'))+
  line('Print run',money(pick.spent)+' due now')+
  three(Home.runs,n=>btn(n,'portQty:'+n,n===qty?'sel slim':'slim')):'';
 const rights=route===1?'<b>Exclusive.</b> Signing rules out a '+other+' release of this game.':
  (offers[1]?'You keep the '+other+' rights.':'This completes both console releases.');
 const note=own?'One run only. Leftovers sell for $2 each. ':'The publisher fills every order. ';
 const warning=pick.can?'':s.cash<pick.spent?
  'Short by '+money(pick.spent-s.cash)+'. Try fewer copies or a publisher.':
  'Shipping would take you below the $180 credit limit.';
 const confirm=own?'Print '+qty+' for '+money(pick.spent):
  (route===1?'Sign exclusive':'Sign Orchid')+' · Get '+money(pick.feeOnSigning);
 const delegate=auto.route===2?'Delegate & print '+auto.qty+' for '+money(auto.spent):'Delegate & sign with Orchid';
 show('portOffers','Home distribution',
  consoleBanner(g,p.platform,Home.editions[p.edition])+
  line('Estimated net',money(s.cash)+' cash')+offers.map(card).join('')+
  controls+
  box(row('Expected demand',pick.lo+'–'+pick.hi+' copies')+
   row('Cash before sales',money(pick.beforeSale),pick.beforeSale<0?'bad':'')+
   small('Net includes '+money(p.expense)+' spent so far and '+money(pick.days*E.cost(s))+' for '+pick.days+' shipping days.')+
   small(note+rights),'offer')+
  (warning?'<p class="bad">'+warning+'</p>'+(!s.debt&&s.cash+900>=pick.spent?flat('Review the $900 loan','ledger'):''):'')+
  btn(confirm,'portShip','main',!pick.can)+
  btn(delegate,'portAuto','slim',!auto.can));
 body.scrollTop=scroll
}

function portResults(no=s.portReport){
 const p=s.ports.find(x=>x.no===no);
 if(!p)return;
 const g=Home.source(s,p.source),own=p.route===2,other=Home.systems[1-p.platform];
 const rights=p.route===1?'Summit has exclusive home rights. No '+other+' release.':
  s.ports.some(x=>x.source===p.source&&x.platform!==p.platform)?'Available on both home consoles.':
  s.port?.source===p.source?'Your '+other+' edition is in production.':
  'You kept the '+other+' rights.'+(!s.kit?' The adapter kit unlocks that console.':'');
 const units=own?p.sold+' of '+p.qty:p.sold;
 const flow=own?
  row('Sales at '+money(p.price),money(p.sold*p.price))+
  (p.clearance?row('Cleared '+(p.qty-p.sold)+' at $2',money(p.clearance)):''):
  row('Signing fee',money(p.feeOnSigning))+row('Royalties at '+money(p.royalty),money(p.sold*p.royalty));
 const note=!own?'':p.clearance?'All remaining copies went to clearance. ':
  p.demand>p.sold?'Sold out. '+(p.demand-p.sold)+' buyers missed out. ':'Sold the entire run. ';
 const reviews=p.rev.map(([name,score,quote])=>'<div class="critic">'+
  row('<b>'+esc(name)+'</b>','<span class="score">'+score.toFixed(1)+'</span>')+
  small('“'+esc(quote)+'”')+'</div>').join('');
 show('portResults','Home release',
  consoleBanner(g,p.platform,Home.editions[p.edition])+
  box(line(Home.deals[p.route],'+'+p.fans+' fans')+
   row('Cartridges sold',units)+flow+row('Total receipts',money(p.receipts))+
   (own?row('Print run',money(-p.spent)):'')+
   row('Adaptation & overhead',money(-p.expense))+
   row('Project cash result',money(p.net),p.net<0?'bad':'good')+
   small(note+rights),'offer'+(p.net>=0?' positive':''))+
  line('Press average',p.rating.toFixed(1)+' / 10')+reviews+
  box(line('Controller layout',p.quality+'%')+'<b>'+esc(p.technique)+'</b>'+small(esc(p.detail)),'offer')+
  btn('Return to studio','dismissPort','main'))
}

function salesAction(a,b){
 if(!['portOffer','portPrice','portQty','portShip','portAuto'].includes(a))return false;
 const p=s.port;
 if(modal!=='portOffers'||p?.stage!=='deal'||p!==portSelection?.p||s.bankrupt||s.t||s.p)return true;
 const {route,price,qty}=portSelection,n=Number(b);
 if(a==='portOffer')portOffers(n,price,qty);
 else if(a==='portPrice'&&route===2)portOffers(route,n,qty);
 else if(a==='portQty'&&route===2)portOffers(route,price,n);
 else if(a==='portShip'||a==='portAuto'){
  const o=a==='portAuto'?Home.auto(s):Home.terms(s,p,route,price,qty);
  if(o?.can)commit(()=>Home.launch(s,o.route,o.price,o.qty),Home.deals[o.route]+' · Shipping in '+o.days+' days');
 }
 return true
}
