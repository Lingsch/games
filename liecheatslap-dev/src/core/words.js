import { currentCurve } from './pressure.js';
import { moveValue } from './scoring.js';
// Names and words for everything in a game, shared by both. Words come from src/content.

import { markSet } from './marks.js';

const TABLES = {
  joker: 'jokers', god: 'gods', spell: 'spells', curse: 'curses', amulet: 'amulets', omen: 'omens', jar: 'jars', combo: 'combos',
  deck: 'decks', gatekeeper: 'gatekeepers', material: 'materials', cartouche: 'cartouches', finish: 'finishes', rival: 'rivals',
};

export function define(game, kind, id) {
  if (kind === 'mark') return markSet(game.id)[id];
  if (kind === 'heart') return game.hearts[id - 1];
  const table = game[TABLES[kind]];
  return table && table[id];
}

export function nameOf(game, kind, id) { const d = define(game, kind, id); return d ? d.name : null; }

export function textOf(game, kind, id, run = null) {
  const d = define(game, kind, id);
  if (!d) return null;
  if (kind === 'god') {
    const c = game.combos[d.combo], by = run ? run.val('godLevels', 1) : 1, level = run ? run.levelOf(d.combo) : 0;
    return `Raises {${c.name}} ${by > 1 ? 'two levels' : 'one level'} for {+${c.up[0] * by} Base} and {+${c.up[1] * by} Boost}${level ? ` (now {level ${level}})` : ''}`;
  }
  if (kind === 'combo' && !d.words) {
    const level = run?.levelOf(d.level || id) ?? 1;
    const {chips,mult} = moveValue(run?.s ?? {game:game.id,curve:currentCurve},d,level);
    const value = mult ? `{${chips} Base} × {${mult} Boost}` : `{+${chips} Base}`;
    return `${d.text}. ${value}`;
  }
  if (kind === 'rival') return d.habit;
  return typeof d.text === 'object' && d.text ? d.text[game.id] : d.text || '';
}

export const byId = list => Object.fromEntries(list.map(x => [x.id, x]));
