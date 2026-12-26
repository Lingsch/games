// Western jokers. The shared effect runner handles finish order, copies and market events.
import { isSuit, isBlack, isRed, isCourt, rankOf, countOf, SUITS } from '../cards.js';

export const jokers = {};
export const jokerLogic = {};
function joker(id,name,r,text,effect,extra={}) {
  jokers[id] = {id,name,r,text,price:{C:4,U:6,R:8,L:20}[r],...extra};
  jokerLogic[id] = typeof effect==='function' ? {on:{pile:({s,t},me)=>effect(s,t.s,me)}} : effect;
}
const mult = (test,k) => (x,s) => { if(test(x,s)) x.mult(k); };
const times = (test,k) => (x,s) => { if(test(x,s)) x.xmult(k); };
const count = (cards,predicate) => cards.filter(predicate).length;
// Table memory survives a save but resets on the next table. Each physical
// joker, including a copy, has its own two payouts regardless of row order.
const firstTwoGold = test => (x,s,me) => {
  if(!test(x)) return;
  const paid = s.paidWins ??= {};
  const key = me.key ?? me.i;
  if(paid[key]>=2) return;
  paid[key]=(paid[key]||0)+1;
  x.gold(2);
};
joker('spurs','Brass Spurs','C','{+25 Base} on every win',x=>x.chips(25),{price:3});
joker('lasso','Lasso','C','{+2 Boost} on every win',x=>x.mult(2));
joker('saddle','Saddle Horn','C','{+8 Base} for every card in your winning hand',x=>x.chips(8*x.cards.length),{price:3});
joker('colt','Bay Colt','C','{+3 Boost} on a win with 18 or more',mult(x=>x.value>=18,3));
joker('sleeves','Silk Sleeves','C','{+4 Boost} after a swap',mult(x=>x.has('crook'),4));
joker('bible','Sunday Best','C','{+4 Boost} on an honest win after a swap on the previous deal',mult((x,s)=>x.has('honest')&&s.priorSwap,4));
joker('pocket','Watch Pocket','C','{+40 Base} when your sleeve holds a ten or face card',(x,s)=>{if(s.sleeve?.rank>=10 && s.sleeve.up!=='basalt') x.chips(40);});
joker('mud','Muddy Boots','C','{+12 Base} per 2 through 6 in your hand',x=>x.chips(12*count(x.cards,c=>c.up!=='basalt'&&c.rank>=2&&c.rank<=6)));
joker('stetson','High Hat','C','Each ace in your winning hand gives {+5 Boost}',x=>x.mult(5*count(x.cards,c=>c.up!=='basalt'&&c.rank===1)));
joker('mustang','Wild Mustang','C','Score {+50 Base} when the dealer busts', (x,s)=>{if(x.other>21)x.chips(50);});
joker('fence','Fence Post','C','{+3 Boost} when the count is zero or below when you stand',mult(x=>x.count<=0,3));
joker('ticket','Ferry Ticket','C','Earn {2 gold} after winning a table',{on:{settle:({pay})=>pay(2)}});
joker('spurline','Rail Line','C','{+10 Base} per deal left, up to 60',(x,s)=>x.chips(Math.min(60,(s.deals-s.deal)*10)));
joker('handbill','Handbill','C','{+1 Boost} for each move after Payday',x=>x.mult(x.combos.length-1));
joker('poncho','Red Poncho','C','Win with a pair of equal ranks for {+8 Boost}',mult(x=>x.cards.some((c,i)=>c.up!=='basalt'&&x.cards.slice(i+1).some(d=>d.up!=='basalt'&&d.rank===c.rank)),8));
for(const [suit,id,name,line] of [['S','spade','Silver Shovel','Spade'],['H','heart','Painted Heart','Heart'],['D','diamond','Prospector','Diamond'],['C','club','Clover Patch','Club']]) {
  joker(id,name,'C','Each '+line+' in your hand gives {+3 Boost}',x=>x.mult(3*count(x.cards,c=>isSuit(c,suit))),{suit});
}
joker('ledger','Pocket Ledger','U','Shows the unseen ranks, including the dealer’s hidden card in the totals. {+2 Boost} if the count is +3 or higher when you stand.',{mods:{ledger:true},on:{pile:({s})=>{if(s.count>=3)s.mult(2);}}});
joker('abacus','Bead Counter','U','{+12 Base} per point of count above or below zero when you stand, up to 72',x=>x.chips(12*Math.min(6,Math.abs(x.count))));
joker('tailor','Tailor','U','Get caught at {1 more heat}',{mods:{maxHeat:v=>v+1}});
joker('ice','Ice Water','U','Honest deals remove {1 extra heat}',{mods:{cool:v=>v+1}});
joker('tin','Tin Star','U','Each win gives {+2 Boost} per heat when you stand, up to 10',x=>x.mult(Math.min(10,x.heat*2)));
joker('stock','Stock Certificate','U','{+1 Boost} for every 5 gold you have, up to 10',(x,s)=>x.mult(Math.max(0,Math.min(10,Math.floor(s.gold/5)))));
joker('safe','Strongbox','U','{+5 Boost} with no heat when you stand',mult(x=>!x.heat,5));
joker('rope','Tightrope','U','{x2 Boost} on a Showdown',times(x=>x.has('drawdown'),2));
joker('clutch','Last Cartridge','U','{x2 Boost} on your last two deals',times((x,s)=>s.deals-s.deal<2,2));
joker('night','Night Train','U','{x1.5 Boost} on the second win of a streak and each win after',times((x,s)=>s.streak>=2,1.5));
joker('beacon','Signal Lantern','U','{x1.7 Boost} on 21',times(x=>x.value===21,1.7));
joker('custom','Custom Leather','U','Each marked card in your hand gives {+6 Boost}',x=>x.mult(6*count(x.cards,c=>c.mark)),{needsMark:true});
joker('stray','Stray Dog','U','Earn {2 gold} on each of your first two wins with four or more cards per table',
  firstTwoGold(x=>x.cards.length>=4));
