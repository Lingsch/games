// Tables on the riverboat. A dealer's posted rule is public before any wager.
import { westernLineup, westBosses } from './west-dealers.js';
import { westDecks } from './west-decks.js';
import { byId } from '../words.js';
import { full, several, onlyRanks, onlySuits, plus } from '../recipes.js';
import * as shared from '../../content/shared.js';

const deck = (id, name, text, recipe, need, goal) => ({
  id, name, text, recipe, cards:recipe, need, goal, rule: [], n: recipe().length,
  bets:({high:.8,colt:.8,penny:.95})[id]||1,
});
export const decks = byId([
  deck('standard', 'Riverboat', 'One plain deck. You and the dealer draw from the same 52 cards.', full),
  deck('bootleg', 'Bootleg', 'Two decks shuffled together. All 104 cards count.', several(full, 2), {stat:'rounds',n:18}, 'Win 18 tables'),
  deck('derby', 'Black Derby', 'Just the 26 black cards. Expect a fresh count more often.', onlySuits(['C','S']), {stat:'rounds',n:42}, 'Win 42 tables'),
  deck('sunset', 'Red Sunset', 'Just the 26 red cards. Build around Hearts and Diamonds.', onlySuits(['H','D']), {winDeck:'bootleg'}, 'Win with Bootleg'),
  deck('penny', 'Penny Ante', 'Aces through nines only. A hand needs at least three cards to make 21.', onlyRanks([1,2,3,4,5,6,7,8,9]), {combo:'longshot',n:36}, 'Make 36 Long Shots'),
  deck('aces', 'Aces High', 'Eight extra aces. Aces can each count as 1 or 11.', plus(full, Array.from('HCDSHCDS',s=>[1,s])), {stat:'naturals',n:30}, 'Win with 30 naturals'),
  deck('colt', 'Six Shooter', 'Aces through sixes only. Three fewer deals in a run.', onlyRanks([1,2,3,4,5,6]), {stat:'bustSaves',n:24}, 'Turn 24 busts into wins with your sleeve'),
  deck('high', 'High Stakes', 'Only eights, nines, tens, faces and aces. Every hit is a gamble.', onlyRanks([1,8,9,10,11,12,13]), {wins:3}, 'Win 3 runs of Cheat'),
  ...westDecks,
]);
export const hearts = [
  ['Greenhorn','Start with 9 deals before deck changes. Swaps cost 2 heat. Get caught at 6. Most bosses add a deal.', {deals:9,maxHeat:6,cost:2,bets:1}],
  ['Drifter','Bets rise by 8%.',{bets:1.08}],
  ['Scout','Inspections start at 5 heat.',{maxHeat:5}],
  ['Ranger','One fewer deal per table. Later bets adjust to the shorter table.',{deals:8}],
  ['Deputy','Higher bets than Ranger at every gate.',{bets:1.16}],
  ['Sheriff','Inspections start at 4 heat.',{maxHeat:4}],
  ['Marshal','Higher bets than Sheriff at every gate.',{bets:1.25}],
  ['Outlaw','One fewer deal again. Most bosses add one deal.',{deals:7}],
].map(([name,text,rules],i)=>({id:name.toLowerCase(),name,n:i+1,text,rules}));
export function levelRules(n=1, more={}) {
  return Object.assign({shared:true,rivals:1}, ...hearts.slice(0,Math.max(1,n)).map(h=>h.rules), more);
}

const regular = (id,name,trade,stop=17,soft=false) => ({
  id,name,trade,gate:1,stop,soft,habit:'Stands on '+(soft?'hard ':'')+stop+(soft?' and hits soft '+stop:'')+'.',
});
export const rivals = byId(westernLineup([
  regular('eddie','Eddie Black','engineer'), regular('abby','Abby West','innkeeper',16),
  regular('rock','Rock Hart','miner',18), regular('ginger','Ginger Rose','pianist',17,true),
  regular('smoky','Smoky Pete','rail hand',16,true), regular('annie','Annie Lee','courier',18,true),
]));
const boss = (id,name,title,gate,text,rule={}) => ({
  id,name,title,gate,text,habit:text,last:gate===8,stop:17,soft:false,...rule,
});
export const gatekeepers = byId([
  boss('pearl','Pearl Grey','The look-out',1,'Start with 2 heat.',{startHeat:2}),
  boss('warden','Silas Ward','The jailer',1,'Draws until at least 18, even on a soft 17.',{stop:18}),
  boss('velvet','Velvet May','The card sharp',1,'Wins all ties except two naturals.',{ties:true}),
  boss('blind','One-Eyed Clay','The deputy',2,'Every third deal costs 1 extra heat to swap.',{watch:3}),
  boss('jackpot','Jasper Vale','The banker',3,'Asks for a 20% higher bet.',{premium:1.2}),
  boss('rain','Rain Carter','The cattle thief',4,'Each swap costs 1 extra heat.',{tax:1}),
  boss('frost','Maude Frost','The ice queen',5,'An honest hand only cools you on even deals.',{freeze:true}),
  boss('bullet','Caleb Cross','The bounty hunter',6,'Takes away the extra boss deal. Hits soft 17.',{short:true,soft:true}),
  boss('ace','Ace Boone','The river king',8,'Wins ties except two naturals. Starts you at 1 heat.',{ties:true,startHeat:1}),
  boss('judge','Judge Thorne','The last lawman',8,'Hits soft 17 and charges 1 extra heat on even deals.',{soft:true,watch:2}),
  boss('captain','Captain Bell','The last crossing',8,'No extra boss deal. Starts you at 2 heat.',{short:true,startHeat:2}),
  ...westBosses(boss),
]);
export const keeperLogic = Object.fromEntries(Object.values(gatekeepers).map(d=>[d.id,d.premium?{mods:{bet:b=>b*d.premium}}:{}]));

