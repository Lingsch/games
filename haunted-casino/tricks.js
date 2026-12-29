const rates = {
  cash: 'cash winnings', passive: 'idle cash', souls: 'soul income',
  favors: 'favor income', speed: 'spin speed', critical: 'jackpot chance',
  storage: 'offline time limit', discount: 'upgrade cost'
};

export const floors = [
  ['The Lobby','King’s Ransom','Helpers','passive',8],
  ['Lost Property','The Night Clerk','Offline claims','storage',10],
  ['The Brass Foundry','The Undertaker','Tempering','cash',10],
  ['Room Service','The Bellhop','Orders','speed',6],
  ['Cashier’s Cage','The Collector','Reinvestment','discount',5],
  ['Apprentice Hall','The Examiner','Mastery','speed',7],
  ['The Mint','The Counterfeiter','Coin press','passive',12],
  ['Repairs','The Locksmith','Crafting','discount',6],
  ['The Changing Room','The Seamstress','Equipment','critical',1],
  ['The Trophy Room','The Curator','Trophies','souls',10],
  ['The Red Stacks','The Librarian','Collections','favors',12],
  ['The Embassy','The Ambassador','Patrons','souls',15],
  ['The Reading Room','The Censor','Research','discount',7],
  ['The Family Vault','The Heir','Talents','cash',15],
  ['The Appeals Court','The Judge','Challenges','favors',15],
  ['The Orchestra Pit','The Conductor','Harmony','passive',18],
  ['The Fly Loft','The Stagehand','Power','speed',8],
  ['The Menagerie','The Beast Tamer','Companions','souls',20],
  ['The Green Room','The Poisoner','Potions','critical',1],
  ['The Encore','The Understudy','Layered prestige','cash',20],
  ['The Tide Pools','The Ferryman','Trade','passive',20],
  ['Flooded Ballroom','The Chaperone','Invitations','storage',20],
  ['The Penny Arcade','The Sharpshooter','Side games','critical',1],
  ['The Wreck','The Scavenger','Salvage','discount',8],
  ['The Drowned Chapel','The Sexton','Scouting','favors',20],
  ['Surveillance','The Inspector','Automation','speed',10],
  ['Counting Room','The Accountant','Multipliers','cash',25],
  ['The Switchboard','The Twins','Split power','passive',25],
  ['The Witness Room','The Notary','Testimony','favors',25],
  ['The Private Club','The Devil’s Bargain','Ownership','souls',30]
].map(([name,boss,mechanic,bonus,n])=>({
  name,boss,mechanic,bonus,rate:n/100,
  perk:(bonus==='discount'?'−':'+')+n+(bonus==='critical'?' pt ':'% ')+rates[bonus]
}));

const opening = [
  ['Last Call','Three bells ring. A pale hand nudges the right reel to a cherry. Your brass catch fits one reel.',
    'Pin the right reel','Pin the middle reel','Pin the left reel',
    'The hand moves after the final chime. Stop only the reel it touches.',
    'A chain drops. The ghost slides a coin into the slot for you.'],
  ['Bone Orchard','The skull gate is missing a pin. Something bone white sticks out of the skeleton’s cuff.',
    'Search his cuff','Tilt the pinboard','Paint the skull black',
    'Take a closer look at the dealer’s sleeve.',
    'He slips the pin back. A silver ball drops through the skull gate.'],
  ['Grave Shift','A zombie grabs a brain off the shelf each time the tray slides out. He sniffs the side chute.',
    'Bait the side chute','Open the tray twice','Polish the shelf',
    'You have a spare brain. Give him his own dinner away from the shelf.',
    'He wolfs down the spare. All three brains reach the tray.'],
  ['Night Deposit','A vampire nudges the spinning wheel with a gloved finger. Two rims fit the wheel. His silver ring has burned through the glove.',
    'Fit the silver rim','Double the wager','Fit the brass rim',
    'Use the one metal the count can’t touch.',
    'He draws back his hand. The pointer clicks once and settles on your prize.']
];

