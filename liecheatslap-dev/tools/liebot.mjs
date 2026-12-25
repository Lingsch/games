// People who play Lie, for tests and balance runs. They know what a person would: their own hand, the claims, the
// moods, the tells they notice, and roughly what their jokers pay.
import { Rng } from '../src/core/rng.js';
import { chipsOf, parseCards } from '../src/core/cards.js';
import { isTrue } from '../src/core/lie/claims.js';
import { valueOf } from '../src/core/lie/reads.js';
import { stepOf, doubt, atLeast, Table } from '../src/core/lie/table.js';

export const LIARS = {
  // calls, picks: ms they need to make up their mind about a claim and about their own cards
  plain: { tells: 0.35, simple: true, calls: 1600, picks: 4200 },      // never played before: truth when there is one, small lies when not
  good:  { tells: 0.7, noise: 0.5, calls: 1250, picks: 3000 },         // weighs what a play pays against what it risks, notices most tells
  sharp: { tells: 0.95, noise: 0.15, exact: true, calls: 950, picks: 2200 },
  wild:  { wild: true, calls: 1100, picks: 1600 },                     // anything at random, for finding trouble
};
// Ways to live off the game. They change what is played and what is bought
export const STYLES = {
  any:   { share: { truth: .04, twin: .1, whole: .12, half: .06, white: .05, bold: .12, whopper: .2, catch: .2, bait: .11 } },
  truth: { only: 'truth', share: { truth: .16, twin: .26, whole: .26, white: .02, catch: .1, bait: .2 } },
  lie:   { only: 'lie', share: { half: .1, white: .08, bold: .27, whopper: .4, catch: .1, bait: .05 } },
  catch: { calls: 1.7, share: { twin: .08, whole: .06, bold: .06, whopper: .05, catch: .65, bait: .1 } },
  bait:  { baits: 1.8, only: 'truth', share: { truth: .06, twin: .12, whole: .12, catch: .1, bait: .6 } },
  empty: { shed: 4, score: 0.35, share: { truth: .15, twin: .15, whole: .1, white: .1, bold: .1, catch: .25, bait: .15 } },
};

// ---------------------------------------------------------------- what the jokers in a row pay

const SCENES = {
  truth: ['play', '7S', 1], twin: ['play', '7S 7H', 2], whole: ['play', '7S 7H 7D', 3], half: ['play', '7S 9C', 1], white: ['play', '9C', 0], bold: ['play', '9C KH', 0], whopper: ['play', '9C KH 4S', 0],
  catch: ['catch', '9C', 0], bait: ['bait', '7S', 1],
};
const HELD = parseCards('4H 8S QD AC 6S JH 10D', 'm'), PILE = parseCards('2S 9H KD 5C 10S 3D', 'p').map(card => ({ card, seat: 1 }));
const SETS = Object.entries(SCENES).map(([id, [how, cards, trues]]) => {
  const list = parseCards(cards, 'q' + id), lie = trues < list.length, seat = how === 'catch' ? 1 : 0;
  return { id, how, lie, pile: [...PILE, ...list.map(card => ({ card, seat }))], told: { truths: 3 + (lie ? 0 : 1), lies: 2 + (lie ? 1 : 0) }, streak: lie ? { lies: 2, truths: 0 } : { truths: 2, lies: 0 },
    play: { seat, ids: list.map(c => c.id), n: list.length, claim: { kind: 'rank', value: 7 }, lie, trues, falses: list.length - trues, before: 6, prev: null, switched: false }, call: how === 'play' ? null : { by: seat ? 0 : 1, grade: null } };
});
let stage = null; const seen = new Map();
// Make a seeded sweep independent of which other runs landed on this worker.
export function resetAppraisal(){stage=null;seen.clear();}
// What each read would pay with these jokers and levels, on a middling pile and a middling hand
export function payoffs(jokers, combos = {}, gold = 5) {
  if (!stage) { stage = Table.start({ seed: 'stage', bet: 0, rivals: [{ id: 'senu' }, { id: 'merit' }] }); stage.emit = () => {}; stage.practice = () => {}; stage.you.hand = HELD; stage.s.lap = 2; stage.s.stats.plays = 4; }
  let key = gold + '|'; for (const j of jokers) key += j.id + (j.state && j.state.n || '') + (j.finish || '') + ','; for (const id in combos) key += id + combos[id].level;
  const known = seen.get(key); if (known) return known;
  const t = stage, s = t.s, out = {};
  s.jokers = jokers; s.gold = gold; s.combos = combos; t.dirty();
  for (const x of SETS) { s.score = 0; s.told = x.told; s.streak = x.streak; s.pile = x.pile; s.play = x.play; s.call = x.call; out[x.id] = Math.max(1, t.score(x.how, x.play).total); }
  if (seen.size > 500) seen.clear();
  seen.set(key, out);
  return out;
}
const BARE = payoffs([]);
// How many times more each read pays than it would without jokers
export const boosts = (jokers, combos, gold) => { const a = payoffs(jokers, combos, gold), b = payoffs([], combos, gold), out = {}; for (const id in a) out[id] = a[id] / b[id]; return out; };

