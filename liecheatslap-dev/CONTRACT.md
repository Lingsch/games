# Engine contract

What the screen needs from `src/core/index.js`. No DOM, no timers, no Math.random in there. Times are milliseconds of table time. Seat 0 is you, seats 1 to 6 are rivals.

```js
import { GAMES, SLAP, LIE, Run, Profile } from './src/core/index.js';
```

## Three games, one shape

Cheat is registered as CHEAT in GAMES.cheat. See src/core/cheat/game.js for the adapter and test/cheat-engine.test.js for examples. Cheat uses synchronous hit(), swap(handIndex), stand() and next(). Use view() for the public state. Its phase is play, result or over. A result waits for the next deal. The shared settlement path handles an over table. The in-progress table, count, sleeve and RNG are serializable.

In a normal Slap or Lie run, a deck clear reports killMult on the end event and settlement. Score already includes this factor. The reason short means the player ended the table with too few points. Classic and trial rules are independent.


`SLAP` and `LIE` are game definitions with the same shape, so menus, shop, collection and unlock screens can be written once. `GAMES = { slap: SLAP, lie: LIE }`.

| Field | What it holds |
|---|---|
| `id`, `name` | `'slap'`, `'Slap'` |
| `hearts` | array of 8 difficulty levels: `{ n:1, id:'feather', name:'Feather', text, rules }` |
| `decks` `combos` `gods` `spells` `curses` `amulets` `jars` `jokers` `gatekeepers` `rivals` | objects keyed by id. Every entry has `{ id, name, text }`, plus `rarity`, `price`, `goal` and so on where it makes sense |
| `Table` | the round class |

`text` may hold live numbers. Use `run.text(kind, id, i)` for something you own, `GAME.text(kind, id)` for the plain version. `combos` are the things that score and level up (slap combos in Slap).

`src/core/` is shared, `src/core/slap/` and `src/core/lie/` belong to one game each.

## The screen owns time

- Call `t.tick(ms)` every frame with the time that passed (it is capped at 100), then `t.drain()` for what happened.
- To pause, or to hold the table while a score counts up, just stop calling `tick`.
- On pointerdown: `t.tick(time since your last tick)` first, then `t.slap()`. That keeps slap times exact.

## Card

`{ id, rank, suit, owner, up, seal, mark? }`. `rank` 1 ace to 13 king, 0 is a Joker card. `suit` `'S' 'H' 'D' 'C'` or null. `owner` is the original seat it was dealt to. In Slap, `shared:true` on a dealt card identifies a card from the common run deck even if a rival started with it. `up` is a material id or null (`'lapis'`...), `seal` a cartouche id or null. `temp:true` marks a copy that only lasts this round. The optional `mark` references a game-specific mark in `src/core/marks.js`. It stacks with both other properties. On the Glass deck every card of yours is glass, draw that from the deck. Ids are unique inside a run and stay the same for a card's whole life, so key your card elements on them.

## Slap table: one round

Normally you get one from `run.sit()`. By hand, for a test page:

```js
const t = SLAP.Table.start({ seed: 7, deck: 'standard', heart: 1, bet: 300, rivals: [{ id: 'r01', cards: 12 }] });
```

| Call | Does | Returns |
|---|---|---|
| `t.tick(ms)` | moves time on | nothing |
| `t.drain()` | hands over events since last time, in order | array |
| `t.flip()` | plays your next card, tap and timer dealing only | true if it was your turn |
| `t.slap()` | your slap, now | `'hit'` `'wrong'` `'late'` `'early'` `'no'` |
| `t.bluff()` | fake a slap to bait rivals | true if allowed |
| `t.use(i)` | fire joker number i, if it is a tap-to-use one and ready | true if it fired |
| `t.useItem(i)` | use table spell number i from your items (`table: true` spells only) | true if it worked |
| `t.view()` | everything needed to draw | object, see below |
| `t.set({...})` | change any rule right now (test panel) | nothing |
| `t.give(what)` | test panel: `{joker:id}`, `{card:{rank,suit}}`, `{score:500}` | nothing |
| `t.save()` | plain JSON, resumes mid-round | object |

