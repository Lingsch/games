// Table results use the existing save slot as a short-lived recovery record.
// This also covers a browser closing between the profile and next-table writes.
// The ID is independent of the seed so a deliberate replay can earn credit.
import { Profile } from '../core/index.js';
const receipt = () => Date.now().toString(36) + '-' +
  Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('-');

export function checkpoint(run) {
  const s = run.s;
  return { t: 'Gate ' + s.gate + ', ' + (['first table', 'second table', 'gatekeeper'][s.round] || 'table'), d: run.save() };
}

export function prepareResult(run, profile, res, lastSeats, pending) {
  const s = run.s, regular = s.mode === 'run' && !s.touched;
  const prior = pending ? pending.prior : s.banked;
  const id = pending?.id || receipt();
  const committed = regular && profile.s[s.game].receipt === id;
  let news = [], next;
  if (regular && !committed) {
    // Record on a copy. A failed write must not leak a partial win to the
    // current profile or to a later unrelated save (such as a new card back).
    next = new Profile(profile.save());
    s.banked = prior;
    news = next.record(run) || [];
    next.s[s.game].receipt = id;
  }
  // The staged run includes the updated banked totals. If credit is already
  // durable on reload, we can proceed to the shop without calling record twice.
  const staged = pending ? null : { t: 'Gate ' + s.gate + ', recover result', d: run.save(),
    pending: { id, prior, res, lastSeats: lastSeats.map(({id, out, score, cards}) => ({id, out, score, cards})) } };
  const final = s.phase !== 'shop';
  return { staged, next, news, final, saved: !!pending, credited: committed,
    trial: s.phase === 'won' && s.trial, game: s.game,
    after: final ? undefined : checkpoint(run) };
}

export function commitResult(tx, store, slot, profileSlot, blocked) {
  if (!tx.saved) {
    if (!slot.set(tx.staged)) return false;
    tx.saved = true;
  }
  // A second tab can finish, replace, or reset this slot while the retry
  // prompt is open. An old prompt must not credit a discarded result.
  if (!slot.current()) return false;
  if (!tx.credited) {
    if (tx.next && (blocked || !profileSlot.set(tx.next.s))) return false;
    if (tx.trial) {
      const trials = store.watch('trials'), existing = store.read('trials');
      if (!['empty','ok'].includes(existing.status)) return false;
      const all = existing.status === 'empty' ? {} : existing.value;
      const valid = x => x && typeof x === 'object' && !Array.isArray(x);
      if (!valid(all) || (tx.game in all && !valid(all[tx.game]))) return false;
      (all[tx.game] ||= {})[tx.trial] = 1;
      if (!trials.set(all)) return false;
    }
    tx.credited = true;
  }
  // The checkpoint remains in place until the write and read-back succeeded.
  return slot.set(tx.after);
}
