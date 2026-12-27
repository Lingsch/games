// Template stock, a shop's till and any goods with a recorded owner.
import { S, X, dayOf } from './core.js';
import { putRow } from './rules.js';

export function stock(merchant) {
  const { key, npc } = merchant;
  const state = S.npc[key] ||= {};
  if (X.shopClosed?.(npc)) return state;
  const arriving = state.delivery;
  const due = arriving?.day ?? (state.stockDay || 0) + 2;
  const ready = dayOf() >= due && X.supplyReady?.(npc, arriving) !== false;
  if (state.stock && !(state.stockDay < 0) && !ready) return state;

  const oldStock = state.stock || [];
  state.stock = (npc.sells || []).map(row => row.slice());
  state.gold = (npc.gold || 0) + (state.invest ? 400 : 0);
  state.stockDay = dayOf();
  X.stockUp?.(npc, state);
  if (ready) X.receiveSupply?.(npc, state, arriving);
  for (const [id, , marks] of oldStock) {
    if (marks?.length) putRow(state.stock, id, marks.length, marks);
  }
  return state;
}
