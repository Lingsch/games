// Use the same material and spell definitions that the market and deck use.
import { h, rich } from './core.js';
import { picture, goodPicture } from './cards.js';

const examples = {
  lapis: 'A seven normally adds 7 chips. This seven adds 37 before any other bonuses.',
  carnelian: 'If you have 3 mult when this card scores, you now have 7 mult.',
  alabaster: 'A score of 10 mult becomes 15 mult. The card can break after scoring, removing it from the deck.',
  basalt: {
    cheat:'A hand of ten, seven and Lead is still 17. Win and Lead adds its chips.',
    slap: 'This block between two sevens can be the middle of a Sandwich. It cannot make a Double with another block.',
    lie: 'You can slip a Fieldstone in with a real seven and claim two sevens. That is a Half-Truth. A rival who calls it will catch you.',
  },
  gold: 'Each time the card scores you get a fresh chance. Three scores can pay anywhere from 0 to 3 gold.',
  iron: {
    cheat:'With Rail Iron up your sleeve, 10 mult becomes 12.',
    slap: 'Leave this card in your stack. If you score 10 mult while it is there, you get 11 mult. Playing it into the pile loses that bonus until you win it back.',
    lie: 'Hold this card and 10 mult becomes 12 mult. Playing it gives up the bonus until you get it back.',
  },
  malachite: {
    cheat:'An Opal heart and a spade can make a Flush. The card keeps its number.',
    slap: 'For a Flush, this seven of hearts can join two spades. Its rank is still seven.',
    lie: 'This seven can be a truthful six, seven or eight. On a deck that asks for suits it still counts only as a heart.',
  },
  natron: {
    cheat:'Win with Silver at 3 heat and it brings you down to 2 before the normal cooldown.',
    slap: 'When a rival wins a pile containing this card, the rival keeps the rest and you get this card back.',
    lie: 'Pick up a pile of six with one Dandelion in it and only five enter your hand. The Dandelion is back in the deck next round.',
  },
};

export function materialTopics(G) {
  const west=G.id==='cheat', slap = G.id === 'slap', seal = west ? 'brand' : slap ? 'cartouche' : 'ribbon', group = 'Materials';
  const overview = {
    id: 'materials', section: 'materials', group, title: 'How materials work', terms: 'material cards bonuses enhancements replace combine stack upgrade',
    paragraphs: [
      `A material changes a playing card for this run. A card can have {one material}, one ${west ? 'frontier mark' : slap ? 'hieroglyph' : 'emoji mark'} and one ${seal} at the same time. A new material replaces just the old material.`,
      `Buy a material spell or find one in a {Spells} ${west ? 'saddlebag' : slap ? 'Papyrus Scroll' : 'Farm Box'}. Choose the card to change. Some {Playing cards} offers already have materials. Tap a card to check before taking it.`,
      west ? 'Your winning cards score. Some materials also work while held in your sleeve.' : slap ? 'When you win a pile, the cards in it score. Some materials work while a card stays in your stack or when a rival takes it.' :
        'Your cards score when your play goes through. A successful Catch or Bait scores the whole pile. Some materials work while you hold a card or pick up a pile.',
    ],
  };
  const list = Object.values(G.materials).map(m => {
    const spell = Object.values(G.spells).find(x => x.makes === m.id);
    const effect = G.text('material', m.id);
    return {
      id: 'material-' + m.id, section: 'materials', group, title: m.name, material: m.id,
      terms: 'materials card spell bonus ' + spell.name, effect, spell,
      paragraphs: [effect + '.', examples[m.id][G.id] || examples[m.id]],
    };
  });
  return [overview, ...list, {
    id: 'seals', section: 'materials', group: 'Other card bonuses', title: west ? 'Brands' : slap ? 'Cartouches' : 'Card ribbons',
    terms: 'seals ' + Object.values(G.cartouches).map(d => d.name + ' ' + G.text('cartouche', d.id)).join(' '),
    paragraphs: [`A ${seal} gives a card a second effect. You can add one even if the card has a material. Look for {${G.curses.c_ink.name}} in the market.`],
  }];
}

function sample(G, up, seal) {
  return picture('face', { rank: 7, suit: 'H', game: G.id, up, seal }, 84);
}

export function materialPreview(G, t) {
  return h('span.matpic', sample(G, t.material));
}

export function materialDetail(G, t) {
  if (t.id === 'seals') return h('div.marklist', Object.values(G.cartouches).map(d =>
    h('div.markrow', h('span.matpic', sample(G, null, d.id)), h('div', h('h3', d.name), rich(G.text('cartouche', d.id))))));
  if (!t.material) return null;
  const spell = t.spell;
  return h('div.matdetail',
    h('div.matcompare', h('div', sample(G), h('b', 'Plain')), h('span', '→'), h('div', sample(G, t.material), h('b', t.title))),
    h('div.markrow', h('span.matpic', goodPicture(G, { kind: 'spell', id: spell.id }, 80)),
      h('div', h('small', 'Apply with'), h('h3', spell.name), rich(G.text('spell', spell.id)))));
}
