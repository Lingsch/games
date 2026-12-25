// Western jokers. The shared effect runner handles finish order, copies and market events.
import { isSuit } from '../cards.js';

export const jokers = {};
export const jokerLogic = {};
function joker(id,name,r,text,effect,extra={}) {
  jokers[id] = {id,name,r,text,price:{C:4,U:6,R:8,L:20}[r],...extra};
  jokerLogic[id] = typeof effect==='function' ? {on:{pile:({s,t},me)=>effect(s,t.s,me)}} : effect;
}
const mult = (test,k) => (x,s) => { if(test(x,s)) x.mult(k); };
const times = (test,k) => (x,s) => { if(test(x,s)) x.xmult(k); };
const count = (cards,predicate) => cards.filter(predicate).length;
joker('spurs','Brass Spurs','C','{+25 chips} on every win',x=>x.chips(25),{price:3});
joker('lasso','Lasso','C','{+2 mult} on every win',x=>x.mult(2));
joker('saddle','Saddle Horn','C','{+5 chips} for every card in your winning hand',x=>x.chips(5*x.cards.length),{price:3});
joker('colt','Bay Colt','C','{+3 mult} on a win with 18 or more',mult(x=>x.value>=18,3));
joker('sleeves','Silk Sleeves','C','{+4 mult} after a swap',mult(x=>x.has('crook'),4));
joker('bible','Sunday Best','C','{+4 mult} on an honest win after a swap on the previous deal',mult((x,s)=>x.has('honest')&&s.priorSwap,4));
joker('pocket','Watch Pocket','C','{+40 chips} when your sleeve holds a ten or face card',(x,s)=>{if(s.sleeve?.rank>=10 && s.sleeve.up!=='basalt') x.chips(40);});
joker('mud','Muddy Boots','C','{+12 chips} per 2 through 6 in your hand',x=>x.chips(12*count(x.cards,c=>c.up!=='basalt'&&c.rank>=2&&c.rank<=6)));
joker('stetson','High Hat','C','Each ace in your winning hand gives {+5 mult}',x=>x.mult(5*count(x.cards,c=>c.up!=='basalt'&&c.rank===1)));
joker('mustang','Wild Mustang','C','Score {+50 chips} when the dealer busts', (x,s)=>{if(x.other>21)x.chips(50);});
joker('fence','Fence Post','C','{+3 mult} when the count is zero or below when you stand',mult(x=>x.count<=0,3));
joker('ticket','Ferry Ticket','C','Earn {2 gold} after winning a table',{on:{settle:({pay})=>pay(2)}});
joker('spurline','Rail Line','C','{+10 chips} per deal left, up to 60',(x,s)=>x.chips(Math.min(60,(s.deals-s.deal)*10)));
joker('handbill','Handbill','C','{+2 mult} for each move after Payday',x=>x.mult((x.combos.length-1)*2));
joker('poncho','Red Poncho','C','Win with a pair of equal ranks for {+8 mult}',mult(x=>x.cards.some((c,i)=>c.up!=='basalt'&&x.cards.slice(i+1).some(d=>d.up!=='basalt'&&d.rank===c.rank)),8));
for(const [suit,id,name,line] of [['S','spade','Silver Shovel','Spade'],['H','heart','Painted Heart','Heart'],['D','diamond','Prospector','Diamond'],['C','club','Clover Patch','Club']]) {
  joker(id,name,'C','Each '+line+' in your hand gives {+3 mult}',x=>x.mult(3*count(x.cards,c=>isSuit(c,suit))),{suit});
}
joker('ledger','Pocket Ledger','U','Shows the unseen ranks, including the dealer’s hidden card in the totals. {+2 mult} if the count is +3 or higher when you stand.',{mods:{ledger:true},on:{pile:({s})=>{if(s.count>=3)s.mult(2);}}});
joker('abacus','Bead Counter','U','{+12 chips} per point of count above or below zero when you stand, up to 72',x=>x.chips(12*Math.min(6,Math.abs(x.count))));
joker('tailor','Tailor','U','Get caught at {1 more heat}',{mods:{maxHeat:v=>v+1}});
joker('ice','Ice Water','U','Honest deals remove {1 extra heat}',{mods:{cool:v=>v+1}});
joker('tin','Tin Star','U','Each win gives {+2 mult} per heat when you stand, up to 10',x=>x.mult(Math.min(10,x.heat*2)));
joker('stock','Stock Certificate','U','{+1 mult} for every 5 gold you have, up to 10',(x,s)=>x.mult(Math.max(0,Math.min(10,Math.floor(s.gold/5)))));
joker('safe','Strongbox','U','{+5 mult} with no heat when you stand',mult(x=>!x.heat,5));
joker('rope','Tightrope','U','{x2 mult} on a Showdown',times(x=>x.has('drawdown'),2));
joker('clutch','Last Cartridge','U','{x2 mult} on your last two deals',times((x,s)=>s.deals-s.deal<2,2));
joker('night','Night Train','U','{x1.5 mult} on the second win of a streak and each win after',times((x,s)=>s.streak>=2,1.5));
joker('beacon','Signal Lantern','U','{x1.7 mult} on 21',times(x=>x.value===21,1.7));
joker('custom','Custom Leather','U','Each marked card in your hand gives {+6 mult}',x=>x.mult(6*count(x.cards,c=>c.mark)),{needsMark:true});
joker('stray','Stray Dog','U','{+1 gold} for each winning hand of four cards or more',x=>{if(x.cards.length>=4)x.gold(1);});
joker('wagon','Wagon Train','U','Gain {+3 chips} for each sleeve swap you make from now on, up to 120',{
  init:()=>({n:0}),now:me=>'{+'+Math.min(120,3*me.st.n)+' chips}',
  on:{swap:(_,me)=>me.grow('n',1),pile:({s},me)=>s.chips(Math.min(120,3*me.st.n))},
});
joker('snake','Sidewinder','R','{x2.5 mult} for a Narrow Escape',times(x=>x.has('rescue'),2.5));
joker('baron','Rail Baron','R','{x1.8 mult} on every honest win',times(x=>x.has('honest'),1.8));
joker('outlaw','The Outlaw','R','{x2 mult} after a swap',times(x=>x.has('crook'),2));
joker('tinroof','Tin Roof','R','{x2 mult} with three or more cards',times(x=>x.cards.length>=3,2));
joker('twins','Mirror Twins','R','Copies the joker to the right',{copies:'right'});
joker('timetable','Timetable','R','Play {one extra deal} at each table',{mods:{deals:v=>v+1}});
joker('denim','Denim Jacket','R','Gain {+1 mult} per table you win with this joker, up to 15',{
  init:()=>({n:0}),now:me=>'{+'+Math.min(15,me.st.n)+' mult}',
  on:{settle:({won},me)=>{if(won)me.grow('n',1);},pile:({s},me)=>s.mult(Math.min(15,me.st.n))},
});
joker('midnight','Midnight Nell','L','Every swap costs {1 less heat}, down to 1. {x2 mult} after a swap.',{
  mods:{cost:v=>Math.max(1,v-1)},on:{pile:({s})=>{if(s.has('crook'))s.xmult(2);}},
});
joker('reed','Read ’Em Reed','L','{x3 mult} when the count is at least 2 from zero as you stand',times(x=>Math.abs(x.count)>=2,3));
joker('dandy','Diamond Dandy','L','Every winning card scores {one more time}',{mods:{replays:v=>v+1}});
joker('grace','Calamity Grace','L','{x4 mult} at 20 or 21',times(x=>x.value===20||x.value===21,4));
joker('goldrush','Gold Rush Jack','L','{x2 mult} and {1 gold} for each deal you win',x=>x.xmult(2).gold(1));
