// All inputs use the current screen's own controls. No background actions or
// special timing rules for a controller, and no polling without a connection.
import { h, loop } from './core.js';
import { overlay, btn } from './sheets.js';

const shortcuts = {
  lie:   [['Play cards','Enter'],['Call',' '],['Let it go','l']],
  cheat: [['Hit or continue','h'],['Stand','s'],['Swap','x']],
  slap:  [['Flip','d'],['Slap',' '],['Fake','b']],
};
export function controlHelp(mode) {
  return overlay('controls', close => {
    const row = (a,b,c) => h('div.control-row',h('span',a),h('b',b),h('b',c));
    return h('div.sheet',h('h2','Controls'),
      row('Action','Keys','Gamepad'),
      row('Move focus','Arrows','D-pad'),
      row('Cycle focus','Tab','LB / RB'),
      row('Select','Enter','A'),
      row('Back','Esc','B'),
      row('Pause','P','Start'),
      h('h3', {lie:'Lie',cheat:'Cheat',slap:'Slap'}[mode]),
      shortcuts[mode].map(([name,key],i) => row(name,
        mode==='cheat' && !i ? 'H / Enter' : key===' ' ? 'Space' : key==='Enter' ? key : key.toUpperCase(),['X','Y','RT'][i])),
      mode==='slap'? null : h('p.sub',mode==='lie'?'Use the arrows to reach your hand. Space or A selects cards. Enter or X plays them.':
        'Use 1 to 9 or select a card to choose it for a swap. C shows the count.'),
      h('p.sub','On a standard controller, use the left stick to move and the right stick to scroll. Left and right adjust sliders.'),
      h('div.acts',btn('Done',()=>close(),'gold')));
  });
}

const targets = 'button,input,select,textarea,summary,a[href],[tabindex="0"]';
const usable = el => el && !el.disabled && el.tabIndex >= 0 &&
  !el.matches('.off,[aria-disabled=true]') && el.getClientRects().length &&
  getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).pointerEvents !== 'none';
const focus = el => {
  if (!el) return;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest',inline:'nearest'});
};
function adjust(el, dir) {
  if (el.matches('input[type=range]')) {
    dir > 0 ? el.stepUp() : el.stepDown();
    el.dispatchEvent(new Event('input',{bubbles:true}));
  } else if (el.matches('select')) {
    el.selectedIndex = Math.max(0,Math.min(el.length-1,el.selectedIndex+dir));
    el.dispatchEvent(new Event('change',{bubbles:true}));
  } else return false;
  return true;
}

// Compare targets by where they appear. Overlapping cards can have a different
// visual order from the one in which they were dealt.
function navigate(root,x,y,tab=0) {
  const from = document.activeElement;
  const items = [...root.querySelectorAll(targets)].filter(usable);
  const i = items.indexOf(from);
  if (!items.length) return;
  if (tab) {
    const start=i<0 ? (tab>0 ? -1 : 0) : i;
    return focus(items[(start+tab+items.length)%items.length]);
  }
  if (i<0) return focus(items.find(el=>el.matches('.mode.on,.deck.on,.handbox .hc,.ct-hit,footer .gold')) || items[0]);
  if (x && adjust(from,x)) return;
  if (y>0 && from.matches('.mode')) return focus(root.querySelector('.plays .gold'));
  const start = from.getBoundingClientRect();
  let nearest, best=Infinity;
  for (const el of items) {
    if (el===from) continue;
    const r=el.getBoundingClientRect();
    const dx=r.left-start.left+(r.width-start.width)/2;
    const dy=r.top-start.top+(r.height-start.height)/2;
    const ahead=dx*x+dy*y;
    if (ahead<3) continue;
    // Avoid snapping to the next row when traversing a fan.
    if (x && from.matches('.hc') && !el.matches('.hc')) continue;
    const off=Math.abs(x?dy:dx);
    if (ahead<off*.20 && !from.matches('.hc')) continue;
    const gap=Math.max(0,off-(x?r.height+start.height:r.width+start.width)/2);
    const cost=ahead + off*.22 + gap*2.8;
    if (cost<best) {best=cost; nearest=el;}
  }
  focus(nearest);
}

