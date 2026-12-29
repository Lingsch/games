// Template stock, a shop's till and any goods with a recorded owner.
import { S, X, dayOf } from './core.js';
import { addItem, putRow, takeRow } from './rules.js';
import { ITEMS } from './data.js';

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

// A new merchant's pocket offers a small part of the till and one light
// item from each of the first two lines. These are views onto live stock.
// Older saves already have their samples inside the pocket, so leave them
// alone. Merely looking must neither reserve goods nor mint new ones.
export function pocketRows(e) {
  const n = e.npc, st = S.npc[e.key] ||= {};
  if (e.dead || st.dead) return [];
  if (!st.pocket) {
    st.pocket = (n.pocket || []).map(row => row.slice());
    const gold = Math.round((n.gold || 20) * .12 + 4);
    if (n.sells?.length) {
      const ids = n.sells.slice(0, 2).map(row => row[0]).filter(id => ITEMS[id]?.wt < 2);
      st.pocketTrade = { gold, ids };
    } else st.pocket.push(['gold', gold]);
  }
  const rows = st.pocket.filter(row => row[1] > 0);
  const trade = st.pocketTrade;
  if (!trade || X.shopClosed?.(n)) return rows;
  stock(e);
  const cash = Math.min(trade.gold, st.gold);
  if (cash > 0 && !rows.some(row => row[0] === 'gold')) rows.push(['gold', cash]);
  for (const id of trade.ids) {
    if (rows.some(row => row[0] === id)) continue;
    if (st.stock.some(row => row[0] === id && row[1] > 0)) rows.push([id, 1]);
  }
  return rows;
}

// Check the live purse and pocket again when the player actually takes it.
export function takePocket(e, id) {
  const shown = pocketRows(e).find(row => row[0] === id);
  if (!shown) return 0;
  const st = S.npc[e.key], trade = st.pocketTrade, count = shown[1];
  const source = { owner: e.key, id: 'pocket' };
  if (st.pocket.includes(shown)) {
    const planted = shown[2]?.length || 0;
    if (!takeRow(shown, count, source)) return 0;
    if (planted) st.hot = Math.max(0, (st.hot || 0) - planted);
  } else if (id === 'gold') {
    trade.gold = 0;
    st.gold -= count;
    addItem(id, count);
  } else {
    const row = st.stock.find(row => row[0] === id && row[1] > 0);
    if (!takeRow(row, count, source)) return 0;
    trade.ids = trade.ids.filter(k => k !== id);
  }
  return count;
}
