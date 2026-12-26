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
  ankh: mark('Ankh', 'ankh', '{+18 Base} when you slap this pile', x => x.how === 'slap' && { chips: 18 }),
  eye: mark('Eye of Horus', 'wedjat', '{+3 Boost} when you win a challenge', x => x.how === 'challenge' && { mult: 3 }),
  lotus: mark('Lotus', 'lotus', '{+4 Base} per live card in the pile, up to 40', x => ({ chips: Math.min(40, x.cards.length * 4) })),
  sun: mark('Sun disk', 'sun', '{x1.4 Boost} on a perfect slap', x => x.grade === 'perfect' && { xmult: 1.4 }),
  feather: mark('Feather', 'feather', '{+4 Boost} with three live cards or fewer', x => x.cards.length <= 3 && { mult: 4 }),
  waves: mark('Flood', 'waves', '{+2 Boost} per other card of this suit, up to 8', (x,c) => ({ mult: Math.min(8, x.cards.filter(d => d !== c && c.suit && x.suit(d, c.suit)).length * 2) })),
  djed: mark('Djed pillar', 'djed', '{+6 Base} per pile won in a row, up to 36', x => ({ chips: Math.min(36, x.t.s.streak * 6) })),
  knot: mark('Knot of Isis', 'knot', 'Scores this card {one extra time}, including its effects', repeat),
  loaf: mark('Loaf', 'loaf', '{+1 gold} the first time this card scores each table', purse),
  scales: mark('Scales', 'scales', '{x1.5 Boost} if another live card matches its rank', (x,c) => c.up !== 'basalt' && x.cards.some(d => d !== c && d.up !== 'basalt' && d.rank === c.rank) && { xmult: 1.5 }),
  boat: mark('Solar boat', 'boat', '{+5 Boost} as the bottom live card', (x,c) => x.cards[0] === c && { mult: 5 }),
  star: mark('Star', 'star', '{+40 Base} as the top live card', (x,c) => x.top === c && { chips: 40 }),
  flame: mark('Brazier', 'flame', '{x1.65 Boost} with a {1 in 5} chance to shatter', fragile),
  scroll: mark('Scroll', 'scroll', 'A {god card} when it scores, once per table if there is room', gift('god')),
  moon: mark('Crescent', 'moon', '{+2 Boost} for each combo on this slap', x => ({ mult: 2 * x.combos.length })),
  pyramid: mark('Pyramid', 'pyramid', '{+4 Base} per gate, up to 32', x => ({ chips: Math.min(8, x.t.s.gate) * 4 })),
};

export const LIE_MARKS = {
  cow: mark('Cow', '🐮', '{+24 Base} when you play this card truthfully', (x,c) => mine(x,c) && !x.falses.includes(c) && { chips: 24 }),
  poop: mark('Poop', '💩', '{+3 Boost} when this card slips through as a lie', (x,c) => x.how === 'play' && x.falses.includes(c) && { mult: 3 }),
  fire: mark('Hot seat', '🔥', '{+1 Boost} per two cards already on the pile, up to 6', x => ({ mult: Math.min(6, Math.floor(x.before / 2)) })),
  mask: mark('Two faces', '🎭', '{x1.5 Boost} in a half-truth you get away with', (x,c) => mine(x,c) && x.has('half') && { xmult: 1.5 }),
  bullseye: mark('Bullseye', '🎯', '{x1.5 Boost} in a pile when you catch a liar', x => x.how === 'catch' && { xmult: 1.5 }),
  rabbit: mark('Quick exit', '🐇', '{+35 Base} if you have three cards or fewer left', x => x.held <= 3 && { chips: 35 }),
  ice: mark('Ice', '🧊', '{+5 Boost} when you start a fresh pile', (x,c) => mine(x,c) && !x.before && { mult: 5 }),
  dice: mark('Dice', '🎲', '{1 in 3} chance of {+8 Boost} each time it scores', x => x.t.odds(1,3) && { mult: 8 }),
  cash: mark('Money bag', '💰', '{+1 gold} the first time this card scores each table', purse),
  book: mark('Spellbook', '📖', 'A {spell} when it scores, once per table if there is room', gift('spell')),
  diamond: mark('Diamond', '💎', '{+4 Base} per gate, up to 32', x => ({ chips: Math.min(8, x.t.s.gate) * 4 })),
  mirror: mark('Mirror', '🪞', 'Scores this card {one extra time}, including its effects', repeat),
  magnet: mark('Magnet', '🧲', '{+12 Base} per other scoring card of its suit, up to 48', (x,c) => ({ chips: Math.min(48, x.cards.filter(d => d !== c && c.suit && x.suit(d,c.suit)).length * 12) })),
  honey: mark('Honey trap', '🍯', '{x1.6 Boost} in a pile when they call your truth', x => x.how === 'bait' && { xmult: 1.6 }),
  crown: mark('Crown', '👑', '{+5 Boost} when you play this card alone', (x,c) => mine(x,c) && x.played.length === 1 && { mult: 5 }),
  bomb: mark('Bomb', '💣', '{x1.65 Boost} with a {1 in 5} chance to shatter', fragile),
};