const houseTricks={
 6:['Borrowed Time','The clock at the coat check runs one hour fast. Your ticket pays at midnight. Which hour must the dial show before it jumps?',
    'Eleven','Twelve','One','Allow one hour for the crooked clock.','The hand jumps to midnight. The clerk hands you yesterday’s coat.'],
 7:['Snake Oil','The dealer puts two black dice inside the dome. A magnet under the felt turns them to seven. The other pair is carved from bone.',
    'Use the bone dice','Use the black dice','Polish the dome','Only one pair can ignore a magnet.','The dice settle on your point. The dealer steps on his switch twice more. Nothing.'],
 8:['La campana','The caller whispers “the key” as she stamps a bell on your claim slip. A sign says the printed picture settles all disputes. Which picture gets the bean?',
    'La campana · Bell','La llave · Key','La luna · Moon','Read the stamped picture.','¡Lotería! The caller gives you the bean back. “My grandmother would have caught that, too.”'],
 9:['Fourth and Buried','Fourth and goal. The ball crosses the chalk, but the Dallas Pallbearers move the goal line. The official calls you an inch short.',
    'Challenge the spot','Punt on fourth down','Move the chalk','The original chalk line proves the touchdown.','“Touchdown, Coffin Bay! The groundskeeper gets fifteen yards for moving the goal line and another six feet for digging.”'],
 10:['The Red Thread','Your ticket shows a straight line across five windows. The clerk scores a zigzag and tucks your original ticket into the shredder.',
    'Rescue the ticket','Score the zigzag','Tilt the glass','Which document states the line you bought?','You pull the ticket out by one red thread. Five windows light in a row.'],
 12:['Pallbearer','The claw opens every time it reaches the prize bin. A loose bolt catches the release cable just above the lip.',
    'Tighten the bolt','Oil the claw','Widen the bin','Look for the part that pulls the release.','The prize lands in your lap, followed by a tiny, very angry bat.'],
 13:['Third Knuckle','A dead hand presses the center stop whenever you touch the left button. A stopped reel locks in place. Which reel must you lock before touching the left?',
    'Center','Right','Left','The wandering finger can only spoil a moving drum.','The hand taps the locked button, pauses and gives you the finger.'],
 14:['Last Orders','A mirrored arrow reverses every nudge. Two fruit match. The third matching fruit sits one place above its line.',
    'Hold two, nudge up','Hold two, nudge down','Release all three','To move the last fruit down, send the opposite command.','Three pieces of fruit line up. A furious barman turns the mirror to face the wall.'],
 15:['Widow’s Change','The last coin slips through a crack in the bottom of the grid. One of your coins has a wide brass rim.',
    'Lock the wide coin','Shake the grid','Heat the metal floor','A broad edge bridges the crack.','The ninth light comes on. The widow slips her knitting needle out of the coin return.'],
 16:['The Spare Ball','One ball is still rolling. A second ball in the mirrored hood has already stopped. The dealer reaches up to read the result.',
    'Fold down the hood','Read the reflection','Add a third ball','Only the real bowl should be visible.','The dealer folds his hands. The real ball clicks into your pocket.'],
 17:['Downstairs Only','The gravedigger has drawn one more rung above the highest working lamp. The painted rung has no wire. Where should you collect?',
    'Last wired rung','Painted rung','After the lights go out','Follow the cable to its end.','The painted light peels off the glass and sticks to his sleeve.'],
 19:['Rattletrap','The center ramp is lined with teeth. When the ball touches one, the jaw closes. There’s a side lane behind the teeth.',
    'Bank up the side lane','Shoot at the teeth','Aim at the tongue','Stay behind the jaw.','The ball rings a bell somewhere in the skull. The jaw drops open.']
};

