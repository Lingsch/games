// Discovery belongs to one placed object. Identical loot and container stacks
// intentionally have no mark. Learning the name never advances a quest.
import { S, dayOf } from './core.js';
import { journal } from './rules.js';

export const tagMark={
  cell:'in_cotD',id:'in_cotD_i13',item:'x_tag',text:'TOBIAS',
  note:'The soldier’s tag on the table in the widow’s cottage has Tobias’s name on the back.'
};
export function markOf(cell,o) {
  if (cell.id===tagMark.cell && o.id===tagMark.id && o.item===tagMark.item &&
      cell.loose.includes(o) && !o.gone && !S.world.taken[o.id]) return tagMark;
}
export function readMark(mark) {
  if (mark!==tagMark || S.world.flags.tagInscription) return false;
  S.world.flags.tagInscription={day:dayOf(),source:mark.id};
  journal(mark.note);
  return true;
}