// Frontier marks score on the player's winning cards, never on a hidden deal.
export const CHEAT_MARKS = {
  trail:mark('Trail Dust','✦','{+18 Base} when scored',()=>({chips:18})),
  badge:mark('Deputy','★','{+2 Boost} when scored',()=>({mult:2})),
  stake:mark('Silver Dollar','$','{1 gold} the first time it scores each table',purse),
  rodeo:mark('Rodeo','↻','Score this card {one extra time}',repeat),
  wheel:mark('Wagon Wheel','✺','{+5 Boost} on a win with at least four cards', x=>x.cards.length>=4&&{mult:5}),
  fence:mark('Fence Post','Ⅱ','{+35 Base} when you win with two cards',x=>x.cards.length===2&&{chips:35}),
  cactus:mark('Prickly Pear','✚','{×1.35 Boost} after a sleeve swap',x=>x.t.s.swapped&&{xmult:1.35}),
  deputy:mark('Clean Cuffs','✓','{+3 Boost} without a swap',x=>!x.t.s.swapped&&{mult:3}),
  shade:mark('Sundown','☾','{+35 Base} at 3 heat or more',x=>x.heat>=3&&{chips:35}),
  spur:mark('Spur','↑','{+4 Boost} if the count was positive at Stand',x=>x.count>0&&{mult:4}),
  mine:mark('Mine Shaft','↓','{+32 Base} if the count was negative at Stand',x=>x.count<0&&{chips:32}),
  bustsave:mark('Last Chance','!','{×1.6 Boost} on a bust saved by the sleeve',x=>x.t.s.rescue&&{xmult:1.6}),
  trailboss:mark('Trail Boss','♠','{+40 Base} against a gatekeeper',x=>x.t.s.gatekeeper&&{chips:40}),
  glassjaw:mark('Glass Jaw','◇','{×1.65 Boost}. A 1 in 5 chance to break when scored',fragile),
  twentyone:mark('Lucky 21','21','{×1.4 Boost} on any winning 21',x=>x.value===21&&{xmult:1.4}),
  streaker:mark('Hot Streak','♨','{+1 Boost} per win in a row, capped at 5',x=>({mult:Math.min(5,x.t.s.streak)})),
};
export const MARKS = { ...SLAP_MARKS, ...LIE_MARKS, ...CHEAT_MARKS };
export const markSet = game => game==='cheat' ? CHEAT_MARKS : game === 'lie' ? LIE_MARKS : SLAP_MARKS;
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
export function scoreMark(x, c, k) {
  const action = markSet(x.t.s.game)[c.mark]?.score;
  if (typeof action !== 'function') return;
  const step = action(x,c,k);
  if (step && (step.chips || step.mult || step.xmult || step.gold || step.text))
    x.step({ by: 'card', card: c.id, mark: c.mark, ...step });
}