const headliners = [
  ['The king changes his sign to suit the losing reels. His old lettering still shines in your silver lens.',
    'Read lens, pin sign','Trust the fresh paint','Turn the lens away',
    'Find the original target and secure it before he repaints.',
    'The king drops his brush. A heavy ledger slides across the counter.'],
  ['Every ticket you watch comes back blank. A coat left overnight has a stamped claim sewn into its lining.',
    'Check coat and leave','Stand at the desk','Watch through glass',
    'The clerk works only while all eyes are elsewhere.',
    'You come back for your coat. The stamp is still wet.'],
  ['He buries the biggest prize in each batch. Yours pays $50. Pick a neighboring payout to settle with it.',
    'Pair with $60','Pair with $40','Pair with $20',
    'Give him a more tempting prize to bury.',
    'He digs a grave for sixty dollars and waves yours through.'],
  ['A key must open the box, a seal must stamp the slip, then the clerk pays. The last order goes first.',
    'Pay, seal, key','Key, seal, pay','Seal, pay, key',
    'Build the stack from the bottom up.',
    'The bellhop opens the box, stamps the slip and pays without missing a step.'],
  ['The Collector voids your slip if he finds cash in the original drawer. He checks between the bet and the payout.',
    'Bet, cash out, claim','Bet, claim, cash out','Refill after betting',
    'Your claim survives a change of shift. Your loose cash does not.',
    'He finds the drawer empty. Your waiting slip is honored on the next shift.'],
  ['Her oldest licensed coin has a crooked star. She marks every flawless copy as counterfeit.',
    'Use the crooked die','Polish out the dent','Use a flawless mold',
    'Match the flaw on her own sample.',
    'The two stars lean at exactly the same angle. She stamps your license.'],
  ['His scale accepts 8 grams. Your blank weighs 7. The first press adds 1 and the second press adds 2.',
    'Use the first only','Use both presses','Use the second only',
    'The press that adds a single gram is enough.',
    'The pointer stops squarely on eight. His false rim clatters to the floor.'],
  ['Solid keys snap around a locked bolt. You have two molds, each missing the teeth the other one has.',
    'Join opposite halves','Cast two left halves','Force a solid key',
    'Make the key around the bolt instead of pushing it through.',
    'The halves click together around the bolt. The lock falls open.'],
  ['She hides your prize inside a coat after every spin. Your chalk marks the seam as she sews it shut.',
    'Chalk, spin, unpick','Unpick, spin, chalk','Spin, wash, unpick',
    'Mark the fabric before she starts sewing.',
    'One white line leads to a pocket full of coins.'],
  ['He skims one coin per claim. Even one missing coin voids your prize. A bare plinth reads FEES WAIVED.',
    'Display waiver first','Claim, then display','Offer him a tip',
    'The exemption needs to be visible when he charges the fee.',
    'He reaches for a coin, sees the plinth and withdraws a dusty finger.'],
  ['Portraits 41 and 43 flank an empty spot. Two portraits claim the name Dora. Their backs read 9 and 42.',
    'File Dora 42','File Dora 9','Leave both out',
    'The names repeat. The numbers run in order.',
    'A hidden page slips out from between the twins.'],
  ['Only mail bearing a rival’s seal passes. Your current patron stamps outgoing letters. You can change sides once.',
    'Mail, switch, receive','Switch, mail, receive','Mail and stay loyal',
    'Change sides while your letter is already on its way.',
    'The envoy bows and delivers your own contraband letter.'],
  ['The Censor blacks out every printed line. Three sheets remain. Only the middle sheet took the pen’s pressure.',
    'Rub the middle sheet','Wash the top sheet','Burn the bottom sheet',
    'Use a rubbing to read the impressions below the ink.',
    'The hidden payline emerges under a dusting of graphite.'],
  ['The Heir copies your last purchase. You need a detector to plant a marked coin. If he gets one, he’ll spot it.',
    'Detector then tips','Tips then detector','Only a detector',
    'Cover the useful purchase with a harmless one.',
    'The Heir boasts about his tips while your marked coin sails through.'],
  ['The judge seizes any prize won with money. A stamped replay voucher carries no cash value.',
    'Use the free replay','Use borrowed cash','Use the minimum bet',
    'Read the ban literally. It concerns money.',
    'He searches for a wager to confiscate. The replay cost nothing.'],
  ['The conductor mutes each downbeat. A drum strikes once per beat. How far behind it should the bell ring?',
    'Half a beat','One full beat','Two full beats',
    'Whole beats fall straight under the baton.',
    'A bell rings in the gap between two blows of his baton.'],
  ['A heavy curtain drops before the tray can open. You have a pulley and a gate that must rise.',
    'Link curtain to gate','Cut the pulley rope','Weigh the gate down',
    'Turn the falling curtain into a counterweight.',
    'The velvet plunges and the brass gate flies up.'],
  ['The tamer hides your ticket under his whistle. A trained rat runs straight to the whistle whenever it blows.',
    'Teach it to fetch','Silence the whistle','Send it for cheese',
    'The tamer can call the rat to the ticket for you.',
    'The whistle squeals. A moment later, the rat delivers a damp ticket.'],
  ['Someone swapped the tonic labels. Only one bottle clears the tarnish that covers the real payline.',
    'Test on the railing','Trust the label','Mix both bottles',
    'The railing is made of the same tarnished brass.',
    'A clean patch glints under a single drop. Now you know which bottle to use.'],
  ['She copies your last move. Left pays her, right pays you. The encore swaps the two levers before she plays.',
    'Rehearse left, swap','Rehearse right, swap','Repeat left, no swap',
    'After the swap, a left pull sends the money to your tray.',
    'She repeats the move perfectly. Your tray fills instead of hers.'],
  ['He wants far-shore coins before you can cross. Cargo crosses free and sells for local money on arrival.',
    'Ship and sell cargo','Swim with your coins','Buy a local ticket',
    'Let the baggage earn the fare before you board.',
    'A receipt drifts back with enough foreign coins to buy passage.'],
  ['The door admits pairs of tickets. Each dance issues one ticket. The first stays valid until you hand it over.',
    'Bank two invitations','Use one each dance','Trade one for a rose',
    'Present both numbers together.',
    'The chaperone punches both stubs and opens the ballroom.'],
  ['After each shot, the target moves to the square you just hit. Your second shot must find it.',
    'Blue then blue','Red then blue','Green then red',
    'Shoot where your previous shot made the target go.',
    'He slides the target right into the path of the next shot.'],
  ['His customs booth confiscates treasure but lets spare parts through. Your prize comes apart at the hinges.',
    'Pack it as parts','Reassemble at gate','Declare it treasure',
    'Rebuild on the far side of the inspection.',
    'He passes a handful of screws. You rebuild the prize out of sight.'],
  ['A bell floods the aisle. Your scout spots a hidden drain beneath the choir loft. The water rises on the first note.',
    'Open drain, ring bell','Ring twice, then drain','Block the outlet',
    'Prepare a way out for the water before the bell sounds.',
    'Water rushes down the drain. The dry aisle leads to the till.'],
  ['The Inspector steals every third transfer across the floor. Two just cleared. A spare penny is still in your pocket.',
    'Send a penny first','Send the jackpot now','Change machines',
    'The next transfer disappears no matter where you send it from.',
    'He pockets a penny and your real prize clears the books.'],
  ['You start with $5 and need $20. Pick the order of two operations. Each bonus can be used once.',
    'Add $5, then double','Double, then add $5','Double only',
    'Which move gives the multiplier the biggest base?',
    'The Accountant counts twenty, checks twice and signs.'],
  ['The Twins pay only together. One line finishes in 6 ticks, the other in 12. Power can double one line’s speed.',
    'Power the 12-tick line','Power the 6-tick line','Leave both alone',
    'Twice the speed means half the wait.',
    'Both bells sound at once. Neither twin can argue about who was first.'],
  ['The owner died on May 8. A deed signed after death is void. Three copies bear different signatures.',
    'Dated May 7','Dated May 9','Dated May 12',
    'Choose the one she could have signed herself.',
    'The old signature matches the hotel register. Your deed stands.'],
  ['The plate reads “On 666, the house wins.” Every pull shows 666. You have a lease and one favor. Who takes each seat?',
    'Own it. He pulls.','He owns it. You pull.','Ask for another spin',
    'The reels never lie. Read the name beside HOUSE on the deed.',
    'Three sixes. He reaches for the prize by habit. The coins slide into your tray.']
];

