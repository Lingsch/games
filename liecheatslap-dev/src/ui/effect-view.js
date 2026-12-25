import { h, rich } from './core.js';
import { picture } from './cards.js';
import { previewChange, previewCards } from './effect-info.js';

const face = (game, card) => picture('face', {...card, game:game.id}, 62);

// Native selection works on a phone or keyboard without a second game menu.
// This never selects a real spell target. Take and Use still ask separately.
function comparison(game, cards, up) {
  const list = previewCards(cards);
  const output = h('div.tryresult', {'aria-live':'polite'});
  function show(index) {
    const card = list[index], {after, change, keep} = previewChange(game,card,up);
    const frame = (caption,c) => h('span.tryface', face(game,c), h('small',caption));
    output.replaceChildren(h('div.trysides', frame('Now',card), h('b','→'), frame('After',after)),
      h('span', change, keep.length ? ' Keeps ' + keep.join(' and ') + '.' : ''));
  }
  const picker = h('select', {'aria-label':'Preview on a deck card', on:{change:e=>show(e.target.selectedIndex)}},
    list.map((c,i) => h('option',{value:String(i)},previewChange(game,c,up).label)));
  const toggle = h('details.tryon', h('summary','Preview on your cards'), h('div.tryselect', picker), output,
    h('small','Preview only. Choose your target when you cast.'));
  toggle.addEventListener('toggle', () => {
    const sheet = toggle.closest('.sheet');
    if (!sheet) return;
    sheet.classList.toggle('comparing', toggle.open);
    if (!toggle.open) { sheet.scrollTop = 0; return; }
    show(picker.selectedIndex);
    // Keep the new content in view without scrolling the market beneath it.
    const top = toggle.getBoundingClientRect().top - sheet.querySelector('.sheetbar').getBoundingClientRect().bottom;
    sheet.scrollTop = Math.min(sheet.scrollHeight - sheet.clientHeight, Math.max(0, sheet.scrollTop + top));
  });
  return toggle;
}

export function effectView(game, info, run) {
  const cards = info.up && run?.s.cards;
  const seal = {cheat:'brands',lie:'ribbons',slap:'cartouches'}[game.id];
  const sample = {rank:7,suit:'H',up:info.up};
  return h('section.effectnote', {'aria-label':info.name, 'data-mode':game.id},
    h('div.effectmain',
      info.up ? h('span.tryface', {'aria-hidden':'true'},face(game,sample)) : null,
      h('div.effectcopy', h('h3',info.name), info.text ? h('p',rich(info.text)) : null,
        info.note ? h('small',info.note) : null)),
    info.choices?.map(choice=>h('div.effectoption',h('strong',choice.name+' '),rich(choice.text))),
    info.up ? h('div.keepnote','Replaces any previous material. Keeps marks and '+seal+'.') : null,
    cards?.length ? comparison(game,cards,info.up) : null);
}