joker('wagon','Wagon Train','U','Gain {+3 Base} for each sleeve swap you make from now on, up to 120',{
  init:()=>({n:0}),now:me=>'{+'+Math.min(120,3*me.st.n)+' Base}',
  on:{swap:(_,me)=>me.grow('n',1),pile:({s},me)=>s.chips(Math.min(120,3*me.st.n))},
});
joker('snake','Sidewinder','R','{x2.5 Boost} for a Narrow Escape',times(x=>x.has('rescue'),2.5));
joker('baron','Rail Baron','R','{x1.8 Boost} on every honest win',times(x=>x.has('honest'),1.8));
joker('outlaw','The Outlaw','R','{x2 Boost} after a swap',times(x=>x.has('crook'),2));
joker('tinroof','Tin Roof','R','{x2 Boost} with three or more cards',times(x=>x.cards.length>=3,2));
joker('twins','Mirror Twins','R','Copies the joker to the right',{copies:'right'});
joker('timetable','Timetable','R','Play {one extra deal} at each table',{mods:{deals:v=>v+1}});
joker('denim','Denim Jacket','R','Gain {+1 Boost} per table you win with this joker, up to 15',{
  init:()=>({n:0}),now:me=>'{+'+Math.min(15,me.st.n)+' Boost}',
  on:{settle:({won},me)=>{if(won)me.grow('n',1);},pile:({s},me)=>s.mult(Math.min(15,me.st.n))},
});
joker('midnight','Midnight Nell','L','Every swap costs {1 less heat}, down to 1. {x2 Boost} after a swap.',{
  mods:{cost:v=>Math.max(1,v-1)},on:{pile:({s})=>{if(s.has('crook'))s.xmult(2);}},
});
joker('reed','Read ’Em Reed','L','{x3 Boost} when the count is at least 2 from zero as you stand',times(x=>Math.abs(x.count)>=2,3));
joker('dandy','Diamond Dandy','L','Every winning card scores {one more time}',{mods:{replays:v=>v+1}});
joker('grace','Calamity Grace','L','{x3 Boost} at 20 or 21',times(x=>x.value===20||x.value===21,3));
joker('goldrush','Gold Rush Jack','L','{x2 Boost} and {1 gold} for each deal you win',x=>x.xmult(2).gold(1));

