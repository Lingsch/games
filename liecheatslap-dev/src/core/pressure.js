// Regular runs keep the curve they were dealt. A missing version means that
// the run predates 2.6, so resuming it must not change a later gate.
import {levelRules as lieRules} from './lie/levels.js';
export const currentCurve = 360;
export const from340 = s => s.curve === 340 || s.curve === currentCurve;
export const modern = s => s.curve === 280 || from340(s);
export const revised = s => s.mode === 'run' && (s.curve === 26 || s.curve === 261 || modern(s));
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

// In endless play grow by a predictable amount each gate. Past Gate 12
// the rate stops accelerating. Bound only the far end to keep bets finite
// and JSON-safe, including after boss and deck multipliers.
export function endlessFactor(s, over) {
  if (s.mode !== 'run' || !from340(s))
    return Math.pow(2.4, over) * Math.pow(1.12, over * over);
  const steps = [1,2.28,2.28*2.4,2.28*2.4*2.55];
  return steps[over] ?? Math.min(1e280, steps[3] * Math.pow(2.7, over-3));
}

// Gate 8 should still stretch a scoring engine after an expensive Gate 7.
// A short shoe changes the number of deals. A shorter Lie hand changes the
// risk of an early exit. Do not scale a target with what the player owns.
// Keep completed gates, forecast prices and retries on the same curve.
export function targetFactor(s, gate) {
  const base = factor280(s, gate) * growth(s,gate);
  if (s.mode !== 'run' || !from340(s)) return base;
  const h = s.heart, d = s.deck;
  const ramp = Math.min(1, (gate-1)/3);
  if (s.game === 'slap') {
    const stakes=[0,-.045,-.025,-.035,-.073,-.101,-.135,-.157][h-1];
    const deck = {solitaire:-.055,longclimb:-.065,nofaces:.08,pairs:.11,low:.07,double:-.04,blackout:-.04}[d] || 0;
    // Short shoes sweep quickly. All-Jack challenges give just one
    // reply and use up the 50-pile budget particularly quickly.
    const special = h===1 ? 0 : ({
      jacks:h===8 ? -.22 : h===2 ? -.055 : -.12, longclimb:-.06, shifting:-.05,
      low:.1, red:.11, black:.09, cursed:.07
    }[d] || 0);
    return base * (1 + ramp*(stakes+deck+special));
  }
  if (s.game === 'lie') {
    const stakes=[0,.06,.145,.25,.33,.43,.465,.45][h-1];
    const short=['suits','cursed_suits','high','colors','lantern_walk','shifting','wild','double','faces','low'].includes(d);
    const deck = {free:.10,singles:.12,scarecrow:.13,switchback:.12,market_day:.055,thief:-.08,silence:-.09,silent_blackout:-.09,shifting:-.04}[d] || 0;
    const special=h<4 ? 0 : ({wild:-.08,lantern_walk:-.07,pairs:.075,barbed_wire:.06}[d] || 0);
    return base * (1 + ramp*(stakes * (short && h>=4 ? .44 : 1) + deck + special));
  }
  const stakes=[0,.084,.196,.097,.126,.161,.203,.128][h-1];
  const deck={penny:.11,backdoor:.06,patrol:.045,number:-.07,redrock:-.06,high:h>=4 ? .05 : 0,faro:h>=4 ? -.055 : 0}[d] || 0;
  return base * (1 + ramp*(stakes+deck));
}

function factor280(s, gate) {
  const prior = priorFactor(s, gate);
  if (s.mode !== 'run' || !modern(s)) return prior;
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
  if (modern(s)) {
    const limited = ['queens','kings','aces','low','high','red','black','nofaces','faces','magic','wild','twincrowns','floodplain'].includes(s.deck);
    const more = at(limited ? [0,0,0,0,1,2,3,4] : [0,5,12,20,24,26,28,28],gate);
    const extra = s.deck === 'jacks' ? at([0,0,0,4,8,11,14,15],gate) : more;
    const room = from340(s) ? [0,10,15,19,23,27,30,34][s.heart-1] : 0;
    const replies = room && s.deck==='jacks' ? (s.heart===2 ? 4 : 9) : 0;
    return allowance + extra + Math.round((room+replies) * Math.min(1,(gate-1)/5));
  }
  // A Jack challenge only needs one answer, so it turns over more piles.
  return s.deck==='jacks' ? allowance - at([0,0,0,5,10,15,18,20],gate) : allowance;
}

export function lapRules(s, gate) {
  if (!revised(s) || s.rules.dawn != null) return {};
  const dawn = Math.min(s.heart===1?18:17, at([18,16,15,15,14,14,14,14],gate));
  if (modern(s)) {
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

// Level one pays less. Keep the first table a test of the cards dealt,
// then calibrate the later gates against a developed roster. These prices
// are fixed by the run, never by its score, level or purchases.
function growth(s, gate) {
  if (s.mode!=='run' || s.curve!==currentCurve) return 1;
  const d=s.deck, h=s.heart;
  if (s.game==='slap') {
    const early = {faces:.78,high:.9,nofaces:.9,solitaire:.75,cursedsuits:.75,longclimb:.85}[d] || 1;
    const scale = at([early,(1+early)/2,1,.98,.96,.93,.90,.89],gate);
    const adjust = {patience:.91,high:.94,solitaire:.87,longclimb:.86,blindfaith:.95,jacks:.94,cursed:1.06}[d] || 1;
    return scale * adjust;
  }
  if (s.game==='lie') {
    const early = {pairs:.63,blindfold:.56,blind_stuck:.54,stuck:.85,orchard:.85,lantern_walk:.84,double:1.16}[d] || .96;
    const pace = [1,.96,.87,.87,.86,.83,.81,.78][h-1];
    const adjust = gate===1 ? 1 : ({blind_stuck:.66,blindfold:.68,low:.94,cursed:.94,loud_colors:1.09,oddeven:1.14,faces:1.08}[d] || 1);
    return at([early,.77,.73,.72,.72,.72,.72,.72],gate)*pace*adjust;
  }
  const pace = [1,1,1,.94,.94,.94,.92,.9][h-1];
  const adjust = {lastcall:.91,royals:.97}[d] || 1;
  return at([1,.8,.79,.78,.78,.78,.78,.78],gate)*pace*adjust;
}
