// What spells, curses, amulets and omens do. Wording is in src/content/shared.js. Shared by both games.
// A spell or curse: { can: (run, cards) => true, run: (run, cards, did) => {} }. cards are the chosen ones.
import { westernSpells } from './cheat/charms.js';
import { isCourt, SUITS } from './cards.js';

const turn = up => ({ run: (run, cards) => cards.forEach(c => run.changeCard(c, { up })) });
const wind = suit => ({ can: (run, cards) => cards.every(c => c.rank !== 0), run: (run, cards) => cards.forEach(c => run.changeCard(c, { suit })) });
const step = by => ({
  can: (run, cards) => cards.every(c => c.rank !== 0),
  run: (run, cards) => cards.forEach(c => run.changeCard(c, { rank: ((c.rank - 1 + by + 13) % 13) + 1 })),
});

export const SPELL_LOGIC = {
  ...westernSpells,
  s_ace: { can: (run,[c]) => c.rank>=2 && c.rank<=10 && c.up!=='basalt', run: (run,[c])=>run.changeCard(c,{rank:1}) },
  s_split: { can: (run,[c])=>c.rank>=2 && c.rank<=9 && c.up!=='basalt', run: (run,[c])=>run.addCard(c) },
  s_chill: { can: run=>!run.s.ice, run: run=>{run.s.ice=true;} },
  s_lapis: turn('lapis'), s_carnelian: turn('carnelian'), s_malachite: turn('malachite'), s_alabaster: turn('alabaster'),
  s_basalt: turn('basalt'), s_gold: turn('gold'), s_iron: turn('iron'), s_natron: turn('natron'),
  s_rising: step(1), s_sinking: step(-1),
  s_becoming: { can: (run, [a, b]) => a && b && a.id !== b.id, run: (run, [a, b]) => run.changeCard(a, { rank: b.rank, suit: b.suit, up: b.up, seal: b.seal, mark: b.mark || null }) },
  s_forgetting: { can: (run, cards) => run.canCut(cards.length), run: (run, cards) => cards.forEach(c => run.removeCard(c)) },
  s_south: wind('H'), s_east: wind('D'), s_north: wind('S'), s_west: wind('C'),
  s_names: { can: run => run.itemSpace() > 0, run: run => { for (let i = 0; i < 2; i++) run.addItem('god'); } },
  s_voices: { can: run => run.itemSpace() > 0, run: run => { for (let i = 0; i < 2; i++) run.addItem('spell', null, ['s_voices']); } },
  s_purse: { can: run => run.s.gold > 0, run: run => run.pay(Math.min(20, Math.max(0, run.s.gold)), 'spell') },
  s_market: { can: run => run.s.jokers.length > 0, run: run => run.pay(Math.min(50, run.s.jokers.reduce((n, j) => n + run.sellPrice(j), 0)), 'spell') },
  s_company: { can: run => run.jokerSpace() > 0 && run.recruitPool().length > 0, run: run => run.addJoker(null) },
  s_again: {
    can: run => run.s.used !== 's_again' && (Object.hasOwn(run.game.spells,run.s.used) || Object.hasOwn(run.game.gods,run.s.used)) && run.itemSpace() > 0,
    run: run => run.addItem(run.game.gods[run.s.used] ? 'god' : 'spell', run.s.used),
  },
  s_shine: {
    can: run => run.s.jokers.some(j => !j.finish),
    run: run => {
      const plain = run.s.jokers.filter(j => !j.finish);
      if (run.odds(1, 3)) run.setFinish(run.rng.pick(plain), run.anyFinish()); else run.did({ type: 'nothing' });
    },
  },
};

const others = (run, keep) => { for (const j of [...run.s.jokers]) if (j !== keep) run.destroyJoker(j.key); };

// Spells and curses that do their work on the cards of your deck
const ON_DECK = new Set(['c_oneface', 'c_onesuit', 'c_grave', 'c_royal']);
export const worksOnDeck = def => !!def.targets || ON_DECK.has(def.id);

// Base price decides which recruit leaves. A tie goes to the leftmost one.
// Use the same read-only choice in the inspection sheet and when casting.
export const curseTradeIn = run => [...run.s.jokers].sort((a, b) => run.game.jokers[a.id].price - run.game.jokers[b.id].price)[0];