// The frontier set. A count, value or heat condition always uses the snapshot
// from standing. Remaining shoe size and dealer effects resolve after the draw.
const chips = (test,k) => (x,s) => { if(test(x,s)) x.chips(k); };
const gold = (test,k) => (x,s) => { if(test(x,s)) x.gold(k); };
const hasBoth = cards => {
  // Opal can play either color, but one card cannot fill both slots.
  let red=false, black=false;
  for(const c of cards) {
    if((red && isBlack(c)) || (black && isRed(c))) return true;
    red ||= isRed(c);
    black ||= isBlack(c);
  }
  return false;
};
const oneColor = cards => cards.every(isRed)||cards.every(isBlack);
const suited = (a,b) => SUITS.some(u=>isSuit(a,u)&&isSuit(b,u));
const middle = c=>rankOf(c)>=7&&rankOf(c)<=9;
const small = c=>rankOf(c)>=2&&rankOf(c)<=6;
const tall = c=>rankOf(c)===1||rankOf(c)>=10;
const ace = c=>rankOf(c)===1;
const plain = c=>!c.up&&!c.mark&&!c.seal;
const soft = cards=>cards.some(ace)&&cards.reduce((sum,c)=>sum+(countOf(c)||0),0)<=11;
const linked = cards => cards.some((c,i)=>i>0&&Math.abs(rankOf(c)-rankOf(cards[i-1]))===1);
const firstMatch = (x,s)=>x.cards.some(c=>rankOf(c)===rankOf(s.dealer[0]));
const canMatch = cards=>{
  let ranks=0;
  for(const c of cards) if(rankOf(c)){
    const bit=1<<c.rank;
    if(ranks&bit)return true;
    ranks|=bit;
  }
  return false;
};
const naturalFits = cards=>cards.some(ace)&&cards.some(c=>rankOf(c)>=10);
const rankStepFits = cards=>{
  let ranks=0;
  for(const c of cards) if(rankOf(c))ranks|=1<<c.rank;
  return !!(ranks & (ranks<<1));
};
const inShoe = predicate => ({fits:cards=>cards.some(predicate)});

// Commons reward decisions the player can make before seeing the hole card.
joker('checkers','Checkerboard','C','{+32 Base} with a red card and a separate black card in hand',
  chips(x=>hasBoth(x.cards),32),{fits:hasBoth});
joker('bandana','Bandana','C','{+4 Boost} if all your cards are red or all are black',
  mult(x=>oneColor(x.cards),4));
joker('brush','Tumbleweed','C','Each 7, 8 or 9 in hand adds {+22 Base}',
  x=>x.chips(22*count(x.cards,middle)),inShoe(middle));
joker('cattlepass','Cattle Pass','C','{+6 Boost} if neighboring cards in hand are one rank apart. Ace is low.',
  mult(x=>linked(x.cards),6),{fits:rankStepFits});
joker('hoe','Lucky Horseshoe','C','{+4 Boost} on an odd winning total',mult(x=>x.value%2===1,4),inShoe(c=>countOf(c)%2===1));
joker('crown','Dance Hall','C','{+20 Base} for each Jack, Queen or King in hand',
  x=>x.chips(20*count(x.cards,isCourt)),inShoe(isCourt));
joker('duel','Quick Draw','C','{+4 Boost} if the dealer finishes with only two cards',mult((x,s)=>s.dealer.length===2,4));
joker('lookout','Lookout','C','{+45 Base} when the dealer shows a 2 through 6',chips((x,s)=>small(s.dealer[0]),45),inShoe(small));
joker('bull','Bull Rider','C','{+5 Boost} against a dealer showing a 10 or face card',
  mult((x,s)=>rankOf(s.dealer[0])>=10,5),inShoe(c=>rankOf(c)>=10));
