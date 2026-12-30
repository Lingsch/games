import { moveValue, practiceXP } from '../scoring.js';
// Crooked 21. All actions resolve synchronously. No cards leave the shared shoe
// until drawn; a swap moves the outgoing card to the sleeve for the next deal.
import { Rng } from '../rng.js';
import { creditPlay } from '../journal.js';
import { Tally } from '../tally.js';
import { SUITS, chipsOf, isSuit } from '../cards.js';
import { scoreMark, markSet } from '../marks.js';
import { Effects, jokerSources, freshState } from '../effects.js';
import { decks, levelRules, rivals, gatekeepers, combos } from './content.js';
import { jokerLogic } from './jokers.js';

const copy = o=>JSON.parse(JSON.stringify(o));
export function value(cards) {
  let sum=0, ace=false;
  for(const c of cards) if(c && c.up!=='basalt') {
    sum+=Math.min(10,c.rank);
    if(c.rank===1) ace=true;
  }
  const soft=ace && sum<=11;
  return {total:sum+(soft?10:0),soft};
}
export function hilo(c) {
  if(!c || c.up==='basalt') return 0;
  if(c.rank===1||c.rank>=10) return -1;
  return c.rank>=2&&c.rank<=6?1:0;
}
const handWins = (p,d,pNat,dNat,ties) =>
  p>21?'bust':pNat&&dNat?'push':dNat?'loss':pNat||d>21||p>d?'win':p===d&&!ties?'push':'loss';
const dealerFor = s=>gatekeepers[s.gatekeeper]||rivals[s.rivals[0].id]||rivals.eddie;