// ---------------------------------------------------------------- playing a round

const KIND = { truth: 'truth', twin: 'twin', whole: 'whole', half: 'half', white: 'white', bold: 'bold', whopper: 'whopper' };
const MIDDLE = [12, 37, 62, 86];
const pmf = (k, N, K, n) => atLeast(k, N, K, n) - atLeast(k + 1, N, K, n);

export function playLie(t, { person = LIARS.good, style = 'any', seed = 1, watch = null, limit = 6e6 } = {}) {
  const rng = Rng.from(seed, 'liar'), habit = {}, way = STYLES[style], wild = !!person.wild, simple = !!person.simple;
  let told = null, spent = 0, worth = 100, boost = null, boostAt = -1;
  const see = e => {
    if (watch) watch(e, t);
    if (e.type === 'tell') told = e;
    if (e.type === 'turn') told = null;
    if (e.type === 'reveal' && e.seat) { const h = habit[e.seat] || (habit[e.seat] = { lies: 1, truths: 1.4 }); h[e.lie ? 'lies' : 'truths']++; }
    if (e.type === 'score') worth = 0.8 * worth + 0.2 * e.total;
  };
  const flush = () => { for (const e of t.drain()) see(e); };
  flush();
  const pays = () => { if (boostAt !== t.s.lap) { boostAt = t.s.lap; boost = t.s.jokers.length ? boosts(t.s.jokers, t.s.combos, t.s.gold) : {}; if (t.s.lap === 0) { const p = payoffs(t.s.jokers, t.s.combos, t.s.gold); worth = 0.5 * (p.twin + p.catch) * 0.6; } } return boost; };
  const times = id => pays()[id] || 1;

  const tryJokers = when => { for (let i = 0; i < t.s.jokers.length; i++) { const e = t.tapped(i); if (!e || !e.def.use || e.off || t.usesLeft(e) <= 0) continue; if (USE[e.as || e.id] === when) t.use(i); } };
  const spells = when => { for (let i = t.s.items.length - 1; i >= 0; i--) { const it = t.s.items[i]; if ((when === 'lie' && it.id === 's_mouth') || (when === 'call' && it.id === 's_hearts') || (when === 'early' && it.id === 's_away')) t.useItem(i); } };

  // How likely somebody is to call me on n cards of this claim, as far as I can tell
  const kindLeft = q => t.plain.filter(c => isTrue(c, q)).length - t.you.hand.filter(c => isTrue(c, q)).length;
  const risk = (q, n, lie, after) => {
    const s = t.s, unknown = Math.max(1, t.plain.length - t.you.hand.length), left = Math.max(0, kindLeft(q)), who = t.inPlay.filter(p => t.mayCall(p, { seat: 0, n, claim: q, lie }));
    if (!who.length || s.sealed) return 0;
    // what the rules and the gatekeeper's own words tell me
    const boss = id => who.some(p => p.id === id), lies = t.val('lies');
    if (s.lap >= s.rules.patience || (lie && lies > 0 && s.told.lies >= lies)) return 1;
    if (boss('questioner') && who.find(p => p.id === 'questioner').called !== s.lap) return 1;
    if (lie && boss('maat_boss') && s.lastTold === true) return 1;
    let pass = 1;
    for (const p of who) {
      const theirs = Math.min(unknown, t.hand(p).length || 12), own = left * theirs / unknown, sus = person.exact ? p.sus : MIDDLE[stepOf(p.sus)];
      const all = t.plain.filter(c => isTrue(c, q)).length, pt = atLeast(n, Math.max(1, t.plain.length - theirs), Math.max(0, Math.round(all - own)), n + after);
      let c = doubt({ n, pt, sus, pile: s.pile.length, nerve: t.styles[p.seat].nerve, left: after, trust: t.val('trust') }) / Math.pow(who.length, 0.9);
      if (lie) { const caughtOut = atLeast(all - n + 1, unknown, left, theirs); c = caughtOut * 0.94 + (1 - caughtOut) * c; }          // they hold too many of them
      pass *= 1 - Math.min(0.97, c);
    }
    return 1 - pass;
  };

  // What it costs me when a rival wins so many cards from me and the race is on
  const raced = size => (t.val('race') ? worth * 5 * t.hurry() / t.val('raceCards') * (1 + size / 2) : 0);
  const owns = id => t.s.jokers.some(j => j.id === id && !j.off);
  const blur = c => { if (c <= 0 || c >= 1) return c; const x = Math.log(c / (1 - c)) + rng.normal(0, person.noise); return 1 / (1 + Math.exp(-x)); };
  const myTurn = () => {
    const s = t.s, { min, max } = t.limits(0), hand = t.you.hand, claims = t.claims(), open = t.openPlay();
    if (wild && rng.chance(0.3)) for (let i = 0; i < s.jokers.length; i++) t.use(i);
    if (s.phase !== 'turn' || s.turn !== 0) return;
    if (wild) for (let i = 0; i < s.items.length; i++) if (rng.chance(0.2)) t.useItem(i);
    const fits = q => hand.filter(c => t.trueFor(0, c, q));
    const said = wild ? rng.pick(claims) : [...claims].sort((a, b) => fits(b).length - fits(a).length)[0];
    let trues = fits(said), rest = t.most(0, hand.length, c => !trues.includes(c)), cards = null;
    if (wild) cards = open ? trues.slice(0, max) : rng.sample(hand, rng.between(min, max));
    else if (simple) {
      if (trues.length && (open || rng.chance(0.9))) { cards = trues.slice(0, max); if (!open && rest.length && cards.length < max && rng.chance(0.1)) cards.push(rest[0]); }
      else cards = rest.slice(0, rng.weighted([1, 2, 3], k => [0, 0.7, 0.24, 0.06][k]));
      if (!trues.length && t.mood() >= 1) { spells('lie'); tryJokers('lie'); }
    } else {
      if (s.lap === 0) { tryJokers('early'); spells('early'); trues = fits(said); rest = t.most(0, hand.length, c => !trues.includes(c)); }
      if (s.phase !== 'turn' || s.turn !== 0) return;
      let best = null;
      const need = s.bet > 0 ? s.bet - s.score : Infinity, prize = 5 * worth, near = Math.min(1, prize * 8 / Math.max(1, need)), gain = x => (x >= need ? need + prize : x);
      const hope = h => prize * 1.6 * (way.shed || 1) * Math.exp(-h / 3.2), pileChips = s.pile.reduce((a, e) => a + (e.seat === 0 ? chipsOf(e.card) : 6.6), 0) * (t.has('glass') ? 3 : 1); void near;
      const consider = list => {
        const k = list.length; if (k < min || k > max || !k) return;
        const r = t.read(list.map(c => c.id), { value: said.value }); if (!r.ok) return;
        const fine = !!r.lie && t.bend().fine && list.some(x => trues.includes(x)), lie = !!r.lie && !fine, after = hand.length - k, safe = !!s.sealed || (!!r.lie && !s.told.lies && owns('silver_tongue')) || (after > 0 && after % 2 === 0 && owns('medjed')), c = safe ? 0 : blur(risk(said, k, lie, after)), id = r.reads.length ? r.reads[0].id : lie ? 'white' : 'truth';
        const chips = list.reduce((a, x) => a + chipsOf(x), 0) * (t.has('glass') ? 3 : 1), last = after ? 1 : valueOf({ id: 'lastword' }, t.levelOf('lastword')).mult, bait = valueOf({ id: 'bait' }, t.levelOf('bait'));
        const light = 1 + t.val('weight') * k, crowd = t.crowd() * light, pass = (r.chips + chips) * (r.mult + r.heat) * crowd * (fine || safe ? 1 : t.nerve(list.filter(x => !trues.includes(x)).length)) * times(id), baited = (bait.chips + pileChips + chips) * bait.mult * last * crowd * times('bait') * (way.baits || 1);
        const miss = t.val('miss') === 'all' ? worth * 0.9 : 0, cost = worth * (0.25 + 0.05 * (s.pile.length + k)) + (t.val('caughtDraw') ? worth * 0.1 : 0) + miss + raced(s.pile.length + k);
        let v = (1 - c) * (after ? gain(pass) + hope(after) : need < 1e11 ? need + prize : 3 * prize) + c * (lie ? hope(hand.length + s.pile.length) - cost : after ? gain(baited) + hope(after) + (t.val('miss') ? worth * 0.5 / t.inPlay.length : 0) : need < 1e11 ? need + prize : 3 * prize);
        if (way.only === 'truth' && lie && trues.length) v *= 0.35; if (way.only === 'lie' && !lie && rest.length && t.mood() < 3) v *= 0.35;
        if (!best || v > best.v) best = { v, list, c, lie };
      };
      for (let k = 1; k <= max; k++) { consider(trues.slice(0, k)); if (!open) { consider(rest.slice(0, k)); for (let a = 1; a < k && a <= trues.length; a++) consider([...trues.slice(0, a), ...rest.slice(0, k - a)]); } }
      if (best && best.lie && best.c > 0.25) { tryJokers('lie'); if (!s.sealed) spells('lie'); if (s.sealed) { best = null; for (let k = max; k >= 1 && !best; k--) consider(rest.slice(0, k)); } }
      cards = best ? best.list.filter(c => hand.includes(c)) : null;
    }
    if (!cards || cards.length < min) cards = (open ? trues : [...trues, ...rest]).slice(0, min);
    let r = t.play(cards.map(c => c.id), { value: said.value });
    for (let k = min; !r.ok && k <= max; k++) r = t.play((open ? trues : [...trues, ...rest]).slice(0, k).map(c => c.id), { value: said.value });
    if (!r.ok) throw new Error('No legal play: ' + JSON.stringify({ r, min, max, hand: hand.length, mode: s.mode, open, lastN: s.lastN, keeper: s.keeper }));
  };

  // Do I call this? First how likely it is a lie, then whether that is worth it
  const myCall = () => {
    const s = t.s, p = s.play, seat = p.seat;
    if (wild) return rng.chance(0.25) ? t.call() : t.pass();
    if (p.learned != null) return p.learned ? t.call() : t.pass();
    const q = p.claim, n = p.n == null || p.quiet ? 1 : p.n, theirs = (t.hand(s.seats[seat]).length || 0) + n, all = t.plain.filter(c => isTrue(c, q)).length;
    const mine = [...t.you.hand, ...s.pile.filter(e => e.seat === 0 && !p.ids.includes(e.card.id)).map(e => e.card), ...t.rivals.filter(r => r.seat !== seat && r.shares == null).flatMap(r => r.hand.filter(c => r.shown.includes(c.id)))].filter(c => isTrue(c, q)).length;
    const left = all - mine, unknown = Math.max(1, t.plain.length - t.you.hand.length), noticed = told && told.seat === seat && rng.chance(person.tells), out = theirs - n === 0;
    if (simple) {
      const gut = n > left ? 0.9 : noticed ? 0.75 : out ? 0.85 : theirs - n <= 2 ? 0.4 : [0, 0.08, 0.13, 0.33, 0.45, 0.5, 0.5][Math.min(6, n)];
      return rng.chance(gut) ? t.call() : t.pass();
    }
    const style = person.exact ? t.styles[seat] : { honest: 0.7, bold: 0.32, shows: Math.max(0.7, t.styles[seat].shows), slips: 0.1 }, h = habit[seat] || { lies: 1, truths: 1.4 };
    const choice = s.mode === 'free' ? 0.03 : s.mode === 'updown' ? 0.55 : 1, x0 = choice * pmf(0, unknown, left, theirs), some = atLeast(1, unknown, left, theirs), enough = atLeast(n, unknown, left, theirs), straight = 0.5 + 0.5 * style.honest, b = style.bold;
    const keep = t.def.keep || 0.12, most = t.def.max || 4;                                     // people hold cards back where the truth comes easily
    let truth = 0; for (let h = n; h <= Math.min(left, theirs); h++) { const m = Math.min(h, most); truth += pmf(h, unknown, left, theirs) * (n > m ? 0 : m === 1 ? 1 : n === 1 ? Math.pow(keep, m - 1) : Math.pow(keep, m - n) * (1 - keep)); }
    truth *= straight; void enough;
    const size = [0, 1 - 0.75 * b, 0.7 * b, 0.24 * b * b + 0.02, 0.01, 0.005, 0.003][Math.min(6, n)];
    const lying = (x0 + some * (1 - straight)) * size + (n > 1 ? pmf(n - 1, unknown, left, theirs) * straight * b * 0.4 : 0);
    let lie = n > left ? 0.995 : lying * (0.6 + 0.8 * h.lies / (h.lies + h.truths)) / Math.max(1e-9, lying * (0.6 + 0.8 * h.lies / (h.lies + h.truths)) + truth);
    const silent = t.has('silence') || s.keeper === 'whiteteeth';
    if (!silent && n <= left) { const shows = Math.min(0.97, style.shows), slips = Math.max(0.03, style.slips + t.val('fakeTells')); const lr = noticed ? shows / slips : 1 + person.tells * ((1 - shows) / (1 - slips) - 1); lie = lie * lr / (lie * lr + 1 - lie); }
    if (s.pile.length >= 4 && lie > 0.25 && lie < 0.8) { spells('call'); tryJokers('call'); if (p.learned != null) return p.learned ? t.call() : t.pass(); }
    const v = valueOf({ id: 'catch' }, t.levelOf('catch')), proof = t.you.hand.filter(c => isTrue(c, q)).length >= 3 ? valueOf({ id: 'proof' }, t.levelOf('proof')).mult : 1;
    const pays$ = (v.chips + 6.8 * s.pile.length * (t.has('glass') ? 3 : 1)) * v.mult * proof * times('catch') * (way.calls || 1), need = s.bet > 0 ? s.bet - s.score : Infinity, prize = 5 * worth;
    const wrong = worth * ((t.val('miss') ? 0.9 + 0.28 * (t.inPlay.length - 1) : 0) + 0.05 * s.pile.length * (way.shed ? 2 : 1)) + raced(s.pile.length);
    const go = lie * (Math.min(pays$, 1e15) >= need ? need + prize : pays$) - (1 - lie) * wrong, wait = out ? -(t.val('rivalOut') === 'stay' ? 0.5 : 1) * prize * 1.5 : theirs - n <= 2 ? -0.15 * prize * lie : 0;
    return go > wait ? t.call() : t.pass();
  };

  while (t.s.phase !== 'over') {
    const s = t.s;
    if (s.phase === 'turn' && s.turn === 0) { const d = Math.max(500, rng.around(person.picks, 0.35)); if (s.due != null && s.at + d > s.due) t.advance(Math.max(1, s.due - s.at + 1)); else { t.advance(d); spent += d; flush(); if (s.phase === 'turn' && s.turn === 0) myTurn(); } flush(); continue; }
    if (s.phase === 'window' && s.play.you) {
      // out of time: half the time they say something anyway, the other half the chance is gone
      const need = Math.max(300, rng.around(person.calls, 0.35)), left = s.play.clock ? s.play.clock - s.at - 5 : 1e9, think = Math.min(left, need), late = need > left && rng.chance(0.5);
      if (think > 0) { t.advance(think); spent += think; flush(); }
      if (t.s.phase === 'window' && t.s.play && t.s.play.you) { if (late) t.pass(); else myCall(); }
      flush(); if (t.s.phase === 'over') break;
      if (t.s.phase === 'window' && t.s.play.you) continue;
    }
    if (s.phase === 'called' && s.call.seat === 0 && s.play.lie) tryJokers('called');
    const next = t.soonest();
    if (!next) { if (s.phase === 'turn' && s.turn === 0) continue; if (s.phase === 'window' && s.play.you) continue; throw new Error('Nothing will ever happen: ' + JSON.stringify({ phase: s.phase, turn: s.turn, play: s.play })); }
    const step = Math.max(0, next.at - s.at) + 0.01;
    t.advance(step); spent += step; flush();
    if (spent > limit) throw new Error('This round never ends');
  }
  flush();
  return t.result();
}
const USE = { clay_seal: 'lie', truth_feather: 'call', mirror_behind_them: 'call', bribe_purse: 'called', sleight_of_hand: 'early', swift_sandals: 'never' };