const colors=['red','blue','gold'], winds=['west','east','north'], marks=['bell','rose','skull'];
const racks=['left','middle','right'], animals=['rat','bat','cat'], metals=['tin','brass','iron'];
const ord=['first','second','third'];
const number = (n,unit) => n + ' ' + unit + (n===1?'':'s');
const say = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const label = (a) => a.map(say);
const choose = (list,x) => [list[x],list[(x+1)%3],list[(x+2)%3]];
const names = [
  'Last Call','Velvet Rope','Gravedigger','Midnight Mail','Closing Time','Bent Penny','Bad Change','Dead Bolt','Fine Thread','Golden Cup',
  'Double Entry','Black Wax','Ghost Ink','Next of Kin','Appeal Denied','Off Beat','High Wire','Little Thief','Last Drop','Curtain Call',
  'Black Water','Two to Tango','Lucky Penny','Sunken Gold','Last Rites','Third Eye','Split Decision','Crossed Wires','False Witness','Private Stock'
];

const finishes='Ivory Crimson Brass Jade Onyx Gilded Silver'.split(' ');
const signs=[
  '', 'Coat Hook Ticket Velvet Button Ribbon', 'Gear Bellows Hammer Kiln Forge Furnace',
  'Cart Menu Butler Lift Bell Key', 'Purse Till Wallet Tip Counter Cage',
  'Novice Permit Badge Pencil Lesson Master', 'Press Penny Coin Blank Stamp Anvil',
  'Lock Bolt File Hinge Pin Spring', 'Gown Collar Veil Hat Glove Cloak',
  'Cup Trophy Medal Plinth Laurel Prize', 'Card Album Page Cover Index Folio',
  'Letter Seal Herald Parcel Envoy Spy', 'Ink Pen Blot Scroll Script Quill',
  'Crown Heir Jewel Chain Ring Crest', 'Gavel Witness Jury Ruling Bench Judge',
  'Drum Fiddle Baton Horn Cello Harp', 'Curtain Rope Pulley Rig Flywheel Cable',
  'Cat Bat Rat Owl Fox Crow', 'Vial Tonic Flask Bottle Potion Drop',
  'Encore Stage Mask Mirror Revue Act', 'Ferry Oar Anchor Dock Tide Pearl',
  'Waltz Dance Shoes Tango Waltzer Fan', 'Target Dart Rifle Arrow Star Token',
  'Wreck Hull Wheel Compass Captain Mast', 'Choir Chapel Arch Organ Lantern Spire',
  'Lens Window Watch Timer Camera Eye', 'Ledger Scale Account Book Clerk Tally',
  'Circuit Switch Dial Signal Fuse Relay', 'Oath Name Deed Mark Pledge History',
  'Club Lease Chair Throne Owner Signet'
].map(words=>words.split(' '));