`'late'` means somebody, or the next card, beat you to it by a moment: no penalty. `'early'` means your hand was down while a card was still in the air: it is judged the instant that card lands, so a `slap` or `wrong` event follows by itself. `'no'` means a slap can't count right now (nothing on the table, round over): ignore it.

## Slap table events

Every event has `type` and `at`.

```js
{ type:'start', bet:300, seats:[{seat:0,cards:52},{seat:1,id:'r01',name:'...',cards:12}] }
{ type:'rule', id:'magic', name:'Magic number', text:'Two cards that add to 13', number:13, rank:null, hidden:false }  // the slap rule. hidden:true means don't show it
{ type:'turn', seat:0, wait:'tap', ms:null }          // wait: 'tap' (needs flip()), 'timer' (flips itself in ms), 'auto' (plays itself in ms)
{ type:'play', seat:1, card:{...}, ms:130 }           // card leaves the stack face down, lands in ms
{ type:'land', seat:1, card:{...}, pile:4, combos:[{id:'double', name:'Double', cards:['c12','c31'], n:2}] }  // face up. combos is what a slap would score now, [] if nothing
{ type:'challenge', by:0, seat:1, rank:12, left:2, of:2 }  // a face card. seat has `left` chances to answer
{ type:'chance', by:0, seat:1, left:1, of:2 }         // a number card used up a chance, or the rest of the chances moved to another seat
{ type:'unanswered', by:0, ms:900 }                   // chances gone. by takes the pile in ms unless somebody slaps
{ type:'slap', seat:0, ms:412, grade:'great', combos:[...], photo:{seat:1, ms:38} }  // a good slap. photo: you beat seat 1 by 38 ms, else null. grade 'perfect' 'great' 'good', null for rivals
{ type:'score', seat:0, how:'slap', grade:'great', steps:[...], chips:52, mult:4.6, total:239, score:539, bet:300 }  // how: 'slap' 'challenge'. Comes before 'win', so the pile is still on the table to count up
{ type:'race', seat:2, gain:45, score:120, bet:300 }  // a rival scored its pile (the race is on)
{ type:'win', seat:0, how:'slap', cards:[...], stack:44 }  // the pile goes under seat's stack
{ type:'wrong', seat:0, ms:300, why:'nothing' }       // why: 'nothing' 'color' 'odd' 'even' 'cursed' 'patience' 'blocked'. A burn follows
{ type:'late', seat:0, by:2, ms:41 }                  // you were 41 ms behind seat 2, or behind the next card (by:null). No penalty
{ type:'burn', seat:0, cards:[{...},{...}], left:31, why:'wrong' }   // cards go face down to the bottom of the pile. why: 'wrong' 'toll' 'effect'
{ type:'tell', seat:3, tell:'ear', ms:180 }           // a rival's giveaway. A fake follows in ms
{ type:'bluff', seat:3, fooled:[] }                   // a fake slap. When seat is 0, fooled lists the rivals who fell for it (a wrong and a burn follow for each)
{ type:'freeze', seat:1, ms:3000 }                    // seat null means all rivals
{ type:'slow', factor:0.4, ms:2500 }                  // rivals and dealing slow down, you don't
{ type:'rewind', card:{...}, seat:1 }                 // the top card went back to seat's stack
{ type:'peek', cards:[{seat:0,card:{...}}], ms:null } // the next cards to land. ms null: until they land
{ type:'steal', from:1, card:{...} }                  // a card moved from a rival's stack to yours
{ type:'joker', i:2, id:'...', text:'+2 gold' }       // a joker did something outside a score. Wiggle it
{ type:'shatter', card:{...} }                        // a glass card broke and is gone for the run
{ type:'gold', amount:3, why:'knockout', total:11 }   // earned during the round
{ type:'knockout', seat:1, by:0, left:2 }             // rival out of cards for good. left: rivals still in
{ type:'edge', cards:24, uses:1, strikes:3 }          // you are out of cards. Slap a combo within the next `cards` cards to get back in. uses: chances left after this one, null for no limit
{ type:'comeback', ok:true }                          // ok:false means the chance is gone (an end follows)
{ type:'strike', left:2 }                             // wrong slap while you have no cards
{ type:'lap', lap:2 }                                 // you have been through your whole stack once more
{ type:'speed', factor:1.12, pace:890, why:null }     // the deal got faster. why 'late': the round has gone on past 160 cards and everybody is getting restless, rivals' hands too
{ type:'toll', cards:[{seat:0,card:{...}},{seat:1,card:{...}}] }  // everyone paid a card to the pot
{ type:'slaps', left:6 }                              // limited slaps: how many you have left
{ type:'piles', left:4 }                              // limited piles: how many are left
{ type:'dawn', left:100 }                             // the night is nearly over: 100, 50 and 20 cards before the round is lost (rules.dawn varies by heart, deck and rival count)
{ type:'rules', changed:['deal'] }                    // after t.set
{ type:'end', won:true, why:'bet', score:539, bet:300, gold:3, ms:74210 }
```