const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
const topDialog=()=>{
  const list=document.querySelectorAll('.over:not(.out)');
  return list[list.length-1];
};
function back(app,dialog) {
  if (dialog) document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  else if (app.screen.t) app.screen.pause();
  else app.screen.el.querySelector('.top .ic,.closex')?.click();
}
function act(app,index) {
  const screen=app.screen;
  if (!screen.t || screen.paused || screen.dead || screen.over) return;
  const key=app.mode==='cheat' && !index && screen.v.phase!=='play' ? 'Enter' : shortcuts[app.mode][index][1];
  screen.key({key,timeStamp:performance.now(),preventDefault(){}});
}

export function installAccess(app) {
  const css=document.documentElement.classList;
  const leavePad=()=>css.remove('pad-focus');
  document.addEventListener('pointerdown',leavePad,true);
  addEventListener('keydown',e=>{
    if (!e.isTrusted || !(e.target instanceof Element) || e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
    leavePad();
    const dialog=topDialog(), root=dialog || app.screen.el;
    const dir=arrows[e.key];
    if (dir) {
      if (e.target.matches('input,select,textarea,[contenteditable]')) return;
      if (dir[0] && root.matches('.setup') && (!root.contains(e.target) || e.target.matches('.deck'))) return;
      navigate(root,...dir);
    } else if (e.key==='Escape' && !dialog && !app.screen.t && !root.matches('.setup')) {
      if (!e.repeat) back(app);
    } else if (!dialog && app.mode==='lie' && e.target.matches('.hc')) {
      // A focused card must not swallow the shortcuts to call or submit.
      if (e.key===' ' && root.querySelector('.actbar[data-m=call]')) {
        if (!e.repeat) app.screen.key(e);
      } else if (e.key==='Enter' && app.screen.sel.length) {
        if (!e.repeat) app.screen.key(e);
      } else return;
    } else return;
    e.stopImmediatePropagation();
    e.preventDefault();
  },true);

  if (typeof navigator.getGamepads!=='function') return;
  let stop, previous, held='', repeatAt=0;
  const read=()=>{
    try {return Array.from(navigator.getGamepads()).find(p=>p?.connected && p.mapping==='standard');}
    catch {return null;} // The embedding page may disallow gamepad access.
  };
  function poll(dt,t) {
    if (document.hidden || !document.hasFocus()) {previous=null;return;}
    const pad=read();
    if (!pad) {stop?.(); stop=null; previous=null; leavePad();return;}
    const down=pad.buttons.map(button=>button.pressed);
    const dir=[down[14] || pad.axes[0]<-.6,down[15] || pad.axes[0]>.6,
      down[12] || pad.axes[1]<-.6,down[13] || pad.axes[1]>.6];
    const aim=dir.findIndex(Boolean);
    if (!previous || previous.index!==pad.index) {
      previous={index:pad.index,down}; held=aim; repeatAt=t+380;return;
    }
    const pressed=i=>down[i] && !previous.down[i];
    const button=[9,1,2,3,7,0,4,5].find(pressed);
    previous.down=down;
    const move=aim>=0 && (aim!==held || t>=repeatAt);
    if (move) repeatAt=t+(aim===held ? 115 : 380);
    held=aim;
    const scroll=pad.axes[3];
    if (button==null && !move && !(Math.abs(scroll)>.32)) return;
    css.add('pad-focus');
    const dialog=topDialog(), root=dialog || app.screen.el;
    if (button===9 || button===1) {
      if (button===1 || dialog?.matches('.pausem') || (!dialog && app.screen.t)) back(app,dialog);
    } else if (button===0) {
      const el=document.activeElement;
      if (!root.contains(el) || !usable(el)) navigate(root,0,0);
      else if (el.matches('.callb')) act(app,1);
      else if (el.matches('select')) adjust(el,el.selectedIndex===el.length-1 ? -el.selectedIndex : 1);
      else el.click();
    } else if (button===4 || button===5) navigate(root,0,0,button===4?-1:1);
    else if (button!=null) {
      if (!dialog) act(app,[2,3,7].indexOf(button));
    } else if (move) navigate(root,...[[-1,0],[1,0],[0,-1],[0,1]][aim]);
    else {
      const box=[...root.querySelectorAll('.sheet,.body,.gbody')].find(el=>el.scrollHeight>el.clientHeight+1);
      if (box) box.scrollTop+=scroll*dt*.68;
    }
  }
  function connect() {
    if (!stop && read()) {previous=null;stop=loop.add(poll);}
  }
  addEventListener('gamepadconnected',connect);
  addEventListener('focus',connect);
  connect();
}
