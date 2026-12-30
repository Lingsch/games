import { combos } from './content.js';

const topic=(id,title,terms,paragraphs,examples)=>({id,section:'basics',title,terms,paragraphs,examples});
export const CHEAT_BASICS=[
  topic('cheat-start','Your first deal','how to play blackjack 21 hit stand fold bust beginner controls',[
    'Try {Riverboat} on {Greenhorn}. You and the dealer draw from one deck. Try to get closer to 21 than the dealer without going over. Only the face-up dealer card counts in the display until you finish your hand.',
    'Tap {Hit} to take a card. Tap {Stand} to finish. The dealer then turns over the hidden card and draws up to the posted stopping point. Go over 21 and you bust, unless you can save the hand with your sleeve.',
    'Win deals to earn points. Reach the {bet} before your last deal ends. Each loss or tie costs one deal. Riverboat on Greenhorn gives nine deals plus one more against most bosses. Six Shooter and Hard Country start with six on Greenhorn.',
    '{Classic} is a single honest hand of blackjack. A tie deals a fresh hand until someone wins. There is no score target or sleeve.',
  ],[{cards:['10♥','8♣'],text:'Your 18 beats 17 and loses to 19. If you stand and the dealer busts, you win.'}]),
  topic('cheat-values','Aces, faces and ties','soft hard blackjack natural push value king queen jack',[
    'Number cards count as printed. A Jack, Queen or King is worth 10. An ace counts as 11 when it fits, otherwise 1. A {soft} total uses an ace as 11. If a dealer hits soft 17, ace and six must take another card.',
    'A dealt ace and a ten-value card make a {natural}. A natural beats an ordinary 21. Two naturals tie. If a swap or spell makes 21, you can earn {Twenty-One}. A dealer’s natural still wins.',
    'A {push} is a tie. Some bosses take ties, so read the posted rule before you stand.',
  ],[{cards:['A♦','6♥','9♣'],text:'Ace and six are soft 17. Drawing a nine changes the ace to 1 for a total of 16.'}]),
  topic('sleeve','Using your sleeve','swap switch bust rescue cheat hidden card',[
    'Each table sets aside one card for your sleeve. You can swap it with one card in your hand once per deal. The card you take out stays in your sleeve for the next deal.',
    'You can still swap after you bust if the cost stays below inspection. Check the new total and heat before you commit. Once you stand, the hand is final.',
  ],[{cards:['K♠','6♣','8♣'],text:'Try seed ACE104 on Riverboat at Greenhorn. Hit on 16 and draw an eight. Tap that eight, swap in the five of hearts, then stand on 21.'}]),
  topic('heat','Heat and inspections','caught suspicion dealer cheating risk cooling cost limit',[
    'A swap normally adds {2 heat}. At or above the inspection limit, you lose this deal, keep your old sleeve card and reset heat to zero. In new regular runs, a swap after a bust must stay below the limit. Folding cools you normally.',
    'Finish a deal without swapping to cool by 1, even after a bust. Some dealers watch specific deals more closely. Check the cost before each swap.',
  ]),
  topic('count-cards','Counting cards','high low hi lo ledger count unseen shoe rank tally',[
    'The {shoe} holds the cards left to draw. Start at zero. Add 1 for each visible 2 through 6. Subtract 1 for a 10, Jack, Queen, King or ace. Sevens through nines and rankless Lead cards add nothing.',
    'Your first sleeve card counts once. Swapping adds nothing. A face-down dealer card counts only after it turns over. Cowboy bonuses use the count when you stand, before the dealer reveals.',
    'On a regular deck a positive count suggests more high cards remain. Think twice before hitting a hard 15. Special decks can start with many more low or high cards.',
    '{Ledger Len} shows how many of each rank are unseen, including the hidden dealer card. He adds {2 Boost} on a win if the count was +3 or higher when you stood.',
    'If fewer than 12 cards remain between deals, the discards go back into the shoe. The count resets. Your sleeve stays out of that shuffle.',
  ],[{cards:['2♥','6♣','K♠','9♦'],text:'Add one twice, subtract one for the King and ignore the nine. The count is +1.'}]),
  topic('cheat-score','Scoring and Wanted Posters','pot base boost scoring moves levels poster service broker',[
    'A win always scores Payday with either Straight Arrow or Crooked Hand. Add up the {Base} and {Boost} from all matching moves. Then add each card’s value to Base. An ace adds {11 Base} even when it counts as 1 toward 21.',
    'Apply your card bonuses and Cowboy effects, then multiply Base by Boost. A loss or tie pays zero points.',
    'A move gains one level for every 6 XP. A {Wanted Poster} raises its matching move immediately. At The Brass Spur, buy a poster from {Today’s stock} or order {Raise a move} from the Broker.',
  ]),
];
const samples={
  payday:[['10♥','9♠'],'Your 19 beats 17. You collect Payday.'],
  natural:[['A♥','K♣'],'An ace and a King on the deal beat a three-card 21.'],
  perfect:[['7♣','4♠','10♦'],'The ten you drew brings you to exactly 21.'],
  honest:[['9♥','10♣'],'Stand at 19, leave the sleeve alone and beat 18.'],
  crook:[['K♣','10♦'],'Switch a five for the ten in your sleeve, then beat 19.'],
  rescue:[['10♣','6♥','5♦'],'You swapped out an eight after busting at 24. The five gives you 21.'],
  longshot:[['4♦','3♣','6♠','7♥'],'Four cards make 20. Beat the dealer to score Long Shot.'],
  flush:[['9♠','J♠'],'The cards in your winning hand are both Spades.'],
  drawdown:[['K♦','9♥'],'Beat the dealer’s 18 with 19.'],
  twinscore:[['9♥','9♣'],'Your opening nines stay put and beat 17. A later swap can leave them intact. Making a new pair with a spell does not count.'],
  bustline:[['9♥','5♦'],'Stand on 14. A dealer total of 24 wins you Dust Cloud.'],
  razor:[['8♣','Q♠'],'A swap takes you to 5 of 6 heat. Win before the dealer inspects you.'],
  evening:[['K♥','9♦'],'Stand with 19 at count zero. The dealer turns up 18, so you score High Noon.'],
  streak:[['J♦','10♥'],'This 20 wins your third deal in a row.'],
  turnabout:[['8♣','K♦'],'You just lost, busted or got caught. Beat 17 with this 18 without swapping. A push on the previous deal does not count.'],
};
export const CHEAT_MOVES=Object.values(combos).map(c=>({
  id:c.id,section:'combos',title:c.name,terms:'cheat moves combos '+c.name,
  paragraphs:[c.text+'.'],examples:[{cards:samples[c.id][0],text:samples[c.id][1]}],
}));

