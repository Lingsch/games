// Cards are plain objects: { id, rank, suit, owner, up, seal, mark? }.
// rank 1 is an ace, 11 to 13 are Jack, Queen and King, 0 is a Joker card with no suit.
// up is a material (basalt has no rank or suit, malachite is every suit), seal a cartouche.

export const SUITS = ['S', 'H', 'D', 'C'];
export const SUIT_NAMES = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };
export const RANK_NAMES = ['Joker', 'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];
export const RANK_SHORT = ['*', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const makeCard = (id, rank, suit, owner = 0, up = null, seal = null) => ({ id, rank, suit, owner, up, seal });

// The rank a card plays as: basalt has none
export const rankOf = c => (c.up === 'basalt' ? NaN : c.rank);
export const isJoker = c => c.rank === 0 && c.up !== 'basalt';
export const isCourt = c => rankOf(c) >= 11;                        // a face card: Jack, Queen, King
export const isHigh = c => rankOf(c) === 1 || rankOf(c) >= 11;      // the cards that challenge: faces and aces

// smudged: hearts and diamonds count as one suit, spades and clubs as the other
export function isSuit(c, suit, smudged = false) {
  if (c.up === 'basalt' || !c.suit) return false;
  if (c.up === 'malachite') return true;
  if (c.suit === suit) return true;
  return smudged && isRedSuit(c.suit) === isRedSuit(suit);
}
export const isRedSuit = s => s === 'H' || s === 'D';
export const isRed = c => c.up !== 'basalt' && !!c.suit && (c.up === 'malachite' || isRedSuit(c.suit));
export const isBlack = c => c.up !== 'basalt' && !!c.suit && (c.up === 'malachite' || !isRedSuit(c.suit));

// What a card is worth in chips
export const chipsOf = c => (c.up === 'basalt' ? 0 : c.rank === 0 ? 20 : c.rank === 1 ? 11 : c.rank >= 11 ? 10 : c.rank);
// What a card counts for in sums like fifteen: faces are 10, an ace is 1
export const countOf = c => (c.up === 'basalt' || c.rank === 0 ? NaN : Math.min(10, c.rank));
// Low to high for picking the best or the worst card: 2 is lowest, an ace is highest
export const worth = c => (c.rank === 0 ? 15 : c.rank === 1 ? 14 : c.rank);

export const cardName = c => (c.rank === 0 ? 'Joker' : `${RANK_NAMES[c.rank]} of ${SUIT_NAMES[c.suit]}`);
export const cardShort = c => (c.rank === 0 ? '**' : RANK_SHORT[c.rank] + c.suit);

// '7H', '10S', 'AC', '**', with an optional material: '7H/basalt'. Handy for tests
export function parseCard(text, id, owner = 0) {
  const [face, up = null] = text.split('/');
  if (face === '**') return makeCard(id, 0, null, owner, up);
  const suit = face.slice(-1), rank = RANK_SHORT.indexOf(face.slice(0, -1));
  if (rank < 1 || !SUITS.includes(suit)) throw new Error('Not a card: ' + text);
  return makeCard(id, rank, suit, owner, up);
}
export const parseCards = (text, prefix = 'c', owner = 0) =>
  text.trim().split(/\s+/).filter(Boolean).map((x, i) => parseCard(x, prefix + i, owner));

export function fullDeck(prefix = 'c', owner = 0, ranks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], suits = SUITS) {
  const out = [];
  for (const suit of suits) for (const rank of ranks) out.push(makeCard(prefix + out.length, rank, suit, owner));
  return out;
}