joker('twenty','Twenty Paces','C','{+55 Base} on exactly 20',chips(x=>x.value===20,55));
joker('acesup','Double Barrel','C','{+30 Base} on a two-card win, even after a swap',chips(x=>x.cards.length===2,30));
joker('sunrise','Sunrise','C','{+60 Base} for your first win at each table',chips((x,s)=>s.stats.winsHand===1,60));
joker('embers','Campfire','C','{+30 Base} with at least 1 heat when you stand',chips(x=>x.heat>0,30));
joker('bullseye','Bullseye','C','{+8 Boost} when you stand at a count of exactly zero',mult(x=>x.count===0,8));
joker('dust','Dust Trail','C','{+10 Base} per 5 discarded cards, up to 60. A shuffle clears the discards.',
  (x,s)=>x.chips(10*Math.min(6,Math.floor(s.discard.length/5))));
joker('cuff','Matching Cuff','C','{+20 Base} per card in hand that shares a suit with your sleeve',
  (x,s)=>x.chips(20*count(x.cards,c=>suited(c,s.sleeve))));
joker('bridge','Low Bridge','C','{+7 Boost} for winning with 17 or less',mult(x=>x.value<=17,7));
joker('openrange','Open Range','C','{+2 Boost} for each joker short of five, counting this one',
  (x,s)=>x.mult(2*Math.max(0,5-s.jokers.length)));
joker('fort','Frontier Fort','C','{+45 Base} against gatekeepers',chips((x,s)=>!!s.gatekeeper,45));
joker('sawmill','Sawmill','C','{+15 Base} for each different rank in hand, up to 60',
  x=>x.chips(15*Math.min(4,new Set(x.cards.map(rankOf).filter(Number.isFinite)).size)));
joker('tripod','Tripod','C','{+5 Boost} on three-card wins',mult(x=>x.cards.length===3,5));
joker('reflection','Still Water','C','{+55 Base} if a card in hand matches the dealer’s face-up rank',
  chips(firstMatch,55),{fits:canMatch});
joker('weathervane','Weather Vane','C','{+35 Base} when the count is positive as you stand',chips(x=>x.count>0,35),inShoe(small));
joker('rebound','Second Wind','C','{+5 Boost} after losing or tying the previous deal',
  mult((x,s)=>s.deal>1&&s.streak===1,5));
joker('coinpurse','Coin Purse','C','Earn {1 gold} on a winning 21',gold(x=>x.value===21,1),inShoe(c=>countOf(c)%2===1));
joker('drawbridge','Toll Bridge','C','{+24 Base} per card the dealer draws after the first two, up to 96',
  (x,s)=>x.chips(24*Math.min(4,Math.max(0,s.dealer.length-2))));
joker('soup','Chuckwagon','C','Earn {3 gold} for winning a table with 12 gold or less before payout',
  {on:{settle:({t,pay})=>{if(t.gold<=12)pay(3);}}});
joker('quickchange','Quick Change','C','{+70 Base} for swapping on two deals in a row and winning the second',
  chips((x,s)=>x.has('crook')&&s.priorSwap,70));
joker('whistle','Steam Whistle','C','{+5 Boost} if your heat plus the posted swap cost reaches the inspection limit',
  mult(x=>x.heat+x.t.cost()>=x.t.maxHeat(),5));
joker('prairie','Prairie Grass','C','{+10 Base} per card in hand without a mark, brand or material',
  x=>x.chips(10*count(x.cards,plain)),inShoe(plain));

// Uncommons offer special lines of play. The sleeve, count, heat and shop are
// independent ways to build a row that pays for how the player plays.
joker('feather','Feather Bed','U','{x1.8 Boost} if an ace counts as 11 in your winning hand',
  times(x=>soft(x.cards),1.8),inShoe(ace));
joker('cliff','Cliff Edge','U','{+18 Base} per point the dealer busts by, up to 90',
  x=>x.chips(18*Math.min(5,Math.max(0,x.other-21))));
joker('signal','Signal Flag','U','{+6 Boost} for an honest win at a positive count or a swapped win at a negative count',
  mult(x=>x.count>0?x.has('honest'):x.count<0&&x.has('crook'),6));
