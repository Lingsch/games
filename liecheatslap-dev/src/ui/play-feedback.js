// Draw only what has been settled by the table. None of these effects drive play.
import { h, clamp, set, num } from './core.js';
import { icon } from './icons.js';

function stamp(table, heading, detail, color, x, y, duration) {
  table.layer.querySelector('.play-stamp')?.remove();
  const el = h('div.play-stamp.'+color, {role:'status', style:{left:x+'px',top:y+'px','--life':duration+'ms'}},
    h('b',heading),detail ? h('span',detail) : null);
  table.layer.append(el);
  setTimeout(()=>el.remove(),duration);
}

export function slapResult(table, e) {
  const L=table.L, grade={perfect:'Perfect',great:'Great',good:'Good'}[e.grade] || 'Slap';
  const by=e.photo ? e.photo.ms+' ms ahead of '+table.nameOf(e.photo.seat) : '';
  const t=Math.max(0,e.ms);
  const when=t<1000?t+' ms':(t/1000).toFixed(2)+' s';
  const y=clamp(L.py+L.cw*.63,L.field.y+46,L.field.y+L.field.h-26);
  stamp(table,grade+' · '+when, by,e.grade==='perfect'?'perfect':'hit',L.px,y,by?1250:910);
}

export function verdict(table,e) {
  const {L}=table, misses=new Set(e.bad || []);
  const safe=!e.lie && misses.size>0;
  const who=e.seat===0?'You':table.rivals[e.seat]?.name || 'A rival';
  const heading=safe?'Bluff protected':who + (e.lie?' lied':' told the truth');
  const detail=safe?'The claim counts as true':misses.size?
    misses.size+' of '+e.cards.length+(e.cards.length===1?' card off claim':' cards off claim'):
    e.cards.length===1?'The card matches':'All '+e.cards.length+' cards match';
  for (const card of e.cards) {
    const c=table.cards.get(card.id);
    if (!c?.up) continue;
    const match=!misses.has(card.id);
    const seal=h('span.claim-seal.'+(match?'match':safe?'protected':'wrong'),
      { 'aria-label':match?'Matches claim':safe?'Protected':'Off claim' }, icon(match?'check':safe?'info':'close'));
    c.el.append(seal);
  }
  // The chips and mult will take this space at the next score event.
  const ms=set.speed>=4?380:760;
  stamp(table,heading,detail,safe?'perfect':e.lie?'falsehood':'honest',L.px,L.field.y+30,ms);
}

export function scoreReceived(table,ev,instant) {
  const box=table.hud.querySelector('.betbox');
  if (!box || !ev.total || !ev.bet) return;
  if (!set.calm) {
    table.glint?.cancel();
    table.glint=table.fill.animate([{filter:'brightness(1.8)'},{filter:'none'}],{duration:430,easing:'ease-out'});
  }
  if (!instant) return;
  box.querySelector('.quick-score')?.remove();
  const label=ev.steps.find(s=>s.by==='combo');
  const words=label ? table.comboName(label) : '';
  const el=h('span.quick-score',words?h('span',words):null,h('b','+'+num(ev.total)));
  box.append(el);
  setTimeout(()=>el.remove(),780);
}
