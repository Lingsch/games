// The carousel and this index share a single selection in Setup.
import {h, rich, sfx} from './core.js';
import {icon} from './icons.js';
import {overlay, closeButton} from './sheets.js';

const plain = value => value.toLowerCase().replace(/[{}’']/g,'').replace(/[-.,!?]/g,' ').trim();

export function browseDecks(setup) {
  const {app, G, ids} = setup, g = G.id, profile = app.profile;
  const rows = ids.map((id,i) => {
    const d = G.decks[id], open = profile.open(g,'decks',id);
    const goal = !open && profile.goal(g,'decks',id);
    return {id, number:i+1, name:d.name, rule:d.text, open, wins:profile.cleared(g,id),
      unlock:goal && (goal.text + (goal.need > 1 ? ' (' + goal.have + ' of ' + goal.need + ')' : '')),
      search:plain(d.name+' '+d.text)};
  });
  let filter = 'all';
  const opened = rows.filter(r=>r.open).length;
  return overlay('deckbrowser', close => {
    const choose = row => close(row.id);
    const search = h('input', {type:'search', placeholder:'Name, number or rule', 'aria-label':'Find a deck',
      autocomplete:'off', autocapitalize:'off', spellcheck:'false', enterkeyhint:'go'});
    const filters = h('div.db-filters', {role:'group', 'aria-label':'Deck access'});
    const list = h('div.db-list');
    const view = h('button.db-view', {tap:()=>{
      const anchor = list.querySelector('.db-current') || list.firstElementChild;
      const y = anchor?.getBoundingClientRect(), box = list.getBoundingClientRect();
      const ref = y && y.top < box.bottom && y.bottom > box.top ? anchor :
        [...list.children].find(el => el.getBoundingClientRect().top >= box.top);
      setup.deckDetails = !setup.deckDetails;
      sfx('click'); render(ref?.dataset.deck);
    }});
    const jump = id => {
      const el = [...list.children].find(el => el.dataset.deck === id);
      if (el) list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
    };
    const reset = () => {filter='all'; search.value=''; render();};
    function tile(row) {
      const current = row.id===setup.deck;
      const state = row.open ? row.wins+' of 8 difficulties won' : 'Locked';
      const roof = h('span.db-tag', {'aria-hidden':'true'},h('span',String(row.number).padStart(2,'0')),
        current ? icon('check') : null,
        row.open ? h('span.db-wins',row.wins+'/8') : icon('lock'));
      const body = h('span.db-name',row.name);
      return h('button.db-tile'+(current?'.db-current':'')+(row.open?'':'.db-locked'),{
        'data-deck':row.id,'aria-pressed':String(current),
        'aria-label':row.number+'. '+row.name+'. '+state+'. '+row.rule.replace(/[{}]/g,'')+(row.unlock?'. '+row.unlock:''),
        tap:()=>choose(row),
      }, roof, body, setup.deckDetails ? h('span.db-rule',rich(row.rule)) : null,
         setup.deckDetails && row.unlock ? h('span.db-goal',icon('lock'),row.unlock) : null);
    }
    function render(anchor) {
      const query = plain(search.value), words = query.split(/\s+/);
      const number = /^#?\d+$/.test(query) ? Number(query.replace('#','')) : null;
      const matches = rows.filter(row=>
        (filter==='all' || row.open===(filter==='open')) &&
        (number!==null ? row.number===number : words.every(word=>row.search.includes(word))));
      list.classList.toggle('db-details',!!setup.deckDetails);
      view.replaceChildren(icon(setup.deckDetails?'grid':'lines'),setup.deckDetails?'Grid':'Rules');
      view.setAttribute('aria-label',setup.deckDetails?'Show deck grid':'Show deck rules');
      for(const el of filters.children) el.setAttribute('aria-pressed',String(el.dataset.filter===filter));
      list.replaceChildren(...matches.map(tile));
      if(!matches.length) list.append(h('div.db-none', 'No matching decks.', h('button',{tap:reset},'Show all')));
      list.scrollTop=0;
      if (anchor) jump(anchor);
    }
    for (const [key,name,n] of [['all','All',rows.length],['open','Open',opened],['locked','Locked',rows.length-opened]]) {
      filters.append(h('button',{'data-filter':key,disabled:!n,tap:()=>{filter=key;sfx('click');render();}},name,h('span',String(n))));
    }
    search.addEventListener('input',()=>render());
    search.addEventListener('keydown',e=>{
      if (e.key==='Enter' && !e.isComposing && list.children.length===1 && list.firstChild.dataset.deck) {
        e.preventDefault();close(list.firstChild.dataset.deck);
      }
    });
    render();
    requestAnimationFrame(()=>jump(setup.deck));
    return h('div.sheet.db-panel',{'data-game':g},
      h('header.sheetbar',h('h2',({lie:'Lie',cheat:'Cheat',slap:'Slap'})[g]+' decks'),view,closeButton(close)),
      search,filters,list);
  });
}
