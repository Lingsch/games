import {canApplyLive, liveTargets} from '../core/live-cards.js';
import {markSet} from '../core/marks.js';
import {h, rich, sfx} from './core.js';
import {picture} from './cards.js';
import {btn, cardName, detail, overlay, toast} from './sheets.js';

const cardTitle = (c,g) => [cardName(c,g.id),g.materials[c.up]?.name,g.cartouches[c.seal]?.name,
  markSet(g.id)[c.mark]?.name].filter(Boolean).join(', ');

function pick(run,it,cards) {
  const game = run.game, mode=game.id, def=run.definition(it.kind,it.id);
  const {min,max}=def.targets;
  const sleeve=mode==='cheat' && run.table.s.sleeve?.id;
  const from=mode==='slap'?'Your deck':mode==='lie'?'Your hand':'Your cards';
  const scope=mode==='slap'?'Cards are sorted by suit. Draw order stays hidden.':
    mode==='lie'?'Only visible cards in your hand can be changed.':'The sleeve carries over to the next deal.';
  const count=max===1?'Choose one card.':min===max?'Choose '+min+' cards.':'Choose up to '+max+' cards.';
  if (mode!=='cheat') {
    const suits='SHDC';
    const bySuit=(a,b)=>suits.indexOf(a.suit)-suits.indexOf(b.suit);
    // Match the visible Lie hand, including the order of duplicate ranks.
    cards.sort(mode==='lie' ? (a,b)=>a.rank-b.rank || bySuit(a,b) || (a.id<b.id?-1:1)
      : (a,b)=>bySuit(a,b) || b.rank-a.rank);
  }
  return overlay('live-upgrade', close=>{
    const sel=new Set(), nodes=new Map();
    const target=h('p.target-readout',{'aria-live':'polite'},count);
    const apply=btn('Apply',()=>{if(!apply.disabled)close([...sel]);},'gold');
    apply.disabled=true;
    const update=()=>{
      for (const [id,node] of nodes) node.setAttribute('aria-pressed',String(sel.has(id)));
      const chosen=cards.filter(c=>sel.has(c.id));
      const i=run.s.items.indexOf(it);
      const valid=sel.size>=min && i>=0 && run.canUse(i,[...sel]).ok;
      apply.disabled=!valid;
      apply.textContent=sel.size?'Apply to '+sel.size:'Apply';
      target.textContent=!sel.size ? count : !valid && sel.size>=min ? 'Choose a different card.' :
        chosen.map(c=>cardTitle(c,game)).join(' · ');
    };
    const choices=cards.map(c=>{
      const inSleeve=c.id===sleeve;
      const el=h('button.target-card',{'aria-label':cardTitle(c,game)+(inSleeve?', sleeve':''),'aria-pressed':'false',
        tap:()=>{
          if(sel.has(c.id))sel.delete(c.id);
          else {if(sel.size>=max)sel.delete(sel.values().next().value);sel.add(c.id);}
          sfx('tick');update();
        }},picture('face',{...c,game:mode},mode==='slap'?62:90),
        inSleeve?h('span.sleeve-tag','Sleeve'):null);
      nodes.set(c.id,el);
      return el;
    });
    const columns = Math.min(cards.length,mode==='slap'?6:mode==='cheat'?4:5);
    return h('div.sheet.big.match-picker',{'data-mode':mode},
      h('h2',def.name),h('p.bonus-summary',rich(run.text(it.kind,it.id))),
      h('div.target-area',h('h3',from),h('p.sub',scope),
        h('div.target-grid',{style:{'--cols':columns}},choices)),
      h('div.target-foot',target,h('div.acts',apply,btn('Cancel',()=>close(null),'quiet'))));
  });
}

// Keep the table paused across both sheets. The detail's X, Escape and
// the picker's Cancel button cannot be interpreted as a purchase or cast.
export async function useUpgrade(screen,i) {
  const {app,run,game}=screen, item=run.s.items[i];
  if (!item || !canApplyLive(run,item.kind,item.id) || screen.paused || screen.dead || screen.over) return;
  const {kind,id}=item;
  screen.lineup.cancel();
  screen.paused=true;
  const current=()=>!screen.dead && app.screen===screen && app.run===run && run.s.items[i]===item;
  try {
    let requested=false;
    await detail({game,run,kind,id,item:i,table:screen,use:()=>{requested=true;}});
    if (!requested || !current()) return;
    const cards=liveTargets(run,kind,id);
    if(cards.length<run.definition(kind,id).targets.min) {
      toast(kind==='mark'?'No unmarked card available. Your mark is still in Items.':'No eligible cards right now. Your item is safe.');
      return;
    }
    const ids=await pick(run,item,cards);
    if(!ids || !current())return;
    const r=run.useItem(i,ids);
    if(!r.ok) {toast('Can’t change that card now. Your item is safe.');return;}
    app.saveRun(true);
    if(game.id!=='cheat'){
      const v=screen.t.view();
      screen.buildItems(v);
      // Copy only the altered property. A rival's card back or a hidden
      // pile entry must never be replaced by the face of a permanent card.
      const property=kind==='mark'?'mark':run.definition(kind,id).makes?'up':'seal';
      for(const c of run.chosen(ids)){
        const el=screen.cards.get(game.id==='lie'?'h'+c.id:c.id);
        if(el && !el.removed && !el.dead) {
          el.card={...el.card,[property]:c[property]};
          if(el.up)el.paint();
        }
      }
      if(game.id==='lie'){screen.syncHand(v,true);screen.mode(v);}
      screen.pump();
    }
    sfx('power');
    const chosen=run.chosen(ids);
    toast(chosen.length===1 ? cardName(chosen[0],game.id)+' upgraded.' : chosen.length+' cards upgraded.');
  } finally {
    if(!screen.dead && app.screen===screen && app.run===run)screen.resume();
  }
}
