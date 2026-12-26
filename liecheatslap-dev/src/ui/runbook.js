// These views use settled snapshots. Opening an old page never changes the
// selected game, consumes a random number, or gives credit for an unlock.
import { h, sfx } from './core.js';
import { overlay, btn, closeButton, detail } from './sheets.js';
import { GAMES } from '../core/index.js';
import { journalEntry } from '../core/journal.js';
import { modeArt } from '../art/hall.js';
import { goodPicture } from './cards.js';
import { icon } from './icons.js';
import { emblem } from './bookplates.js';
import { exact, tableName } from './recap-data.js';
import { tableResult } from './recap.js';
import { credits, finishReason, observation, recordsFor } from './journal-view.js';

const games = {lie:'Lie',cheat:'Cheat',slap:'Slap'};
const deck = (G,r) => G.decks[r.deck]?.name || 'Unknown deck';
const level = (G,r) => G.hearts[r.heart-1]?.name || 'Difficulty '+r.heart;
const caption = (r) => tableName(r.gate,r.round);
const line = (label, value) => h('div.rj-line',h('span',label),h('b',value));
const sub = text => h('p.rj-sub',text);
const heading = (text,detail) => h('div.rj-heading',h('h3',text),h('i'),detail ? h('small',detail) : null);
const title = (mode,name,small,close) => h('header.rj-title',emblem(mode),
  h('div',h('small',small),h('h2',name)), closeButton(close));
const tabs = (pairs, initial, choose) => {
  const group = h('div.rj-tabs');
  for (const [id,label] of pairs) {
    const b = h('button',{'aria-pressed':String(initial===id),tap:()=>{
      if (b.getAttribute('aria-pressed')==='true') return;
      for (const el of group.children) el.setAttribute('aria-pressed',String(el===b));
      sfx('paper'); choose(id);
    }},label);
    group.append(b);
  }
  return group;
};
function recordGrid(mode, values, lifetime) {
  return h('div.rj-records',recordsFor(mode,values,lifetime).map(([k,v])=>
    h('div',h('small',k),h('b',v))));
}
function listEntry(G,row,number,show) {
  const result = row.won?'Won':'Lost';
  return h('button.rj-entry',{tap:()=>{sfx('paper');show(row);}},
    h('span.rj-stub',h('small','No. '+number),h('b.'+(row.won?'rj-green':'rj-red'),result)),
    h('span.rj-label',h('strong',deck(G,row)),h('span',level(G,row)+' · Gate '+row.gate),
      h('small',finishReason(row,G.id))),icon('right'));
}
export function openJournal(app, setup) {
  let mode = app.mode, filter = 'all';
  return overlay('runjournal',close=>{
    const root = h('div.sheet.rj'), body = h('div.rj-pages');
    const modes = tabs(Object.entries(games),mode,id=>{mode=id;filter='all';draw();});
    function draw() {
      const G = GAMES[mode], data = app.profile.s[mode], entries = data.history || [];
      root.dataset.game=mode;
      const recent = h('div.rj-list'), career = h('div.rj-career',
        [['Runs',data.runs],['Wins',data.wins],['Best play',data.records?.play ?? data.best?.score]]
        .map(([k,v])=>h('div',h('strong',exact(v||0)),h('span',k))));
      const select = h('select',{'aria-label':'Filter run history',on:{change:()=>{filter=select.value;fill();}}},
        [['all','All results'],['wins','Wins'],['losses','Losses']].map(([value,label])=>h('option',{value},label)));
      select.value=filter;
      const read = r => {
        const canSet = r.seed && G.decks[r.deck] && G.hearts[r.heart-1] &&
          app.profile.open(mode,'decks',r.deck) && app.profile.topHeart(mode,r.deck)>=r.heart;
        review(G,r,false,canSet ? ()=>{close();setup(mode,r);} : null);
      };
      function fill() {
        const visible = entries.map((r,i)=>[r,Math.max(data.runs||0,entries.length)-i])
          .filter(([r])=>filter==='all'||!!r.won===(filter==='wins'));
        recent.replaceChildren(...visible.map(([r,n])=>listEntry(G,r,n,read)));
        if(!visible.length) recent.append(h('div.rj-blank',entries.length ? icon('journal') : modeArt(124,100,2,mode),
          h('strong',entries.length ? 'No matching runs' : 'Your first '+games[mode]+' run'),
          h('p',entries.length ? 'Choose another result to see more runs.' :
            'Finish a regular run to see your lineup, score and seed here. Wins and losses both count.')));
      }
      fill();
      const records = ()=>h('section',recordGrid(mode,data.records || {play:data.best?.score},true),
        sub('Streaks count consecutive '+({lie:'successful bluffs',cheat:'winning deals',slap:'piles won'})[mode]+' at one table. Run streaks count consecutive victories in '+games[mode]+'.'),
        sub('Earlier best scores and recent wins count where saved. A dash means no record yet.'));
      const rec = records();
      body.replaceChildren(career,
        h('details.rj-fold',h('summary',icon('star'),'Personal records',icon('right')),rec),
        h('div.rj-order',heading('Recent runs'),entries.length ? select : null),
        recent,entries.length ? sub('Last 20 regular runs in '+games[mode]+', newest first.') : null);
      const head = title(mode,'Run journal','Lie, Cheat and Slap', close);
      if (!root.childElementCount) root.append(head,modes,body);
      else root.firstElementChild.replaceWith(head);
      body.scrollTop=0;
    }
    draw();return root;
  });
}