const move = (id,name,text,chips,mult,up) => ({id,name,text,chips,mult,up});
export const combos = byId([
  move('payday','Payday','Win a deal',20,2,[8,1]),
  move('natural','Natural','Win on a dealt ace and ten-value card without a swap',45,3,[20,2]),
  move('perfect','Twenty-One','Win with 21 after a hit or swap',22,2,[12,1]),
  move('honest','Straight Arrow','Win without swapping',12,1,[8,1]),
  move('crook','Crooked Hand','Win after swapping',10,1,[8,1]),
  move('rescue','Narrow Escape','Swap out of a bust and win',18,2,[12,1]),
  move('longshot','Long Shot','Win with four or more cards',24,2,[12,1]),
  move('flush','Same Suit','Win with all your cards in one suit',14,1,[10,1]),
  move('drawdown','Showdown','Win by exactly one point without a dealer bust',15,2,[12,1]),
  move('twinscore','Twin Spurs','Win with an opening pair of the same rank still in place',12,1,[7,1]),
  move('bustline','Dust Cloud','Win on 15 or less when the dealer busts',12,1,[7,1]),
  move('razor','Razor’s Edge','Swap and win at exactly one heat below inspection',11,1,[6,1]),
  move('evening','High Noon','Win without a natural at count zero against a dealer total of 17 through 21',12,1,[6,1]),
  move('streak','Hot Streak','Win three or more deals in a row',16,2,[12,1]),
  move('turnabout','Turnabout','Win without swapping on the deal immediately after a loss',8,1,[6,1]),
]);
export const gods = byId(Object.values(combos).map(c=>({id:'wanted_'+c.id,name:c.name,combo:c.id,text:'Raise {' + c.name + '} one level.'})));