From jokers, spells, gatekeepers and materials:

```js
{ type:'level', id:'double', level:2, why:'use' }     // a combo got better by being used
{ type:'extra', cards:[{...}], stack:62 }             // cards added to your stack for this round
{ type:'item', kind:'spell', id:'s_gold', key:'k9' }  // something landed in your items
{ type:'spell', i:0, id:'s_sun' }                     // a table spell was used from place i
{ type:'jokerGone', i:2, id:'melting_wax', key }      // a joker was used up or eaten
{ type:'jokerNew', i:3, id, key }                     // test panel
{ type:'saved', i:1, id:'reed_boat', cards:10, why:'cards' }  // a joker saved you from losing
{ type:'return', seat:0, cards:[{...}] }              // Natron came back to your stack
{ type:'lurk', seat:1, uses:2 }                       // out of cards but may slap back in on the next pile (Bastet)
{ type:'returned', seat:1 }                           // and did
{ type:'refill', seat:1, cards:[{...}] }              // Osiris came back with a full stack
{ type:'turnover', pile:['c4','c9',...] }             // Khepri turned the pile over. New order, bottom to top, burned cards stay at the bottom
{ type:'eat', cards:[{...}] }                         // Ammit ate these before the pile scored. They come before the score event
{ type:'shuffle', seat:0, by:1 }                      // your stack was shuffled
{ type:'poison', suit:'H' }                           // Serket's suit this round
```

`how` can also be `'last'`: every hand was empty, so the pile went to whoever played last.

`end.why`: won by `'bet'` (reached it) or `'sweep'` (you hold every card). Lost by `'cards'`, `'race'` (a rival reached the bet), `'slaps'`, `'piles'`, `'time'` (dawn came).

### Score steps

In order. `run` is the running `[chips, mult]` after the step, so you can count up card by card and joker by joker. Same format in both games.

```js
{ by:'combo', id:'double', name:'Double', level:1, chips:10, mult:2, run:[10,2] }     // first combo sets the mult
{ by:'combo', id:'ten', level:1, chips:15, xmult:2, run:[25,4] }       // a second one multiplies it
{ by:'combo', id:'challenge', rank:12, level:1, chips:10, mult:2, run:[10,2] }  // pile won by a Queen
{ by:'card', card:'c12', chips:7, run:[32,4] }                         // every live card in the pile, bottom to top
{ by:'card', card:'c12', again:true, chips:7, run:[39,4] }             // scored again
{ by:'card', card:'c9', dead:true, chips:10, run:[49,4] }              // a burned card under the pile. Only with rules.deadScore
{ by:'card', card:'c14', up:'alabaster', xmult:1.5, run:[39,8] }       // a card's own material. held:true if it sits in your stack (Sky Iron)
{ by:'joker', i:0, id:'...', card:'c12', mult:4, run:[39,12] }         // i is its place in your row. card: set when a card set it off
{ by:'joker', i:3, id:'...', xmult:3, run:[39,36] }
{ by:'joker', i:3, id:'...', finish:'jeweled', xmult:1.5, run:[39,54] } // from the joker's finish
{ by:'joker', i:4, id:'...', gold:2, run:[39,54] }
{ by:'gatekeeper', id:'serket', card:'c3', chips:0, text:'Poisoned', run:[39,54] }
{ by:'grade', grade:'great', xmult:1.15, run:[39,20.7] }
```

