// Regular runs keep the curve they were dealt. A missing version means that
// the run predates 2.6, so resuming it must not change a later gate.
export const currentCurve = 261;
export const revised = s => s.mode === 'run' && (s.curve === 26 || s.curve === currentCurve);
const at = (a, gate) => a[Math.min(8, gate) - 1];
const shortShoe = s => s.deck === 'colt' || s.deck === 'hardscrabble';

// All factors depend solely on the chosen game, deck, difficulty and gate.
// Keep the opening bets. Put pressure on a build while there is time to adapt.
// Upper levels already have races, shorter clocks and bigger base bets.
export function targetFactor(s, gate) {
  if (!revised(s)) return 1;
  if (s.game === 'slap') {
    const weight = [1,.78,.53,.30,.12,0,0,0][s.heart-1];
    const climb = at([0,.27,.32,.34,.35,.36,.37,.38],gate);
    const late = Math.max(0,Math.min(8,gate)-3);
    const jacks = [.036,.030,.028,.022,.014,.006,0,0][s.heart-1];
    // Aces pay the richest challenge and repeat a single rank. Cursed Suits
    // has only one legal slap, and even that pattern can be disqualified.
    const specialty = s.curve === 26 ? 0 : s.deck === 'aces' ? .16 : s.deck === 'cursedsuits' ? -.07 : 0;
    const deck = s.deck==='nofaces' ? .088 : s.deck==='jacks' ? jacks : specialty;
    return (1 + weight * climb) * (1 + deck * late);
  }
  if (s.game === 'lie') {
    const weight = [1,.49,.29,.12,0,0,0,0][s.heart-1];
    const climb = at([0,.16,.26,.32,.36,.38,.40,.40],gate);
    const basket = s.deck==='eggbasket' && gate>1 ? 1/.85 : 1;
    // Two full decks and four wild cards already incur significant premiums.
    const extra = ['double','wild','faces','lantern_walk'].includes(s.deck) ? .6 : 1;
    return (1 + weight * climb * extra) * basket;
  }
  // A short shoe makes an extra hit far safer. Balance it with fewer deals.
  // Keep more breathing room for high cards and decks already short on deals.
  if (shortShoe(s)) {
    const deck = s.deck==='colt' ? .92/.8 : .84;
    return deck * (1 + at([0,.20,.34,.46,.54,.59,.62,.64],gate));
  }
  // Ranger and Outlaw lose a deal. Keep the required points per deal
  // climbing without applying the full increase to a shorter table.
  const climb = at([0,.20,.30,.38,.44,.47,.49,.50],gate);
  const relief = {high:.25,lastcall:.32,curfew:.66,even:.70};
  const weight = s.heart===8 ? .36 : s.heart>=4 ? .68 : 1;
  return 1 + climb * weight * (relief[s.deck] ?? 1);
}

export function flipLimit(s, gate, base) {
  if (!revised(s) || !s.rules.shared) return base;
  const allowance = Math.min(base, at([180,163,148,134,124,120,117,115],gate));
  if (s.curve !== 26 && s.deck === 'cursedsuits') return Math.round(allowance * 1.16);
  // A Jack challenge only needs one answer, so it turns over more piles.
  return s.deck==='jacks' ? allowance - at([0,0,0,5,10,15,18,20],gate) : allowance;
}

export function lapRules(s, gate) {
  if (!revised(s) || s.rules.dawn != null) return {};
  const dawn = Math.min(s.heart===1?18:17, at([18,16,15,15,14,14,14,14],gate));
  return {dawn, patience:s.rules.patience ?? Math.min(dawn-2, s.heart===1?16:15)};
}

export function dealRules(s, rules) {
  if (!revised(s) || !shortShoe(s) || s.rules.deals != null) return s.rules;
  return {...s.rules, deals:rules.deals - 3};
}