const rename = (list,names,texts={}) => byId(list.map((d,i)=>({
  ...d,name:names[i]||d.name,text:texts[d.id]||d.text,
})));
export const materials = rename(shared.MATERIALS,['Turquoise','Copper','Glass','Lead','Gold Dust','Rail Iron','Opal','Silver'],{
  basalt:'Worth {zero} toward 21, with {+60 chips} when it scores. Has no suit.',
  iron:'{x1.2 mult} while held in your sleeve on a win.',
  malachite:'Counts as {every suit}.',
  natron:'Lose {1 heat} when this card scores.',
});
export const cartouches = rename(shared.CARTOUCHES,['Red Brand','Gold Brand','Blue Brand','Violet Brand'],{
  gold:'{2 gold} if in your hand or sleeve when you win the table.',
  blue:'A {Wanted Poster} for your most played move if in your hand or sleeve when you win the table.',
  violet:'A {spell} when it scores, once per table if you have room.',
});
export const finishes = rename(shared.FINISHES,['Gilded','Painted','Jeweled','Ghost'],{ka:'Takes up {no joker space}.'});
export const spells = byId([...shared.SPELLS.map(d=>{
  if(d.makes) return {...d,name:materials[d.makes].name+' Charm',text:d.text.split(' into ')[0]+' into '+materials[d.makes].name};
  const name = {
    s_rising:'Stairway',s_sinking:'Trapdoor',s_becoming:'Carbon Copy',s_forgetting:'Burn Notice',
    s_south:'Hearts',s_east:'Diamonds',s_north:'Spades',s_west:'Clubs',s_names:'Wanted List',
    s_voices:'Double Whiskey',s_purse:'Gold Strike',s_market:'Appraisal',s_company:'Round Up',s_again:'Encore',s_shine:'Polish',
  }[d.id];
  return {...d,name,text:d.text.replace(/god card(s?)/ig,'Wanted Poster$1')};
}),
  {id:'s_ace',name:'Ace in the Hole',text:'Turn {one 2 through 10} into an ace of its suit. Lead cannot change.',targets:{min:1,max:1}},
  {id:'s_split',name:'Split the Pot',text:'Make {one extra copy} of a selected 2 through 9, including its bonuses. Lead cannot be copied.',targets:{min:1,max:1}},
  {id:'s_chill',name:'Cooling Tonic',text:'The {first honest deal} at your next table cools you by 2 extra heat. One dose per table.'},
  {id:'s_westpair',name:'Make Change',text:'Pick an {8 through King}. Lower its value by 4 and add a plain 4 of its suit. Faces become 6s. Lead cannot split.',targets:{min:1,max:1}},
  {id:'s_westbrand',name:'Blue Steel',text:'Give one unbranded card a {Blue Brand}. Hold it at the end of a winning table for a Wanted Poster if you have room.',targets:{min:1,max:1}},
  {id:'s_westbargain',name:'Hot Money',text:'Gain {4 gold} now. Start the next table with {2 extra heat}, capped just below inspection. Once per table.'},
  {id:'s_westdraw',name:'Overtime',text:'Pay {4 gold} for {one extra deal} at the next table. Once per table.'},
]);
export const curses = rename(shared.CURSES, ['Ghost Rider','The Diamond Mine','Twins','One Face','One Suit','Buried Treasure','The Last Train','Dead Man’s Deal','Hired Gun','Triplets','Hot Iron','Royal Flush'],{
  c_thin:'One joker takes {no space}. Lose {one deal} on every table, down to a minimum of three.',
  c_ennead:'Raise {every move} by one level. Lose all your gold.',
  c_ink:'Stamp up to {2 cards} with a random brand. Lose 5 gold.',
});
export const amulets = rename([...shared.AMULETS,
  {id:'flask1',price:10,text:'Start each table with {1 less heat}, down to zero.'},
  {id:'flask2',needs:'flask1',price:10,text:'Start each table with {2 less heat} instead, down to zero.'},
  {id:'bounty1',price:10,text:'Earn {1 gold} on the first natural you win at each table.'},
  {id:'bounty2',needs:'bounty1',price:10,text:'Earn {1 gold} on each of the first two naturals you win at each table.'},
  {id:'hatband',price:10,text:'Lose {1 heat} on your first win with a sleeve swap each table.'},
  {id:'matchbook',price:10,text:'Score {+25 chips} if you win at exactly 1 heat below inspection.'},
  {id:'telescope',price:10,text:'Earn {1 gold} on your first win each table at a count of +4 or higher, or −4 or lower.'},
  {id:'pocketwatch',price:12,text:'Your first tie each table gives back {one deal}. A tie that goes to the dealer is a loss.'},
  {id:'chalk',price:12,text:'On your first win each table with at least three moves, each scoring move earns {1 extra XP}. Every 6 XP raises a move a level.'},
], ['Handcart','Stagecoach','Copper Token','Silver Token','Spinning Coin','Roulette Wheel','Holster','Twin Holsters','Consignment','Showcase','Bankbook','Bank Vault','Buffing Rag','Silver Polish','Bounty Notice','Reward Doubled','Canteen','Silver Canteen','Gold Pan','Sluice Box','Braided Hatband','Matchbook','Brass Spyglass','Pocket Watch','Saloon Chalk'],{
  case1:'{1 more} space for Wanted Posters, spells and curses.',
  eye1:'“Raise a move” always includes the Wanted Poster for {your most used move}.',
  eye2:'Each Wanted Poster raises its move {two levels}.',
});
export const omens = rename(shared.OMENS,['New Arrival','High Roller','Most Wanted','Medicine Show','Passing Stranger','Payday Loan','Gold Rush','Schoolhouse','New Coat','Change of Guard','Wheel of Fortune','Boot Hill'],{
  o_gods:'Choose a {Wanted Poster} for free now.',o_scribe:'Choose a {spell} for free now.',
  o_stranger:'Choose a {joker} for free now.',o_school:'Raise a random move by {3 levels}.',o_grave:'Choose a {curse} for free now.',
});
export const jars = byId(shared.bundles('lie').map(d=>{
  const label = ({god:'Wanted Posters',mark:'Marks'})[d.holds] || d.label;
  let text = d.text;
  if(d.holds==='spell') text='Pay first, then choose {' + d.picks + ' of ' + d.size + '}. Cast each spell immediately.';
  return {...d,label,text,name:'Broker · '+label};
}));
