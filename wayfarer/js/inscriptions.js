// Discovery belongs to one placed object. Identical loot and container stacks
// intentionally have no mark. Learning the name never advances a quest.
import { S, dayOf } from './core.js';
import { journal } from './rules.js';

export const tagMark={
  cell:'in_cotD',id:'in_cotD_i13',item:'x_tag',text:'TOBIAS',
  note:'The soldier’s tag on the table in the widow’s cottage has Tobias’s name on the back.'
};
export const appleMark={
  id:'in_store/store/apple_01',item:'f_harryapple',flag:'harryAppleSeen',text:'HARRY',
  note:'HARRY is cut around the stalk of a red apple at Odda’s. The leg of the first R bends back toward the A.'
};
export const books=[
  {id:'in_registrar_i4',flag:'deskLeft',text:'I   4 7',book:true,
   note:'Under the ledger on the left desk at the Registrar’s Office I found the first pair of numbers, 4 and 7.'},
  {id:'in_registrar_i5',flag:'deskRight',text:'II   2 9',book:true,
   note:'The ledger on the right desk at the Registrar’s Office has the second pair, 2 and 9.'}
];
export function markOf(cell,o) {
  if (cell.id==='in_store' && o.id===appleMark.id && o.item===appleMark.item &&
      cell.display?.get(o.mesh)===o && !S.world.taken[o.id]) return appleMark;
  if (cell.id==='in_registrar' && o.item==='x_ledger' && cell.loose.includes(o) &&
      !o.gone && !S.world.taken[o.id]) return books.find(b=>b.id===o.id);
  if (cell.id===tagMark.cell && o.id===tagMark.id && o.item===tagMark.item &&
      cell.loose.includes(o) && !o.gone && !S.world.taken[o.id]) return tagMark;
}
export function readMark(mark) {
  if (mark!==tagMark && mark!==appleMark && !books.includes(mark)) return false;
  const flag=mark.flag || 'tagInscription';
  if (S.world.flags[flag]) return false;
  S.world.flags[flag]={day:dayOf(),source:mark.id};
  journal(mark.note);
  return true;
}
