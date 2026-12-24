// One mark on a playing card, independent of its material and cartouche.
// Each returns a normal score step so the player sees exactly what paid.
const mark = (name, icon, text, score) => ({ name, icon, text, score });
const mine = (x, c) => x.own && x.played.includes(c);
const repeat = { again: true };
function first(t, c) {
  const used = t.s.marksUsed ||= {};
  if (used[c.id]) return false;
  used[c.id] = true;
  return true;
}
const purse = (x, c) => first(x.t, c) && { gold: 1 };
const gift = kind => (x, c) => {
  if (x.t.s.items.length < x.t.s.itemRoom && first(x.t, c) && x.t.makeItem(kind)) return { text: kind === 'god' ? 'God card' : 'Spell' };
};
function fragile(x, c, k) {
  if (!k && !x.shattered.includes(c) && x.t.odds(1, 5)) x.shattered.push(c);
  return { xmult: 1.65 };
}

export const SLAP_MARKS = {
  ankh: mark('Ankh', 'ankh', '{+18 chips} when you slap this pile', x => x.how === 'slap' && { chips: 18 }),
  eye: mark('Eye of Horus', 'wedjat', '{+3 mult} when you win a challenge', x => x.how === 'challenge' && { mult: 3 }),
  lotus: mark('Lotus', 'lotus', '{+4 chips} per live card in the pile, up to 40', x => ({ chips: Math.min(40, x.cards.length * 4) })),
  sun: mark('Sun disk', 'sun', '{x1.4 mult} on a perfect slap', x => x.grade === 'perfect' && { xmult: 1.4 }),
  feather: mark('Feather', 'feather', '{+4 mult} with three live cards or fewer', x => x.cards.length <= 3 && { mult: 4 }),
  waves: mark('Flood', 'waves', '{+2 mult} per other card of this suit, up to 8', (x,c) => ({ mult: Math.min(8, x.cards.filter(d => d !== c && c.suit && x.suit(d, c.suit)).length * 2) })),
  djed: mark('Djed pillar', 'djed', '{+6 chips} per pile won in a row, up to 36', x => ({ chips: Math.min(36, x.t.s.streak * 6) })),
  knot: mark('Knot of Isis', 'knot', 'Scores this card {one extra time}, including its effects', repeat),
  loaf: mark('Loaf', 'loaf', '{+1 gold} the first time this card scores each table', purse),
  scales: mark('Scales', 'scales', '{x1.5 mult} if another live card matches its rank', (x,c) => c.up !== 'basalt' && x.cards.some(d => d !== c && d.up !== 'basalt' && d.rank === c.rank) && { xmult: 1.5 }),
  boat: mark('Solar boat', 'boat', '{+5 mult} as the bottom live card', (x,c) => x.cards[0] === c && { mult: 5 }),
  star: mark('Star', 'star', '{+40 chips} as the top live card', (x,c) => x.top === c && { chips: 40 }),
  flame: mark('Brazier', 'flame', '{x1.65 mult} with a {1 in 5} chance to shatter', fragile),
  scroll: mark('Scroll', 'scroll', 'A {god card} when it scores, once per table if there is room', gift('god')),
  moon: mark('Crescent', 'moon', '{+2 mult} for each combo on this slap', x => ({ mult: 2 * x.combos.length })),
  pyramid: mark('Pyramid', 'pyramid', '{+4 chips} per gate, up to 32', x => ({ chips: Math.min(8, x.t.s.gate) * 4 })),
};

export const LIE_MARKS = {
  cow: mark('Cow', '🐮', '{+24 chips} when you play this card truthfully', (x,c) => mine(x,c) && !x.falses.includes(c) && { chips: 24 }),
  poop: mark('Poop', '💩', '{+3 mult} when this card slips through as a lie', (x,c) => x.how === 'play' && x.falses.includes(c) && { mult: 3 }),
  fire: mark('Hot seat', '🔥', '{+1 mult} per two cards already on the pile, up to 6', x => ({ mult: Math.min(6, Math.floor(x.before / 2)) })),
  mask: mark('Two faces', '🎭', '{x1.5 mult} in a half-truth you get away with', (x,c) => mine(x,c) && x.has('half') && { xmult: 1.5 }),
  bullseye: mark('Bullseye', '🎯', '{x1.5 mult} in a pile when you catch a liar', x => x.how === 'catch' && { xmult: 1.5 }),
  rabbit: mark('Quick exit', '🐇', '{+35 chips} if you have three cards or fewer left', x => x.held <= 3 && { chips: 35 }),
  ice: mark('Ice', '🧊', '{+5 mult} when you start a fresh pile', (x,c) => mine(x,c) && !x.before && { mult: 5 }),
  dice: mark('Dice', '🎲', '{1 in 3} chance of {+8 mult} each time it scores', x => x.t.odds(1,3) && { mult: 8 }),
  cash: mark('Money bag', '💰', '{+1 gold} the first time this card scores each table', purse),
  book: mark('Spellbook', '📖', 'A {spell} when it scores, once per table if there is room', gift('spell')),
  diamond: mark('Diamond', '💎', '{+4 chips} per gate, up to 32', x => ({ chips: Math.min(8, x.t.s.gate) * 4 })),
  mirror: mark('Mirror', '🪞', 'Scores this card {one extra time}, including its effects', repeat),
  magnet: mark('Magnet', '🧲', '{+12 chips} per other scoring card of its suit, up to 48', (x,c) => ({ chips: Math.min(48, x.cards.filter(d => d !== c && c.suit && x.suit(d,c.suit)).length * 12) })),
  honey: mark('Honey trap', '🍯', '{x1.6 mult} in a pile when they call your truth', x => x.how === 'bait' && { xmult: 1.6 }),
  crown: mark('Crown', '👑', '{+5 mult} when you play this card alone', (x,c) => mine(x,c) && x.played.length === 1 && { mult: 5 }),
  bomb: mark('Bomb', '💣', '{x1.65 mult} with a {1 in 5} chance to shatter', fragile),
};

export const MARKS = { ...SLAP_MARKS, ...LIE_MARKS };
export const markSet = game => game === 'lie' ? LIE_MARKS : SLAP_MARKS;
export function markPool(run) {
  const { game, deck } = run.s;
  const rules = run.game.decks[deck].rule || [];
  return Object.keys(markSet(game)).filter(id => {
    if (id === 'eye') return deck !== 'nofaces';
    if (id === 'feather') return !rules.includes('patience');
    if (id === 'crown') return deck !== 'loud' && deck !== 'loud_colors';
    if (id === 'mask') return deck !== 'singles';
    return true;
  });
}
export function markStarters(run) {
  if (!run.ownDeck() || run.s.mode === 'classic') return;
  const rng = run.stream('marks', 'deal'), cards = rng.sample(run.s.cards, 4);
  const pool = markPool(run);
  const basics = run.s.game === 'slap' ? ['ankh', pool.includes('eye') ? 'eye' : 'lotus'] : ['cow', 'poop'];
  // No accidental losses, item drops or luck rolls in a starting deck.
  const ids = [...basics, ...rng.sample(pool.filter(id => !basics.includes(id) && !['scroll','book','bomb','flame','dice'].includes(id)), 2)];
  cards.forEach((c, i) => { c.mark = ids[i]; });
}
export function scoreMark(x, c, k) {
  const action = markSet(x.t.s.game)[c.mark]?.score;
  if (typeof action !== 'function') return;
  const step = action(x,c,k);
  if (step && (step.chips || step.mult || step.xmult || step.gold || step.text))
    x.step({ by: 'card', card: c.id, mark: c.mark, ...step });
}
