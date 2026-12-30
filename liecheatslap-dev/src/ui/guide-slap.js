// Card examples read from the bottom of the pile to the top. Combo IDs match core/slap/combos.js.
export const slapTopics = [
  {
    id: 'start', title: 'Your first slap', terms: 'ERS Egyptian Ratscrew how to play beginner rules flip turn deal stack rank suit pile',
    paragraphs: [
      'Try the {Standard} deck on {Feather}. You and a rival take turns playing cards into one pile. Win piles to score points and refill your stack.',
      'When you see {Tap to play}, tap your face-down stack to flip one card. The card on the right of the middle pile is on top.',
      'When the top card completes a pattern called a {combo}, tap the pile to slap it, even on someone else’s turn. The first correct slap wins the pile. The winner puts it under their stack and plays first.',
    ],
    examples: [
      { cards: ['8♣', '8♥'], text: 'You flip an 8. Your rival flips another 8. Slap now! Both cards have the same rank (8), even though their suits differ.' },
    ],
  },
  {
    id: 'win', title: 'How to win before dawn', terms: 'bet score target sweep classic race knockout deadline till dawn laps automatic timer deal pace difficulty hearts',
    paragraphs: [
      'Win by reaching the {bet}, your target score for this table. In a regular run, taking every card ends the table. A {clean sweep} triples your total after the last pile scores. Fall short of the bet and the run ends. Read the {Sweep ×3} number to see how many points you need before the bonus. Everyone shares one deck by default. You can switch to separate decks in setup. In Classic you must take every card.',
      '{Till dawn} counts cards left to play across the whole table. On Standard with one rival on Feather, you start with 180 plays. In a new shared run, Standard drops to 143 by Gate 8. Check the gate for your deck’s limit. The warning appears with 100 left. You can still slap the last card if it makes a combo. If dawn comes before you win, you lose the table.',
      'Reed adds a timer that flips your card if you wait. From Bronze on, cards play themselves. On Lead and above, the deal speeds up each lap of 40 cards.',
      'From Granite on, rivals race you to the bet. Gold limits you to 25 slaps, including mistakes. Devourer adds a limit of 50 piles.',
      'In new runs you get 12 burns per gate on {Gold} and 10 on {Devourer}. One more ends the run. A wrong slap counts once if you burn any cards. Protected slaps and card effects cost no burns. The count resets after the gatekeeper.',
    ],
  },
  {
    id: 'challenge', title: 'Face cards, aces and challenges', terms: 'challenge J Q K A jack queen king unanswered chance last try face cards',
    paragraphs: [
      'A Jack, Queen, King or ace starts a {challenge}. The next player keeps flipping until they play any of those four ranks or run out of chances.',
      'A {Jack} gives 1 try, a {Queen} 2, a {King} 3 and an {ace} 4. Flip one card per try. An answer starts a new challenge for the next player. The dots show the tries left.',
      'If nobody answers, whoever played the last face card or ace takes the pile automatically. A valid slap can still steal the pile before it moves.',
    ],
    examples: [
      { cards: ['Q♥', '3♠', '4♣'], text: 'You play a Queen. Your rival tries twice and misses both times. You win without slapping.' },
      { cards: ['Q♥', '3♠', 'J♣'], text: 'This time your rival answers with a Jack. In a two-player game, you now have one try to answer it.' },
    ],
  },
  {
    id: 'turnover', title: 'When the pile turns over', terms: 'Khepri the Roller gatekeeper boss turnover flip flips flipping reversed reverse upside down bottom top turn over',
    paragraphs: [
      'At {Khepri’s} table, every eighth card played reverses the pile. The cards stay face up. The bottom one comes to the top. Burned cards stay face down underneath.',
      'The gatekeeper Khepri counts across piles, so even a short pile can turn over. Check the new top for a combo right away. Any challenge in progress continues.',
    ],
    examples: [
      { cards: ['7♥', '7♣', '2♦', '4♠'], text: 'Before the turn, the 4 is on top. You missed the pair of 7s.' },
      { cards: ['4♠', '2♦', '7♣', '7♥'], text: 'After the turn, the 7s are on top. Slap the Double now, before anyone plays again.' },
    ],
  },
  {
    id: 'mistakes', title: 'Wrong slaps and burned cards', terms: 'penalty late missed hint burn live dead face down out of cards strike comeback slap back in',
    paragraphs: [
      'Slap without a valid combo and you {burn} a card. It goes face down under the pile. The winner collects it. Only the unburned cards, called {live cards}, form combos and normally earn points. From Clay on, each wrong slap burns one more card than the last.',
      'Only the first wrong slap on a newly exposed card gives burn bonuses. Tapping it again still costs cards. Two {Rare} Pharaohs reward burns. {Khepri the Firekeeper} adds {3 Boost} per card burned this round. {Hapu the Sacrificer} gains {5 Base} per card burned and keeps that bonus between rounds.',
      'Out of cards? Watch {Cards to get back in}. Slap a combo before that count runs out. Three wrong slaps with an empty stack cost you the round. Feather lets you make repeated comebacks. Devourer allows none.',
      'On Feather and Reed, turn on {Show combos I missed} in Settings to learn the patterns as you play.',
    ],
  },
  {
    id: 'fake', title: 'Fake a slap', terms: 'bluff tell trick rivals fool face flinch',
    paragraphs: [
      'When there’s no combo, tap {Fake} to pretend to slap. A rival who falls for it slaps for real and burns cards. Repeated fakes fool fewer people.',
      'On a real combo, a fake can make a rival slap faster. Check the cards before following a rival’s hand, too. Tap their portrait to learn what gives them away.',
    ],
  },
  {
    id: 'score', title: 'Scoring and fast slaps', terms: 'base boost good great perfect level practice timing hands points overlap',
    paragraphs: [
      'Start with the combo’s {Base} and {Boost}. Each face-up card adds to Base. Number cards add their printed value, face cards add 10 and aces add 11. Multiply the final Base by Boost to get your score.',
      'A slap within 0.42 seconds normally earns {Perfect} for ×1.25. Within 0.70 seconds earns {Great} for ×1.1. A slower winning slap still scores.',
      'When two combos land together, add their Base values and add their Boost values. A bonus like {×2 Boost} can then double your Boost. A god card raises the level of its combo immediately.',
    ],
    examples: [
      { cards: ['5♣', '5♦'], text: 'Double and Ten both count. At level 1, Double adds 10 Base and Ten adds 15 Base. Each five adds 5 Base. Each combo adds 1 Boost. That’s 35 × 2 = 70 points before bonuses.' },
    ],
  },
  {
    id: 'rules', title: 'Why a combo didn’t count', terms: 'deck rules all combos special restricted sun bark sunbark daylight nightfall obelisk floodplain twin crowns twincrowns opposites mixed odds evens cursed card patience flipped hidden shifting sands blackout dark learn market',
    paragraphs: [
      'A combo must include the {top card}. Standard starts with seven patterns. Buy an extra combo at the market to learn it for this run, or recruit a Pharaoh that grants it. Some decks replace the standard patterns entirely.',
      '{Opposites} requires both red and black in the combo. {Odds} and {Evens} check the top rank. Aces, Jacks and Kings are odd. Queens are even.',
      '{Patience} requires five live cards in the pile. A {Cursed Card} spoils any combo that uses its rank. {Flipped} changes the challenge tries to Jack 4, Queen 3, King 2 and ace 1.',
      '{Sun Bark} needs a red card on top at the first table and the gatekeeper, and a black one at the middle table. Malachite counts as either. On {Obelisk}, watch for a one-rank step in either direction.',
      '{Twin Crowns} doubles the Queens and Kings at the expense of Jacks and aces. Watch for Marriages. {Floodplain} trades the 10s, Queens and Kings for extra 3s, 4s and 7s. You know Pyramid from the first deal.',
      '{Shifting Sands} changes the rule each round. A {Hidden Rule} changes each gate. Watch what your rivals slap. When cards go dark, they still count, so remember their ranks.',
    ],
  },
  {
    id: 'double', group: 'Standard combos', title: 'Double', terms: 'pair doubles same rank',
    paragraphs: ['The top two cards have the same rank. Suits don’t matter.'],
    examples: [{ cards: ['7♠', '7♥'], text: 'Slap as soon as the second 7 lands.' }],
  },
  {
    id: 'ten', group: 'Standard combos', title: 'Ten', terms: 'tens 10 sum add crooked sum',
    paragraphs: ['The top two cards add to 10. An ace counts as 1. A single 10 won’t do.'],
    examples: [{ cards: ['A♦', '9♣'], text: 'Count the ace as 1. Add 9 and slap.' }],
  },
  {
    id: 'sandwich', group: 'Standard combos', title: 'Sandwich', terms: 'sandwiches match middle gap wide net',
    paragraphs: ['Two matching ranks have one different card between them. {Ameni the Net Caster} also allows two cards between them.'],
    examples: [{ cards: ['8♣', '4♦', '8♥'], text: 'The second 8 completes the Sandwich around the 4.' }],
  },
  {
    id: 'topbottom', group: 'Standard combos', title: 'Top-Bottom', terms: 'top bottom topbottom first last match',
    paragraphs: ['The top rank matches the bottom unburned card. Look for the {First} reminder on a tall pile. A match already counted as a Double or Sandwich with that first card only pays once.'],
    examples: [{ cards: ['9♠', '3♦', '5♣', '9♥'], text: 'The pile started with a 9. Slap when another 9 lands.' }],
  },
  {
    id: 'marriage', group: 'Standard combos', title: 'Marriage', terms: 'marriages king queen royal couple palace gossip',
    paragraphs: ['A King and Queen land together in either order. You can slap even though a face card also starts a challenge.'],
    examples: [{ cards: ['Q♦', 'K♠'], text: 'Slap on the King. The suits can differ.' }],
  },
  {
    id: 'sixnine', group: 'Standard combos', title: 'Six-Nine', terms: 'six nine sixnine 6 9 69 96',
    paragraphs: ['A 6 and a 9 land next to each other in either order.'],
    examples: [{ cards: ['9♣', '6♥'], text: 'Slap the 6. This works before you learn Fifteen.' }],
  },
  {
    id: 'run', group: 'Standard combos', title: 'Run', terms: 'runs straight ascending descending ace order sequence broken stair',
    paragraphs: ['Three or more ranks go up or down one step at a time. An ace can go below 2 or above King. King, ace, 2 does not count. {Sinuhe the Leaper} lets you skip a rank between cards.'],
    examples: [{ cards: ['8♣', '7♦', '6♥'], text: 'Slap on the 6. A longer Run pays more, if nobody beats you to it.' }],
  },
  {
    id: 'triple', group: 'Extra combos', title: 'Triple', terms: 'triples three of a kind face cards carved triad',
    paragraphs: ['Learn Triple or hold {Bek the Sculptor}. Slap three matching ranks or three face cards in a row. Jacks, Queens and Kings are faces. Aces don’t count as faces.'],
    examples: [{ cards: ['K♦', 'J♣', 'Q♥'], text: 'Three different faces still make a Triple.' }],
  },
  {
    id: 'four', group: 'Extra combos', title: 'Four', terms: 'fours four of a kind face cards carved triad',
    paragraphs: ['Learn Four or hold {Bek the Sculptor}. Slap four matching ranks or four face cards in a row. Four takes the place of Triple when both would count.'],
    examples: [{ cards: ['8♣', '8♦', '8♠', '8♥'], text: 'All four are 8s. If this is the whole pile, you score Four, Double and Top-Bottom.' }],
  },
  {
    id: 'flush', group: 'Extra combos', title: 'Flush', terms: 'flushes suit hearts clubs diamonds spades flood marker cursed suits',
    paragraphs: ['Learn Flush or hold {Iunu the Tide Reader}. Slap three or more cards of one suit in a row. On {Suits} and {Cursed Suits}, Flush is the only slap and works from the start.'],
    examples: [{ cards: ['4♥', '8♥', 'Q♥'], text: 'Three hearts qualify. Two hearts and a diamond usually don’t.' }],
  },
  {
    id: 'mirror', group: 'Extra combos', title: 'Mirror', terms: 'mirrors palindrome reflect ranks suits hand mirror',
    paragraphs: ['Learn Mirror or hold {Ankhet the Seer}. Look for four cards whose suits read the same both ways, using more than one suit. If the ranks read the same both ways, the Mirror pays more and can be longer than four.'],
    examples: [
      { cards: ['2♠', '6♥', '3♥', '8♠'], text: 'The spades surround two hearts. This is a Mirror by suit.' },
      { cards: ['4♠', '7♥', '7♣', '4♦'], text: 'The 4s surround two 7s. This Mirror by rank also earns Top-Bottom if the first 4 started the pile.' },
    ],
  },
  {
    id: 'fifteen', group: 'Extra combos', title: 'Fifteen', terms: 'fifteens 15 sum add moon calendar',
    paragraphs: ['Learn Fifteen or hold {Sah the Stargazer}. Add consecutive cards from the top until you reach 15. Faces count as 10 and aces as 1.'],
    examples: [{ cards: ['2♦', '5♣', '8♥'], text: '8 + 5 + 2 makes 15. You can use more than two cards.' }],
  },
  {
    id: 'twentyone', group: 'Extra combos', title: 'Twenty-One', terms: 'twenty one twentyone 21 sum add blackjack moon calendar',
    paragraphs: ['Learn Twenty-One or hold {Sah the Stargazer}. Consecutive cards from the top must add to 21. Face cards count as 10. An ace can count as 1 or 11.'],
    examples: [{ cards: ['A♠', 'J♥'], text: 'Count the ace as 11 and the Jack as 10.' }],
  },
  {
    id: 'pyramid', group: 'Extra combos', title: 'Pyramid', terms: 'pyramid add sum middle outer ptah floodplain',
    paragraphs: ['Learn Pyramid in the market or start on {Floodplain}. Look at the last three live cards. The first and third must add up to the second. Faces count as 10 and aces as 1. The {Ptah} god card raises its level.'],
    examples: [
      { cards: ['2♠', '7♥', '5♦'], text: 'Slap on the 5. The 2 and 5 add up to the 7 in the middle.' },
      { cards: ['A♦', 'K♣', '9♠'], text: 'The King counts as 10. The ace and 9 add up to 10.' },
    ],
  },
  {
    id: 'joker', group: 'Deck combos', title: 'Joker card', terms: 'wild deck jokers slap playing card',
    paragraphs: ['The {Wild} deck adds four Joker playing cards. Slap one as soon as it lands. Recruit Pharaohs to {The Court} for bonuses that last across tables.'],
    examples: [{ cards: ['*'], text: 'This single playing card is enough to claim the pile.' }],
  },
  {
    id: 'climb', group: 'Deck combos', title: 'Climb', terms: 'ascending long climb higher up',
    paragraphs: ['On {Obelisk}, slap either a Climb or a Descent. On {Ascending}, slap only when the new card is one rank higher than the last. {Long Climb} also requires at least five live cards in the pile. Longer climbs pay more.'],
    examples: [{ cards: ['6♦', '7♠'], text: 'Slap the 7 on Ascending. You don’t need a third card.' }],
  },
  {
    id: 'fall', group: 'Deck combos', title: 'Descent', terms: 'descending fall lower down solitaire',
    paragraphs: ['On {Obelisk}, slap either a Climb or a Descent. On {Descending}, slap only when the new card is one rank lower than the last. On {Solitaire}, the color must also alternate between red and black.'],
    examples: [{ cards: ['8♣', '7♥'], text: 'One rank lower and a different color. Both decks allow this slap.' }],
  },
  {
    id: 'magic', group: 'Deck combos', title: 'Magic Number', terms: 'dark magic number sum add target',
    paragraphs: ['On {Magic Number} and {Dark Magic}, the table picks a total each round. Slap only when the top two cards add to it. Faces count as 10 and aces as 1. In Dark Magic, the cards fade from view.'],
    examples: [{ cards: ['K♣', '3♦'], text: 'If the target is 13, the King and 3 qualify.' }],
  },
];