// ---------------------------------------------------------------- shopping

// What a joker that does not score is worth to somebody, on the same scale as the logarithm of the score it adds
const HELP = {
  straight_face: .3, kind_eyes: .15, loud_mouth: .1, quiet_room: .25, burnt_incense: .12, silver_tongue: .3, clay_seal: .35, scapegoat: .22, sworn_witness: .25, loose_floor_stone: .18, bribe_purse: .22, swift_sandals: .05, loud_relative: .35,
  crack_in_the_wall: .15, careful_count: .12, truth_feather: .3, mirror_behind_them: .15, palm_reader: .2, crocodile_tears: .1, fine_collector: .3, night_porter: .35, borrowed_rings: .02, honest_merchant: .12, buried_savings: .25,
  light_pack: .15, deep_sleeves: -.05, sleight_of_hand: .1, card_up_the_sleeve: .15, extra_finger: .2, heavy_bag: .08, doorstop: .25, sore_loser: .12, close_enough: .6, court_gossip: .35, loose_count: .35, fine_print: .35, medjed: 1, apep: .3, anubis: .4, kindling: .25,
};
// Memory a growing joker will have about halfway through what is left of the run, per round
const GROWS = { salted_wound: 9, practiced_liar: 2.5, fishing_cat: 10, old_magistrate: 0.11, temple_dues: 0.05, street_argument: 5, clean_record: 0.06, apep: 0.12 };
const CHANCY = { cheap_perfume: 10, throwing_sticks: 10 };

