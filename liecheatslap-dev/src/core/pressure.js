// Regular runs keep the curve they were dealt. A missing version means that
// the run predates 2.6, so resuming it must not change a later gate.
import {levelRules as lieRules} from './lie/levels.js';
export const currentCurve = 280;
export const revised = s => s.mode === 'run' && (s.curve === 26 || s.curve === 261 || s.curve === currentCurve);
const at = (a, gate) => a[Math.min(8, gate) - 1];
const shortShoe = s => s.deck === 'colt' || s.deck === 'hardscrabble';

// All factors depend solely on the chosen game, deck, difficulty and gate.
// Keep the opening bets. Put pressure on a build while there is time to adapt.
// Upper levels already have races, shorter clocks and bigger base bets.
function priorFactor(s, gate) {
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

// Gate 8 should still stretch a scoring engine after an expensive Gate 7.
// A short shoe changes the number of deals. A shorter Lie hand changes the
// risk of an early exit. Do not scale a target with what the player owns.
export function targetFactor(s, gate) {
  const prior = priorFactor(s, gate);
  if (s.mode !== 'run' || s.curve !== currentCurve) return prior;
  const h = s.heart, d = s.deck, ramp = Math.min(1,(gate-1)/3);
  if (s.game === 'slap') {
    const scale = at([1,1,1,1,1,1,1,1.10],gate);
    const adjustment = {low:.83,kings:.18,solitaire:-.37,suits:-.30,evens:-.20,longclimb:-.12,odds:-.11,magic:-.09,
      cursed:-.38,cursedsuits:-.44,opposites:-.1,glass:-.19,double:-.13,sunbark:-.14,
      hidden:-.34,blindfaith:-.26,ascending:-.12,descending:-.09,shifting:-.16};
    return prior * scale * (1 + ramp * (adjustment[d] || 0));
  }
  if (s.game === 'lie') {
    const scale = at([1,.87,.86,.87,.90,.92,.94,1.10],gate);
    const costs = {double:-.25,blindfold:-.16,blind_stuck:-.25,silence:-.18,
      silent_blackout:-.18,lantern_walk:-.12,faces:-.31,pairs:-.065,thief:-.07,colors:-.08,shifting:-.1,suits:-.09,cursed_suits:-.1,
      free:.29,market_day:.17,singles:.23,loud:.06,oddeven:.06,loud_colors:-.12,scarecrow:.1};
    const short = ['faces','loud_colors','oddeven','colors','suits','cursed_suits'].includes(d);
    const level = [0,.06,.10,.13,.14,.15,.16,.17][h-1];
    const adjustment = (costs[d] || 0) + (h>=4 && short ? -.13 : level);
    return prior * scale * (1 + Math.min(1,.5+ramp) * adjustment);
  }
  const scale = at([1,.94,.94,.94,.94,.96,1,1.22],gate);
  const costs = {high:-.32,cut:-.09,post:-.09,faro:-.1,roulette:.06,quarry:.055,splitrail:.04,odd:.06,
    penny:.38, colt:h>=4?-.34:-.25, hardscrabble:h>=4?-.18:-.04};
  return prior * scale * (1 + (costs[d] || 0) * Math.min(1,.5+ramp));
}

export function flipLimit(s, gate, base) {
  if (!revised(s) || !s.rules.shared) return base;
  const allowance = Math.min(base, at([180,163,148,134,124,120,117,115],gate));
  if (s.curve === 261 && s.deck === 'cursedsuits') return Math.round(allowance * 1.16);
  if (s.curve === currentCurve) {
    const limited = ['queens','kings','aces','low','high','red','black','nofaces','faces','magic','wild','twincrowns','floodplain'].includes(s.deck);
    const more = at(limited ? [0,0,0,0,1,2,3,4] : [0,5,12,20,24,26,28,28],gate);
    if (s.deck === 'jacks') return allowance + at([0,0,0,4,8,11,14,15],gate);
    return allowance + more;
  }
  // A Jack challenge only needs one answer, so it turns over more piles.
  return s.deck==='jacks' ? allowance - at([0,0,0,5,10,15,18,20],gate) : allowance;
}

export function lapRules(s, gate) {
  if (!revised(s) || s.rules.dawn != null) return {};
  const dawn = Math.min(s.heart===1?18:17, at([18,16,15,15,14,14,14,14],gate));
  if (s.curve === currentCurve) {
    const extra = {};
    if (s.heart >= 4 && s.rules.raceCards == null && s.rules.race !== false) {
      const bonus = ['double','blindfold','blind_stuck','wild','faces'].includes(s.deck) ? .45 :
        ['suits','cursed_suits','shifting','silence','silent_blackout','updown','stuck'].includes(s.deck) ? .2 : 0;
      if (bonus) extra.raceCards = Math.round(lieRules(s.heart).raceCards *
        (1 + bonus * at([1,1,.85,.65,.50,.35,.25,.20],gate)));
    }
    const laps = dawn + at([0,1,1,1,1,1,1,1],gate);
    return {dawn:laps, patience:s.rules.patience ?? Math.min(laps-2, s.heart===1?16:15), ...extra};
  }
  return {dawn, patience:s.rules.patience ?? Math.min(dawn-2, s.heart===1?16:15)};
}

export function dealRules(s, rules) {
  if (!revised(s) || !shortShoe(s) || s.rules.deals != null) return s.rules;
  return {...s.rules, deals:rules.deals - 3};
}