export class Table {
  static start(o={}) {
    const rng=Rng.from(o.seed,'shoe'), rules=levelRules(o.heart,o.rules);
    const classic=!!(o.classic||rules.classic);
    // A custom table can still override any of the deck's default settings.
    const changes=decks[o.deck]?.tableRules;
    if(changes&&!classic) for(const [key,delta] of Object.entries(changes)) {
      if(o.rules?.[key]==null) rules[key]+=delta;
    }
    const s={
      game:'cheat',deck:o.deck||'standard',classic,seed:o.seed,gate:o.gate||1,round:o.round||0,heart:o.heart||1,gatekeeper:o.gatekeeper||null,
      rivals:o.rivals||[{seat:1,id:'eddie',name:rivals.eddie.name}], rules, rng:rng.s,
      shoe:rng.shuffle(copy(o.cards||decks[o.deck||'standard'].recipe())),discard:[],dealer:[],hand:[],sleeve:null,
      amulets:classic?[]:[...(o.amulets||[])],ice:!classic&&!!o.ice,heat:0,deal:0,score:0,bet:classic?0:(o.bet??240),count:0,seen:0,reshuffles:0,
      jokers:o.jokers||[],items:o.items||[],combos:o.combos||{},itemRoom:o.itemRoom??2,
      gold:o.gold||0,earned:0,broken:[],violet:{},streak:0,
      won:false,why:null,phase:'result',last:null,
      stats:{deals:0,swaps:0,caught:0,winsHand:0,naturals:0,bustSaves:0,combos:{},best:{streak:0,handScore:0}},
    };
    const t=new Table(s), d=dealerFor(s);
    s.deals=classic?1:Math.max(3,t.val('deals',rules.deals+(s.gatekeeper&&!d.short?1:0))-(o.thin||0));
    if(o.overtime&&!classic)s.deals++;
    const chilled=s.amulets.includes('flask2')?2:s.amulets.includes('flask1')?1:0;
    s.heat=Math.max(0,Math.min(t.maxHeat()-1,(d.startHeat||0)+(o.hotMoney&&!classic?2:0)-chilled));
    t.resetCount();
    if(!classic) s.sleeve=t.draw();
    t.next();
    return t;
  }
  constructor(s) {
    this.s=s;
    this.rng=new Rng(s.rng);
    this.fx=new Effects(()=>jokerSources(s.jokers,jokerLogic));
    this.log=[];
  }
  static load(s) {return new Table(copy(s));}
  save() {return copy(this.s);}
  tick() {}
  drain() {return this.log.splice(0);}
  dirty() {this.fx.dirty();}
  val(k,v) {return this.fx.val(k,v,{t:this});}
  odds(n,d) {return this.rng.chance(n/d);}
  makeItem(kind) {
    const s=this.s;
    if(s.items.length>=s.itemRoom) return false;
    const item=this.stock?.(kind);
    if(item) s.items.push(item);
    return !!item;
  }
  maxHeat(){return this.val('maxHeat',this.s.rules.maxHeat);}
  cost() {
    const s=this.s,d=dealerFor(s);
    return this.val('cost',s.rules.cost+(d.tax||0)+(d.watch && s.deal%d.watch===0?1:0));
  }
  cool(){return this.val('cool',dealerFor(this.s).freeze&&this.s.deal%2===1?0:1)+(this.s.ice?2:0);}
  // Known rank totals come from the composition at shuffle time minus public
  // reveals. An unseen hole card stays in these totals until resolution.
  rank(c){return c.up==='basalt'?0:c.rank;}
  resetCount(){
    const s=this.s;
    s.count=s.seen=0;
    s.unseen=Array(14).fill(0);
    for(const c of s.shoe) s.unseen[this.rank(c)]++;
  }
  reveal(c) {
    const s=this.s;
    if(s.classic) return;
    s.unseen[this.rank(c)]--;
    s.seen++;
    s.count+=hilo(c);
  }
  draw(hidden=false) {
    const c=this.s.shoe.pop();
    if(c&&!hidden) this.reveal(c);
    return c;
  }
  next(){
    const s=this.s;
    if(s.phase!=='result') return false;
    s.priorSwap=!!s.swapped;
    s.priorLoss=['loss','bust','caught'].includes(s.last?.outcome);
    s.swapped=s.rescue=false;
    s.swapIndex=null;
    s.discard.push(...[...s.hand,...s.dealer].filter(c=>!s.broken.includes(c.id)));
    if(s.shoe.length<12 && s.discard.length) {
      s.shoe=this.rng.shuffle(s.shoe.concat(s.discard));
      s.discard=[];
      s.reshuffles++;
      this.resetCount();
    }
    s.last=null;
    s.phase='play';
    s.deal=s.classic?1:s.deal+1;
    s.hand=[this.draw()];
    s.dealer=[this.draw()];
    s.hand.push(this.draw());
    s.dealer.push(this.draw(true));
    // Live upgrades change the current hand. Only the original ranks can qualify
    // for a Natural or Twin Spurs. Save these two public ranks with the decision.
    if (s.rules.cheatVersion >= 366) s.opening = s.hand.map(c => this.rank(c));
    this.log.push({type:'deal',deal:s.deal});
    return true;
  }
  canHit(){const s=this.s;return s.phase==='play'&&s.shoe.length>0&&value(s.hand).total<21;}
  hit() {
    if(!this.canHit()) return false;
    this.s.hand.push(this.draw());
    this.log.push({type:'hit'});
    return true;
  }
  bustLocked() {
    const s=this.s;
    // After a bust, a player may rescue the hand but cannot turn an
    // already lost deal into a free heat reset. A live hand can still be sacrificed.
    return s.rules.cheatVersion>=366 && s.phase==='play' && !s.classic && !s.swapped &&
      value(s.hand).total>21 && s.heat+this.cost()>=this.maxHeat();
  }
  canSwap(){const s=this.s;return s.phase==='play'&&!s.classic&&!s.swapped&&!this.bustLocked();}
  originalOpener() {
    const s=this.s;
    return !s.opening || s.opening.every((rank,i)=>rank===this.rank(s.hand[i]));
  }
  isNatural(total) {
    const s=this.s;
    // Changing a ten into a Jack leaves its blackjack value intact.
    return total===21 && s.hand.length===2 && !s.swapped &&
      (!s.opening || (s.opening.includes(1) && s.opening.some(rank=>rank>=10)));
  }
  swap(i) {
    const s=this.s;
    if(!this.canSwap()||!Number.isInteger(i)||!s.hand[i]) return false;
    const cost=this.cost();
    if(s.heat+cost>=this.maxHeat()){
      s.stats.caught++;
      this.resolve(true);
      return true;
    }
    const before=value(s.hand).total;
    [s.hand[i],s.sleeve]=[s.sleeve,s.hand[i]];
    s.swapped=true;
    s.swapIndex=i;
    s.heat+=cost;
    s.stats.swaps++;
    s.rescue=before>21 && value(s.hand).total<=21;
    this.fx.fire('swap',{t:this});
    this.log.push({type:'swap',i,cost});
    return true;
  }
  stand() {
    if(this.s.phase!=='play') return false;
    this.resolve(false);
    return true;
  }
  resolve(caught){
    const s=this.s, d=dealerFor(s), count=s.count, heat=s.heat, p=value(s.hand).total;
    s.stats.deals++;
    this.reveal(s.dealer[1]);
    let dealer=value(s.dealer);
    const natural=this.isNatural(p), dNat=dealer.total===21;
    if(!caught&&p<=21&&!natural) {
      const change=s.swapped && d.swapStop, stop=change || d.stop;
      while(s.shoe.length && (dealer.total<stop||(dealer.total===stop&&dealer.soft&&d.soft&&!change))){
        s.dealer.push(this.draw());
        dealer=value(s.dealer);
      }
    }
    const other=dealer.total;
    const outcome=caught?'caught':handWins(p,other,natural,dNat,d.ties);
    const win=outcome==='win';
    s.streak=win?s.streak+1:0;
    if(win){
      s.stats.winsHand++;
      s.stats.best.streak=Math.max(s.stats.best.streak,s.streak);
      if(natural) s.stats.naturals++;
      if(s.rescue) s.stats.bustSaves++;
    }
    const x=win&&!s.classic?this.scoreHand({natural,count,heat,value:p,other}):null;
    if (x) creditPlay(this, x);
    const points=x?.total||0;
    s.score+=points;
    s.stats.best.handScore=Math.max(s.stats.best.handScore,points);
    if(caught) s.heat=0;
    else if(!s.swapped){s.heat=Math.max(0,s.heat-this.cool());s.ice=false;}
    // A refunded push still counts as a played deal for the dealer's schedule.
    const refund=outcome==='push' && !s.watchUsed && s.amulets?.includes('pocketwatch');
    if(refund){s.watchUsed=true; s.deals++;}
    const text=refund?'Pocket Watch gives back the tied deal.':caught?'Caught! Heat reset.':outcome==='bust'?'You went over 21.':
      outcome==='push'?'Push. Both hands tie.':win?(natural?'Natural 21!':other>21?'Dealer busts.':p+' beats '+other+'.'):
      dNat?'Dealer has a natural.':p===other?'Dealer takes ties.':other+' beats '+p+'.';
    s.last={outcome,natural,points,chips:x?.c||0,mult:x?.m||0,combos:x?.combos||[],steps:x?.steps||[],text,count,heat,gold:x?.gold$||0};
    s.won=s.classic?win:s.score>=s.bet;
    const done=s.classic?outcome!=='push':s.won||s.deal>=s.deals;
    s.phase=done?'over':'result';
    if(done) s.why=s.classic?(win?'win':'loss'):(s.won?'bet':'deals');
    this.log.push({type:'result',...s.last});
    if(done)this.log.push({type:'end',won:s.won,why:s.why});
  }
  scoreHand(info){
    const s=this.s, cards=s.hand, ids=['payday',s.swapped?'crook':'honest'];
    if(info.natural) ids.push('natural');
    else if(info.value===21) ids.push('perfect');
    if(s.rescue)ids.push('rescue');
    if(cards.length>=4)ids.push('longshot');
    if(SUITS.some(suit=>cards.every(c=>isSuit(c,suit))))ids.push('flush');
    if(info.value===info.other+1) ids.push('drawdown');
    if(this.originalOpener() && cards[0].rank===cards[1].rank && cards[0].up!=='basalt' && cards[1].up!=='basalt' && (!s.swapped||s.swapIndex>=2))ids.push('twinscore');
    if(info.value<=15 && info.other>21)ids.push('bustline');
    if(s.swapped && info.heat===this.maxHeat()-1)ids.push('razor');
    if(info.count===0 && info.other>=17 && info.other<=21 && !info.natural)ids.push('evening');
    if(s.streak>=3) ids.push('streak');
    if(s.priorLoss&&!s.swapped) ids.push('turnabout');
    const x=new Tally({t:this,...info,cards,top:cards.at(-1),suit:(c,u)=>isSuit(c,u),shattered:[],combos:[]});
    const bounties=s.amulets?.includes('bounty2')?2:s.amulets?.includes('bounty1')?1:0;
    if(info.natural && s.stats.naturals<=bounties)x.step({by:'amulet',id:bounties===2?'bounty2':'bounty1',gold:1});
    const trinket=(id,step)=>x.step({by:'amulet',id,...step});
    if(s.swapped && !s.hatUsed && s.amulets?.includes('hatband')){
      s.hatUsed=true;
      s.heat=Math.max(0,s.heat-1);
      trinket('hatband',{text:'−1 heat'});
    }
    if(info.heat===this.maxHeat()-1 && s.amulets?.includes('matchbook'))trinket('matchbook',{chips:25});
    if(Math.abs(info.count)>=4 && !s.spyglassUsed && s.amulets?.includes('telescope')){
      s.spyglassUsed=true;
      trinket('telescope',{gold:1});
    }
    const chalk=ids.length>=3 && !s.chalkUsed && s.amulets?.includes('chalk');
    if(chalk){
      s.chalkUsed=true;
      trinket('chalk',{text:'+1 XP per move'});
    }
    for(const id of ids){
      const move=combos[id], c=s.combos[id]||={level:1,uses:0,xp:0};
      x.combos.push({id,name:move.name,level:c.level});
      x.step({by:'combo',id,...moveValue(s,move,c.level)});
      s.stats.combos[id]=(s.stats.combos[id]||0)+1;
      c.uses++;
      c.xp+=practiceXP(s,id)+(chalk?1:0);
      if(c.xp>=6){c.level++;c.xp-=6;}
    }
    for(const c of cards) {
      const plays=this.fx.val('replays',1,{t:this},(e,before,after)=>x.rememberReplay(e,after-before))+(c.seal==='red'?1:0)+(markSet('cheat')[c.mark]?.score?.again?1:0);
      for(let k=0;k<plays;k++){
        x.step({by:'card',card:c.id,chips:chipsOf(c)});
        const bonus=b=>x.step({by:'card',card:c.id,...b});
        if(c.up==='lapis')bonus({chips:30});
        if(c.up==='carnelian')bonus({mult:4});
        if(c.up==='basalt')bonus({chips:60});
        if(c.up==='gold'&&this.odds(1,3))bonus({gold:1});
        if(c.up==='alabaster'){
          bonus({xmult:1.5});
          if(!k&&this.odds(1,6))x.shattered.push(c);
        }
        if(c.up==='natron'&&s.heat>0){s.heat--;bonus({text:'−1 heat'});}
        if(c.seal==='violet'&&!s.violet[c.id]&&this.makeItem('spell')){
          s.violet[c.id]=true;bonus({text:'Spell'});
        }
        if(c.mark) scoreMark(x,c,k);
      }
    }
    // A tiny custom deck can still deal every hand after a shatter.
    let canBreak=s.shoe.length+s.discard.length+s.hand.length+s.dealer.length+1-14;
    for(const c of x.shattered) if(canBreak>0&&!s.broken.includes(c.id)){
      s.broken.push(c.id);
      canBreak--;
    }
    if(s.sleeve.up==='iron')x.step({by:'card',card:s.sleeve.id,xmult:1.2});
    this.fx.fire('pile',{t:this,s:x});
    s.earned+=x.gold$;
    s.gold+=x.gold$;
    return x;
  }
  view(){
    const s=this.s,d=dealerFor(s),p=value(s.hand),dealer=s.phase==='play'?[s.dealer[0],null]:s.dealer,other=value(dealer);
    return {
      phase:s.phase,hand:s.hand,dealer,sleeve:s.sleeve,total:p.total,soft:p.soft,dealerTotal:other.total,dealerSoft:other.soft,
      heat:s.heat,maxHeat:this.maxHeat(),cost:this.cost(),cool:this.cool(),swapped:s.swapped,canSwap:this.canSwap(),
      ...(s.rules.cheatVersion>=366 ? {
        bustLocked:this.bustLocked(), changedOpener:!s.swapped&&!this.originalOpener(),
        natural:this.isNatural(p.total),
      } : {}),
      preview:s.sleeve?s.hand.map((_,i)=>value(s.hand.map((c,k)=>k===i?s.sleeve:c)).total):[],
      canHit:this.canHit(),canStand:s.phase==='play',deal:s.deal,deals:s.deals,score:s.score,bet:s.bet,count:s.count,
      seen:s.seen,shoe:s.shoe.length,reshuffles:s.reshuffles,rankCount:this.val('ledger',false)?[...s.unseen]:null,last:s.last,
      seats:[{seat:0,name:'You',cards:s.hand.length},{seat:1,id:d.id,name:d.name,cards:s.dealer.length}],
      name:d.name,rule:!s.gatekeeper?(s.classic&&d.classicHabit || d.habit):(d.stop!==17||d.soft?d.text:'Stands on 17. '+d.text),
      won:s.won,why:s.why,gold:s.gold,items:s.items,jokers:s.jokers,rules:s.rules,combos:s.combos,classic:s.classic,
    };
  }
  result(){
    const s=this.s;
    return {won:s.won,why:s.why,score:s.score,bet:s.bet,gold:s.gold,keeper:s.gatekeeper,stats:copy(s.stats),
      left:s.deals-s.deal,broken:s.broken,won$:[],added:[],held:[...s.hand,s.sleeve].filter(Boolean).map(c=>c.id)};
  }
  set(rules){Object.assign(this.s.rules,rules);if(rules.deals)this.s.deals=Math.max(this.s.deal,rules.deals);}
  give(o){
    const s=this.s;s.touched=true;
    if(o.joker&&jokerLogic[o.joker])s.jokers.push({key:'ct'+s.jokers.length,id:o.joker,state:freshState(jokerLogic[o.joker]),finish:o.finish||null});
    if(o.card){
      const c={...o.card,id:'test'+(s.given=(s.given||0)+1)};
      s.shoe.push(c);
      s.unseen[this.rank(c)]++;
    }
    if(o.score){
      s.score+=o.score;
      if(s.score>=s.bet){
        if(s.phase==='play') this.reveal(s.dealer[1]);
        s.last=null;
        s.won=true;
        s.why='bet';
        s.phase='over';
      }
    }
    if(o.gold)s.gold+=o.gold;
    this.dirty();
  }
}