`chips` and `mult` add, `xmult` multiplies, `gold` pays, `text` is a short note. Total is chips x mult, rounded down.

## Slap view

```js
{
  at, phase:'deal'|'settle'|'over', turn:0, wait:'tap', due:null,     // due: ms until the next card plays itself or the pile is taken
  pile:[{ card, dead:false, dark:false }],      // bottom to top. dead: burned, face down, worth nothing. dark: Blackout has hidden its face
  air:null | { seat, card, ms },                // a card on its way, face down
  challenge:null | { by, seat, rank, left, of },
  seats:[{ seat, id, name, cards:12, start:12, out:false, score:0, frozen:0, barred:false, lurking:false }],  // frozen: ms left. barred: no slaps for the rest of the round
  score, bet, gold, lap, speed:1, pace:900, slow:null | { factor, ms },
  next:null | card,                              // your next card, when you're allowed to see it
  peek:[{seat, card}],
  slaps:null | n, piles:null | n,                // null: not limited
  edge:null | { cards, strikes }, comebacks:null | n,
  jokers:[{ i, id, key, finish, off:false, active:true, ready:true, uses:1 }],  // active: tap to use. off: a gatekeeper has silenced it
  items:[{ i, id, key, kind, ready:true }],     // ready: can be used at the table now
  bluff:{ ready:true, ms:0 },
  poison:null | suit, wins, streak, burned, dealt, dawn,        // dawn: cards left before the night is over. Worth showing from 100 down
  rule:{ id, name, text, number, rank, hidden },
  combos:[...]                                   // what a slap would score right now
}
```

## Lie table: one round

From `run.sit()`, or `LIE.Table.start({ seed: 7, deck: 'standard', heart: 1, bet: 600, rivals: [{ id: 'ipuy' }, { id: 'senu' }] })`. `tick`, `drain`, `view`, `use`, `useItem`, `set`, `give`, `save` work as in Slap. On a pointerdown that calls, `tick` first, so quick calls are timed right.