joker('lastdrop','Last Drop','U','{x1.7 Boost} if fewer than 16 cards remain in the shoe after the dealer plays',
  times((x,s)=>s.shoe.length<16,1.7));
joker('wink','Knowing Wink','U','{+5 Boost} if your last card and the dealer’s face-up card share a suit',
  mult((x,s)=>suited(x.top,s.dealer[0]),5));
joker('hush','Hush Money','U','Swaps cost {1 less heat} on the first deal of each table, down to 1',
  {mods:{cost:(v,{t})=>t.s.deal===1?Math.max(1,v-1):v}});
joker('pan','Pay Dirt','U','Earn {2 gold} on each of your first two honest wins per table with a count of −2 or less',
  firstTwoGold(x=>x.count<=-2&&x.has('honest')),inShoe(tall));
joker('forge','Blacksmith','U','Each card in hand made of a special material gives {+40 Base}, up to 120',
  x=>x.chips(40*Math.min(3,count(x.cards,c=>c.up))),inShoe(c=>c.up));
joker('brand','Branding Iron','U','{+8 Boost} if a card in hand or in your sleeve has a brand',
  mult((x,s)=>!!s.sleeve.seal||x.cards.some(c=>c.seal),8),inShoe(c=>c.seal));
joker('mountains','Foothills','U','{x1.5 Boost} when every card in hand ranks from 2 through 9',
  times(x=>x.cards.every(c=>small(c)||middle(c)),1.5),inShoe(c=>small(c)||middle(c)));
joker('blackboard','Chalkboard','U','{+12 Base} for each level above 1 on your highest-level move this hand, up to 72',
  x=>x.chips(12*Math.min(6,Math.max(...x.combos.map(c=>c.level-1)))));
joker('canteen','Cold Spring','U','An honest deal cools {2 extra heat} when your sleeve holds a 2 through 6',
  {mods:{cool:(v,{t})=>v+(small(t.s.sleeve)?2:0)}},inShoe(small));
joker('shackles','Chain Gang','U','{+2 Boost} per earlier win at this table, up to 10',
  (x,s)=>x.mult(2*Math.min(5,s.stats.winsHand-1)));
joker('boots','Shoestring','U','{+7 Boost} when you have less than 5 gold as you stand',
  mult((x,s)=>s.gold<5,7));
joker('bluff','The Bluff','U','Win a table without swapping to earn {2 gold}, or {8 gold} against a gatekeeper',
  {on:{settle:({t,pay})=>{if(!t.stats.swaps)pay(t.keeper?8:2);}}});
joker('awning','Trading Post','U','Markets offer {one extra item} on each new roll',
  {mods:{shopSlots:v=>v+1}});
joker('wrench','Monkey Wrench','U','Refreshing stock costs {2 less gold}, down to zero',
  {mods:{reroll:v=>v-2}});
joker('talltimber','Tall Timber','U','Each 10, face card or ace in your winning hand gives {+3 Boost}, up to 9',
  x=>x.mult(3*Math.min(3,count(x.cards,tall))),inShoe(tall));
joker('satchel','Mail Satchel','U','{+20 Base} per unused item you carry, up to 80',
  (x,s)=>x.chips(Math.min(4,s.items.filter(Boolean).length)*20));
joker('whiskey','Firewater','U','{x1.6 Boost} on an honest win with at least 1 heat when you stand',
  times(x=>x.heat>0&&x.has('honest'),1.6));
joker('ribbons','Blue Ribbon','U','{+4 Boost} for every joker with a finish in your row, up to 12',
  (x,s)=>x.mult(4*Math.min(3,count(s.jokers,j=>j.finish))),{minGate:2});
joker('track','Track Walker','U','{+1 Boost} for each 2 through 6 in hand, plus {+4 Boost} if you hold two or more',
  x=>{const n=count(x.cards,small); x.mult(n+(n>=2?4:0));},inShoe(small));

