// Template stock, a shop's till and any goods with a recorded owner.
import { S, X, dayOf } from './core.js';
import { putRow } from './rules.js';

// Only a paid purchase establishes a restock date. A taken flag by itself
// can also mean theft, a deed pickup, or an older, unidentified removal.
export function recordShelfSale(id) {
  if (id) (S.world.sold ||= {})[id] = dayOf();
  S.stats.shelf = (S.stats.shelf || 0) + 1;
}

export function restockShelf(o) {
  const sold = S.world.sold;
  if (sold?.[o.id] == null || dayOf() - sold[o.id] < 5) return;
  if (X.shopClosed?.({id:o.owner}) || S.npc?.[o.owner]?.dead || S.world.moved?.[o.owner]) return;
  delete S.world.taken?.[o.id];
  delete sold[o.id];
  o.gone = false;
  if (o.mesh) o.mesh.visible = true;
}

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
