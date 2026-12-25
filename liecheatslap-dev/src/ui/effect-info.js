// Read-only descriptions for the inspection sheet. Resolve IDs in the active
// game so an item never inherits a different game's name or effect.
import { MARKS } from '../core/marks.js';
import { cardName, SUITS } from '../core/cards.js';

const ending = text => /[.!?]$/.test(text) ? text : text + '.';
const sealName = {slap:'cartouche', lie:'ribbon', cheat:'brand'};

export function effectInfo(game, kind, id, run) {
  const spell = kind === 'spell' && game.spells[id];
  const item = (category, key) => ({
    name: game.name(category, key), text: ending(game.text(category, key)),
  });
  if (spell?.makes) {
    const up = spell.makes;
    const result = {up, ...item('material', up)};
    if (up === 'gold') {
      result.text = result.text.replace('chance to pay', 'chance to earn');
      result.note = 'Each repeat gives you another chance.';
    }
    return result;
  }
  if (kind === 'god') {
    const move = game.combos[game.gods[id].combo];
    const level = run?.levelOf(move.id);
    const gain = run?.val('godLevels', 1);
    return {name: move.name, text: ending(move.text),
      note: level ? 'Level ' + level + ' → ' + (level + gain) : null};
  }
  if (kind === 'curse' && id === 'c_jewels') return item('finish','jeweled');
  if (kind === 'curse' && id === 'c_ink') {
    return {name: 'Possible ' + sealName[game.id] + 's', choices: Object.keys(game.cartouches).map(key => item('cartouche',key))};
  }
  if (spell && id === 's_shine') {
    return {name: 'Possible finishes', choices: Object.keys(game.finishes).map(key => item('finish',key))};
  }
  return null;
}

// Only the deck list is relevant here. Never use draw order, hidden hands or
// the game's random stream to build a preview.
export function previewCards(cards) {
  return cards.slice().sort((a,b) => a.rank-b.rank || SUITS.indexOf(a.suit)-SUITS.indexOf(b.suit));
}

export function previewChange(game, card, up) {
  const material = game.materials[up].name, old = game.materials[card.up]?.name;
  const keep = [MARKS[card.mark]?.name, game.cartouches[card.seal]?.name].filter(Boolean);
  const from = card.up === 'basalt' ? old : cardName(card);
  const label = [from, card.up !== 'basalt' && old, ...keep].filter(Boolean).join(' · ');
  const change = card.up === up ? 'Already ' + material + '. The bonus won’t stack.'
    : old ? 'Replaces ' + old + ' with ' + material + '.' : 'Adds ' + material + '.';
  return {label, after: {...card, up}, change, keep};
}