// Progress is private to this joker. Copies read that memory without ever
// mutating it. Capping the bank itself keeps endless runs bounded too.
function bank(event,unit,per,cap,when=()=>true) {
  const amount = me=>Math.min(cap,me.st.n);
  return {
    init:()=>({n:0}),
    now:me=>'{+'+amount(me)+' '+(unit==='chips'?'Base':'Boost')+'}',
    on:{
      [event]:(ctx,me)=>{if(when(ctx))me.grow('n',Math.min(per,cap-amount(me)));},
      pile:({s},me)=>s[unit](amount(me)),
    },
  };
}
joker('press','Printing Press','U','Bank {+10 Base} per Wanted Poster used while owned, up to 80',
  bank('god','chips',10,80));
joker('tonic','Snake Oil','U','Bank {+2 Boost} per spell used while owned, up to 10',
  bank('cast','mult',2,10,x=>x.kind==='spell'));
joker('shortcut','Short Cut','U','Bank {+3 Boost} each time you skip a table while owned, up to 12',
  bank('skip','mult',3,12));
joker('carpenter','Carpenter','U','Bank {+15 Base} per playing card added to your deck while owned, up to 90',
  bank('cardAdded','chips',15,90));
joker('auction','Auctioneer','U','Bank {+2 Boost} for each joker sold while owned, up to 12',
  bank('sell','mult',2,12,x=>x.kind==='joker'));
joker('windmill','Windmill','U','Bank {+10 Base} for each table you win with at least 3 deals left while owned, up to 80',
  bank('settle','chips',10,80,x=>x.won&&x.t.left>=3));

// Rares. Multipliers tend to be stronger when steering the hand takes risk.
joker('lightning','Lightning Strike','R','{x2.5 Boost} and {1 gold} on a winning natural',
  x=>{if(x.natural)x.xmult(2.5).gold(1);},{fits:naturalFits});
joker('revolver','Sundial','R','{x3 Boost} on a win with all your cards in one suit',times(x=>x.has('flush'),3));
joker('border','Border Crossing','R','{x1.8 Boost} whenever your count is +3 or higher or −3 or lower as you stand',
  times(x=>Math.abs(x.count)>=3,1.8));
joker('fuse','Short Fuse','R','{x2.4 Boost} if you stand just 1 heat short of inspection',
  times(x=>x.heat===x.t.maxHeat()-1,2.4));
joker('sundown','Red Horizon','R','{x1.8 Boost} when you beat the dealer without a dealer bust',
  times(x=>x.other<=21,1.8));
joker('posterboy','Bounty Hunter','R','{x2.2 Boost} against gatekeepers',times((x,s)=>!!s.gatekeeper,2.2));
joker('stage','Stage Door','R','{x2 Boost} if at least four different moves score on this win',
  times(x=>x.combos.length>=4,2));
joker('forty','Forty-Niner','R','{x1.6 Boost} at 25 gold or more. At 49 gold or more, make it {x2 Boost}.',
  (x,s)=>x.xmult(s.gold>=49?2:s.gold>=25?1.6:1));
joker('echo','Canyon Echo','R','Copies the leftmost joker. Keep this one out of the first slot.',
  {copies:'first'});
joker('dynamite','Dynamite','R','{x2.3 Boost} with three cards or more and no swap',times(x=>x.cards.length>=3&&x.has('honest'),2.3));
joker('totem','Trail Marker','R','{x2 Boost} if a marked card in hand or in your sleeve shares a suit with the dealer’s face-up card',
  times((x,s)=>[...x.cards,s.sleeve].some(c=>c.mark&&suited(c,s.dealer[0])),2),{needsMark:true});
joker('redemption','Redemption','R','Bank {+3 Boost} for every curse used while owned, up to 18',
  bank('cast','mult',3,18,x=>x.kind==='curse'));

// The five riverboat legends come from Dead Man’s Deal outside trials.
joker('marigold','Marigold May','L','{x2.5 Boost} and {1 gold} if your sleeve shares a suit with any winning card',
  (x,s)=>{if(x.cards.some(c=>suited(c,s.sleeve)))x.xmult(2.5).gold(1);});