export const CHEAT_TIPS={
  buck:'Swapping forces Buck to draw on 18. A good reason to save your sleeve for a close hand.',
  lucy:'Deals four and eight cost extra heat. Raise your scoring moves before taking on the larger bet.',
  ash:'Ash stands on 16, so a plain 17 can win. A tied 20 goes to Ash.',
  ivy:'Check the inspection limit before swapping. On Sheriff or harder, start with two clean deals to make room.',
  pete:'On an odd deal, consider a swap if you can reach 18 or higher. Save the even deal to cool off.',
  dolly:'Dolly draws on 17. Save a swap for a deal that misses her inspection schedule.',

  pearl:'Stay clean on your opening deal if you can. That frees enough room for two swaps in a row on Greenhorn.',
  warden:'Silas must hit on 17. A weak upcard makes him more likely to bust.',
  velvet:'A natural still beats an ordinary 21. If you have 20, check whether your sleeve can give you an edge.',
  blind:'Save an honest hand for deal three. Deals six and nine carry the same surcharge.',
  jackpot:'The bet on the gate screen already includes the higher price. Level Payday before you sit down.',
  rain:'Check the inspection limit before each swap. {Cool Clara} helps you cool between deals.',
  frost:'A clean even deal cools you. Spend heat on odd deals when a good swap presents itself.',
  bullet:'{Overtime Ed} gives you a deal back. A soft 17 in the dealer’s hand will draw another card.',
  ace:'If you can manage it, cool off first and keep a winning ace and ten together.',
  judge:'Check the deal number before you aim for a swap. Standing on an even deal saves heat.',
  captain:'{Stitch Sloan} raises the inspection limit, buying room for an early swap.',
};
