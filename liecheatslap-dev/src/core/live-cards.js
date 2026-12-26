// In a match, the permanent deck and the dealt cards are distinct objects.
// Match them by stable card ID, including after loading a checkpoint.
import { markSet } from './marks.js';

export function isUpgrade(game, kind, id) {
  if (kind === 'mark') return Object.hasOwn(markSet(game.id), id);
  if (kind === 'curse') return id === 'c_ink' && !!game.curses[id];
  if (kind !== 'spell') return false;
  const def = game.spells[id];
  return !!def?.targets && (id === 's_westbrand' || !!def.makes && Object.hasOwn(game.materials, def.makes));
}

function active(run) {
  return run.s.phase === 'table' && run.s.mode !== 'classic' && !!run.table && run.table.s.phase !== 'over';
}

export function canApplyLive(run, kind, id) {
  return active(run) && isUpgrade(run.game, kind, id);
}

// Keep hidden locations and draw order out of the picker. Slap's yourDeck()
// includes permanent cards in flight, won by a rival or resting out this
// round, but excludes shattered cards and separate opponents' decks.
function dealt(run) {
  const t = run.table, s = t.s;
  if (s.game === 'slap') return t.yourDeck();
  if (s.game === 'lie') return t.you.hand.filter(c => !c.temp && !s.blind.includes(c.id));
  // In Crooked 21 a resolved hand is final. The sleeve carries to the next deal.
  return [...(s.phase === 'play' ? s.hand : []), s.sleeve].filter(c => c && !c.temp);
}

function legalOpenPlay(run, cards, up) {
  const t = run.table;
  if (!up || run.s.game !== 'lie' || t.s.turn !== 0 || t.s.phase !== 'turn' || !t.openPlay()) return true;
  // Confession passes a turn with no legal truth when that turn begins.
  // Never remove the last legal play after the decision has already begun.
  const picked = new Set(cards.map(c => c.id)), {min} = t.limits(0);
  return t.claims().some(q => t.you.hand.filter(c =>
    t.trueFor(0, picked.has(c.id) ? {...c, up} : c, q)).length >= min);
}

export function liveTargets(run, kind, id) {
  if (!canApplyLive(run, kind, id)) return [];
  const up = kind === 'spell' && run.game.spells[id].makes;
  const live = dealt(run);
  let order;
  if (run.s.game === 'slap') {
    // Display deck order, never seat or stack order.
    const present = new Set(live.map(c => c.id));
    order = run.s.cards.filter(c => present.has(c.id));
  } else {
    const cards = new Map(run.s.cards.map(c => [c.id, c]));
    for (const k of run.table.s.broken) cards.delete(k);
    order = live.map(c => cards.get(c.id)).filter(Boolean);
  }
  return order.filter(c => (kind !== 'mark' || !c.mark) &&
    (id !== 's_westbrand' || !c.seal) && legalOpenPlay(run, [c], up));
}

export function checkLive(run, kind, id, targets = []) {
  if (!canApplyLive(run, kind, id)) return {ok:false, why:'phase'};
  if (!Array.isArray(targets) || !targets.length) return {ok:false, why:'targets'};
  const allowed = new Set(liveTargets(run, kind, id).map(c => c.id));
  for (const k of targets) if (!allowed.has(k)) return {ok:false, why:'targets'};
  if (kind === 'mark') return targets.length === 1 ? {ok:true} : {ok:false, why:'targets'};
  const check = run.check(kind, id, targets);
  if (!check.ok) return check;
  return legalOpenPlay(run, run.chosen(targets), run.definition(kind, id).makes)
    ? check : {ok:false, why:'targets'};
}

export function applyLive(run, cards, property = null) {
  if (!active(run)) return;
  const t = run.table, changes = new Map(cards.map(c => [c.id, c]));
  const pile = run.s.game === 'slap' && t.live().some(c => changes.has(c.id));
  const couldSlap = pile && t.found().length > 0;
  for (const copy of dealt(run)) {
    const card = changes.get(copy.id);
    if (!card || t.s.broken.includes(copy.id)) continue;
    // Do not undo a gatekeeper's temporary changes to other attributes.
    if (property) copy[property] = card[property];
    else {
      copy.up = card.up;
      copy.seal = card.seal;
      if (card.mark) copy.mark = card.mark;
    }
  }
  run.dirty();
  // Changing a suit or turning a card to Basalt can create or end a combo.
  // Keep existing reaction times when the pile is still slappable.
  if (pile && couldSlap !== (t.found().length > 0)) {
    for (const rival of t.rivals) rival.plan = null;
    t.planAll();
  }
}

// Run.useItem validates the targets and consumes the item exactly once.
export function castLive(run, kind, id, targets) {
  const cards = run.chosen(targets), t = run.table;
  if (kind === 'mark') {
    run.changeCard(cards[0], {mark:id});
    applyLive(run, cards, 'mark');
    return;
  }
  // Fresh Ink takes up to five gold from the current purse. At settlement
  // the table is authoritative, so mirror the existing curse charge there.
  const ink = kind === 'curse' && id === 'c_ink';
  if (ink) run.s.gold = t.s.gold;
  run.cast(kind, id, targets);
  if (ink && run.s.gold !== t.s.gold) {
    const amount = run.s.gold - t.s.gold;
    if (t.addGold) t.addGold(amount, 'curse');
    else { t.s.earned += amount; t.s.gold = run.s.gold; }
  }
  applyLive(run, cards, ink || id === 's_westbrand' ? 'seal' : 'up');
}