export const CURSE_LOGIC = {
  c_thin: { can: run => run.s.jokers.some(j => j.finish !== 'ka'), run: run => { run.setFinish(run.rng.pick(run.s.jokers.filter(j => j.finish !== 'ka')), 'ka'); run.s.thin++; } },
  c_jewels: { can: run => run.s.jokers.length > 0, run: run => { const j = run.rng.pick(run.s.jokers); others(run, j); run.setFinish(j, 'jeweled'); } },
  c_twin: { can: run => run.s.jokers.length > 0, run: run => { const j = run.rng.pick(run.s.jokers); others(run, j); run.copyJoker(j); } },
  c_oneface: {
    can: run => run.s.cards.some(isCourt),
    run: run => { const rank = 11 + run.rng.int(3); for (const c of run.s.cards) if (isCourt(c) && c.rank !== rank) run.changeCard(c, { rank }); },
  },
  c_onesuit: {
    can: run => run.s.cards.some(c => c.suit),
    run: run => { const suit = run.rng.pick(SUITS); for (const c of run.s.cards) if (c.suit && c.suit !== suit) run.changeCard(c, { suit }); run.pay(-Math.ceil(Math.max(0, run.s.gold) / 2), 'curse'); },
  },
  c_grave: { can: run => run.canCut(5), run: run => { for (const c of run.rng.sample(run.s.cards, 5)) run.removeCard(c); run.pay(20, 'curse'); } },
  c_ennead: { run: run => { for (const id of run.game.levelIds(run)) run.raise(id, 1); run.pay(-Math.max(0, run.s.gold), 'curse'); } },
  c_soul: {
    can: run => (run.jokerSpace() > 0 || run.s.jokers.length > 0) && run.recruitPool('L').length > 0,
    run: run => {
      const cheap = curseTradeIn(run);
      // Pick the reward before charging for it. If the row is full and the
      // sacrifice uses no slot, its replacement must use no slot either.
      const gift = run.make('joker', null, { rarity: 'L' });
      if (!gift) return;
      if (cheap) run.destroyJoker(cheap.key);
      if (run.jokerSpace() <= 0) gift.finish = 'ka';
      run.pushJoker(gift);
    },
  },
  c_guest: { can: run => run.jokerSpace() > 0 && run.recruitPool('R').some(j => j.r === 'R' && !run.s.jokers.some(own => own.id === j.id)), run: run => { run.addJoker(null, { rarity: 'R' }); run.pay(-Math.max(0, run.s.gold), 'curse'); } },
  c_crypt: {
    can: run => run.s.cards.length >= 5,
    run: (run, [c]) => { const other = run.rng.pick(run.s.cards.filter(x => x !== c)); run.addCard(c); run.addCard(c); if (other) run.removeCard(other); },
  },
  c_ink: { run: (run, cards) => { for (const c of cards) run.changeCard(c, { seal: run.anySeal() }); run.pay(-Math.min(5, Math.max(0, run.s.gold)), 'curse'); } },
  c_royal: {
    can: run => run.s.cards.length >= 5,
    run: run => {
      for (const c of run.rng.sample(run.s.cards, 2)) run.removeCard(c);
      for (let i = 0; i < 3; i++) run.addCard({ rank: 11 + run.rng.int(3), suit: run.rng.pick(SUITS), up: run.anyMaterial(), seal: null });
    },
  },
};

// Amulets both games share: they change numbers the run asks for
export const AMULET_MODS = {
  loop1: { mods: { shopSlots: v => v + 1 } },
  loop2: { mods: { shopSlots: v => v + 1 } },
  scales1: { mods: { priceMult: v => Math.min(v, 0.75) } },
  scales2: { mods: { priceMult: v => Math.min(v, 0.5) } },
  scarab1: { mods: { reroll: v => v - 2 } },
  scarab2: { mods: { reroll: v => v - 2 } },
  case1: { mods: { itemRoom: v => v + 1 } },
  case2: { mods: { itemRoom: v => v + 1 } },
  djed1: { mods: { sellFull: true } },
  djed2: { mods: { jokerRoom: v => v + 1 } },
  knot1: { mods: { interestMax: v => Math.max(v, 10) } },
  knot2: { mods: { interestMax: v => Math.max(v, 20) } },
  plume1: { mods: { finishRate: v => Math.max(v, 2) } },
  plume2: { mods: { finishRate: v => Math.max(v, 4) } },
  eye1: { mods: { eye: true } },
  eye2: { mods: { godLevels: 2 } },
};

// Omens: now runs when you skip the table, the rest wait in run.s.omens
export const OMEN_LOGIC = {
  o_guest: { waits: 'shop' },
  o_prince: { waits: 'shop' },
  o_wheel: { waits: 'shop' },
  o_shine: { waits: 'joker' },
  o_debt: { waits: 'gatekeeper' },
  o_gods: { now: run => run.openJar('god') },
  o_scribe: { now: run => run.openJar('spell') },
  o_stranger: { now: run => run.openJar('joker') },
  o_grave: { now: run => run.openJar('curse') },
  o_mirror: { now: run => run.pay(Math.min(25, Math.max(0, run.s.gold)), 'omen') },
  o_school: { now: run => run.raise(run.rng.pick(run.game.levelIds(run)), 3) },
  o_door: { now: run => run.changeKeeper() },
};
