// Shared live lineup controls. Only the release commits. Pointer motion never
// pauses a table or becomes a tap on the underlying pile, deal or item.
import { set, sfx } from './core.js';
import { pausePortraitPainting } from './cards.js';
import { detail } from './sheets.js';

function position(el) {
  const r = el.getBoundingClientRect();
  return { x:r.x + r.width/2, y:r.y + r.height/2, w:r.width, h:r.height };
}
const delta = (x,y) => x+'px '+y+'px';

export class TableOrder {
  constructor(screen,row) {
    this.screen=screen;
    this.row=row;
    this.cancel=()=>this.finish(null,true);
    window.addEventListener('blur',this.cancel);
    window.addEventListener('resize',this.cancel);
  }
  destroy() {
    this.cancel();
    window.removeEventListener('blur',this.cancel);
    window.removeEventListener('resize',this.cancel);
  }
  index(key) { return this.screen.run.s.jokers.findIndex(j=>j.key===key); }
  ready() {
    const a=this.screen;
    return !a.dead && !a.paused && !a.over && !a.busy && !a.events.length &&
      a.app.screen===a && !document.querySelector('.over:not(.out)');
  }
  // Never edit a flip while in flight, a settling pile or a claim awaiting
  // a call or reveal. Cards with a timed ability still accept their normal tap.
  allowed() {
    const a=this.screen, s=a.t.s;
    if (a.dead || a.over || a.busy || a.events.length || s.phase==='over' || a.app.screen!==a) return false;
    if (a.game.id==='slap') return !s.air && !s.settle;
    if (a.game.id==='lie') return s.phase==='turn';
    return true;
  }
  stamp() {
    const s=this.screen.t.s;
    return s.dealt ?? s.plays ?? s.deal;
  }
  cards() { return Array.from(this.row.children).filter(el=>el.dataset.key); }
  // Use the actual ownership key even with duplicate characters. Reuse the
  // same canvases and do not restart deal, scoring or rival animations.
  move(key,to,drag) {
    const a=this.screen, from=this.index(key), cards=this.cards(), el=cards[from];
    if (!this.allowed() || from===to || !el || !cards[to] || el.dataset.key!==key ||
        a.run.s.jokers.some((j,i)=>cards[i]?.dataset.key!==j.key)) return;
    const focus = document.activeElement===el;
    const old = !set.calm && cards.map(position);
    if (!a.run.move(from,to).ok) return;
    this.row.insertBefore(el, to<from ? cards[to] : cards[to].nextSibling);
    a.orderChanged(from,to);
    if (focus) el.focus({preventScroll:true});
    if (old) {
      const next=cards.map(position);
      cards.forEach((node,i)=>{
        if (drag && node!==el) return;
        const x=old[i].x-next[i].x+(node===el && drag ? drag.dx : 0);
        const y=old[i].y-next[i].y+(node===el && drag ? drag.dy : 0);
        if (Math.abs(x)+Math.abs(y)<1) return;
        node._slide?.cancel();
        node._slide=node.animate([{translate:delta(x,y)},{translate:'0px 0px'}],
          {duration:145,easing:'cubic-bezier(.15,.75,.35,1)'});
      });
    }
    a.app.saveRun(false,false,170);
    sfx('tick');
  }
  inspect(key) {
    if (!this.ready()) return;
    const a=this.screen, run=a.run, i=this.index(key);
    if (i<0) return;
    const actions=[], j=a.t.jokersView?.()[i];
    const step=(label,n)=>({label,cls:'quiet',fn:()=>this.move(key,this.index(key)+n)});
    if (this.allowed()) {
      if (i>0) actions.push(step('Move left',-1));
      if (i+1<run.s.jokers.length) actions.push(step('Move right',1));
    }
    // A virtual click opens details for active powers too. Activate after
    // the sheet gives the table back its clock and input.
    const use=j?.ready ? ()=>queueMicrotask(()=>{
      const slot=this.index(key);
      if (slot>=0 && this.ready()) a.useJoker(slot);
    }) : null;
    const sheet=detail({game:a.game,run,kind:'joker',i,actions,use,table:a});
    if (a.hold) a.hold(sheet);
  }
  bind(el,j) {
    const key=j.key;
    el.classList.add('tap','order-card');
    el.dataset.key=key;
    el.tabIndex=0;
    if (el.tagName!=='BUTTON') el.setAttribute('role','button');
    el.setAttribute('aria-label',this.screen.game.jokers[j.id].name);
    el.setAttribute('aria-haspopup','dialog');
    el.addEventListener('keydown',e=>{
      if (!['Enter',' '].includes(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) this.inspect(key);
    });
    el.addEventListener('click',e=>{ if (!e.detail && !e.defaultPrevented) this.inspect(key); });
    el.addEventListener('pointerdown',e=>{
      if (e.button || !e.isPrimary || this.pointer || !this.ready()) return;
      const from=this.index(key);
      if (from<0) return;
      pausePortraitPainting();
      const p=this.pointer={id:e.pointerId,el,key,from,to:from,x:e.clientX,y:e.clientY,
        start:this.stamp(),allowed:this.allowed()};
      el.setPointerCapture(e.pointerId);
      if (this.screen.jk?.[from]?.j.active) p.hold=setTimeout(()=>{
        if (this.pointer!==p || p.moved) return;
        this.cancel();
        this.inspect(key);
      },420);
    });
    el.addEventListener('pointermove',e=>this.steer(e));
    el.addEventListener('pointerup',e=>this.finish(e,false));
    for (const kind of ['pointercancel','lostpointercapture']) el.addEventListener(kind,e=>this.finish(e,true));
  }
  steer(e) {
    const p=this.pointer;
    if (!p || p.id!==e.pointerId) return;
    let dx=e.clientX-p.x, dy=e.clientY-p.y;
    if (!p.moved) {
      if (Math.hypot(dx,dy)<8) return;
      p.moved=true;
      clearTimeout(p.hold);
      if (!p.allowed || !this.allowed() || p.start!==this.stamp()) return;
      const cards=this.cards();
      if (cards.length<2 || cards[p.from]!==p.el) return;
      p.cards=cards;
      cards.forEach(el=>el._slide?.cancel());
      p.pos=cards.map(position);
      p.wrap=p.pos.some(c=>Math.abs(c.y-p.pos[0].y)>c.h*.5);
      this.row.classList.add('ordering');
      p.el.classList.add('moving');
    }
    if (!p.cards) return;
    const c=p.pos[p.from];
    const x=c.x+dx, y=c.y+dy;
    const d=q=>(q.x-x)**2+(p.wrap?(q.y-y)**2:0);
    let to=p.from;
    for (let i=0;i<p.pos.length;i++) if (d(p.pos[i])<d(p.pos[to])) to=i;
    // Keep the lifted card near the lineup, even if the finger strays.
    const clamp=(value,axis)=>Math.max(Math.min(...p.pos.map(q=>q[axis]))-10,Math.min(Math.max(...p.pos.map(q=>q[axis]))+10,value));
    p.dx=clamp(x,'x')-c.x;
    p.dy=p.wrap ? clamp(y,'y')-c.y : set.calm ? 0 : -6;
    p.el.style.translate=delta(p.dx,p.dy);
    if (to===p.to) return;
    p.to=to;
    p.cards.forEach((el,i)=>{
      if (i===p.from) return;
      const dest=i>p.from && i<=to ? i-1 : i<p.from && i>=to ? i+1 : i;
      el.style.translate=delta(p.pos[dest].x-p.pos[i].x,p.pos[dest].y-p.pos[i].y);
    });
  }
  finish(e,cancel) {
    const p=this.pointer;
    if (!p || (e && e.pointerId!==p.id)) return;
    if (!cancel) this.steer(e);
    this.pointer=null;
    clearTimeout(p.hold);
    if (p.cards) {
      this.row.classList.remove('ordering');
      p.el.classList.remove('moving');
      for (const el of p.cards) el.style.translate='';
    }
    if (cancel || !this.ready() || this.index(p.key)!==p.from) return;
    const a=this.screen;
    if (p.moved) {
      p.el.blur();
      if (!p.cards || p.from===p.to || !this.allowed()) return;
      if (a.sync) { a.sync(e.timeStamp); a.pump(); }
      if (p.start===this.stamp() && this.ready()) this.move(p.key,p.to,p);
    } else {
      if (a.jk?.[p.from]?.j.active) { p.el.blur(); a.useJoker(p.from); }
      else this.inspect(p.key);
    }
  }
}