function cabinetName(k,id){
  const wing=Math.floor(k/5), row=k%5;
  const first=1+wing*(21+15*wing)+[0,5,11,18,26][row]+row*wing*6;
  if(id===first) return names[k];
  const j=(id-first+3*k)*5;
  return finishes[j%7]+' '+signs[k][j%6];
}

function regular(f,x,v,n){
  const next=(x+1)%3, last=(x+2)%3;
  const q=(clue,answers,hint,after)=>[clue,...choose(answers,x),hint,after];
  const amount=(unit)=>[n,n+1,n+2].map(a=>number(a,unit));
  const low=[n,n+1,n+2], target=n+x;
  switch(f){
    case 1: return opening[v%4].slice(1);
    case 2: return q('The '+racks[next]+' hook holds a coat. The '+racks[last]+' holds a hat. Hang your claim on the empty hook.',
      label(racks),'Two hooks already belong to someone else.','An empty hook means a whole shift of storage.');
    case 3: return q('A gear costs '+target*2+' coins. The foundry matches every coin you invest. Cover the exact price.',
      amount('coin'),'The foundry supplies the other half.','The new teeth bite. The whole cabinet runs smoother.');
    case 4: return q('The lift visits '+racks[v%3]+', '+racks[(v+1)%3]+', then '+racks[(v+2)%3]+'. Your slip belongs in the '+racks[(v+x)%3]+' drawer. Which stop?',
      label(ord),'Read the lift order from the beginning.','Your slip lands in the right drawer just in time.');
    case 5: return q('Keep exactly '+n+' coins in reserve. You have '+(n+target)+'. How much can you cash out?',
      amount('coin'),'Subtract your reserve from the total.','The vault latch snaps shut on the right balance.');
    case 6: return q('The trainee stamped '+n+' coins. A license takes '+(n+target)+' stamps. How many more are needed?',
      amount('stamp'),'Count only the stamps still missing.','The apprentice turns the crank without looking down.');
    case 7: return q('Every third blank goes to repairs. Feed '+(target*3)+' blanks through the mint. How many go to repairs?',
      amount('blank'),'Set one aside for each complete batch of three.','A neat row of spare blanks rattles into the bin.');
    case 8: return q('You need a '+metals[x]+' catch. Its mold is on the '+racks[v%3]+'. Pick a matching billet.',
      label(metals),'Check the material on the work order.','The catch slips into place with a tiny click.');
    case 9: return q('Your ticket has a '+colors[next]+' edge and a '+colors[last]+' lining. Pick a chalk color that will show on both.',
      label(colors),'Pick the color missing from the ticket.','You can see the thread through every fold.');
    case 10: return q('The '+marks[next]+' and '+marks[last]+' trophies are already polished. Which one still needs work?',
      label(marks),'Only the untouched trophy is tarnished.','Under the tarnish you find a winning stamp.');
    case 11: return q('The album holds cards '+(n+next)+' and '+(n+last)+'. Complete the three-card set starting at '+n+'.',
      low.map(a=>'Card '+a),'The set contains three consecutive numbers.','The portrait finally has both eyes.');
    case 12: return q('Your patron bars the '+winds[next]+' gate. A guard locks the '+winds[last]+' gate. Where can a courier pass?',
      label(winds),'Two doors are closed for different reasons.','The courier returns with your envelope intact.');
    case 13: return q('The ink runs backward in the glass. The only word on the plate reads '+marks[x].split('').reverse().join('').toUpperCase()+'.',
      label(marks),'Read the letters from right to left.','The letters turn over one by one in the lens.');
    case 14: return q('Unlock the '+marks[(x+1)%3]+' talent. Paths run bell to rose, rose to skull and skull to bell. Where do you start?',
      label(marks),'Find the path that ends on your talent.','The branch grows a bright new bud.');
    case 15: return q('You can spend less than '+(target+1)+' coins and must spend more than '+(target-1)+'. Choose a legal stake.',
      amount('coin'),'Both boundaries are excluded.','The clerk waves the legal wager through.');
    case 16: return q('The band plays in groups of three. The bell rings on beat '+(n*3+x+1)+'. Which beat of its group is that?',
      label(ord),'After each third beat, the next one is first.','The bell and drum fall into the same rhythm.');
    case 17: return q('The winch charges '+n+' units each turn. It needs '+(n*target)+' units to lift the gate. How many turns from empty?',
      amount('turn'),'Divide the full charge by the units per turn.','The chains go taut and the iron gate rises.');
    case 18: return q('A '+animals[next]+' guards the ladder. A '+animals[last]+' sleeps in the till. Which trained animal can fetch a loose token?',
      label(animals),'One companion is free to move.','A tiny paw pushes the token into your hand.');
    case 19: return q('The recipe calls for one drop of blue per two drops of red. You used '+(2*target)+' red. How much blue?',
      amount('drop'),'Blue should be half the red amount.','A ribbon of violet curls through the flask.');
    case 20: return q('The stage mirror swaps left and right. You want the '+racks[2-x]+' lamp to light in the reflection. Touch which lamp?',
      label(racks),'The middle stays put. The ends trade places.','The actress steps into the reflected spotlight.');
    case 21: return q('A ferry pays '+n+' shells per crate. Your ticket costs '+(n*target)+' shells. How many crates pay exactly?',
      amount('crate'),'Divide the fare by the price of one crate.','The ferryman counts the shells into his cap.');
    case 22: return q('You hold '+(target*2+1)+' invitations. They admit guests only in pairs. How many whole pairs can enter?',
      amount('pair'),'An odd guest waits for the next dance.','The last pair sweep through the ballroom doors.');
    case 23: return q('Targets flash '+colors[v%3]+', '+colors[(v+1)%3]+', '+colors[(v+2)%3]+', then repeat. Which color is flash '+(4+(3+x-v%3)%3)+'?',
      label(colors),'The fourth flash repeats the first.','A paper star floats down from the bullseye.');
    case 24: return q('The diver trades every '+n+' brass scraps for a part. You found '+(target*n+1)+' scraps. How many complete parts?',
      amount('part'),'Set one scrap aside before dividing.','One spare scrap remains in your pocket.');
    case 25: return q('The '+winds[next]+' passage ends in a pool. The '+winds[last]+' door is bricked up. Where can the scout walk?',
      label(winds),'Leave both the wet and blocked tunnels alone.','A dry boot print leads you to a hidden vault.');
    case 26: return q('Each third transfer vanishes. The counter reads '+(3*n+2-x)+'. How many safe transfers before the next loss?',
      ['None','One','Two'],'The next multiple of three gets stolen.','A copper penny covers the loss instead.');
    case 27: return q('The clerk adds '+n+' to your opening stake, then doubles it. Your slip shows '+(2*(target+n))+'. What was the stake?',
      amount('coin'),'Undo the doubling first, then take away the bonus.','The figures balance despite his best efforts.');
    case 28: return q('The fast row takes '+n+' ticks and the slow row takes '+(target+n)+'. How long must the fast row wait to end with it?',
      amount('tick'),'Find the difference between both finish times.','Both rows pay on the same stroke.');
    case 29: return q('The witness checked in on June '+(target-1)+' and died on June '+(target+1)+'. Which date falls strictly between?',
      low.map(a=>'June '+a),'Cross out the check-in date and death date.','The testimony matches the date in the hotel book.');
    case 30: return q('Three brass seats. The '+racks[next]+' is for a player, the '+racks[last]+' for a witness. Only the owner collects. Where do you sit?',
      label(racks),'Leave the player and witness seats empty.','The house receipt carries your own signature.');
  }
}

