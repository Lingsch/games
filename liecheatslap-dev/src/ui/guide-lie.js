// Match the engine's move IDs so a guide link always opens the right example.
import { READS } from '../core/lie/reads.js';

const move = (id, terms, rule, cards, text) => ({
  id, title: READS[id].name, terms: 'moves combos reads ' + terms,
  paragraphs: [rule], examples: [{ cards, text }],
});

export const lieTopics = [
  {
    id: 'lie-start', title: 'Your first turn', terms: 'how to play bullshit cheat liar BS beginner basics start controls say play pick cards',
    paragraphs: [
      'Try {Farmstead} on {Chick}. You face two rivals. Score enough points to meet the {bet}. Going out doubles your points in a regular run, so watch the {Go out ×2} target before you play your last card.',
      'You go first. The table asks for aces. Tap an ace if you have one. Otherwise, pick a card you want to get rid of and bluff. Tap a raised card again to put it back.',
      'Tap {Say “one ace”}. Your card goes face down on the pile in the middle. If nobody calls you a liar, it stays there and you score. The first rival claims twos, the second claims threes, then you claim fours.',
    ],
    examples: [{ cards: ['K♣'], text: 'You said “one ace” and played a king. If someone calls, you pick up the pile, including your king.' }],
  },
  {
    id: 'lie-claim', title: 'What can I say?', terms: 'claim rank order number suit ace king count match true false pass bluff legal moves',
    paragraphs: [
      'The {rank} is the number or letter on a card. On Farmstead, the claim goes up one rank with each play, from ace to 2, 3 and so on up to 10, jack, queen and king. Then you start over at ace. Suits don’t matter.',
      'Pick {1 to 4 cards}. The game counts them for you. Every card must match the claim for it to be true. With no match, you have to bluff on an ordinary turn.',
      'The Say button previews your {move}, the name of the combination you’ll score if nobody calls. Special decks can change what you’re allowed to say.',
    ],
    examples: [{ cards: ['7♠', '7♦'], text: '“Two sevens” is true.' }, { cards: ['7♠', '9♥'], text: '“Two sevens” is a lie. One wrong card is enough.' }],
  },
  {
    id: 'lie-call', title: 'Call or let it go?', terms: 'bullshit cheat liar challenge accuse bluff pass skip wrong call missed turn barred reveal take pile',
    paragraphs: [
      'Tap {Bullshit!} to challenge the latest claim. Depending on your settings, the button may say {Cheat!} or {Liar!}. The first call counts. The latest player shows just the cards they put down.',
      'If even one card is false, the liar takes the {whole pile}. If every card matches, the caller takes it. A wrong call in a run costs you your next turn. {Barbed Wire} forgives this penalty on your first wrong call each round. You still take the pile. You can’t call again until that turn passes.',
      'Tap {Let it go} to pass up the challenge. Someone else can still call. With a big pile at stake, count the cards you know before you risk it.',
    ],
    examples: [{ cards: ['K♣', 'K♦', 'K♠'], text: 'You hold these three kings. A plain deck has four. If a rival says “two kings,” call! Only one king is unaccounted for.' }],
  },
  {
    id: 'lie-win', title: 'Going out and the last turn', terms: 'win lose empty lap dawn end rival out last turn bet well draw classic',
    paragraphs: [
      'An empty hand ends the table once the last play survives a challenge or passes unchallenged. In a regular run your final score doubles. If the result is below the bet, the run ends. You can also win a run’s table by reaching the bet with cards still in hand.',
      'Starting at gate 4, a rival who catches your bluff will watch for the same number of cards on your next claim. Try telling the truth with that many cards to bait a call.',
      'The {well} holds the undealt cards. On Chick, the first rival to run out draws up to four more if the well has any. When a rival goes out, you get {one last turn} to win. On Stallion, you lose immediately. The hens in {The Henhouse} follow their own rule.',
      'A {lap} is one trip around the table. In a run, win before {dawn} or lose the table. Chick starts at 18 laps. By Gate 5, new runs give you 15. Check the gate for your limit.',
      'In {Classic}, there’s no bet or missed turn for a wrong call. First out wins. If time runs out after 20 laps, having the fewest cards wins.',
    ],
  },

  move('truth', 'honest one single',
    'Play one matching card. If nobody calls, it scores as a Plain Truth.',
    ['7♠'], 'Say “one seven.” The seven matches.'),
  move('twin', 'honest two pair',
    'Play exactly two matching cards together and let the claim pass unchallenged.',
    ['7♠', '7♥'], 'Say “two sevens.” Both cards match.'),
  move('whole', 'honest three four triple',
    'Play three or more matching cards. If nobody calls, each match beyond the third increases both Base and Boost.',
    ['7♠', '7♥', '7♦'], 'Say “three sevens.” All three match.'),
  move('half', 'half truth mixed bluff true false',
    'Mix matching and false cards. You score a Half-Truth if nobody calls. If challenged, the whole claim counts as a lie.',
    ['7♠', '9♥'], 'Say “two sevens.” The seven matches and the nine slips through.'),
  move('white', 'bluff one single false',
    'Play a single false card without getting called.',
    ['9♥'], 'Say “one seven” and slip a nine onto the pile.'),
  move('bold', 'bluff two false',
    'Play exactly two false cards without getting called. They can be different ranks.',
    ['9♥', 'K♠'], 'Say “two sevens.” Neither card is a seven.'),
  move('whopper', 'bluff three four false',
    'Play three or more cards, all false, without getting called. Each false card past the third increases both Base and Boost.',
    ['9♥', 'K♠', '2♣'], 'Say “three sevens.” Every card is a bluff.'),
  move('catch', 'call liar challenge reveal pile',
    'Call a rival’s lie. You score every card in the pile and the rival takes them all.',
    ['7♠', '9♥'], 'A rival says “two sevens.” You call and the nine gives them away.'),
  move('bait', 'honest trap challenge truth pile',
    'Tell the truth and get called. You score the whole pile as Bait. The caller takes it.',
    ['7♠', '7♥'], 'You say “two sevens.” A rival calls. Both match, so you score Bait instead of Twin Truth.'),
  move('web', 'bonus streak consecutive lies',
    'Get away with a lie on three of your plays in a row. This bonus stacks with the third lie and each one after it. Telling the truth or getting caught breaks the streak.',
    ['9♥'], 'Your last two bluffs passed. Now you slip a nine through as “one seven” and score White Lie plus Web of Lies.'),
  move('proof', 'bonus hold three catch count',
    'Catch a lie while holding at least three cards that match the claim. You score both Catch and Proof.',
    ['7♠', '7♥', '7♦'], 'These are in your hand. In a plain deck, a rival claiming two sevens must be lying. Call to score both moves.'),
  move('cuckoo', 'bonus bluff pair false same rank',
    'Pass exactly two cards of the same rank, both false. Cuckoo Eggs stacks with Bold Lie, even if {Fuzzy Math Fran} upgrades that lie to a Whopper. Fieldstones have no rank.',
    ['9♥', '9♣'], 'Claim “two sevens” with a pair of nines. If nobody calls, you score both moves.'),
  move('hayride', 'bonus bait large pile call ten',
    'Get called on the truth when the pile holds at least ten cards, counting the cards you just played. Hayride stacks with Bait.',
    ['7♠', '7♥'], 'Eight cards are on the pile. A rival calls your two sevens and you show them both. All ten score.'),
  move('gatecrash', 'bonus final rival bluff catch empty hand',
    'Call a bluff that would empty a rival’s hand. Gate Crash stacks with Catch. You can also earn Proof if you hold three of the claimed rank.',
    ['7♠', '9♥'], 'A rival claims “two sevens” and has no cards left. You call. The nine proves the bluff and the rival takes the pile.'),
  move('lastword', 'last word bonus finish empty hand gold',
    'Win with your final play and this bonus stacks with your move, even on a Bait. Emptying your hand in a run pays one gold per Last Word level.',
    ['7♠'], 'Your last card is a seven. Say “one seven.” If nobody calls, you score Plain Truth plus Last Word.'),

  {
    id: 'lie-tells', title: 'The eye and the tell', terms: 'suspicion calm wary suspicious certain eye face portrait tells reading rivals fake',
    paragraphs: [
      'The {eye} shows how much a rival doubts you. It opens as they go from calm to wary, suspicious and certain. Big claims and getting caught raise suspicion. Try playing the truth when the eye is wide open to draw a call.',
      'A {tell} is a habit that can give away a bluff. Tap a named regular’s face to learn theirs. Someone who looks away when lying can still do it while telling the truth.',
    ],
  },
  {
    id: 'lie-pile', title: 'Pile, heat and nerve', terms: 'boost score points base pile size seal sealed nerve risk crowded crowd heavy light hand',
    paragraphs: [
      'Tap the pile count to see the cards you know. When nobody calls, only the cards you just played score. A {Catch} or {Bait} scores the whole pile.',
      '{Heat} adds {1 Boost} for every four cards already in the pile when your play passes. Eight cards there before you play give you {+2 Boost}. With the {Cast Iron Stove}, six cards are enough.',
      '{Nerve} rewards a risky bluff that passes. One false card gives {×1.4 Boost} and two give {×1.8 Boost}. A {sealed} play can’t be called and earns no Nerve.',
      'A {light hand} scores more and a {heavy hand} scores less. Compare what you hold to the usual deal at this table. {Crowd} increases Boost on your own successful plays by 40% per rival beyond the first.',
    ],
  },
  {
    id: 'lie-speed', title: 'Clocks and quick calls', terms: 'time timer late speed snap quick call ring turn clock countdown difficulty hearts',
    paragraphs: [
      '{Chick} gives you time to think. From Duck on, you start with four seconds to call. Let the ring run out and you pass. From Pig on, each lap shortens the call window.',
      'A correct call within 0.8 seconds earns {Snap} and 20% more Base. Within 1.6 seconds you still earn {Quick} and 10% more Base. {Shepherd’s Whistle} extends those windows to 1.2 and 2 seconds.',
      'From Goat on, you have ten seconds to play. If time runs out, the game plays for you.',
    ],
  },
  {
    id: 'lie-race', title: 'What changes on harder ribbons?', terms: 'difficulty chick duck rabbit caught sheep race goat pig bull lies left cap stallion hens henhouse gatekeeper',
    paragraphs: [
      'From {Rabbit} on, getting caught also means drawing from the well. Draw one the first time, two the next and so on. From {Sheep} on, a rival who reaches the bet first wins the table.',
      'On {Bull} and {Stallion}, everyone draws each lap while the well lasts. After five lies in a round, expect rivals to call every bluff.',
      'In new runs you can make six wrong calls per table on {Bull} and five on {Stallion}. One more ends your run. Only accusing an honest rival counts. Getting caught in a lie still has its usual penalty.',
      'In {The Henhouse}, six hens start at the table. When one runs out of cards, she leaves. You get one last turn when only one hen remains. On Stallion, the first hen out triggers your last turn.',
    ],
  },
  {
    id: 'lie-decks', title: 'When the claim changes', terms: 'deck face up rooster call haystack confession blindfold wild joker skipped ranks cursed order stuck colors suits choices',
    paragraphs: [
      'Follow the claim on screen. Some decks ask for a suit or a color. Others ask whether the rank is odd or even. If you see several choices, tap the one you want before you play.',
      'The count skips missing and cursed ranks. It can also skip ahead so each player gets a chance at every rank. With {Stuck in Mud}, the rank stays put until someone calls.',
      'A Joker in your hand matches any claim. {Haystack} hides some of your own cards. In {Rooster Call}, every fifth play goes face up and must be true. If you can’t match, the game skips your turn.',
    ],
  },
];
