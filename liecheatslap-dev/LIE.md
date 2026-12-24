# LIE: the Bullshit game

The second game in Lie, Cheat and Slap. Same run as Slap (8 gates, 3 rounds each, last one a gatekeeper, bets, shop, jokers), its own table. Turn-based with a call window, not a reflex game: it is about reading people, managing how much they suspect you, and setting traps.

The mirror that ties the two games together: in Slap you win outright by TAKING every card. In Lie you win outright by GETTING RID of every card.

## The table

- You plus 1 to 6 rivals. One deck: YOURS. It is shuffled and dealt to everybody. You are the only one who knows what you have done to it. Rivals believe it is whatever the plain version of that deck is, so cards you added or removed are your secret.
- Everyone is dealt `handSize` cards (12), or an even share if the deck is too small. The rest is "the well", face down, unseen by all.
- Play goes round. Each turn has a due rank: ace, 2, 3 ... king, ace again. Ranks that are not in the deck at the start of the round are skipped, so nobody is ever forced to lie by a rank that does not exist.
- On your turn you put 1 to 4 cards face down on the pile and the table hears "two 7s". The claim is always the due rank. How many you say is how many you play. Whether they really are 7s is up to you.
- Then the call window. Anyone else can call. First call counts.
  - Called and it was a lie (any card is not the claimed rank): the liar takes the whole pile into their hand.
  - Called and it was the truth: the caller takes the whole pile.
  - Not called: the play passes and the turn moves on.
- Empty your hand and get away with the last play: you win the round outright.
- A rival who empties their hand: see `rivalOut` in the levels. This is the main way to lose.
- Reach the bet: the round is won on the spot.

## Scoring

Total = (base chips + card chips) x mult. These are "reads", they level up exactly like combos in Slap (by use, and with god cards).

Your own play, scored when it passes uncalled. Card chips are the real values of the cards you played.

| id | name | when | base chips x mult |
|---|---|---|---|
| truth | Plain Truth | 1 true card | 5 x 1 |
| twin | Twin Truth | 2 true cards | 15 x 2 |
| whole | Whole Truth | 3 or more true cards | 30 x 3, +20 and +2 for the 4th and each after |
| half | Half-Truth | true and false cards together | 15 x 2, +5 and +1 per false card after the first |
| white | White Lie | 1 false card | 10 x 2 |
| bold | Bold Lie | 2 false cards | 20 x 3 |
| whopper | Whopper | 3 or more cards, all false | 35 x 5, +15 and +3 for the 4th and each after |

Calls. Card chips are every card in the pile.

| id | name | when | base |
|---|---|---|---|
| catch | Catch | you call and it was a lie | 15 x 3 |
| bait | Bait | you told the truth and got called | 25 x 4 |

Extras. They land on top of another read, and like two combos at once in Slap the mults MULTIPLY and the chips add.

| id | name | when | base |
|---|---|---|---|
| web | Web of Lies | your third lie in a row to pass, and each one after | 20 x 2 |
| proof | Proof | a catch while you hold 2 or more of the claimed rank yourself | 20 x 2 |
| lastword | Last Word | the play that empties your hand passes | 40 x 3 |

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

## Levels

Named by the same eight hearts, but these are Lie's own rules. Each keeps everything below it.

1. Feather: one trusting rival. No clock on your turn or your call. If a rival goes out you get one last turn.
2. Reed: a call clock of 4 seconds. Up to two rivals.
3. Clay: each time you are caught you also draw from the well, one more card each time (1, then 2, then 3).
4. Granite: the race. Rivals score too, and first to the bet takes the round. Up to three rivals.
5. Bronze: a turn clock of 10 seconds. Too slow and a random card is played for you. Up to four rivals.
6. Lead: long memories. Suspicion no longer fades by itself, and the call clock gets shorter every lap. Up to five rivals.
7. Gold: five lies per round. After that every lie you tell gets called. Everyone draws a card each lap.
8. Devourer: up to six rivals, tells can be faked, and a rival going out ends the round on the spot.

All of these are switches in one rules object, changeable in the middle of a round by the test panel.

## Decks (30, all separate from Slap's)

What is in the deck:
1. standard: Standard, 52 cards
2. jacks: every face card and ace becomes a Jack, so 16 Jacks and 36 numbers
3. queens, 4. kings, 5. aces: same idea
6. pairs: two of every rank, 26 cards. Three of anything is always a lie
7. low: ace to 7, 28 cards
8. high: 8 to ace, 28 cards
9. double: 104 cards. Up to 6 cards a turn
10. nofaces: 2 to 10 only
11. faces: J Q K A, three sets. The count goes round fast
12. wild: four Jokers that are always the truth

Tricks:
13. glass: your cards pay triple but each can shatter when it scores
14. oracle: you always see two cards in every rival's hand
15. thief: make a catch and the liar also takes two cards out of your hand, your choice of the two you least want (picked for you: the two whose rank is furthest away)
16. blackout: rivals' card counts and moods are hidden

Claim rules, harder and with no perk:
17. updown: claim one rank above or below the last claim, your choice
18. stuck: the rank stays the same until somebody is caught or calls wrong
19. free: say any rank you like except the one just said
20. suits: claim suits in turn instead of ranks
21. colors: claim red and black in turn
22. oddeven: claim odd and even in turn (ace 1, jack 11, queen 12, king 13)
23. singles: one card a turn, never more
24. loud: at least two cards a turn (one if it is your last)
25. skips: the rank jumps by three each turn
26. shifting: the claim rule changes every round
27. cursed: one rank each round is left out of the count. Its cards can only leave your hand inside a lie
28. blindfold: half your hand is face down, even to you
29. silence: rivals have no tells
30. confession: every fifth play at the table is turned face up, so it cannot be a lie

Late unlocks with two rules: cursed suits, blind and stuck, loud colors, silent blackout.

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

On Feather, a rival who runs out of cards draws four more instead of leaving, once a round. Dawn comes after 22 laps on Feather and 21 on higher hearts. In Classic, whoever holds the fewest cards at dawn wins.


## Playing card marks in 1.2

The 16 emoji marks are in `src/core/marks.js`. Cow checks the truth of its own card against the claim. Poop checks whether its own card was false and got through. Both can pay on different cards in the same half-truth. Neither pays just because a card was already in a pile that later scored. Only the ordinary face of a visible card reveals its mark. The in-game guide is under Deck and How to play.
