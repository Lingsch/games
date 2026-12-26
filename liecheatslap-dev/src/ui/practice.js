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
const topics = {slap:'Pile turnover', lie:'Going out', cheat:'Card counting'};
const extra = {
  slap: [
    ['Khepri the Roller', 'Every eighth play, Khepri reverses the face-up cards. The four is on top. Turn the pile to see what changes.'],
    ['Check the new top', 'The bottom seven is on top now. Can you take the pile before the next card lands?'],
    ['Double sevens!', 'You caught the double. The burned card stayed underneath. Only face-up cards count.']
  ],
  lie: [
    ['Your last card', 'You have 188 points. The bet is 810. Play your seven and see if going out wins the table.'],
    ['Enough to win?', 'Nobody called. Your seven earned 215. Double your new total. Did you meet the bet?'],
    ['Four points short', '403 × 2 gives 806. That ends the run. Try the same play with two more points earned earlier.'],
    ['Right on the bet!', 'This time, 190 + 215 gives 405. Going out doubles it to 810. You win the table.']
  ],
  cheat: [
    ['Read the shoe', 'Start at zero. Count every visible card once, including your sleeve. What’s the running count?'],
    ['A second chance', 'You hit an eight and busted at 22. Swap the nine for the seven to make 20. What will the count be?'],
    ['The dealer reveals', 'You stood at 20 with a count of +1. The dealer turns over a king. What count carries into the next deal?'],
    ['You beat 18!', 'Your Cowboys used +1 when you stood. The king brought the count back to zero.']
  ]
};
const reminder = {
  slap:'Khepri counts across piles. Even a short pile can turn.',
  lie:'Check the Go out ×2 target before playing your last card.',
  cheat:'In a standard deck, a positive count favors high cards.'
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
    let advanced=false, index=0, pages=lesson[game], last=pages.length-1;
    const menu = h('div.lesson-switch',{role:'group','aria-label':'Choose a lesson'},
      ...['Basics',topics[game]].map((name,i)=>h('button',{
        tap:()=>{
          if (advanced===!!i) return;
          sfx('click');
          advanced=!!i;
          pages=(advanced?extra:lesson)[game];
          last=pages.length-1;
          index=0;
          draw();
        }
      },name)));
    const bar = sheetHeading('Practice · ' + titles[game], close);
    bar.insertBefore(menu,bar.lastChild);
    panel.append(bar,
      h('div.lesson-progress', count, progress, h('span','No stakes')),
      h('div.lesson-content',stage,h('div.lesson-notes',text,note,controls)));
    const next = (effect='deal') => () => { sfx(effect, {mode:game}); index++; draw(); };
    const retry = message => () => {
      note.classList.add('tryagain');
      note.textContent=message;
      sfx('no');
      if (panel.scrollHeight > panel.clientHeight) panel.scrollTop = panel.scrollHeight;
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
    // The left end of the row is always the bottom. The burn stays put.
    function turnover(){
      const turned=index>0, won=index===last, action=won?null:turned?next('slap'):next('deal');
      const live=['7H','7C','2D','4S'];
      const pile=cards(['?',...(turned?live.reverse():live)],{
        action, label:turned?'Slap the pile. Top pair, seven of hearts and seven of clubs.':'Turn the pile. Four of spades on top.'
      });
      stage.append(
        h('div.lesson-roller',bigPortrait('khepri',46,{},game),
          h('span','Khepri',h('small',won?'Double':turned?'After turnover':'Before turnover')),
          h('b',{'aria-label':'Eighth card played'},'8/8')),
        h('div.practice-pile',pile,
          h('div.practice-position',h('span','Burned'),h('span','Top'))),
        h('div.lesson-legend',won?'Pile won':turned?'Seven on top':'Four on top'));
      if(!turned) controls.append(choose('Turn the pile',action));
      else if(!won) controls.append(
        choose('Wait',retry('Two sevens on top. Slap the double!'),'quiet'),
        choose('Slap',action));
    }
    // Example from Farmstead. The unchallenged seven earns Plain Truth,
    // Last Word, crowd and hand bonuses. Floor(32 × 3 × 1.4 × 1.6) = 215.
    function finish(){
      const scored=index%2, second=index>=2, done=index===last;
      const score=188+(second?2:0)+(scored?215:0);
      const play=next('claim');
      stage.append(h('div.lesson-numbers',
        h('span','Score', h('b',score)),h('span','Go out ×2', h('b',405)),h('span','Bet',h('b',810))),
        h('div.lesson-barn',
          cards(['7H'],{action:scored?null:play,label:'Play the seven'}),
          h('div',h('span',scored?'Plain Truth + Last Word':'Your last card'),
            h('strong',scored?'+215':'One seven'))),
        h('div.lesson-legend',done?'405 × 2 = 810':scored?'403 × 2 = ?':second?'Try again · 190 points':'Claim · Sevens'));
      if(!scored) controls.append(choose('Say “one seven”',play));
      else if(!done) controls.append(
        choose('Yes',retry('You need 405 before doubling. You have 403.'),'quiet'),
        choose('No',next('reveal'),'quiet'));
    }
    function counting(){
      const revealed=index>=2, done=index===last;
      const mine=index===0?['5D','9H']:['5D',revealed?'7C':'9H','8D'];
      const pile=(label,list)=>h('div',h('div.lesson-legend',label),cards(list));
      stage.append(
        h('div.practice-count-key',h('span','2–6',h('b','+1')),h('span','7–9',h('b','0')),h('span','10 J Q K A',h('b','−1'))),
        h('div.practice-count-top',pile(revealed?'Dealer · 18':'Dealer',['8S',revealed?'KD':'?']),
          pile('Sleeve',[revealed?'9H':'7C'])),
        h('div.practice-count-bottom',pile('You · '+(revealed?20:index?22:14),mine),
          h('div.practice-meter',h('span',done?'Count':revealed?'At stand':index?'Before swap':'Start'),
            h('b',done||index===0?'0':'+1'))));
      if(done)return;
      const tryAgain=[
        'Only the five adds a point. Ignore the face-down card.',
        'Eight adds zero. Count each card only once.',
        'Count the king once. Subtract one from +1.'
      ];
      ['−1','0','+1'].forEach((n,i)=>{
        const correct=i===(revealed?1:2);
        controls.append(choose(n,correct?next(index===1?'swap':'deal'):retry(tryAgain[index]),'quiet'));
      });
    }
    function draw(){
      const focused=panel.contains(document.activeElement);
      const done=index===last;
      const [heading, body]=pages[index];
      panel.dataset.step=String(index);
      panel.dataset.lesson=advanced?'extra':'basics';
      [...menu.children].forEach((option,i)=>option.setAttribute('aria-pressed',String(advanced===!!i)));
      panel.classList.toggle('complete',done);
      title.textContent=heading;
      tip.replaceChildren(rich(body));
      note.classList.remove('tryagain');
      note.textContent=done?(advanced?reminder:scoring)[game]:'';
      count.textContent=done?'Complete':'Step '+(index+1)+' of '+last;
      progress.replaceChildren(...Array.from({length:last},(_,i)=>h('i'+(i<index?'.done':i===index?'.current':''))));
      controls.replaceChildren();
      stage.replaceChildren();
      if(advanced) ({slap:turnover,lie:finish,cheat:counting})[game]();
      else {
        if(game!=='cheat')stage.append(host);
        ({slap,lie,cheat})[game]();
      }
      if(done)controls.append(choose('Again',()=>{index=0;draw();},'quiet'),choose([icon('check'),'Done'],()=>close()));
      if (focused && !menu.contains(document.activeElement))
        (stage.querySelector('button')||controls.querySelector('button.gold')||controls.querySelector('button'))?.focus({preventScroll:true});
      panel.scrollTop=0;
    }
    draw();return panel;
  });
}