export function trick(id,floor,boss,cycle=0) {
  const k=floor-1, step=(id+cycle)%3;
  const v=(id*7+floor*13+cycle*17)%37;
  const n=2+(id*11+floor+cycle*7)%8;
  const intro=(!boss && id<=4)?opening[id-1]:houseTricks[id]||null;
  const title=boss?floors[k].boss:intro?intro[0]:cabinetName(k,id);
  const line=boss?(cycle>0?encore(floor,step,n):headliners[k]):intro?intro.slice(1):regular(floor,step,v,n);
  const [clue,a,b,c,hint,after]=line;
  let seed=(Math.imul(id+1,0x7feb352d)^Math.imul(cycle+3,0x45d9f3b))>>>0;
  seed=(Math.imul(seed^(seed>>>16),0x846ca68b)>>>0);
  const options=seed&1?[b,c]:[c,b];
  const correct=(seed>>>2)%3;
  options.splice(correct,0,a);
  return {title,clue,options,correct,hint,after};
}

function encore(f,x,n){
  const q=(clue,answers,hint,after)=>[clue,...choose(answers,x),hint,after];
  const menu=low=>[low,low+1,low+2];
  const next=(x+1)%3, last=(x+2)%3, m=n+x;
  const stamp=['crow','stag','wolf'];
  switch(f){
    case 1: return q('A new king hides his decree backward in the mirror. The inscription reads '+stamp[x].split('').reverse().join('').toUpperCase()+'. Pin the original crest.',
      label(stamp),'Look at the inscription from the opposite direction.','The king rips the false crest off his throne.');
    case 2: return q('Night claims must lie untouched for '+n+' hours. You return at '+(n+x+1)+' o’clock. Which stub has just matured?',
      ['1 o’clock','2 o’clock','3 o’clock'],'Count backward from the return time.','The date stamp burns through both copies.');
    case 3: return q('This gravedigger takes the smallest prize. Yours pays $'+m+'. Sacrifice exactly one dollar less.',
      menu(n-1).map(a=>'$'+a),'The new shovel points down the list, not up.','Your decoy disappears beneath a mound of chips.');
    case 4: return q('A stack is served in reverse. The key went on '+ord[x]+'. Three slips total. When will it arrive?',
      ['Third','Second','First'],'The top slip was placed last.','A key skids under the old service door.');
    case 5: return q('The Collector takes all but '+m+' coins. Your winning claim costs '+(m+n)+' coins. Protect the shortfall.',
      menu(n-x).map(a=>number(a,'coin')),
      'The claim price minus what he leaves is your shortfall.','A coin purse slips through the collection grate.');
    case 6: return q('A badly cut die left a flaw in every genuine token. The examiner’s copy has a nick on the '+racks[x]+'. Where must yours match?',
      label(racks),'The blemish is the authenticating mark.','You hear the reassuring thunk of the licensing stamp.');
    case 7: return q('Start with a '+n+' gram blank. Your token needs '+(n+m)+' grams. Which press gives the correct weight?',
      menu(n).map(a=>'Add '+a+' g'),'Subtract the weight of the blank.','The balance trembles, then levels out.');
    case 8: return q('A split key must have '+(n+m)+' teeth. The old half has '+n+'. Find its mate.',
      menu(n).map(a=>a+' teeth'),'Count the teeth still missing.','The locksmith hears the final tumbler drop.');
    case 9: return q('Three hems. One conceals a ticket. The '+colors[last]+' seam is untouched. The '+colors[next]+' is transparent and empty.',
      label(colors),'Try the seam that could still conceal paper.','The ticket unfurls from a sliver of silk.');
    case 10: return q('The trophy hall charges '+n+' coins apiece. You have '+(n*m)+' coins. How many prizes can you claim?',
      menu(n).map(a=>a+' prizes'),'Compare the total with the price per trophy.','You leave the display case empty.');
    case 11: return q('A catalog starts at '+n+'. Its missing portrait lies exactly between '+(m-1)+' and '+(m+1)+'.',
      menu(n).map(a=>'Entry '+a),'Read the gaps in the catalog.','A face appears on the blank page.');
    case 12: return q('Treaty letters need a rival seal. You signed for the '+stamp[next]+'. The '+stamp[last]+' is neutral. Choose your rival.',
      label(stamp),'Dismiss your own faction and the neutral party.','The ambassador opens the envelope with a claw.');
    case 13: return q('The censor left only the first and last letters. The winning symbol reads '+marks[x][0].toUpperCase()+'…'+marks[x].slice(-1).toUpperCase()+'.',
      label(marks),'Complete the word on the payline.','The missing letters bleed through the whitewash.');
    case 14: return q('The Heir copies your last seal. He must get the '+marks[x]+' while you keep the '+marks[next]+'. Which do you buy second?',
      label(marks),'The final purchase goes to the Heir.','He takes the bait and leaves you the family vault.');
    case 15: return q('The court accepts only odd stakes of exactly '+(2*m+1)+' copper pieces. You have one copper and a stack of pairs. How many pairs?',
      menu(n).map(a=>a+' pairs'),'Remove the single copper before dividing by two.','The judge stamps your appeal without a word.');
    case 16: return q('His baton silences the first and last notes of each three-note phrase. He plays '+marks[next]+', '+marks[x]+', '+marks[last]+'. What survives?',
      label(marks),'Only the middle note survives.','A single clear tone hangs in the dark.');
    case 17: return q('A winch holds '+(m+n)+' pounds. The curtain weighs '+n+'. What extra load exactly balances it?',
      menu(n).map(a=>a+' lb'),'Subtract the curtain from the limit.','The curtain holds just above your head.');
    case 18: return q('Only one animal learned the fetch call. The '+animals[next]+' stays still and the '+animals[last]+' flees. Who returns your slip?',
      label(animals),'The quiet one and the runaway can’t retrieve it.','Your companion receives a well-earned snack.');
    case 19: return q('A drop from '+colors[next]+' scorches the trial coin. The '+colors[last]+' bottle does nothing. One solvent removes only the varnish.',
      label(colors),'Keep the brass intact. Remove its coating.','The varnish vanishes, revealing a second payline.');
    case 20: return q('She copies your move. The new stage shifts it one seat right, wrapping around. You want '+racks[next]+'. What do you rehearse?',
      label(racks),'After the right seat, the stage returns to the left.','The actress lands precisely on the hidden switch.');
    case 21: return q('The return ferry charges '+m+' shells per passenger. You bring '+n+' passengers. Name the exact fare.',
      menu(n).map(a=>number(a*n,'shell')),'Each passenger costs the same.','The ferryman tips his hat and pushes off.');
    case 22: return q('The dance now admits trios. Your stack holds '+(m*3+2)+' invitations. How many complete groups can you admit?',
      menu(n).map(a=>a+' trios'),'Two guests will have to wait.','The floor fills with dancers in groups of three.');
    case 23: return q('Her target copies the previous shot. Your first dart hit '+colors[x]+'. Where should your second dart go?',
      label(colors),'The target is where that first dart struck.','The target slides into the next dart.');
    case 24: return q('The guard counts jewels but waves metal through. Your jewels are '+metals[next]+' and '+metals[last]+' plated. Which crate holds bare metal?',
      label(metals),'Avoid both jewel shipments.','A crate slips through the customs hatch.');
    case 25: return q('The flood enters through '+winds[next]+'. A tomb blocks '+winds[last]+'. Which passage leads to the drain?',
      label(winds),'Avoid the incoming water and the stone tomb.','The puddles vanish into an ancient grate.');
    case 26: return q('The Inspector now takes every fourth transfer. The count is '+(4*n+3-x)+'. How many real claims are safe before the decoy?',
      ['None','One','Two'],'The next multiple of four is the dangerous payment.','The Inspector loses count of the coins.');
    case 27: return q('An invoice lists a doubled stake plus a flat '+n+' coins. Its total is '+(2*m+n)+'. Recover the stake.',
      menu(n).map(a=>number(a,'coin')),'Remove the flat fee before halving.','Both copies now agree to the penny.');
    case 28: return q('The twins run lines lasting '+n+' and '+(n+m)+' seconds. Choose a delay for the faster line to make both finish at once.',
      menu(n).map(a=>a+' sec'),'The difference in times is the required delay.','Two identical stamps hit the paper as one.');
    case 29: return q('The notary invalidates deeds on or after July '+(m+1)+'. Select the latest valid date.',
      menu(n).map(a=>'July '+a),'The previous day is the last safe one.','The deed passes the final inspection.');
    case 30: return q('Three leases pay different seats on 666. The '+colors[next]+' deed pays the Devil, '+colors[last]+' pays the clerk. You own the third.',
      label(colors),'All three reels stay at six. Claim your lease.','The Devil trips over the fine print. The house is yours.');
  }
}
