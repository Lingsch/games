// In-play help yields to the next action. It never intercepts the timing
// controls or opens over a paused table, a score count or a result.
import { h, store, set, rich, onSetting } from './core.js';
import { closeButton } from './sheets.js';

const T = {
  slap: {
    start: 'Flip from your stack. {Slap the pile} when you spot a combo.',
    combo: 'That’s a combo. {Slap the pile!}',
    challenge: 'Answer a challenge with a {face card or ace}.',
    burned: 'A wrong slap sends a {burned card} under the pile.',
    edge: 'No cards? {Slap a combo} to get back in.',
    bluff: 'That was a {fake}. Watch the cards.',
    fake: '{Fake} a slap to trick a rival into burning a card.',
    score: 'Tap your {score} to see which cards paid off.'
  },
  lie: {
    start: 'Pick cards to match the {claim} or bluff.',
    call: 'Think it’s a lie? {Call it} before the next play.',
    sus: 'A wide eye means a rival {suspects you}.',
    caught: 'Caught bluffing. A {heavy hand} scores less.',
    tell: 'That was a {tell}. Tap a rival to learn theirs.',
    score: 'Tap your {score} to see what your moves earned.'
  },
  any: {
    gate: 'The {bet} is your score target. The third table has a {gatekeeper} with a special rule.',
    market: 'Tap a name to inspect. {Buy} and {Order} spend gold immediately. {Refresh} changes only today’s stock.',
    items: 'Tap an {item} to see how to use it.'
  }
};

export function coach(app) {
  const saved = store.get('seen', []);
  const seen = new Set(Array.isArray(saved) ? saved : []);
  let box, timer;
  const hide = () => {
    clearTimeout(timer);
    box?.remove();
    box = null;
  };
  function say(game,id) {
    const screen = app.screen, key = game+'.'+id, text = T[game]?.[id];
    if (!set.tips || !text || seen.has(key) || !screen || screen.dead || screen.over || screen.paused ||
        document.hidden || document.querySelector('.over:not(.out)')) return;
    if (box?.isConnected && box.dataset.id !== 'start' && id !== 'edge') return;
    hide();
    const menu = !screen.t;
    const el = box = h('aside.coach', {'data-id':id,role:'status'},
      h('span',rich(text)),menu ? closeButton(hide,'Dismiss tip') : null);
    if (menu) {
      // Reserve space from the first frame. A timed dismissal could move an
      // offer under the player's finger midway through a purchase.
      const body=screen.el.querySelector('.body');
      if (!body) { hide(); return; }
      body.prepend(el);
      const clear=()=>{if(box===el) hide();};
      screen.offs.push(onSetting(k=>{ if(k==='tips' && !set.tips) clear(); }),clear);
    } else screen.el.append(el);
    // Never cover a live rival, the card being flipped or a call control
    // when a hand is large or the phone is very short.
    if (!menu) {
      const bounds=el.getBoundingClientRect(), L=screen.L, top=screen.el.getBoundingClientRect().top;
      const clash = bounds.top < top+L.head.y+L.head.h ||
        (!L.wide && bounds.top < top+L.rivals.y+L.ph) ||
        (game==='lie' && bounds.top < top+L.py+L.cw*.7) ||
        (game==='slap' && !L.wide && screen.ch && bounds.top < top+L.field.y+64);
      if (clash) { hide(); return; }
    }
    seen.add(key);
    store.set('seen',[...seen]);
    if (!menu) timer=setTimeout(hide,id==='start'?5200:3000);
  }
  function table(screen) {
    const game = screen.game.id;
    if (screen.run.s.mode==='classic' && seen.size>3) return;
    let acted = false;
    function dismiss() { acted=true; if (screen.el.contains(box || null)) hide(); }
    const start = setTimeout(() => {
      if (!acted && !screen.busy && app.screen === screen && screen.t.view().turn===0) say(game,'start');
    },1250);
    screen.el.addEventListener('pointerdown',dismiss,true);
    screen.offs.push(onSetting(k=>{ if (k==='tips' && !set.tips) dismiss(); }));
    screen.offs.push(()=>{ clearTimeout(start); dismiss(); screen.el.removeEventListener('pointerdown',dismiss,true); });
    function hook(type, fn) {
      const before=screen['on_'+type];
      screen['on_'+type]=function(e){ fn(e); return before?.call(this,e); };
    }
    const count = screen.on_score;
    screen.on_score = async function(e) {
      dismiss();
      await count.call(this,e);
      if (e.seat===0 && app.screen===screen && screen.run.s.mode!=='classic' &&
          screen.t.s.phase!=='over') say(game,'score');
    };
    if (game==='slap') {
      hook('play',dismiss);
      hook('slap',dismiss);
      hook('land',e=>{
        const combos = screen.t.s.keeper==='khepri' && screen.t.s.dealt%8===0 ? screen.t.found() : e.combos;
        if (combos?.length && screen.scale===1) say(game,'combo');
        else if (screen.run.s.stats.rounds && screen.t.view().bluff?.ready) say(game,'fake');
      });
      hook('challenge',()=>say(game,'challenge'));
      hook('burn',e=>{ if(e.seat===0 && e.why==='wrong') say(game,'burned'); });
      hook('edge',()=>say(game,'edge'));
      hook('bluff',e=>{ if(e.seat>0) say(game,'bluff'); });
    } else {
      hook('claim',e=>{ dismiss(); if (e.seat>0 && !e.open) say(game,'call'); });
      hook('called',dismiss);
      hook('caught',e=>{ if(e.seat===0) say(game,'caught'); });
      hook('suspicion',()=>say(game,'sus'));
      hook('turn',e=>{ if(e.seat===0 && screen.t.view().lap>2) say(game,'sus'); });
      hook('tell',e=>{ if(!['pause','rush'].includes(e.tell)) say(game,'tell'); });
    }
  }
  return {say,table};
}
