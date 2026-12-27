// In a match, the permanent deck and the dealt cards are distinct objects.
// Match them by stable card ID, including after loading a checkpoint.
import { markSet } from './marks.js';

import { SPELL_LOGIC } from './items.js';

export function canCarry(game, kind, id) {
  const list = kind === 'mark' ? markSet(game.id) : kind === 'spell' ? game.spells :
    kind === 'curse' ? game.curses : kind === 'god' ? game.gods : null;
  return !!list && Object.hasOwn(list,id);
}

// Items with a card picker. Untargeted effects use Run.useItem directly.
export function isUpgrade(game, kind, id) {
  if (!canCarry(game,kind,id)) return false;
  if (kind === 'mark') return true;
  if (kind === 'god') return false;
  return !!(kind === 'spell' ? game.spells : game.curses)[id].targets;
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

function mandatoryTruth(run) {
  const t = run.table;
  return run.s.game === 'lie' && t.s.turn === 0 && t.s.phase === 'turn' && t.openPlay();
}

function legalOpenPlay(run, patches) {
  if (!mandatoryTruth(run)) return true;
  // Confession passes a turn with no legal truth when that turn begins.
  // Never remove the last legal play after the decision has already begun.
  const t = run.table, {min} = t.limits(0);
  return t.claims().some(q => t.you.hand.filter(c =>
    t.trueFor(0, {...c,...patches.get(c.id)}, q)).length >= min);
}

function canChange(run, kind, id, cards) {
  // Targeted spells have deterministic card edits. Preview the same edits
  // without touching real cards, drawing random numbers or granting rewards.
  if (kind !== 'spell' || !mandatoryTruth(run)) return true;
  const patches = new Map();
  SPELL_LOGIC[id].run({
    changeCard(c,change) { patches.set(c.id,change); },
    addCard() {}, removeCard() {},
  },cards);
  return legalOpenPlay(run,patches);
}

export function liveTargets(run, kind, id) {
  if (!canApplyLive(run, kind, id)) return [];
  const single = run.definition(kind,id).targets.min === 1;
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
  if (kind === 'mark') return order.filter(c => !c.mark);
  // Leave order-sensitive pairs intact until both picks are known.
  if (!single) return order;
  return order.filter(c => run.check(kind,id,[c.id]).ok && canChange(run,kind,id,[c]));
}

export function checkLive(run, kind, id, targets = []) {
  if (!canApplyLive(run, kind, id)) return {ok:false, why:'phase'};
  if (!Array.isArray(targets) || !targets.length) return {ok:false, why:'targets'};
  const allowed = new Set(liveTargets(run, kind, id).map(c => c.id));
  for (const k of targets) if (!allowed.has(k)) return {ok:false, why:'targets'};
  if (kind === 'mark') return targets.length === 1 ? {ok:true} : {ok:false, why:'targets'};
  const check = run.check(kind, id, targets);
  if (!check.ok) return check;
  return canChange(run,kind,id,run.chosen(targets)) ? check : {ok:false,why:'targets'};
}

// Propagate only edited fields. A gatekeeper's temporary changes to other
// properties survive. Already played cards and a settled deal stay final.
function applyChanges(run, events) {
  const t = run.table, patches = new Map();
  for (const e of events) if (e.type === 'card') {
    const patch = patches.get(e.card.id) || {};
    for (const key of ['rank','suit','up','seal','mark']) {
      if (e.card[key] !== e.was[key]) patch[key] = e.card[key];
    }
    patches.set(e.card.id,patch);
  }
  if (!patches.size) return;
  const pile = run.s.game === 'slap' && t.live().some(c => patches.has(c.id));
  const couldSlap = pile && t.found().length > 0;
  for (const c of dealt(run)) {
    if (patches.has(c.id) && !t.s.broken.includes(c.id)) Object.assign(c,patches.get(c.id));
  }
  run.dirty();
  if (pile && couldSlap !== (t.found().length > 0)) {
    for (const rival of t.rivals) rival.plan = null;
    t.planAll();
  }
}

// New and removed cards enter or leave the permanent deck immediately.
// Do not redeal a live pile, change a rival's hand or count a revealed card twice.
export function castLive(run, kind, id, targets) {
  const t = run.table, before = run.log.length;
  run.s.gold = t.s.gold;
  if (kind === 'mark') run.changeCard(run.chosen(targets)[0],{mark:id});
  else run.cast(kind,id,targets);
  const amount = run.s.gold - t.s.gold;
  if (amount) {
    if (t.addGold) t.addGold(amount,kind);
    else { t.s.earned += amount; t.s.gold = run.s.gold; }
  }
  applyChanges(run,run.log.slice(before));
  t.s.itemRoom = run.itemRoom();
  // A random curse can change the only truthful rank or trade away the
  // recruit making it legal. Confession passes such a turn automatically.
  if (mandatoryTruth(run) && !t.numbers().length) t.turnTo(0);
}
