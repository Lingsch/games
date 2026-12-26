// A small paged album. Never generate a portrait for an undiscovered slot.
import { h, set, sfx, clamp, zoom } from './core.js';
import { GAMES } from '../core/index.js';
import { goodPicture } from './cards.js';
import { RAR, detail, toast, btn } from './sheets.js';
import { icon } from './icons.js';
import { openGuide } from './guide.js';
import { arrival, emblem } from './arrival.js';

const normalize = text => text.toLowerCase().replace(/[{}.'’,-]/g,'');
const volumes = {lie:'Blue Ribbon Album',cheat:'Frontier Register',slap:'Royal Archives'};

export function castBook(screen) {
  const {app,body} = screen, mode = app.mode, G = GAMES[mode], pr = app.profile;
  const legends = screen.tab === 'legends';
  screen.books ||= {};
  const state = screen.books[screen.tab] ||= { start:0, filter:'all', q:'' };
  const entries = Object.values(G.jokers).filter(j => !legends || j.r === 'L').map((j,i) => {
    const found = pr.found(mode, 'joker', j.id);
    const locked = !found && !pr.open(mode, 'jokers', j.id);
    const number = String(i+1).padStart(3,'0');
    const terms = found ? [j.name,j.legacyName,G.text('joker',j.id),j.line,RAR[j.r]] : [];
    return {j,found,locked,number,words:normalize([number,...terms].join(' '))};
  });
  const total = entries.filter(x=>x.found).length;
  const cover = h('header.album-title', emblem(mode),
    h('div', h('small', volumes[mode]), h('h2',legends ? G.cast.legends : G.cast.group)),
    h('div.book-count',h('b',total + ' / ' + entries.length),h('small','Found')));
  const search = h('input',{type:'search',placeholder:'Name, old name or effect',value:state.q,
    autocapitalize:'off',autocomplete:'off','aria-label':'Search discovered characters'});
  const filter = h('select',{'aria-label':'Show characters'},
    [['all','All'],['seen','Found'],['missing','Missing'],['locked','Locked'],
      ...(legends?[]:[['C','Common'],['U','Uncommon'],['R','Rare'],['L','Legendary']])]
      .map(([value,label])=>h('option',{value},label)));
  filter.value = state.filter;
  const field = h('div.album-field', { 'aria-label':'Portraits' }), position = h('span',{'aria-live':'polite'});
  const width = Math.min(896, innerWidth / zoom);
  const cols = width < 515 ? 3 : width < 755 ? 4 : 6;
  const per = cols * 2, size = clamp(Math.floor((width-64)/cols)-9,60,121);
  const turn = delta => {
    const start = state.start + delta * per;
    if (start < 0 || start >= shown.length) return;
    state.start = start; sfx('paper'); fill(delta);
  };
  const prev = h('button',{'aria-label':'Previous page',tap:()=>turn(-1)},icon('left'));
  const next = h('button',{'aria-label':'Next page',tap:()=>turn(1)},icon('right'));
  const nav = h('div.album-nav',prev,position,next);
  const paper = h('div.album-paper', h('div.album-tools',search,filter),field,nav);
  const book = h('section.album',{'data-game':mode,style:{'--cols':cols,'--portrait':size+'px'}},cover,paper);
  const hint = h('div.legendhelp',btn('How to find ' + G.cast.legends,()=>openGuide(mode,'legends'),'small quiet'));
  body.className = 'body bookcase';
  body.replaceChildren(book,hint);
  function inspect({j,found,locked,number}) {
    sfx('click');
    if (found) return detail({game:G, kind:'joker',id:j.id,lore:1,
      actions:j.r==='L'?[{label:'Replay entrance',cls:'gold',fn:()=>arrival(G,j.id)}]:[]});
    const goal = locked && pr.goal(mode,'jokers',j.id);
    if (goal) return toast('Locked. ' + goal.text + (goal.need>1 ? ' ('+goal.have+' of '+goal.need+')' : ''),null,4200);
    toast(j.r==='L' ? 'Look for {'+G.curses.c_soul.name+'} in a regular run.' :
      'No. ' + number + ' is available. Recruit this ' + G.cast.one + ' in a regular run to add the portrait.');
  }
  function tile(item) {
    const {found,locked,number,j} = item, mark = pr.s[mode].jokerMarks[j.id];
    const card = h('button.album-card.cell'+(found?'':'.unk'),{
      'aria-label':found ? j.name : (locked?'Locked':'Not found yet')+' · '+number,
      tap:()=>inspect(item)
    }, h('div.mount',found ? null : h('div.card-back',emblem(mode),icon(locked?'lock':'help'))),
      h('div.caption', h('span',number),found? h('b',{class:'ink-'+j.r},RAR[j.r]):h('b',locked?'Locked':'Unseen')));
    if (found) {
      if (mark) card.querySelector('.mount').append(h('i.bookmark',{title:'Won on '+G.hearts[mark-1]?.name},icon('star')));
      card._paint = () => card.querySelector('.mount').prepend(goodPicture(G,{kind:'joker',id:j.id},size));
      screen.io.observe(card);
    }
    return card;
  }
  let shown = [];
  screen.io = new IntersectionObserver((events, io) => {
    for (const e of events) if (e.isIntersecting && e.target.isConnected) {
      io.unobserve(e.target); e.target._paint();
    }
  },{root:body,rootMargin:'100px'});
  function fill(delta=0) {
    const terms = normalize(state.q.trim()).split(/\s+/), f = state.filter;
    shown = entries.filter(e => (f==='all' || (f==='locked' && e.locked) || (f==='seen' && e.found) ||
      (f==='missing' && !e.found) || (f===e.j.r && e.found)) && terms.every(t=>e.words.includes(t)));
    const n = shown.length, pages = Math.ceil(n/per);
    if (state.start >= n) state.start=0;
    state.start = Math.floor(state.start/per)*per;
    prev.disabled = !state.start; next.disabled = state.start+per>=n;
    position.textContent = n ? 'Page '+(1+state.start/per)+' of '+pages : 'No matches';
    screen.io.disconnect();
    field.replaceChildren(...shown.slice(state.start,state.start+per).map(tile));
    if (!n) field.append(h('div.no-entries',
      h('p', f==='seen' && !total ? 'Recruit a character in a regular run to fill your album.' :
        'Try another filter. Search covers the characters you’ve found.'),
      btn('Show all',()=>{search.value=state.q='';filter.value=state.filter='all';fill();},'small quiet')));
    if (delta && !set.calm) field.animate([{opacity:.52,transform:'translateX('+delta*13+'px)'},{opacity:1,transform:'none'}],{duration:165,easing:'ease-out'});
  }
  search.addEventListener('input',()=>{state.start=0;state.q=search.value;fill();});
  filter.addEventListener('change',()=>{state.start=0;state.filter=filter.value;fill();});
  let down;
  field.addEventListener('pointerdown',e=>{if (e.isPrimary && !e.button) down=e;});
  field.addEventListener('pointercancel',()=>down=null);
  field.addEventListener('pointerup',e=>{
    const a=down; down=null;
    if (!a || a.pointerId!==e.pointerId) return;
    const dx=e.clientX-a.clientX;
    if(Math.abs(dx)>48 && Math.abs(dx)>1.8*Math.abs(e.clientY-a.clientY)){
      e.stopPropagation();turn(dx<0?1:-1);
    }
  },true);
  book.addEventListener('keydown',e=>{
    if (e.target===search || e.target===filter) return;
    if (e.key==='ArrowRight'||e.key==='ArrowLeft') {e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}
  });
  fill();
}