| Call | Does | Returns |
|---|---|---|
| `t.play(cardIds, claim)` | your turn: these cards, face down. `claim` is one of `view().claims`, only needed when there is more than one | `{ ok:true }` or `{ ok:false, why:'turn'\|'count'\|'claim'\|'same'\|'open' }` (`'same'`: the Doorkeeper won't take the same number twice. `'open'`: this play lies face up, so it must be true) |
| `t.read(cardIds, claim)` | what that play would score as if nobody calls | `{ ok, why, lie:true, words:'two sevens', reads:[{ id:'bold', name:'Bold Lie', level:1, chips:20, mult:3 }], chips:20, mult:3, heat:1 }` (`chips` and `mult` are the reads put together, before cards, heat and jokers) |
| `t.truths(claim)` | which of your cards would be true for this claim. Use this instead of comparing ranks yourself: Court Gossip, Close Enough, Malachite and Basalt all change it. Face-down cards (Blindfold) are left out | array of card ids |
| `t.call()` | "Lie!" on the play that stands now | true if it counted |
| `t.pass()` | let it go | true if you had something to let go |

A claim is `{ kind:'rank', value:7, rank:7, words:'sevens' }`, or the same with `suit:'H'`, `color:'red'`, `parity:'odd'`.

### Lie events

```js
{ type:'start', bet:600, seats:[{seat:0,cards:12},{seat:1,id:'ipuy',name:'Ipuy',cards:12}], hand:[{...}], well:28 }
{ type:'rule', id:'rank', name:'In order', text:'...', cursed:null }  // how claims go this round. cursed: a claim that is left out of the count
{ type:'turn', seat:0, claim:{...}, claims:[{...}], wait:'play', ms:null }   // yours. ms: your turn clock, null for none
{ type:'turn', seat:2, claim:{...}, claims:[{...}], wait:'auto', ms:1480 }   // a rival, plays in about ms
{ type:'tell', seat:2, tell:'touch', ms:500 }         // a giveaway, ms before the play. 'pause': still thinking when they should have played. 'rush' and 'talk' come with the play (ms 0)
{ type:'claim', seat:2, n:2, claim:{...}, words:'two sevens', ids:['c4','c31'], cards:null, pile:7 }  // face down on the pile. cards only for your own play. The Quiet One: n, ids and pile are null and words is 'some sevens', the ids come with the reveal, took or turn that follows (see view().pile)
{ type:'claim', ..., open:true, cards:[...] }         // Confession: this one lies face up, so it is true
{ type:'window', seat:2, you:true, ms:4000 }          // time to call. you: this is for you to call or pass. ms: your clock, null for none
{ type:'called', by:0, seat:2, ms:640, grade:'snap', wait:1100 } // grade for your own calls: 'snap' under 0.8 s, 'quick' under 1.6 s, else null. The cards turn over in wait ms (3000 while you hold a Bribe Purse that could still stop it, so don't hurry that one)
{ type:'takenback', by:1, seat:0, gold:4 }            // a bribe: the call never happened, the play passes
{ type:'reveal', seat:2, by:0, cards:[{...}], lie:true, bad:['c31'] }   // face up. bad: the ones that were not what was claimed
{ type:'caught', seat:2, by:0 }                       // it was a lie: seat takes the pile
{ type:'honest', seat:2, by:0 }                       // it was the truth: by takes the pile
{ type:'passed', seat:2 }                             // nobody called
{ type:'score', seat:0, how:'play', reads:['white'], steps:[...], chips:17, mult:2, total:34, score:34, bet:600 }  // how: 'play' (yours passed), 'catch', 'bait', 'other' (False Friend)
{ type:'race', seat:2, gain:40, score:120, bet:600 }
{ type:'took', seat:2, n:9, cards:[{id:'c4'},...], hand:19, from:'pile' }   // full cards when it is you, ids only for rivals
{ type:'suspicion', seat:1, step:2, value:54, was:1 } // a rival's mood of you changed step: 0 calm, 1 wary, 2 suspicious, 3 certain
{ type:'drew', seat:0, n:2, cards:[{...}], hand:14, well:20, why:'caught' }  // why: 'caught' 'lap' 'effect'. cards only for you
{ type:'gave', seat:0, cards:[{...}], hand:9, to:'well' }  // cards left your hand another way. to: 'well' 'thief' 'swap'
{ type:'vanish', seat:0, cards:[{...}], from:'pile', why:'natron' }  // gone for the round. from: 'pile' 'hand'
{ type:'lap', lap:3, clock:3400 }                     // round the table once more. clock: your call clock now, null for none
{ type:'skip', seat:0, why:'pile' }                   // a turn was missed. why: 'pile' (they called wrong), 'joker' (Swift Sandals), 'open' (nothing true to show on an open play)
{ type:'mute', seat:0, on:true }                      // you called wrong: you can't call again until the turn you miss has gone by, then on:false
{ type:'stays', seat:1 }                              // Feather only: a rival ran out of cards, but draws four more instead of leaving (a drew event follows)
{ type:'late', seat:0 }                               // your turn clock ran out: a random play follows
{ type:'exposed', card:{...} }                        // the Nosey One: this card of yours is face up for everybody (view: hand[].shown)
{ type:'sealed', seat:0 }                             // your next play (or the one just made) cannot be called
{ type:'learned', seat:2, lie:true }                  // a joker or spell told you about the play that stands
{ type:'shown', seat:null, cards:[{seat:1, card:{...}}], ms:5000 }   // you see these for ms (null: from now on, see seats[].seen)
{ type:'swallowed', cards:[{...}] }                   // Apep the joker took the pile you would have taken
{ type:'liesleft', left:3 }                           // limited lies
{ type:'out', seat:3, left:2 }                        // a rival got rid of every card
{ type:'lastturn' }                                   // you get one more turn
{ type:'end', won:true, why:'bet', score:640, bet:600, gold:3, ms:81000 }
```

Also `joker`, `jokerGone`, `gold`, `level`, `item`, `spell`, `shatter`, `slow`, `dawn` (`left`: laps), `rules` as in Slap. After a call the order is: called, reveal, caught or honest, score, took, drew, suspicion, then turn, out or end.

`end.why`: won by `'bet'` or `'empty'` (your hand is empty and you got away with it). Lost by `'out'` (a rival went out), `'race'` or `'time'` (dawn). In the classic game, which has no bet, dawn is won by whoever holds the fewest cards, so `'time'` can come with `won:true` there.

Score steps are the same as in Slap: `{ by:'combo', id:'bold', name:'Bold Lie', level, n, chips, mult }`, extras with `xmult`, then `card` steps, `{ by:'heat', mult:2 }` and the joker steps. After the jokers come up to four that multiply everything:

| Step | When | How much |
|---|---|---|
| `{ by:'nerve', xmult:1.8 }` | a lie of yours passes that could have been called | x0.4 more for every false card |
| `{ by:'crowd', xmult:1.4 }` | your own play passes, or is a bait | x0.4 more for every rival past the first |
| `{ by:'hand', xmult:1.15 }` | every score | x0.05 more for every card you hold under what everybody was dealt, x0.05 less for every one over. From x0.3 to x1.6. This is what makes taking a pile hurt |
| `{ by:'grade', grade:'snap', xchips:1.2 }` | a quick call | |

### Lie view

```js
{
  at, phase:'turn'|'window'|'called'|'over', turn:0, wait:'play'|'call'|'auto', due:null,     // due: ms left on your clock, or until a rival acts
  hand:[{ card, hidden:false, fits:true, shown:false }],   // hidden: Blindfold, you don't know it either (card has no rank or suit). fits: true for the claim due now or next at your turn. shown: rivals can see it
  claims:[{...}], min:1, max:4,                 // what you may claim on your turn, and how many cards
  open:false,                                   // Confession: the next play lies face up, so only true cards may be played
  ahead:[{...},{...},{...}],                    // what you will have to claim on your next turns, [] when that can't be known
  fits:2,                                       // how many cards in your hand would be true for claims[0]
  pile:{ n:7, cards:[{ id, seat, card:null }] },  // bottom to top. card: filled in when you know it (yours, or turned face up). n is null while a play of the Quiet One stands, and its cards are left out
  play:null | { seat, n, claim, words, ids, open:false, sealed:false, lie:null|true|false, you:true },   // the play that stands. lie: only when you have learned it. you: you may still call
  call:null | { by, seat, ms },
  seats:[{ seat, id, name, cards:12, step:0, value:18, score:0, out:false, miss:false, barred:false, seen:[{...}] }],  // cards and step are null when hidden (Blackout). miss: will miss their next turn. barred: cannot call right now (seat 0 too, after a wrong call). seen: cards of theirs you can see
  score, bet, gold, lap, well:28, dawn:null | n, heat:1,       // heat: mult a play of yours would get from the pile right now. dawn: laps left, from 10 down
  crowd:1.4, weight:1.15,                       // what your own plays get for the crowd, and every score for a light or heavy hand, as it is now
  lies:null | 5, told:{ truths:2, lies:3 }, caught:0, streak:{ lies:2, truths:0 }, last:false,   // last: this is your last turn
  unseen:null | 2,                              // Careful Count: cards of the claimed rank you have not seen
  rule:{ id, name, text, cursed },
  jokers, items, slow                           // as in Slap
}
```

### Lie rules

Keys for the custom run and the test panel: `rivals`, `rivalsMin`, `handSize` (12), `callClock` (ms, 0 off; set below 1.5 s it stays that short), `turnClock` (ms, 0 off), `clockShrink` (share of the call clock lost each lap), `trust` (1 normal, higher and rivals call less), `rivalCards` (more cards for each rival), `mercy` (times a round a rival who runs out draws four instead), `miss` (`'caller'` a wrong caller misses a turn, `'all'` whoever takes the pile does, `false`), `weight` `nerve` `crowd` (the three multipliers above, 0 off), `heat` (cards on the pile per +1 mult), `dawn` (laps before the round is lost), `patience` (laps before every play gets called), `caughtDraw` (cards you draw when caught), `caughtGrow` (this many more each time), `race`, `raceCards`, `fade` (share of suspicion that fades each lap), `lies` (per round, 0 no limit), `toll` (cards drawn by everybody each lap), `fakeTells` (0 to 1), `rivalOut` (`'last'` one last turn, `'end'`, `'stay'` the others play on), `bets`, `think` (ms a rival takes), `reveal` (ms). `t.set({ claim:'suit' })` changes how claims go: `rank skips updown stuck free suit color parity`.

## Run: gates, shop, saves (both games)

```js
const run = Run.start({ game:'slap', deck:'standard', heart:1, seed:'KHUFU7', profile });
// also: mode:'classic'|'custom'|'trial', shared:true by default (set false for separate Slap stacks outside Classic), rules:{...} laid over the heart's, gates:8
run.s         // plain state: game, deck, heart, gate, round, gold, jokers, items, cards, combos, known, amulets, omens, phase, stats, result. Read it, don't write it
run.game      // SLAP or LIE
run.offer()   // next table, see below
run.sit()     // starts it, returns the Table (also run.table). phase 'table'
run.skipTable()  // skip a gambler's table for its omen: { ok, omen, did }. phase 'jar' if it opens one, else 'offer' with the next table
run.settle()  // after the end event, see below. phase 'shop', 'won' or 'lost'
run.leave()   // leave the shop, on to the next offer
run.endless() // keep playing after a win: phase 'shop'
run.betAt(gate, round), run.keeperAt(gate)   // to show a whole gate ahead. The bet is before a gatekeeper's own change to it
run.save()    // plain JSON, any time, also mid-round
Run.load(obj) // a run again. run.table is set if it was saved mid-round
run.text(kind, id, i)   // the words. With i, for a joker you own, the current value is added: "... (now {+12 mult})"
run.name(kind, id)
```

kinds for `text` and `name`: joker god spell curse amulet omen jar mark combo deck heart gatekeeper material cartouche finish rival. `GAME.text(kind, id)` works without a run.

`run.s.phase` is `'offer'`, `'table'`, `'shop'`, `'jar'`, `'won'` or `'lost'`.

`offer()`: `{ gate:1-8, round:0-2, kind:'small'|'big'|'gatekeeper'|'classic', bet, pay, rivals:[{seat,id,name,cards}], gatekeeper:null|id, omen:null|id, rule }`. `rule` is the slap rule for that round, already worded (don't show it if `rule.hidden`).

`settle()`: `{ won, why, score, bet, lines:[{why, amount, i, id}], total, gold, did, stats }`. `lines[].why`: `'round'` `'sweep'` `'interest'` `'joker'` (with i, id) `'cartouche'` `'omen'`. Gold from knockouts was already paid at the table.

`run.s.jokers[i]` is `{ key, id, state, finish }`. `run.s.items[i]` is `{ key, id, kind:'god'|'spell'|'curse' }`. `run.s.combos[id]` is `{ level, uses, xp }` (missing means level 1). `run.jokerRoom()`, `run.jokerSpace()` (free places, a Ka takes none), `run.itemRoom()`, `run.itemSpace()`.

### Shop

The two Papyrus Scrolls or Farm Boxes keep the internal key `jars`. Each game defines a category, price, size, pick count and title per product. A mark selection needs one unmarked target for each pick. The `can` flag on each offer reflects affordability, available targets and sold state.

The following object is returned by `run.shop()`.

```js
{
  reroll: 5, canReroll: true,
  goods: [{ key, kind:'joker'|'god'|'spell'|'combo', id, card, finish, price, sold:false, can, gift, name, text }],   // gift: from an omen
  won:   [{ key, kind:'card', card, price, sold:false, can, free }],   // Slap Thief only. Choose one captured card for free.
  jars:  [{ key, kind:'jar', id, price, sold:false, can, name, text }],
  amulet: { key, kind:'amulet', id, price, sold:false, can, name, text } | null     // one a gate
}
```

| Call | Does |
|---|---|
| `run.buy(key)` | buys it. A jar opens at once: phase 'jar' |
| `run.sell('joker'\|'item', i)` | sells it for `run.worth(kind, i)`. Any time except jokers at the table |
| `run.reroll()` | Replace the main row only. The two sealed offers, gate amulet and unclaimed gifts remain. |
| `run.jar()` | the open jar: `{ id, name, picks, size, cards:[{ kind, id, card, finish, name, text, taken }] }`. `picks` counts down |
| `run.take(i, targets)` / `run.skip()` | take one from the jar / close it. Gods, spells and curses work at once, table spells go to your items |
| `run.check(kind, id, targets)` | could this god, spell or curse be used on these cards? For jars |
| `run.canUse(i, targets)` / `run.useItem(i, targets)` | the same for item i. `targets` is a list of card ids from `run.s.cards`, how many is in the definition's `targets: { min, max }`. God cards also work in the middle of a round |
| `run.take(i, [id])` | For a mark choice, apply it to exactly one unmarked card by ID. A playing card choice adds that card to the deck. |
| `run.canCut(n)` | Check whether a destruction effect leaves at least 14 cards. The market offers no paid removal service. |
| `run.tradeQuote(key, i)` | Check a full-row exchange without changing the run. Positive net costs gold. Negative net earns gold. Use a shop good key or jar index. |
| `run.trade(key, i)` | Sell joker i, buy or take the offer and put it at i. Sale and purchase effects apply. |
| `run.move(from, to)` | reorders jokers |
| `run.cheat({...})` | test panel: any of `gold`, `joker` (and `finish`), `god`, `spell`, `curse`, `amulet`, `card:{rank,suit,up,seal}`, `combo` (learn), `level` (raise), and `gate`, `round`, `gatekeeper` to jump to a table |

Every call that can fail returns `{ ok:true }` or `{ ok:false, why:'gold'|'room'|'targets'|'phase'|'sold' }`. When it worked, `did` is a list of small events to animate: `card` (changed: `card`, `was`), `cardNew`, `cardGone` (`id`), `combo` (`id`, `level`), `known` (`id`), `joker` (`i`, `id`, `text`, or a new `finish`), `jokerNew`, `jokerGone`, `item`, `gold` (`amount`, `why`, `total`), `jar`, `gatekeeper` (`id`, `was`), `nothing` (a spell that didn't take).

## Profile: unlocks, marks, collection, stats

```js
const p = Profile.load(obj || null);     // null: a fresh one
p.open('slap', 'decks', 'jacks')         // unlocked? kinds: decks, jokers, and boards, backs (always supply the game)
p.goal('slap', 'decks', 'queens')        // { text:'Win a run with the Jacks deck', have:0, need:1, done:false }, null if it was never locked
p.mark('slap', 'jacks')                  // hardest heart beaten with that deck, 0 for none
p.topHeart('slap', 'jacks')              // first unbeaten heart for that deck, capped at 8
p.beaten('slap', 'jacks', 2)             // won this exact combination?
p.cleared('slap', 'jacks')               // number of distinct hearts won on this deck
p.found('slap', 'joker', 'mud_brick')    // ever owned? also god, spell, curse, amulet, omen (used), rival, gatekeeper (met)
p.record(run)                            // call after every settle, and when a run ends: returns [{ game, kind, id, name }] newly unlocked
p.pick('slap', 'board', 'lapis')                 // choose a board or back, if it is open
p.s.slap.looks                           // { boards:{}, backs:{}, board:'limestone', back:'lotus' } for Slap. Lie has its own looks.
p.s.slap                                 // { runs, wins, losses, stats, combos, best, runBest, marks, clears, looks, jokerMarks, found, history }
p.save()                                 // plain JSON
```

Pass the profile to `Run.start` so locked jokers stay out of the shop. Custom and classic runs, and runs touched by the test panel, record nothing.