const breakdown = {
  lie:[['plays','Claims'],['liesPassed','Successful bluffs'],['caught','Caught bluffing'],['catches','Correct calls'],['wrongCalls','Wrong calls'],['baits','Baits']],
  slap:[['piles','Piles won'],['lostPiles','Piles lost'],['slaps','Good slaps'],['perfects','Perfect timing'],['wrongs','Wrong slaps'],['burned','Cards burned']],
  cheat:[['deals','Deals played'],['winsHand','Deals won'],['naturals','Winning naturals'],['swaps','Sleeve swaps'],['bustSaves','Bust saves'],['caught','Caught cheating']]
};
const bonus = c => h('span.rj-effects',credits(c).map(([key,value])=>h('b.rj-'+key,value)));
export function crewNote(run,j) {
  const book = run.s.journal;
  const c = book?.crew?.[j.key];
  if (!c || c.id!==j.id || !credits(c).length) return null;
  return h('div.rj-note',h('b',book.partial?'Since update':'This run'), bonus(c));
}
function crew(G,r) {
  const rows = r.crew || (r.jokers||[]).map(id=>({id,active:true}));
  const list = rows.filter(c=>G.jokers[c.id]);
  const member = c => {
    const info = G.jokers[c.id], fin = G.finishes?.[c.finish]?.name;
    return h('button.rj-person',{tap:()=>detail({game:G,kind:'joker',id:c.id,finish:c.finish})},
      goodPicture(G,{kind:'joker',id:c.id},55),
      h('span',h('strong',info.name),fin ? h('small',fin) : null,
        c.plays ? h('small',exact(c.plays)+' scoring play'+(c.plays===1?'':'s')) : null,
        credits(c).length ? bonus(c) : r.crew ? h('small','No direct bonus recorded') : null),icon('right'));
  };
  const left = list.filter(c=>!c.active), active = list.filter(c=>c.active);
  return h('section',heading(G.cast.group),active.length ? active.map(member) : sub('No '+G.cast.many+' in the row.'),
    left.length ? [heading('Earlier in the run'),left.map(member)] : null,
    r.crew && list.length ? sub('Totals include direct bonuses and net gold. The count beside each × bonus shows how often it applied. Scouting, extra chances and other indirect effects have no point value here.') : null);
}

function trail(r) {
  const tables = r.tables || [];
  if (!tables.length) return sub('Each completed table will show your score against the bet.');
  const result = h('section',heading('Table scores'),sub('The center line marks the bet. A full bar means double the bet or more. Finish bonuses count.'));
  let last;
  for (const [gate,round,score,bet,win,mult] of tables) {
    if (last!==gate) result.append(h('h3.rj-gate','Gate '+gate));
    last=gate;
    const gap = score-bet;
    result.append(h('div.rj-table'+(win?'':'.miss'),
      h('div',h('strong',round===2?'Gatekeeper':'Table '+(round+1)),h('span',exact(score)+' / '+exact(bet))),
      h('div.rj-track',h('i',{style:{width:Math.min(100,Math.max(0,50*score/(bet||1)))+'%'}})),
      h('small',win?'Won':'Lost',mult>1?' · ×'+mult+' finish':'',
        gap===0?' · Bet met exactly':' · '+exact(Math.abs(gap))+(gap>0?' over':' short'))));
  }
  return result;
}
function overview(G,r,live,again) {
  const mode=G.id, t=r.stats, note=observation(mode,r,live);
  const keeper=G.gatekeepers[r.keeper];
  const finding = typeof note==='string'? note : (G.jokers[note.id]?.name || 'One '+G.cast.one)+' contributed '+exact(note.gold)+' gold in this run.';
  return h('section',
    h('div.rj-headline',h('b.'+(live?'rj-now':r.won?'rj-green':'rj-red'),live?'In play':r.won?'Won':'Lost'),
      h('div',h('strong',deck(G,r)),h('small',level(G,r)+' · '+caption(r)))),
    keeper ? h('div.rj-keeper',keeper.name) : null,
    r.bet>0 ? tableResult({...r,killMult:r.killMult>1?r.killMult:null}) : null,
    live ? null : h('p.rj-why',finishReason(r,mode)),
    !live && mode==='cheat' && r.finalDeal ? sub('Last deal · '+r.finalDeal) : null,
    finding ? h('p.rj-finding',finding) : null,
    t ? [heading('Across the run'),line('Tables won',exact(r.rounds)),
      ...breakdown[mode].map(([k,n])=>line(n,exact(t[k]||0))),
      line('Gold spent',exact(t.spent||0)),line('Tables skipped',exact(t.skipped||0)),
      heading('Best this run'),recordGrid(mode,r.records)] :
      [sub('Earlier entry. Only the result, best play, final lineup and seed were saved.'),line('Best play',exact(r.best||0))],
    r.shared===false ? line('Decks','Separate') : null,
    line('Seed', h('span.rj-seed',String(r.seed || 'Unknown'))),
    again ? [btn('Set up this seed',again,'quiet wide small'),
      sub('Opens deck selection with this seed and difficulty. Current unlocks apply.')] : null);
}
function review(G,entry,live,setup) {
  return overlay('runreview',close=>{
    const body=h('div.rj-pages');
    const load=tab=>{
      body.replaceChildren(entry.partial ? sub('Partial history. Only recorded plays and tables are shown.') : null,
        tab==='crew'?crew(G,entry):tab==='tables'?trail(entry):overview(G,entry,live,setup ? ()=>{close();setup();} : null));
      body.scrollTop=0;
    };
    const nav=[['summary','Summary'],['crew',G.cast.many]];
    if (entry.tables) nav.push(['tables','Tables']);
    load('summary');
    return h('div.sheet.rj',{'data-game':G.id},
      title(G.id,live?'This run':'Run review',games[G.id]+' · '+deck(G,entry),close),
      tabs(nav,'summary',load),body);
  });
}

export function reviewRun(run) {
  return review(run.game,journalEntry(run),!['won','lost'].includes(run.s.phase));
}
