// A short, screen-only history. Read the engine's public scoring events verbatim.
// Never keep a reference to a card, a table, a random stream or the save.
import { MARKS } from '../core/marks.js';
const history = new WeakMap();
export const recentScores = run => history.get(run) || [];
const sources = { combo: 'combos', joker: 'jokers', gatekeeper: 'gatekeepers', deck: 'decks',
  amulet: 'amulets', curse: 'curses', god: 'gods', spell: 'spells' };
const labels = { heat: 'Heat', crowd: 'Crowd', nerve: 'Nerve', hand: 'Hand size', grade: 'Timing' };
const cap = text => text ? text[0].toUpperCase() + text.slice(1) : 'Bonus';
export const exact = n => n.toLocaleString('en-US', {maximumFractionDigits: 3});
export const tableName = (gate, round) => 'Gate ' + gate + ' · ' + (['First table','Second table','Gatekeeper'][round] || 'Table');
const signed = n => (n < 0 ? '−' : '+') + exact(Math.abs(n));
const effect = (n, type) => Number.isFinite(n) ? signed(n) + ' ' + type : '';
function gains(s, game) {
  const note = s.text === 'God card' && game !== 'slap' ? (game === 'lie' ? 'Tractor card' : 'Wanted Poster') : s.text;
  return [effect(s.chips, 'chips'), effect(s.mult, 'mult'),
    s.xmult != null && '×' + exact(s.xmult) + ' mult', s.xchips != null && '×' + exact(s.xchips) + ' chips',
    effect(s.gold, 'gold'), note].filter(Boolean).join(' · ');
}

export function scoreRecord(G, ev, position) {
  if (!ev || ev.seat > 0 || !ev.steps?.length || ev.how === 'gift') return null;
  const cards = new Map(), combos = [];
  const rows = ev.steps.map(s => {
    let name = s.name || G[sources[s.by]]?.[s.id]?.name || labels[s.by] || cap(s.by);
    if (s.by === 'combo') {
      combos.push(name);
      const level = s.level || ev.combos?.find(c => c.id === s.id)?.level;
      if (level) name += ' · Lv ' + level;
    } else if (s.by === 'grade' && s.grade) name = cap(s.grade) + ' timing';
    else if (s.by === 'card') {
      // Never look up a rival's face-down card just to give it a label.
      if (!cards.has(s.card)) cards.set(s.card, cards.size + 1);
      const suffix = s.again ? 'again' : s.held ? 'held' : s.dead ? 'burned' : '';
      name = [MARKS[s.mark]?.name || G.materials?.[s.up]?.name || position.faces?.get(s.card) || 'Card ' + cards.get(s.card), suffix].filter(Boolean).join(' · ');
    }
    if (s.finish && G.finishes?.[s.finish]) name += ' · ' + G.finishes[s.finish].name;
    return { name, by:s.by, effect:gains(s, G.id), running:s.run && [...s.run] };
  });
  const title = combos[0] || (ev.how === 'challenge' ? 'Challenge' : 'Scoring play');
  return { gate:position.gate, round:position.round, deal:position.deal, title,
    chips:ev.chips, mult:ev.mult, total:ev.total ?? ev.points, rows };
}
export function rememberScore(run, ev, deal, faces) {
  if (run.s.mode === 'classic') return;
  const list = recentScores(run);
  const {gate, round} = run.s;
  // Cheat redraws a settled hand on rotation and whenever a panel closes.
  if (deal && list.some(r => r.gate === gate && r.round === round && r.deal === deal)) return;
  const value = scoreRecord(run.game, ev, {gate, round, deal, faces});
  if (value) history.set(run, [value, ...list.slice(0, 2)]);
}

export function tableMargin({score, bet, killMult}) {
  const gap = Math.round((bet - score) * 1000) / 1000;
  return { label: gap === 0 ? 'Bet met exactly' : exact(Math.abs(gap)) + (gap > 0 ? ' short' : ' over the bet'),
    math: killMult ? exact(score / killMult) + ' × ' + exact(killMult) + ' = ' + exact(score) : null,
    ratio: Math.max(0, Math.min(1, score / (bet || 1))) };
}
