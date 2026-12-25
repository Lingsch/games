# LIE: the Bullshit game

The second game in Lie, Cheat and Slap. Same run as Slap (8 gates, 3 rounds each, last one a gatekeeper, bets, shop, jokers), its own table. Turn-based with a call window, not a reflex game: it is about reading people, managing how much they suspect you, and setting traps.

A Slap sweep triples your score. Going out in Lie doubles it. In a regular run either finish must reach the bet.

## The table

- You play against two to six rivals. Everyone draws from the same deck. The twins share a hand, so another rival joins them. Rivals can count how many of a rank the deck contains but cannot see your hand.
- Everyone is dealt `handSize` cards (12), or an even share if the deck is too small. The rest is "the well", face down, unseen by all.
- Play goes round. Each turn has a due rank: ace, 2, 3 ... king, ace again. Ranks that are not in the deck at the start of the round are skipped, so nobody is ever forced to lie by a rank that does not exist.
- On your turn you put 1 to 4 cards face down on the pile and the table hears "two 7s". The claim is always the due rank. How many you say is how many you play. Whether they really are 7s is up to you.
- Then the call window. Anyone else can call. First call counts.
  - Called and it was a lie (any card is not the claimed rank): the liar takes the whole pile into their hand.
  - Called and it was the truth: the caller takes the whole pile.
  - Not called: the play passes and the turn moves on.
- Empty your hand and get away with the last play: double your total and compare it to the bet. Finish below it and the run ends.
- A rival who empties their hand: see `rivalOut` in the levels. This is the main way to lose.
- Reach the bet: the round is won on the spot.

## Scoring

Total = (base chips + card chips) x mult. These are "reads", they level up exactly like combos in Slap (by use, and with Tractor Cards).

Your own play, scored when it passes uncalled. Card chips are the real values of the cards you played.

| id | name | when | base chips x mult |
|---|---|---|---|
| truth | Plain Truth | 1 true card | 10 x 1 |
| twin | Twin Truth | 2 true cards | 15 x 2 |
| whole | Whole Truth | 3 or more true cards | 30 x 3, +20 and +2 for the 4th and each after |
| half | Half-Truth | true and false cards together | 20 x 2, +15 and +1 per false card after the first |
| white | White Lie | 1 false card | 10 x 1 |
| bold | Bold Lie | 2 false cards | 20 x 2 |
| whopper | Whopper | 3 or more cards, all false | 35 x 3, +15 and +1 for the 4th and each after |

Calls. Card chips are every card in the pile.

| id | name | when | base |
|---|---|---|---|
| catch | Catch | you call and it was a lie | 10 x 2 |
| bait | Bait | you told the truth and got called | 20 x 3 |

Extras. They land on top of another read, and like two combos at once in Slap the mults MULTIPLY and the chips add.

| id | name | when | base |
|---|---|---|---|
| web | Web of Lies | your third lie in a row to pass, and each one after | 20 x 2 |
| proof | Proof | a catch while you hold 3 or more of the claimed rank yourself | 20 x 2 |
| cuckoo | Cuckoo Eggs | pass two false cards of the same rank | 10 x 2 |
| hayride | Hayride | score Bait on a pile of at least ten cards, counting your play | 15 x 2 |
| lastword | Last Word | empty your hand with a play that passes or scores Bait | 40 x 3 |

Heat: when your own play passes, add +1 mult for every 4 cards that were already on the pile. A big pile makes lying pay more and hurt more.

Quick calls pay a small bonus, same idea as slap timing: under 0.8 s "snap" +20% chips, under 1.6 s "quick" +10%.

These numbers are starting points. Tune them with the bot so rarer reads are clearly worth more and the bets work.

## Suspicion

Every rival carries a suspicion of you, 0 to 100, shown to the player in four steps (calm, wary, suspicious, certain). It is meant to be read and played with: lie when they are calm, tell the truth when they are certain and let them take the pile.