export function appraise(run, id, style = 'any', shares = null) {
  const s = run.s, own = s.jokers.map(j => ({ ...j })), share = shares || STYLES[style].share, left = Math.max(1, 24 - ((s.gate - 1) * 3 + s.round));
  const fresh = { key: 'try', id, state: LIE_LOGIC(run)[id].init ? LIE_LOGIC(run)[id].init() : {}, finish: null };
  if (GROWS[id]) fresh.state.n = (fresh.state.n || 0) + GROWS[id] * left / 2 * (style === 'any' ? 1 : 1);
  const stand = CHANCY[id] ? { key: 'try', id: 'stray_dog', state: {}, finish: null } : fresh;
  const a = payoffs(own, s.combos, s.gold), b = payoffs([...own, stand], s.combos, s.gold); let sum = 0, all = 0;
  for (const r in share) { all += share[r]; sum += share[r] * (CHANCY[id] ? 1 + (b[r] / a[r] - 1) * CHANCY[id] / 4 : b[r] / a[r]); }
  const helps = (HELP[id] || 0) * (STYLES[style].shed && !/collector|porter|savings|merchant|tears/.test(id) ? 2.2 : 1) * (/collector|porter|savings|merchant|tears/.test(id) ? left / 24 : 1);
  return Math.log(sum / all) * (STYLES[style].score || 1) + helps;
}
const LIE_LOGIC = run => run.game.jokerLogic;
export { stepOf, BARE, KIND };
