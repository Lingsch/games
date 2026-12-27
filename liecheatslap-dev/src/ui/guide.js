import { currentCurve } from '../core/pressure.js';
import { earned, moveValue } from '../core/scoring.js';
import { materialTopics, materialPreview, materialDetail } from './materials.js';
// One searchable reference for the title, pause menu, gatekeepers and in-run combo lists.
import { h, rich, sfx } from './core.js';
import { overlay, sheetHeading, btn, bigPortrait, cardName, detail } from './sheets.js';
import { icon } from './icons.js';
import { picture, goodPicture } from './cards.js';
import { GAMES } from '../core/index.js';
import { markSet } from '../core/marks.js';
import { badge } from '../art/marks.js';
import { slapTopics } from './guide-slap.js';
import { lieTopics } from './guide-lie.js';

import { CHEAT_BASICS, CHEAT_MOVES, CHEAT_TIPS } from '../core/cheat/guide.js';
const names = { lie:'Bullshit', cheat:'Crooked 21', slap:'Egyptian Ratscrew' };
const suits = { '♠': 'S', '♥': 'H', '♣': 'C', '♦': 'D' };
const plain = s => s.toLowerCase().replace(/[{}’']/g, '').replace(/[-.,!?]/g, ' ').trim();
// Players can still search with the scoring names from an earlier run.
const scoreQuery = input => plain(input).replace(/\bchips?\b/g, 'base')
  .replace(/\b(?:mults?|multi|multipliers?)\b/g, 'boost')
  .replace(/\bbase\s*(?:x|×|and|\/)\s*boost\b/g, 'base × boost');
const card = token => {
  if (token === '*') return { rank: 0 };
  const rank = token.slice(0, -1);
  return { rank: ({ A: 1, K: 13, Q: 12, J: 11 })[rank] || +rank, suit: suits[token.slice(-1)] };
};

function sequence(cards, mini, game) {
  const faces = cards.map(card);
  return h('span.gcards' + (mini ? '.mini' : ''), { role: 'img', 'aria-label': faces.map(cardName).join(', ') },
    faces.map(c => h('span', picture('face', { ...c, game }, mini ? 36 : 88))));
}

function shared(g) {
  const west=g==='cheat', slap = g === 'slap', booth = west ? 'The Brass Spur' : slap ? 'The Ibis Quill' : 'Mabel’s Farm Stand';
  const G = GAMES[g], levelCard = west ? 'Wanted Poster' : slap ? 'god card' : 'Tractor Card';
  const legends = Object.values(G.jokers).filter(j => j.r === 'L');
  const merchant = west ? 'Broker' : slap ? 'Scribe' : 'Farmhand';
  return [
    { id: 'vocab', title: 'Reading a card', terms: 'suits rank number face pip jack queen king ace spades clubs hearts diamonds red black',
      paragraphs: ['The {rank} is the letter or number in the corner. The {suit} is the symbol next to it. Hearts and diamonds are red. Clubs and spades are black. Four-color suits in Settings change their appearance only.',
        'A is an ace. J, Q and K stand for Jack, Queen and King. Those last three are the {face cards}.'],
      examples: [{ cards: ['8♥','8♠','K♠'], text: 'The first two cards share a rank. The last two share a suit.' }] },
    { id:'cast', section:'run', title:G.cast.group, terms:'jokers characters row active recruit drag swap move order reorder ' + G.cast.many + ' ' + G.cast.legends,
      paragraphs:[`Recruit {${G.cast.many}} at the market. They stay in {${G.cast.group}} for this run. Your row starts with room for five. Tap a portrait to see its effect, rarity and current bonus.`,
        'Effects resolve from left to right. Drag portraits into place at the gate, in the market or between plays at the table. The new order applies to future scores.',
        'You can also open a portrait and tap {Move left} or {Move right}. At the table, hold a portrait with an active power to inspect it. A quick tap uses the power when ready.',
        (west ? 'Finish the deal animation before moving anyone.' : slap ? 'Wait until the flip and any slap are settled before moving anyone.' : 'Wait until the claim and any call are settled before moving anyone.') + ' Dragging keeps the clock running.',
        `The rarest recruits are the {${G.cast.legends}}. ` + (slap ? 'They stay in your row. {God cards} are separate items that level up a combo once.' : 'Look under {Collection} to check their unlock goals.') ] },
    { id:'count-cards', section:'run', title:'Counting cards', terms:'joker count census bean counter faces aces catch',
      paragraphs:slap ? ['Recruit {Min the Registrar} to count live aces, Jacks, Queens and Kings in the pile. Each adds {2 Boost} when you win the pile, up to {6 Boost}. Burned cards do not count.'] :
      ['Recruit {Abacus the Barn Owl} to compare your visible hand with the original deck. If the display reads sevens 3/4, three of the four sevens are in your hand. A rival claiming two sevens looks suspicious. Wild cards and special rules can help them.','A correct call adds {2 Boost} per matching card you hold, up to {6 Boost}. The counter never looks at rival hands or hidden cards. The Common Critter {Tally the Sheep} instead shows how many matching cards are still unaccounted for when a rival makes a claim.'] },
    { id:'rentals', section:'run', title:'Renting a ' + G.cast.one, terms:'market shop temporary bargains discounted price rental',
      paragraphs:[`From difficulty 3 and gate 2, a market may offer an Uncommon or Rare ${G.cast.one} at about one third of its price. Look for {3-table rental} beside the name. It takes a slot in your row, has no resale value and leaves after three tables you play. Skipping a table keeps the remaining uses.`] },
    west ? { id: 'controls', title: 'Card speed and controls', terms: 'deal animation dealer hit stand sleeve swap keyboard shortcut pause speed settings',
      paragraphs: ['Tap {Hit} or {Stand}. To swap, tap a card in your hand to preview the new total and heat, then tap {Swap}. Tap {Count} for the running count or {Heat} for the inspection limit.',
        'In {Settings}, {Rival card speed} changes deal and reveal animations. {Counting speed} changes the score animation. Neither changes the cards or the number of deals.'],
      keys: [['Hit', 'H'], ['Stand', 'S'], ['Select a card', '1 to 9'], ['Swap', 'X'], ['Running count', 'C'], ['Next deal', 'Enter'], ['Pause or close a menu', 'Esc']] }
    : { id: 'controls', title: 'Card speed and controls', terms: 'NPC rival fast slow slider counting keyboard shortcut pause time settings',
      paragraphs: ['Open {Settings} from the title or pause menu. {Rival card speed} changes how long other players wait to play a card. At 2× they take half as long. {Counting speed} changes how fast the score appears.',
        slap ? 'When you can slap, the normal wait stays in place. Your rivals react at the same speed. Your own turns and the time to score a Perfect or Great slap stay the same.' :
          'The speed setting leaves your own turn and the time to challenge a claim unchanged.',
        'Tap the pause button to stop the table. Open this guide or change a setting while you think. Close the pause menu to resume.'],
      keys: [...(slap ? [['Flip your card', 'D'], ['Slap', 'Space'], ['Fake', 'B']] : [['Play selected cards', 'Enter'], ['Call', 'Space'], ['Let it go', 'L']]), ['Use a ' + G.cast.one, '1 to 9'], ['Pause or close a menu', 'Esc']] },
    { id: 'progress', section: 'run', title: 'Mastering a deck', terms: 'hearts ribbons difficulty record decks levels wins unlock ladder complete',
      paragraphs: [`Each deck has eight ${west ? 'badges' : slap ? 'hearts' : 'ribbons'}. Start with {${west ? 'Greenhorn' : slap ? 'Feather' : 'Chick'}} and win a full run to open {${west ? 'Drifter' : slap ? 'Reed' : 'Duck'}} for that deck. Win each difficulty in order to master it.`,
        'Some rewards also require a total number of tables won in this game. Both goals count from the start. If you meet one first, it stays earned. Skips add no wins.',
        `Newly unlocked ${G.cast.many} can appear from your next run. The current run keeps the selection it started with.`,
        'A check means you already won. Replay any open difficulty or try the next one. Wins on one deck never skip a level on another.',
        'See every deck in {Collection} under {Record}. Tap a deck to play or tap its lock to see how to earn it. Only normal runs count. Classic, Trials and Custom earn no checks.'] },
    { id: 'achievements', section: 'run', title: 'Achievements and pins', terms: 'collection medal enamel reward badge completion grandmaster',
      paragraphs: ['In {Collection}, open {Achievements} to see the 12 pins for this game and four shared pins. Your existing records count. Tap a pin to see its goal and your progress.',
        'Tap an earned pin to wear it on the title screen and in Progress. Each game remembers one pin on this device. You can wear a shared pin in all three games.',
        'Pins have no effect on your run. For {Grandmaster}, earn the other 39 pins.'] },
    { id: 'restart', section: 'run', title: 'Restarting and resetting', terms: 'restart reset from beginning erase progress start over replay seed trials',
      paragraphs: [
        'To try this run again, open {Pause} and tap {Restart from gate 1}. You keep the seed, starting deck and difficulty. A trial also gives you its starting characters again. Your records and unlocked rewards stay.',
        'For a different deal, choose {Save and leave} and start a {New run} from the title.',
        'To start your collection over, go to the title, open {Settings} and tap {Reset from beginning}. Choose the current game or all three. Read the confirmation before you erase your progress.',
        'See your difficulty wins, Legendary finds, trials and cosmetics under {Collection}, then {Progress}. Tap a row to visit that part of the game.',
      ] },
    { id: 'gates', section: 'run', title: 'Gates, bets and omens', terms: 'round heart difficulty level ante run boss table rewards dawn unlock save leave gold skip',
      paragraphs: ['A normal {run} has eight gates. Each gate has two regular tables followed by a {gatekeeper}, a boss with a special rule. Tap the rule at the gate to read more.',
        'The {bet} is the number of points you need at this table. Losing a table ends your run. Winning earns gold to spend in the market. The next table starts at zero points.',
        'Skip a regular table to take the offered {omen} immediately. You give up that table’s payout and visit to the market. You must face the gatekeeper.',
        'Use {Save and leave} in the pause menu to finish later. On the gate and market screens, the X saves and takes you to the title. Classic is a single unsaved game.'] },
    { id: 'points', section: 'run', title: 'Base × Boost', terms: 'base and boost score points multiply combo move scoring levels level up xp ' + levelCard,
      paragraphs: ['Your score for a play is {Base} × {Boost}. Base is the starting value. Boost is the number you multiply it by. With {30 Base} and {4 Boost}, you score 120 points.',
        'Order matters. Start with {4 Boost}. Apply {+2 Boost} first and you have 6. Then {×2 Boost} doubles it to 12. Reverse the order and you get 8 + 2 = 10 Boost.',
        'Open {' + (slap ? 'Combos' : 'Moves') + '} to see the current levels in this run. Using one repeatedly raises its level. A matching ' + levelCard + ' raises it immediately.'] },
    ...(west ? [{id:'posters', section:'run', title:'Wanted Posters', terms:'level upgrades posters moves',
      paragraphs:['A Wanted Poster raises one move for the run. Use it now or keep it in Items. You can use a Poster during a deal.'],
      goods:Object.values(G.gods).map(d=>['god',d.name,G.text('god',d.id),d.id])}] : !slap ? [{
      id: 'tractors', section: 'run', title: 'Tractor Cards', terms: 'upgrades level moves ' + Object.values(G.gods).map(d => d.name).join(' '),
      paragraphs: [
        'Each {Tractor Card} levels up one move for the rest of the run. Use it now or keep it in Items. You can use a Tractor Card during any turn.',
        'For example, {Straight Plow} raises Plain Truth. Every Plain Truth you play after that starts with more Base and Boost. Open {Moves} to check your levels.',
      ],
      goods: Object.values(G.gods).map(d => ['god', d.name, G.text('god', d.id), d.id]),
    }] : [{id:'gods',section:'run',title:'God cards',terms:'slap combo upgrades levels',
      paragraphs:['A God card raises one combo for the rest of this run. Use it now or keep it in Items. You can use a God card during any turn. Some combos must be learned at the market before their cards appear.'],
      goods:Object.values(G.gods).map(d=>['god',d.name,G.text('god',d.id),d.id])}]),
    ...[
      ['spell','Spells','Tap an item and choose {Use} at the gate, in the market or during a match. The game pauses while you choose targets. Cancel to keep the item. Cards you add or remove enter or leave the deck at the next table.'+(west?'':' If a spell needs a specific moment, tap {Arm} to cast it automatically when ready. Tap {Disarm} to cancel.')],
      ['amulet','Amulets','One amulet is offered per gate. Its effect lasts for the rest of the run. Some amulets appear only after you buy their first level.'],
      ['curse','Curses','Buy a curse in {Today’s stock} or order {Take a curse}. You can keep a curse for later. You pay its cost when you use it.'],
    ].map(([kind,title,description])=>({
      id:kind+'s', section:'run', title, paragraphs:[description],
      goods:Object.values(G[kind+'s']).map(d=>[kind,d.name,G.text(kind,d.id),d.id]),
    })),
    {id:'omens',section:'run',title:'Omens',terms:'skip table reward',
      paragraphs:['Skip a regular table to take its omen. You get no payout or market visit for the skipped table.'],
      entries:Object.values(G.omens).map(d=>[d.name,G.text('omen',d.id)])},
    {id:'finishes',section:'run',title:'Finishes',terms:'slot space row',
      paragraphs:[`A ${G.cast.one} can have one finish. Look for {${G.spells.s_shine.name}} to try adding a finish or {${G.omens.o_shine.name}} to guarantee one on your next purchase of a ${G.cast.one}.`],
      entries:Object.values(G.finishes).map(d=>[d.name,G.text('finish',d.id)])},
    { id: 'legends', section: 'run', title: G.cast.legends, terms: 'legendaries rarity rare ' + legends.map(j => j.name).join(' '),
      paragraphs: [
        'Order {Take a curse} and look for {' + G.curses.c_soul.name + '}. The {' + G.omens.o_grave.name + '} omen also offers a choice of curses for free. Unlocked Legendaries can also appear in stock, including after a refresh.',
        `There are {${legends.length} ${G.cast.legends}} in ${G.cast.group}. These are the Legendary cards in this game. Some have unlock goals. Tap a lock in {Collection} to see the goal. Each of the final three {Trials} lends you one to try. Trial cards stay in the trial.`,
        `The curse {${G.curses.c_soul.name}} trades your cheapest ${G.cast.one} for a random {Legendary}. If your row is empty, you still get one. A full row is fine. If your cheapest ${G.cast.one} takes up no space, its replacement can fit there too.`,
      ],
      goods: legends.map(j => ['joker', j.name, G.text('joker', j.id), j.id]),
    },
    { id: 'market', section: 'run', title: 'What to buy at the market', terms: 'shop joker swap trade sell order gold interest refresh stock slots services spell amulet curse consumable deck buy remove cut trim mark shared ' + [booth, merchant, levelCard].join(' '),
      paragraphs: [`At {${booth}}, {Today’s stock} starts with two offers. Tap an item to see what it does. {Refresh} changes only the stock. Gold carries forward and earns interest. Selling a purchase before playing another table pays at most what you spent.`,
        `Regular offers average 45% standard ${G.cast.many}, 20% spells, 20% ${slap?'combo upgrades':west?'Wanted Posters':'Tractor Cards'}, 10% curses and 5% Legendaries. The opening offers, unlocks and bonus slots can change the mix.`,
        `Under {Services}, tap either offer from the ${merchant} to check the price and pick count. Tap the gold price to pay right away, or tap the name and choose {Order}. You pay before you see the choices. Unused picks expire when you leave. There are no refunds.`,
        'The {Gate amulet} stays on offer until you buy it or pass the gate. Its effect lasts for the rest of the run.',
        `Your first market always has {Recruit a ${G.cast.one}}. Pay once and choose one of two. ${G.cast.many} that can’t help your deck stay out of the offer pool. Those with very few chances to help appear less often.`,
        `The first two regular wins of Gate 1 introduce {Add a card} and {Mark a card} in that order. Other services let you {Recruit a ${G.cast.one}}, {Raise a ${slap ? 'combo' : 'move'}}, {Cast a spell} or {Take a curse}. Some omens give you the choices right away for free.`,
        `To remove cards, look for {${west ? G.spells.s_forgetting.name : slap ? 'Spell for Being Forgotten' : 'Pruning Shears'}}. You choose up to two cards to destroy. {${west ? G.curses.c_grave.name : slap ? 'Curse of the Hungry Grave' : 'Hungry Harvester'}} destroys five at random and pays 20 gold. These effects need to leave 14 cards.` + (slap ? ' {Khem the Undertaker} destroys your lowest card after each round while you have more than 14.' : ''),
        `Choose {Apply now} or {Keep for match} for marks, upgrades and curses. Table spells go straight to Items. Keeping one uses an item slot. At the table, tap the item, then {Use}. ${slap?'Choose from the deck sorted by suit. The draw order stays hidden.':west?'Choose a card in your hand or sleeve. After scoring, only the sleeve can be changed.':'Choose a visible card in your hand.'} Confirm to change the card for this run. Cancelling keeps the item.`,
        `${G.cast.many} count from left to right. Drag them to change the order. When the row is full, tap {Swap} to compare the new ${G.cast.one} with yours. Check the price after trade credit before confirming.`],
      goods: [
        ['joker', G.cast.many, `Join ${G.cast.group} for the run. Most work automatically. Tap an active ${G.cast.one} at the table to use its power.`],
        ['god', west ? 'Wanted Posters' : slap ? 'God cards' : 'Tractor Cards', 'Use one to level up its ' + (slap ? 'combo.' : 'move.')],
        ['spell', 'Spells', 'Use once at the gate, in the market or during a match.'],
        ['curse', 'Curses', 'A powerful effect with a cost. Check what you give up first.'],
        ['amulet', 'Amulets', 'Give a benefit for the rest of the run.'],
      ] },
    { id: 'marks', section: 'run', title: west ? 'All 16 frontier marks' : slap ? 'All 16 hieroglyphs' : 'All 16 emoji marks',
      terms: 'mark cards scribe card bonuses material cartouche seal glass ' + Object.values(markSet(g)).map(m => m.name + ' ' + m.icon + ' ' + m.text).join(' '),
      paragraphs: [`Each playing card can have one {mark}, one material and one ${west ? 'brand' : slap ? 'cartouche' : 'ribbon'}. Tap the card in your deck to read its bonuses. A mark stays on that card for the run.`,
        (west ? 'Riverboat' : slap ? 'Standard' : 'Farmstead') + ' starts with plain cards. Everyone shares one deck by default, so any player can be dealt a marked card. In Classic there is no market.',
        'Look under {Services}. With {Add a card}, at least two choices carry marks. With {Mark a card}, pick a bonus and apply it to an unmarked card in your deck. Each pick marks one card. Open {Deck} to see all your marks.'] },
  ];
}

// A second line translates each gatekeeper's short table rule into an example or decision.
const tips = {
  sobek: 'If two 8s land together, slap the second one immediately. Waiting to see if a third arrives gives Sobek time to win.',
  bastet: 'An empty stack doesn’t mean she’s out for good. Keep watching for a slap from her until both returns are gone.',
  taweret: 'If a mistake normally burns one card, it now costs three. Wait for the last card of the pattern to land.',
  serket: 'Watch for the poisoned suit when the table opens. You can still use those cards to make a combo.',
  wepwawet: 'A Queen normally gives you two tries. Here you get one. A Jack still gives you one.',
  babi: 'Check the cards before you copy his slap. A rival’s mistake costs them cards, and copying it costs you too.',
  heket: 'The pause before the next card may be short or long. Watch the card itself instead of counting on a steady rhythm.',
  khnum: 'A King can still start a challenge or complete a Marriage with a Queen. It adds no Base.',
  nephthys: 'Remember the last card you played. If she copies it straight away, look for a Double.',
  sekhmet: 'Her hands get quicker each time she wins a pile. Slap as soon as you spot a pattern.',
  set: 'Only your face-down stack is mixed up. You can no longer count on the order of cards you collected earlier.',
  medjed: 'Move your most important Pharaoh away from the first slot before you sit down.',
  geb: 'A normal target of 44,000 becomes 55,000. The bet shown at the gate already includes the increase.',
  apep: 'Say the last few ranks to yourself as they appear. The hidden cards still count for combos.',
  ammit: 'Win eight cards and the bottom four disappear before scoring. Short, valuable combinations can still pay well.',
  osiris_boss: 'Empty his stack once and he gets a second stack. You can still win by reaching the bet.',
  nosey: 'Watch the exposed card. Rivals know when you slip it into a claim it doesn’t match.',
  bonebreaker: 'Getting caught means taking the pile and drawing from the well. Small bluffs keep the risk down.',
  whiteteeth: 'Facial expressions give you no clues. Count the cards in your hand and remember what you have played.',
  farstrider: 'On Farmstead the claims go from aces to threes to fives. Follow the rank on the table.',
  questioner: 'An early truth can make this gatekeeper pick up the pile. Once a lap means once around the table.',
  shades: 'A large pile still hurts if you pick it up, but its size no longer improves a play that slips through.',
  blood: 'A seven of hearts still counts as a seven for a claim. It gives you no points when it scores.',
  behind: 'If you pick up a pile and immediately bluff with a card he saw in it, he may know your claim is impossible.',
  fire: 'After an unchallenged play brings the pile to ten or more, those cards leave the table. The next pile starts empty.',
  doorkeeper: 'If you played two cards last turn, try one or three this time. The limit lifts when you have no other choice.',
  quiet: 'You still hear the claim, but you can’t use the size of his play to judge it. Watch what you hold.',
  twins: 'Treat the two seats as one supply of cards. Neither twin will challenge the other’s lie.',
  swallower: 'Making him collect a huge pile only slows him down until he has ten cards. The extras disappear.',
  weigher: 'A normal target of 20,000 becomes 25,000. The gate already shows the higher bet.',
  maat_boss: 'Follow a successful bluff with a true play. A mixed claim with even one false card counts as a lie.',
  anubis_boss: 'If you have told three lies and two truths, your Boost drops from 8 to 4. Tell another truth to even the count.',
  fortytwo: 'All six hens grow wary together. On Chick, play continues when one leaves. Watch the smallest remaining hand.',
};

function topicsFor(g, state) {
  const practice = 'Each '+(g==='slap'?'combo':'move')+' earns 1 practice XP each time it scores, up to the gate number per table. At Gate 1, only the first use counts toward a level. At Gate 2, the first two count. Later uses still score in full.';
  function scoringRules(t) {
    if (earned(state)) {
      if (t.id==='cheat-score') return {...t, paragraphs:[...t.paragraphs,practice],
        examples:[{cards:['10♣','Q♥'],text:'You stand on 20 and beat 17. At level 1, Payday adds 10 Base and 1 Boost. Straight Arrow adds 5 Base. The cards add 20 Base. With no other bonuses, that’s 35 × 1 = 35 points.'}]};
      if (t.id==='lie-pile') return {...t,
        paragraphs:[t.paragraphs[0], 'When two moves score together, add their {Base} values and their {Boost} values. Each scoring card adds its value to Base.', ...t.paragraphs.slice(1)],
        examples:[{cards:['7♠'],text:'Your last card is a seven. You tell the truth and nobody calls. At level 1, Plain Truth and Last Word give 25 Base and 3 Boost together. Add 7 Base for the card. That’s 32 × 3 = 96 points before other bonuses.'}]};
      if (t.id==='points' || t.id==='score') return {...t, paragraphs:[...t.paragraphs,practice]};
      return t;
    }
    if (g==='slap' && t.id==='score') return {...t,
      paragraphs:[...t.paragraphs.slice(0,2),'In this game, add the Base from overlapping combos and multiply their Boost values. Each use earns practice XP.'],
      examples:[{cards:['5♣','5♦'],text:'Double and Ten give 25 Base together. Add 10 Base for the cards. At level 1, that’s 35 × 2 × 2 = 140 points before bonuses.'}]};
    if (t.id==='cheat-score') return {...t, paragraphs:[...t.paragraphs,'Each move earns 1 XP every time it scores.']};
    return t;
  }
  const G = GAMES[g], slap = g === 'slap';
  const base = (g==='cheat' ? [...CHEAT_BASICS,...CHEAT_MOVES] : slap ? slapTopics : lieTopics).map(t => {
    const group = t.group || (!slap && G.combos[t.id] ? (G.combos[t.id].extra ? 'Bonus moves' : 'Moves') : '');
    return { ...t, group, section: group ? 'combos' : 'basics' };
  });
  const keepers = Object.values(G.gatekeepers).map(k => ({
    id: 'boss-' + k.id, keeper: k.id, title: k.name, section: 'bosses', group: 'Gatekeepers',
    terms: 'boss gatekeeper ' + k.title, paragraphs: [k.text.replace(/\.?$/, '.'), ...(k.id === 'khepri' ? base.find(t => t.id === 'turnover').paragraphs.slice(1) : [g==='cheat'?CHEAT_TIPS[k.id]:tips[k.id]].filter(Boolean))],
    examples: k.id === 'khepri' ? base.find(t => t.id === 'turnover').examples : undefined,
  }));
  return [...base, ...shared(g).filter(t=>g!=='cheat'||t.id!=='count-cards'), ...materialTopics(G), ...keepers].map(scoringRules).map(t => {
    const group = t.group || (t.section === 'run' ? 'The run' : 'Getting started');
    return { ...t, section: t.section || 'basics', group,
      search: plain([t.title, t.terms, group, ...t.paragraphs, ...(t.examples || []).map(e => e.text),
        ...(t.goods || []).map(([,name,desc])=>name+' '+desc), ...(t.entries || []).flat()].join(' ')) };
  });
}

function article(g, t, state) {
  const G = GAMES[g], c = G.combos[t.id], k = G.gatekeepers[t.keeper];
  const base=c && moveValue(state,c);
  return h('article.gtopic', h('div.eyebrow', t.group),
    h('h2', t.title), k ? h('div.keeperpic', bigPortrait(k.id, 96, {}, g), h('b', k.title)) : null,
    c ? h('div.gscore', h('span', 'Level 1'), h('b.vc', base.chips + ' Base'), base.mult ? ['×', h('b.vm', base.mult + ' Boost')] : null) : null,
    t.paragraphs.map(p => h('p', rich(p))),
    t.section === 'materials' ? materialDetail(G, t) : null,
    t.examples?.map(({ cards, text }, i) => h('figure.gexample',
      g === 'slap' && t.id !== 'vocab' && cards.length > 1
        ? h('div.orderline', (t.id === 'turnover' || t.keeper === 'khepri') ? h('strong', i ? 'After' : 'Before') : null, 'Bottom → Top') : null,
      sequence(cards, false, g), h('figcaption', text))),
    t.entries ? h('div.marklist', t.entries.map(([name,desc]) =>
      h('div.markrow', h('div', h('h3', name), rich(desc))))) : null,
    t.goods ? h('div.kinds', t.goods.map(([kind, name, desc, item]) => {
      const id = item || Object.keys(G[kind + 's'])[0];
      if (item) {
        return h('button.kind.legend-preview', {tap:()=>detail({game:G,kind,id}), 'aria-label':'Inspect ' + name},
          h('div',{style:{width:'58px'}},goodPicture(G,{kind,id},58)),
          h('p',h('b',name + '. '),rich(desc)));
      }
      return h('div.kind', h('div', { style: { width: '47px' } }, goodPicture(G, {kind, id}, 47)), h('p', h('b', name + '. '), rich(desc)));
    })) : null,
    t.id === 'marks' ? h('div.marklist', Object.entries(markSet(g)).map(([id, m]) =>
      h('div.markrow', badge(id), h('div', h('h3', m.name), rich(m.text))))) : null,
    t.keys ? h('div.gkeys', h('h3', 'Keyboard'), t.keys.map(([action, key]) => h('div.rrow', h('span', action), h('b', key)))) : null);
}

// Switch games in the book without changing the player's saved mode or run.
export function openGuide(game, initial = '', runState = null) {
  return overlay('guide', close => {
    const box = h('div.sheet.big.guidebook'), body = h('div.gbody');
    let g = game, state, all, section, query = '', scroll = 0, last = null;
    function setup(id) {
      g = id;
      state = runState?.game===g ? runState : {game:g,curve:currentCurve};
      all = topicsFor(g,state);
      section = 'basics';
      query = ''; scroll = 0; last = null;
      box.dataset.game = g;
    }
    function show(id) {
      const topic = all.find(t => t.id === id);
      if (!topic) return index();
      last = id; if (!query) section = topic.section;
      const back = h('button.gback', { tap: () => { sfx('click'); index(); } }, icon('back'), 'Index');
      const title = h('div.gtitle', back, h('b', names[g]));
      const peers = all.filter(t => t.section === topic.section), next = peers[peers.indexOf(topic) + 1];
      box.replaceChildren(sheetHeading(title, close), body);
      body.replaceChildren(article(g, topic,state), h('div.acts',
        btn('Back to index', index, 'small quiet'),
        next ? btn('Next · ' + next.title, () => show(next.id), 'small') : null));
      body.scrollTop = 0; back.focus({preventScroll:true});
      // Bring the matching item into view on long reference pages.
      const q = scoreQuery(query);
      if (q && !plain(topic.title).includes(q)) {
        const rows = [...body.querySelectorAll('.kind,.markrow')];
        const match = rows.find(row=>plain(row.querySelector('b,h3')?.textContent || '').includes(q))
          || rows.find(row=>plain(row.textContent).includes(q));
        match?.scrollIntoView({block:'center'});
      }
    }
    function index() {
      const modes = h('div.gmodes', Object.keys(names).map(id => h('button', {
        'aria-pressed': g === id ? 'true' : 'false', tap: () => { if (g !== id) { sfx('switch'); setup(id); index(); } },
      }, h('b', id==='cheat' ? 'Cheat' : id === 'slap' ? 'Slap' : 'Lie'), h('small', names[id]))));
      const input = h('input', { type: 'search', 'aria-label': 'Search the guide', placeholder: g === 'slap' ? 'Find a rule, combo or boss' : 'Find a rule, move or boss',
        autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      input.value = query;
      const tabs = h('div.gtabs');
      const filters = { basics: 'Basics', combos: g === 'slap' ? 'Combos' : 'Moves', run: 'The run', materials: 'Materials', bosses: 'Bosses' };
      const list = h('div.glist');
      function results() {
        const q = scoreQuery(query), words = q.split(/\s+/);
        tabs.hidden = !!q;
        tabs.replaceChildren(...Object.entries(filters).map(([id, title]) => h('button', {
          'aria-pressed': section === id ? 'true' : 'false', tap: () => { sfx('click'); section = id; results(); body.scrollTop = 0; },
        }, title)));
        const hits = q ? all.filter(t => words.every(w => t.search.includes(w))) : all.filter(t => t.section === section);
        if (q) hits.sort((a,b) => Number(plain(b.title).includes(q)) - Number(plain(a.title).includes(q)));
        list.replaceChildren();
        let prev;
        for (const t of hits) {
          if (!q && t.group !== prev) { list.append(h('h3.eyebrow', t.group)); prev = t.group; }
          const preview = t.examples?.[0]?.cards;
          list.append(h('button.gentry' + (t === all[0] && !q ? '.startentry' : ''), {
            'data-topic': t.id, tap: () => { sfx('click'); scroll = body.scrollTop; show(t.id); },
          }, t.material ? materialPreview(GAMES[g], t) : null, h('span.gsummary', h('b', t.title), t.material ? h('small', rich(t.effect)) : q ? h('small', t.group) : t.keeper ? h('small', GAMES[g].gatekeepers[t.keeper].title) : null),
            preview ? sequence(preview, true, g) : null, icon('back','ggo')));
        }
        if (!hits.length) list.append(h('p.gempty', 'No match in ' + names[g] + '. Try a shorter word or switch games.'));
      }
      input.addEventListener('input', () => { query = input.value; results(); body.scrollTop = 0; });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
      results();
      box.replaceChildren(sheetHeading('Game guide', close), modes, input, tabs, body);
      body.replaceChildren(list); body.scrollTop = scroll;
      if (last) {
        const item = list.querySelector('[data-topic="' + last + '"]');
        if (item && box.isConnected) {
          item.focus({ preventScroll: true });
          item.scrollIntoView({ block: 'nearest' });
        }
      }
    }
    setup(game);
    if (initial === 'materials') { section = 'materials'; index(); }
    else if (initial) {
      const topic = all.find(t => t.id === initial);
      section = topic?.section || section;
      show(initial);
    } else index();
    return box;
  });
}
