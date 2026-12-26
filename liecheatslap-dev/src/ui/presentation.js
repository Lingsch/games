// A brief first paint on the playable title. No timers gate the controls.
import { h, set } from './core.js';
import { sheetHeading, overlay } from './sheets.js';
import { modeArt } from '../art/hall.js';

export function titlePolish(root) {
  const boot = document.querySelector('.boot');
  const title = root.querySelector('.titlebox');
  if (!title || !title.animate || set.calm || set.speed >= 4 || document.hidden) {
    boot?.remove();
    return;
  }
  const active = [];
  const pace = set.speed === 2 ? .55 : 1;
  function end() {
    for (const a of active) a.cancel();
    boot?.remove();
    for (const name of ['pointerdown','keydown','visibilitychange']) document.removeEventListener(name,end,true);
  }
  for (const name of ['pointerdown','keydown','visibilitychange']) document.addEventListener(name,end,true);
  // Animate the lettering and painted surfaces inside each button. All hit
  // targets stay fixed, including Play and Continue on a saved game.
  title.querySelectorAll('.logo span').forEach((span,i)=>{
    active.push(span.animate([
      {transform:'translateY(6px)',opacity:.68},
      {transform:'translateY(-1px)',opacity:1,offset:.72},
      {transform:'translateY(0)'}
    ],{duration:300*pace,delay:i*38*pace,fill:'backwards',easing:'ease-out'}));
  });
  title.querySelectorAll('.mode-art').forEach((c,i)=>{
    active.push(c.animate([
      {transform:'scale(1.075)',opacity:.83},
      {transform:'scale(1)',opacity:1}
    ],{duration:310*pace,delay:(95+i*60)*pace,fill:'backwards',easing:'ease-out'}));
  });
  Promise.all(active.map(a=>a.finished.catch(()=>{}))).then(end);
}

// Credits live under Settings and never appear automatically.
export function credits(mode) {
  return overlay('credits',close=>{
    const item=(game,name,tradition)=>h('div.credit-mode',{'data-game':game},
      modeArt(108,84,2,game),h('b',name),h('small',tradition));
    const row=(what,who)=>h('div.credit-row',h('span',what),h('b',who));
    return h('div.sheet.credit-page',{'data-game':mode},
      sheetHeading('Credits',close),
      h('div.credit-print',
        h('h3','Lie, Cheat and Slap'),
        h('div.credit-ornament',h('i'),h('b','Jon’s Games'),h('i')),
        h('div.credit-set',item('lie','Lie','Bullshit'),item('cheat','Cheat','Blackjack'),item('slap','Slap','Egyptian Ratscrew'))),
      h('div.credit-list',
        row('Development tools','JavaScript · esbuild'),
        row('Illustration','Canvas · SVG'),
        row('Music and sound','Web Audio'),
        row('Display type','Lintel')),
      h('small.credit-version','Version '+VERSION));
  });
}