joker('raven','Raven Rose','L','{x3 Boost} on an honest win at a negative count or a swapped win at a positive count',
  times(x=>x.count<0?x.has('honest'):x.count>0&&x.has('crook'),3));
joker('mesa','Mesa Jo','L','{+8 Boost} per winning card after the second, up to 24. Win with four or more cards for a {spell} once per table if you have room.',
  (x,s)=>{
    x.mult(8*Math.min(3,x.cards.length-2));
    if(x.cards.length>=4 && !s.mesaGift && x.t.makeItem('spell')){
      s.mesaGift=true;
      x.note('Spell');
    }
  });
joker('maverick','Maverick Miles','L','{x4 Boost} if you stand on 19 or less and win',times(x=>x.value<=19,4));
joker('grizzly','Grizzly Boone','L','{x2 Base} when the dealer busts. Make it {x4 Base} if the dealer reaches 25 or more.',
  x=>{if(x.other>21)x.xchips(x.other>=25?4:2);});

// Diamond Dandy is the first Legendary available from Dead Man’s Deal.
const challenges={
  outlaw:[{combo:'crook',n:12},'Win 12 Crooked Hands'],
  tinroof:[{combo:'longshot',n:6},'Make 6 Long Shots'],
  baron:[{combo:'honest',n:60},'Win 60 deals without swapping'],
  sundown:[{combo:'drawdown',n:24},'Win 24 Showdowns'],
  tin:[{combo:'razor',n:3},'Score 3 Razor’s Edges'],
  grace:[{combo:'perfect',n:45},'Score Twenty-One 45 times'],
  goldrush:[{best:'gold',n:40},'Hold 40 gold at once'],
  midnight:[{combo:'crook',n:100},'Win 100 Crooked Hands'],
  reed:[{combo:'evening',n:10},'Score 10 High Noons'],
  feather:[{stat:'naturals',n:18},'Win with 18 naturals'],
  pan:[{combo:'honest',n:140},'Win 140 deals without swapping'],
  forge:[{winDeck:'glasspass'},'Win with Glass Pass'],
  brand:[{winDeck:'bronco'},'Win with Bronco'],
  bluff:[{stat:'keepers',n:25},'Beat 25 gatekeepers'],
  press:[{stat:'godsUsed',n:28},'Use 28 Wanted Posters'],
  tonic:[{stat:'spellsUsed',n:24},'Cast 24 spells'],
  shortcut:[{stat:'skipped',n:18},'Skip 18 tables'],
  carpenter:[{winDeck:'bootleg'},'Win with Bootleg'],
  auction:[{stat:'sold',n:25},'Sell 25 jokers'],
  windmill:[{decks:5},'Win with 5 different Cheat decks'],
  lightning:[{winDeck:'aces'},'Win with Aces High'],
  revolver:[{winDecks:['derby','sunset']},'Win with both Black Derby and Red Sunset'],
  border:[{winDeck:'patrol'},'Win with Border Patrol'],
  fuse:[{stat:'bustSaves',n:40},'Swap out of 40 busts and win those deals'],
  posterboy:[{stat:'keepers',n:75},'Beat 75 gatekeepers'],
  stage:[{combo:'streak',n:80},'Score 80 Hot Streaks'],
  forty:[{found:70},'Collect 70 different Cheat jokers'],
  echo:[{winHeart:5},'Win on Deputy or harder'],
  dynamite:[{winDecks:['penny','colt']},'Win with both Penny Ante and Six Shooter'],
  totem:[{decks:12},'Win with 12 different Cheat decks'],
  marigold:[{winDeck:'redrock'},'Win with Red Rock'],
  raven:[{winDeck:'crossroads'},'Win with Crossroads'],
  mesa:[{decks:16},'Win with 16 different Cheat decks'],
  maverick:[{combo:'turnabout',n:160},'Score 160 Turnabouts'],
  grizzly:[{winHeart:6},'Win on Sheriff or harder'],
  redemption:[{stat:'cursesUsed',n:16},'Use 16 curses'],
};
for (const [id,[need,goal]] of Object.entries(challenges)) Object.assign(jokers[id],{need,goal});