- Your claim of 1, 2, 3, 4 cards adds about 2, 6, 14, 24.
- Caught lying: +25 for everyone.
- They call you and you were honest: -35 for the caller, -12 for the rest.
- It drifts back toward the rival's own resting level a little each lap.
- Chance that a rival calls you rises with suspicion, with the size of the claim, and with what they hold: a rival who holds 3 of the 4 kings knows that "two kings" is a lie. It falls when the pile is big and they are cautious. They should notice an impossible claim nearly always, but not every single time.
- Rivals also call each other, a bit less often, so a table of six feels alive.

## How rivals play

- Holding the due rank: they mostly play all of it, honestly. Greedy ones slip in one or two extra cards.
- Not holding it: they must lie, usually with one card, bold ones with two or three.
- They dump cards whose rank is furthest away in the count.
- They get more suspicious of anyone down to 3 cards or fewer.
- They never cheat: a rival's decision may use only its own hand, what has been revealed, and the claims it has heard.

## Tells

Each rival has one tell, shown on their portrait or in how they play. The tell shows when they lie with a reliability from about 60% (good liars) to 95% (bad ones), and shows by accident on the truth 5% to 25% of the time.

Kinds: `pause` (takes longer than usual before playing), `rush` (plays quicker than usual), `eyes` (looks away), `touch` (touches face or crown), `tap` (drums fingers), `smile`, `talk` (adds words to the claim), `stiff` (goes completely still). Emit an event a moment before or with the play so the screen can act it out. `fakeTells` lets rivals show it on purpose while honest.

## Tractor Cards

Each move has its own Tractor Card. A Farm Box applies the upgrade when you choose a card. A purchase from the main market row stays in your item slots until used. The Windmill gives two levels per card. The shared engine still uses the original item IDs.

## Ribbons

Each deck has eight ribbons. Win a regular run to unlock the next ribbon on that deck. Rules carry forward unless a later ribbon changes them.

1. **Chick**. Two trusting rivals. The first to run out draws up to four cards from the well. No clock.
2. **Duck**. Two rivals. Four seconds to call. When a rival goes out, you have one last turn.
3. **Rabbit**. Get caught and you draw a card as well, one more each time.
4. **Sheep**. Rivals race you to the bet. Up to three rivals.
5. **Goat**. Ten seconds to play your cards. Up to four rivals.
6. **Pig**. Suspicion never fades, and the time to call keeps shrinking. Up to five rivals.
7. **Bull**. Five lies a round. After that, every lie gets called. Everyone draws a card each lap.
8. **Stallion**. Up to six rivals. Tells can be faked. When a rival runs out of cards, you lose on the spot.

## The 36 farm decks

