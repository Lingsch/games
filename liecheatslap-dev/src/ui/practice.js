// A few open-book examples. No Run, timers, random stream, saves or unlocks.
import { h, rich, set, sfx } from './core.js';
import { overlay, sheetHeading, bigPortrait, cardName } from './sheets.js';
import { picture } from './cards.js';
import { icon } from './icons.js';
import { GAMES } from '../core/index.js';

const titles = { slap: 'Slap', lie: 'Lie', cheat: 'Cheat' };
const guide = { slap:'ipuy', lie:'kawit', cheat:'eddie' };
const lesson = {
  slap: [
    ['Play a card', 'Tap your stack to flip a card onto the pile. If you slap without a matching pattern, you burn a card.'],
    ['Spot the double', 'Two eights in a row make a {double}. Tap the pile to slap it before your rival does.'],
    ['Answer a queen', 'You won that pile. Now a queen gives you two tries to play a face card or ace. You flipped a three. What next?'],
    ['Challenge passed', 'Your jack answers the queen. Your rival has {one try} to answer or you win the pile.']
  ],
  lie: [
    ['Pick a bluff', 'The claim is aces. You have none. Tap the {seven} and keep all four twos.'],
    ['Make the claim', 'You picked a seven. Play it face down and say it’s an ace. If nobody calls, you score.'],
    ['Catch a bluff', 'They let your bluff pass. Clara claims a two. This deck has four twos and you hold all four.'],
    ['Caught red-handed', 'Clara lied. She takes the whole pile. A wrong call would cost you the pile and your next turn.']
  ],
  cheat: [
    ['Take a hit', 'Get closer to 21 than the dealer. Your king and six make 16. Tap {Hit} to draw.'],
    ['Rescue a bust', 'You’re over 21. Swap the {eight} for the five up your sleeve. Tap the eight to see the new total.'],
    ['Check the heat', 'A swap adds {2 heat} here. Filling the meter loses the deal. You have room for this swap.'],
    ['Hold at 21', 'Your eight stays in the sleeve for the next deal. You can swap once per deal. Tap {Stand} to reveal the dealer’s card.'],
    ['21 beats 18', 'You won a deal. Each win earns points. Reach the {bet} before you run out of deals.']
  ]
};
const scoring = {
  slap: 'Score enough to meet the bet. Taking every card triples your score first.',
  lie: 'Going out doubles your score. Check the bet before you play your last card.',
  cheat: 'Count +1 for each 2 through 6 and −1 for each ten, face card or ace. A swap adds nothing.'
};
const twos = ['2S','2D','2C','2H'];
export function practice(game) {
  return overlay('practice', close => {
    const panel = h('div.sheet.lesson', { 'data-game':game });
    const progress = h('div.lesson-track'), stage = h('div.lesson-mat'), controls = h('div.lesson-choices');
    const title = h('h3'), tip = h('p'), note = h('p.lesson-note',{role:'status'}), guideId=guide[game];
    const text = h('section.lesson-text', {'aria-live':'polite'}, title, tip);
    const guideName = GAMES[game].rivals[guideId].name;
    const host = h('div.lesson-host',bigPortrait(guideId, 46, {}, game),h('span',guideName));
    const count = h('strong');
    panel.append(sheetHeading('Practice · ' + titles[game], close),
      h('div.lesson-progress', count, progress, h('span','No stakes')),
      h('div.lesson-content',stage,h('div.lesson-notes',text,note,controls)));
    const pages=lesson[game], last=pages.length-1;
    let index=0;
    const next = (effect='deal') => () => { sfx(effect, {mode:game}); index++; draw(); };
    const retry = message => () => {
      note.classList.add('tryagain');
      note.textContent=message;
      sfx('no');
    };
    const choose = (words, fn, cls='gold') => h('button.btn.'+cls, {tap:fn},words);
    function cards(list, opts={}) {
      const row = h('div.lesson-cards', {'data-n':list.length});
      list.forEach((id,i)=>{
        const back = id === '?';
        const face = back ? {game, id:game==='lie'?'farm-lotus':'lotus'} :
          {game, rank: 'A23456789TJQK'.indexOf(id[0])+1, suit:id[1]};
        const name = back ? 'Face down' : cardName(face,game);
        const fn = opts.pick?.(id);
        const node = h((fn?'button':'span')+'.lesson-card'+(id===opts.selected?'.picked':''), {
          tap:fn, 'aria-label':name, role:fn?null:'img',
          style:{'--rot':((i-(list.length-1)/2)*4)+'deg','--seq':i}
        },picture(back?'back':'face',face,104));
        row.append(node);
      });
      if (opts.action) return h('button.lesson-pile', {tap:opts.action,'aria-label':opts.label},row);
      return row;
    }
    function line(label,group,cls='') {
      stage.append(h('div.lesson-row'+cls,h('div.lesson-legend',label),group));
    }
    function slap(){
      const slapNow=next('slap'), play=next('deal');
      if(index < 2){
        line(index?'Double':'Pile',cards(index?['8C','8H']:['8C'], {
          action:index?slapNow:retry('One eight alone is safe. Tap your stack first.'),label:'Slap the pile'
        }));
        line('Your stack',cards(['?'], {action:index?retry('Both eights are on the pile. Slap them now.'):play,label:'Flip top card'}),'.stackline');
        controls.append(choose(index?'Slap the pile':'Flip a card',index?slapNow:play));
      }else{
        line(index===last?'Your rival’s turn':'One try left',cards(index===last?['QH','3S','JC']:['QH','3S']));
        if(index!==last)controls.append(choose('Slap',retry('There’s no combo. Flip again to answer the queen.'),'quiet'),choose('Flip again',play));
      }
    }
    function lie(){
      if(index<2)stage.append(h('div.practice-call','Claim · Aces'));
      else line(index===last?'Clara played a nine':'Clara says “one two”',cards(index===last?['9H']:['?']));
      const pick = id => id==='7D'?next('tick'):retry('That works as a bluff too. Keep your twos to check the next claim.');
      line('Your hand',cards(index<2?[...twos,'7D']:twos,{selected:index===1?'7D':null,pick:index===0?pick:null}));
      if(index===0) controls.append(choose('Pick the seven',next('tick')));
      if(index===1) controls.append(choose('Say “one ace”',next('claim')));
      if(index===2) controls.append(choose('Let it go',retry('All four twos are in your hand. Clara can’t have one.'),'quiet'),choose(set.call+'!',next('liar')));
    }
    function cheat(){
      const swapped = index>=3;
      const take = id => id==='8S'?next('tick'):retry(id==='KH'?'Trading the king leaves 19. Can you make 21?':'Trading the six leaves 23. Try the eight.');
      const hand = index===0?['KH','6C']:['KH','6C',swapped?'5H':'8S'];
      const label=['You · 16','You · 24','24 → 21','You · 21','You · 21'][index];
      const heat = h('div.practice-heat',h('span','Heat'),Array.from({length:6},(_,i)=>h('i'+(i<2 && swapped?'.filled':i<2 && index===2?'.pending':''))));
      stage.append(h('div.practice-dealer',host,cards(['TD',index===last?'8C':'?']),heat));
      stage.append(h('div.practice-hand',
        h('div', h('div.lesson-legend',label), cards(hand,{pick:index===1?take:null,selected:index===2?'8S':null})),
        h('div', h('div.lesson-legend','Sleeve'), cards([swapped?'8S':'5H']))));
      if(index===0)controls.append(choose('Hit', next('deal')));
      if(index===1)controls.append(choose('Pick the eight', next('tick')));
      if(index===2)controls.append(choose('Swap · +2 heat',next('swap')));
      if(index===3)controls.append(choose('Stand',next('reveal')));
    }
    function draw(){
      const focused=panel.contains(document.activeElement);
      const done=index===last;
      const [heading, body]=pages[index];
      panel.dataset.step=String(index);
      panel.classList.toggle('complete',done);
      title.textContent=heading;
      tip.replaceChildren(rich(body));
      note.classList.remove('tryagain');
      note.textContent=done?scoring[game]:'';
      count.textContent=done?'Complete':'Step '+(index+1)+' of '+last;
      progress.replaceChildren(...Array.from({length:last},(_,i)=>h('i'+(i<index?'.done':i===index?'.current':''))));
      controls.replaceChildren();
      stage.replaceChildren();
      if(game!=='cheat')stage.append(host);
      ({slap,lie,cheat})[game]();
      if(done)controls.append(choose('Again',()=>{index=0;draw();},'quiet'),choose([icon('check'),'Done'],()=>close()));
      if (focused) (stage.querySelector('button')||controls.querySelector('button.gold'))?.focus({preventScroll:true});
      panel.scrollTop=0;
    }
    draw();return panel;
  });
}
