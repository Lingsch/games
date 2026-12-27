import {liveTargets} from '../core/live-cards.js';
import {markSet} from '../core/marks.js';
import {h, rich, sfx} from './core.js';
import {picture} from './cards.js';
import {cant, showDid} from './menus.js';
import {btn, cardName, detail, heldAction, overlay, toast} from './sheets.js';

const cardTitle = (c,g) => [cardName(c,g.id),g.materials[c.up]?.name,g.cartouches[c.seal]?.name,
  markSet(g.id)[c.mark]?.name].filter(Boolean).join(', ');

function pick(run,it,cards) {
  const game = run.game, mode=game.id, def=run.definition(it.kind,it.id);
  const {min,max}=def.targets;
  const sleeve=mode==='cheat' && run.table.s.sleeve?.id;
  const from=mode==='slap'?'Your deck':mode==='lie'?'Your hand':'Your cards';
  const scope=mode==='slap'?'Cards are sorted by suit. Draw order stays hidden.':
    mode==='lie'?'Only visible cards in your hand can be changed.':'The sleeve carries over to the next deal.';
  const count=it.id==='s_becoming'?'Pick the card to change, then the card to copy.':max===1?'Choose one card.':min===max?'Choose '+min+' cards.':'Choose up to '+max+' cards.';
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
      const chosen=[...sel].map(id=>cards.find(c=>c.id===id));
      const i=run.s.items.indexOf(it);
      const valid=sel.size>=min && i>=0 && run.canUse(i,[...sel]).ok;
      apply.disabled=!valid;
      apply.textContent=sel.size?'Apply to '+sel.size:'Apply';
      target.textContent=!sel.size ? count : !valid && sel.size>=min ? 'Choose a different card.' :
        it.id==='s_becoming' ? (chosen.length===1?'Change '+cardTitle(chosen[0],game)+'. Now pick the card to copy.':
          cardTitle(chosen[0],game)+' becomes '+cardTitle(chosen[1],game)) :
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

// Paint only public views of the dealt cards, never the deck's hidden copies.
function refreshTable(screen,def,before) {
  const {t,game,run}=screen;
  if(game.id==='cheat')return; // resume() repaints the hand, sleeve and running count
  const v=t.view();
  screen.buildItems(v);
  if(!def.table){
    const changed=JSON.stringify(run.s.jokers.map(j=>[j.key,j.id,j.finish]))!==before;
    if(changed){screen.buildJokers(v);screen.layout();}
    else screen.syncJokers(v);
    if (game.id==='lie') {
      for(const x of v.hand) {
        const el=screen.cards.get('h'+x.card.id);
        if(!x.hidden && el && !el.removed && !el.dead && el.up){
          el.card=x.card;
          el.paint();
        }
      }
      screen.syncHand(v,true);
      screen.mode(v);
    } else {
      for(const p of v.air ? [...v.pile,v.air] : v.pile) {
        const el=screen.cards.get(p.card.id);
        if(!p.dark && !p.dead && el && !el.removed && !el.dead) {
          el.card=p.card;
          if(el.up)el.paint();
        }
      }
      if(v.next)screen.nextId=null;
    }
    screen.gold(v.gold,0);
  }
  screen.pump();
}

// Pause the clock through inspection and targeting, including on rival turns.
// The original slot must still hold the same item when the player confirms.
export async function useHeldItem(screen,i) {
  const {app,run,game}=screen, item=run.s.items[i];
  if (!item || screen.paused || screen.dead || screen.over || screen.t.s.phase==='over') return;
  const {kind,id}=item, def=run.definition(kind,id);
  const ready=screen.t.view().items[i]?.ready;
  const current=()=>!screen.dead && !screen.over && app.screen===screen && app.run===run &&
    run.s.items[i]===item && run.table===screen.t && screen.t.s.phase!=='over';
  screen.lineup.cancel();
  screen.paused=true;
  try {
    let requested=false;
    await detail({game,run,kind,id,item:i,table:screen,...heldAction(run,i,ready),use:()=>{requested=true;}});
    if(!requested || !current())return;
    let ids=[];
    if(def.targets) {
      const cards=liveTargets(run,kind,id);
      if(cards.length<def.targets.min) {
        toast(kind==='mark'?'No unmarked card available. Kept in Items.':'No eligible cards right now. Kept in Items.');
        return;
      }
      ids=await pick(run,item,cards);
      if(!ids || !current())return;
    }
    const before=JSON.stringify(run.s.jokers.map(j=>[j.key,j.id,j.finish]));
    const r=run.useItem(i,ids);
    if(!r.ok){sfx('no');toast(cant(id,r.why));return;}
    app.saveRun(true);
    refreshTable(screen,def,before);
    sfx('power');
    if(r.armed!=null) toast(r.armed?'Armed for the next opportunity.':'Disarmed. Kept in Items.');
    else if(!def.table) showDid(run,r.did);
  } finally {
    if(!screen.dead && app.screen===screen && app.run===run) screen.resume();
  }
}