| Deck | How it plays | Unlock |
|---|---|---|
| Farmstead | All 52 cards. Claim the next rank each turn. | Available at the start |
| Egg Basket | Carry at most two cards per play. A two-card play that passes earns x1.5 mult. | Available at the start |
| Two by Two | Only two of each rank. Anyone claiming three is bluffing unless the deck has changed. | Available at the start |
| Scarecrow | Catches earn x2 mult. Start each round with one extra card when the deck allows. | Catch 5 lies |
| Fox in the Coop | Sneak a lie past the table with a true card mixed in for x2 mult. A pure bluff earns x0.75 mult. | Bait rivals into calling 5 true plays |
| Stampede | Play up to five. Pass three or more for x1.75 mult. Draw two extra cards when caught. | Get away with 3 Whoppers |
| Little Sprouts | Aces through sevens only. Single truths earn +25 chips. | Tell 15 truths that pass |
| High Pasture | Eights through kings and aces only. Baits earn x1.5 mult. | Pass 10 Half-Truths |
| Bumper Crop | Two decks in the barn. Play up to six cards at once. | Win a run of Lie |
| Field Hands | Twos through tens only. Your first lie each round draws half the usual suspicion. | Win a round without playing a face card |
| County Fair | Jacks, queens, kings and aces compete for the prize. Claim up to three cards. | Get away with a lie made of 3 face cards |
| Wild Oats | Four wild cards always count as true. | Play 5 Twin Truths |
| Eggshells | Scoring cards give triple chips but each has a 1 in 20 chance to break. | Score 10,000 in one play |
| Barn Owl | You always see two cards in every rival’s hand. | Catch 50 lies |
| Cattle Rustler | A liar you catch also takes your two hardest cards to play. You keep your last card. | Make 3 Catches in one round |
| Power Cut | Rivals hide their card counts and suspicion. | Win a run on Duck or harder |
| Fence Hoppers | Claim one rank above or below the last claim. | Make 3 Webs of Lies |
| Stuck in Mud | The rank stays put until someone calls. | Make 10 Baits |
| Free Range | Claim any rank except the one just said. | Tell 100 lies that pass |
| Four Fields | Rotate through the four suits instead of ranks. | Win a round playing only truths |
| Red Barn | Alternate red and black claims on your turns. | Win a run with Four Fields |
| Crop Rotation | Alternate odd and even claims on your turns. | Win a run with Red Barn |
| Single File | Play one card at a time. | Win a round playing one card at a time |
| Herd Mentality | Play at least two cards unless you have only one left. | Get away with 4 cards at once |
| Leapfrog | The count jumps three ranks each turn. | Pass 15 Bold Lies |
| Weather Vane | The claim rule changes every round. | Win with 5 different farm decks |
| Bad Apple | One rank is left out of the count each round. Bluff to get rid of it. | Win a run on Rabbit or harder |
| Haystack | Half your hand is face down, even to you. | Win by emptying your hand |
| Sleeping Dogs | Rivals never show a tell. | Win a run on Sheep or harder |
| Rooster Call | Every fifth play must be true and face up. No match? Miss that turn. | Win a run without being caught in the last gate |
| Fallow Field | Claim suits. One suit sits out each round, so you’ll have to bluff. | Win with 10 different farm decks |
| Fogbound | Half your hand is hidden and the rank stays put until a call. | Win with 12 different farm decks |
| Barn Dance | Alternate red and black. Play two or three cards when you can. | Win with 15 different farm decks |
| Midnight Shift | No tells, no suspicion to see, no card counts. | Win a run on Bull or harder |
| Switchback Trail | After your first play, changing the number of cards gives ×1.5 mult. Repeating it gives ×0.75 mult. | Win with Egg Basket and Stampede |
| Windrows | Catches and Baits on piles of six or more cards give ×1.5 mult. A wrong call draws two extra cards if available. | Win with Scarecrow and High Pasture |

## Classic

Plain Bullshit: one 52-card deck dealt out in full, no shop, no jokers, first to empty their hand wins.

## The player's controls

`play(cardIds, claim)` (claim only matters for updown and free), `call()`, `pass()` to skip waiting on the call clock when there is none, `use(joker)`. Events in the same style as the Slap table, including every step of the score count.

Every round must always end. Watch for: a well that runs dry, piles bouncing between two players for ever, one player holding nearly everything, a cursed rank stuck in a last hand, singles or loud with too few cards. If a round passes about 40 laps, make every play get called until it resolves.


## Added while tuning (24 December)

Four rules came out of thousands of simulated runs. Without them a pile in your hand was a gift and nobody late in a run would risk a lie.

1. Light hand. Every score is multiplied by your hand: x0.05 more for each card under what everybody was dealt, x0.05 less for each one over.
2. Nerve. A lie that passes gets x0.4 more for every false card in it, unless it could not be called.
3. Crowd. Your own plays get x0.4 more for every rival past the first. Bigger tables have bigger bets too.
4. Call wrong and you take the pile, miss your next turn, and cannot call until it has gone by. The same goes for rivals.

On Chick, the first rival to go out draws up to four cards from the well if possible. Dawn comes after 18 laps on Chick and 17 on higher ribbons. In Classic, whoever holds the fewest cards after 20 laps wins. In the Henhouse, only the last play may take place with one rival left. On Stallion the first hen to leave triggers that play.


## Playing card marks in 1.2

The 16 emoji marks are in `src/core/marks.js`. Cow checks the truth of its own card against the claim. Poop checks whether its own card was false and got through. Both can pay on different cards in the same half-truth. Neither pays just because a card was already in a pile that later scored. Only the ordinary face of a visible card reveals its mark. The in-game guide is under Deck and Game guide. Materials has before and after pictures, examples and the matching spells. A playing card can carry one material, one emoji and one card ribbon.
