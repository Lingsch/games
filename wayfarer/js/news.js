// Wayfarer: the in-game "What's new" note (Build 13.4 onward). Newest first. Opened from the title screen and from System.
import { G, X, esc } from './core.js';
import { card, bind, open } from './ui.js';
export const NEWS = [
  [
    "Build 18.28.16",
    "Four Roads from the Vale",
    [
      "Follow a quest inside Harron’s tower, Haskett’s mill or the cellars under the Wrong Cat. The compass now points to the person or object you need in the room.",
      "When a lock turns, an extra tap on the last pin does nothing. Old Tom can no longer drop two copies of Ned’s Good Spade.",
      "Casters in the Ossuary can take one short step back between spells. Watch for the opening to close the distance.",
      "If you meet someone from home on the road, ask where they went and what has happened since."
    ]
  ],
  [
    "Build 18.28.15",
    "The Net on the Peg",
    [
      "Take one of Old Hobb’s picture boxes out on Dunmere. When you haul up the drowned bell, watch the water southeast of the boat.",
      "After the Vale falls, you can still hire a boat south from the ferry rack at Dunmere. The trip takes eighteen hours each way.",
      "Follow your compass through the Thornwild. If a temple leader is missing, check the Itzala notice board. The raid begins at the Moon Temple after 8 pm. Report back for the next lead.",
      "Look for the Sisters’ supplies in the Drowned Steps and the Sunken Throne. The last two foes remember their wounds when you leave, and Ixmel can heal herself once.",
      "Once you have your title and have delivered Ama’s letter, visit her in Itzala. Bring her net back to the Landing and decide who gets to use it."
    ]
  ],
  [
    "Build 18.28.14",
    "Water for the Dry Road",
    [
      "Follow the tunnel under Gharro’s Folly into the Red Reach. The two wall notes are different, and you can see through the arch to the Engine-Warden.",
      "Rest at a western dungeon fire to search the toolsack. Each floor has one bundle of supplies. Turn the three wheels in any order to get the lift running.",
      "Your compass can follow a job from one leader to the next. You can hear all three sides before you choose who to help at Deepcut.",
      "Ironwater remembers the attackers you stopped. Down in the mine, look for supplies in the side passages and watch for help arriving as the fighting turns.",
      "Once you have your title, read the Ironwater notice board. What you did at the Heart changes the job waiting for you at the Dust Well."
    ]
  ],
  [
    "Build 18.28.13",
    "The siege of Saltmarrow",
    [
      "Follow Brina’s lead to Gullsend. Once the Admiral asks for allies, you can choose which offers to pursue. Your compass will lead you to the shipwright if you still need a ship.",
      "Gorm stocks a silver sword and Tamsin sells silver arrows. Look for the blue flag on the east quay to call the Kestrel when the captain is away.",
      "Guards now cover the bends at Gullwatch, the Merrow Cave and Mourne. Watch for reinforcements as the Merrow Mother and the Gravelord weaken.",
      "The siege remembers which attackers you defeated. The sea battle remembers which ships you sank. You can board your warship from the middle pier.",
      "Leaving the Vale no longer gives you credit for stories you left unfinished. Ruins, smoke and enemy patrols now follow the history of the save you loaded."
    ]
  ],
  [
    "Build 18.28.12",
    "The road out of the Vale",
    [
      "If you close the game while deciding how to escape, the choice will be waiting when you return. The wizard now comes on day 37 if no earlier event sets the date.",
      "On the coast, Rose passes the trail to Brina. In the east, the compass leads to the right opening, and a spent chain no longer weighs down your pack.",
      "When you start in an occupied town, the compass points to your envoy. Accept a job to follow it out of town and back for payment.",
      "Defeated invasions stay defeated. A surviving army can serve its conqueror, and a lord you still need to meet can hold a last town.",
      "New Game Plus remembers your most recent winner when you revisit an older save. An interrupted trip to a new starting town resumes on reload."
    ]
  ],
  [
    "Build 18.28.11",
    "The ward and the road east",
    [
      "If Harron entrusted you with the ward after you recovered his notes, ask about the floor in his tower. You can take the challenge early or come back better prepared. At Deepforge, Thrain now sells a limited supply of fire wards, potions and arrows.",
      "Spikes and blades can hit a companion only once per pass. The Watch no longer blames you for a companion killed by either trap.",
      "A trader’s pocket and shop now draw from the same stock and till. Raising a fallen trader a second time won’t refill the pockets. Stolen goods keep their history when you improve them.",
      "An alliance, an oath or a captured town can put a ruler over 70 percent immediately. The world remembers who got there first.",
      "On a controller, hold LB and point with the right stick. Y examines, RT moves and B puts things back. View opens quick actions. Hold A to turn a lock.",
      "Open System and choose Performance to check how smoothly towns, fights and menus run on your device."
    ]
  ],
  [
    "Build 18.28.10",
    "Under the bedroll",
    [
      "Rest at the turnkeys’ fire before you face the Gaoler. There’s a bundle under the bedroll. An archer finds arrows, a fire caster finds mana draughts and the rest find a stamina draught.",
      "The Gate Sergeant at Fort Kell and the Shift-Captain in the War Shaft go down sooner. The Sexton and the Kiln-Father put up more of a fight. Watch for a charge and step aside near a pillar.",
      "A silver bow can strike a ghost with a plain arrow. Weapon runes travel with the shot. If your target ducks behind a closed gate, the lock breaks.",
      "With the third Block perk, face the archer and raise your guard just as the arrow reaches you. Keep some stamina in reserve. Use Gust to send a spell back."
    ]
  ],
  [
    "Build 18.28.9",
    "The gaoler’s second purse",
    [
      "The gaoler took more than his share. Look for his toll weights in the room with your gear. You’ll see the same copper work in other places underground.",
      "Explore new paths through the Vale and the regions beyond it. A fire gives you room to plan. Archers watch the aisles and guards wait around corners. Draw them out one at a time.",
      "The map remembers clues you’ve read. Brass releases open a shorter way back. In a deep dungeon, check the lights on the first lamp again before you leave.",
      "The door outside still takes you to the heart once you reach it. Look for a stair back to the passages there. Floors you already visited keep their old layouts."
    ]
  ],
  [
    "Build 18.28.8",
    "Markets and mixed fights",
    [
      "Paid goods return to open shop displays after five days. Stolen goods stay missing. The counter tells you when the shop is shut or the seller is away.",
      "You can still buy a business in a surviving region after the Vale falls. Linnet stops carrying produce to an empty stall.",
      "Gust sends incoming shots back through its forward arc. It leaves friendly shots and missiles behind walls alone.",
      "When a locked target slips away during a swing, the blow can no longer land on a bystander instead."
    ]
  ],
  [
    "Build 18.28.7",
    "From the toll-house to the Cinderlands",
    [
      "Follow the compass to the Gaoler, then the exit. Indoor markers point to people, including delivery recipients and employers. They also lead to Tally’s desk and the coin die. The map points to entrances.",
      "If you reload before looting the Deacon, look for his key in his hall. The compass leads from the key to his coffer.",
      "Leaving the Vale keeps your escape objective selected. Follow Gorrum’s next task or choose another. Inside the Heart of the Mountain, the compass guides you around the wall to the War-Engine.",
      "Repeat hand-ins no longer pay out again for the Watch, the ledger, the Choir’s map, the die or Gorrum’s final reward. Shortages after the fall now reflect where you are."
    ]
  ],
  [
    "Build 18.28.6",
    "Half a day in recovery",
    [
      "The world now processes the half day you spend recovering after a defeat. Drink wears off, and shops and daily work advance before the recovery saves."
    ]
  ],
  [
    "Build 18.28.5",
    "Produce on the Shrine Road",
    [
      "On delivery mornings, Linnet Ford carries apples and turnips from Little Hollin to Fenna in Halwick.",
      "Fenna waits for the shipment before replenishing her produce. Trade shows where the next load is coming from."
    ]
  ],
  [
    "Build 18.28.4",
    "A jar for Harron",
    [
      "Maren gives you a sealed parcel for Harron. It stays in your pack until you deliver it.",
      "If you lost the jar on an older journey, the journal sends you back to Maren for a replacement. Harron still accepts a jar you already had."
    ]
  ],
  [
    "Build 18.28.3",
    "Controller controls",
    [
      "A standard gamepad can move, look, attack, block, roll, use objects and navigate menus. See System for the controls.",
      "If the game loses focus or the controller disconnects, release the controls before using them again."
    ]
  ],
  [
    "Build 18.28.2",
    "At the counter",
    [
      "Coins for loose goods go to the merchant’s till even if you have never opened the Trade panel.",
      "When a shop shuts, its loose goods stop offering purchases. Goods bought earlier stay off the shelf during the closure. Sneaking can still let you steal something, and the owner can still recognize it."
    ]
  ],
  [
    "Build 18.28.1",
    "A new journey",
    [
      "Continue brings you back to the opening choice if you close the game before waking under the toll-house. Skipping the opening saves your decision and the way to Warden Ilse.",
      "The cell door keeps each shove through a reload. Your sword, shield and purse are saved as soon as you take them back from the pegs.",
      "An hour at a dungeon fire now counts toward hunger, food spoilage and events due that day. You still recover fully when the room is safe."
    ]
  ],
  [
    "Build 18.28",
    "Coming home",
    [
      "Children no longer double up when a sibling arrives or vanish when you wait at home. Moving on ends a game of hide and seek, and a rented house stays off the list of homes you can offer your family.",
      "A short wait charges thirst once. Time spent travelling and asleep counts toward spoilage. Turning Hardcore off stops food going bad. Freezing stops at a quarter of your health."
    ]
  ],
  [
    "Build 18.27",
    "Through Rock-Mouth",
    [
      "The compass follows the remaining crawlers, the stair and the bends of the tunnel to the Ember Lord. It no longer sends you outside while the fight is still in the mine.",
      "The people of Last Ember need ten portions of edible food. Something that has gone rotten stays in your pack. Waiting now saves the health, stamina and magicka you see when the screen clears."
    ]
  ],
  [
    "Build 18.26",
    "Asking about the Vale",
    [
      "Ask in your own words about the flood bell, the ward, the timber or the coin die. The person who was there can answer the question you meant, even when you have several pieces of business together.",
      "Ask a witness what they saw you take or whether they saw you use a spell. The answer depends on what that person actually saw."
    ]
  ],
  [
    "Build 18.25",
    "A new journey",
    [
      "The Clerk now counts the threats that actually reached your world. A fight still to come can no longer be overlooked.",
      "In New Game Plus you can adjust the pace of the kingdoms as soon as you start. Old wars and orders stay behind when they end."
    ]
  ],
  [
    "Build 18.24",
    "What you left at home",
    [
      "Your belongings stay in the chest you put them in, even when the world refreshes the room. Breaking a container spills everything it held. Goods on your floor are safe from the limit on loose clutter.",
      "Plants and loose goods can return when you revisit the room. An old reward cannot be collected twice by repeating the same choice."
    ]
  ],
  [
    "Build 18.23",
    "While you were away",
    [
      "Sleep or travel across a calamity and the regional history now records the day it happened. Armies can no longer start marching before the trouble that raised them."
    ]
  ],
  [
    "Build 18.22",
    "After a treaty",
    [
      "A truce calls off the march. Former allies who become vassals no longer send the same help twice. A change of ruler clears obsolete orders and agreements.",
      "If a ruler loses the capital, the court moves to a surviving town. You can still find it after saving and returning."
    ]
  ],
  [
    "Build 18.21",
    "A bed for a new neighbor",
    [
      "Offer a home to someone at the market and a bed is kept for that person until tomorrow night. The person you met comes to live with you.",
      "An apprentice, a schoolmaster and a farm worker each have different work to offer. A trip away or a save in between keeps the invitation intact."
    ]
  ],
  [
    "Build 18.20",
    "A full night of sleep",
    [
      "An autosave after sleeping or waiting now keeps the rest you earned and the hunger you woke up with. It also keeps the work done in town while you were away."
    ]
  ],
  [
    "Build 18.19",
    "Who saw you take it?",
    [
      "A merchant who watched you steal can ask for the item back that day. A witness can remember a spell pulling goods off a shelf. Someone who slept through it has no story to tell.",
      "Two losses of the same kind on the same day can have different witnesses. Returning one item settles only its own report."
    ]
  ],
  [
    "Build 18.18",
    "At the smithy",
    [
      "A smith pays a finished order once. The price on the tag includes the same deadline bonus you collect at the counter. Keep your equipped piece and hand over a spare.",
      "Bring back unused supplies if you give up the job. The smith charges for what is missing, and leaves your pack alone if you cannot settle up."
    ]
  ],
  [
    "Build 18.17",
    "When a shop runs short",
    [
      "A merchant can pay you for a missing plate or other replacement. Once the need is filled, the extra offer ends. Shops keep their own purse and remember marked goods across deliveries.",
      "A shortage can slow a delivery. A closed shop stops selling from its counter too. If you own the business, changing its prices leaves past earnings alone."
    ]
  ],
  [
    "Build 18.16",
    "Whose goods are these?",
    [
      "Take two identical goods from different people and each owner can recognize their own. The mark follows the item through a chest, a dropped bundle, a sale, a buyback or the Watch taking it.",
      "Returning the original settles that loss. A replacement covers the need once. Older saves keep their stolen goods without guessing an owner."
    ]
  ],
  [
    "Build 18.15",
    "A longer reach",
    [
      "Far Hand and Telekinesis now reach light goods, containers and market displays from four times the usual distance. A heavier load needs more skill in Binding or Mysticism. You still have to walk over to sit down or work a forge.",
      "A solid wall stops a distant grab. If the spell wears off while you are choosing, the item stays put."
    ]
  ],
  [
    "Build 18.14",
    "Back through the right door",
    [
      "A save made in the heart of a dungeon opens in that room even if you changed the dungeon setting between visits. Older floors missing a puzzle record can open again.",
      "Leave a dungeon in the Far Lands and you come out at the entrance you used."
    ]
  ],
  [
    "Build 18.13",
    "Fighting in a crowd",
    [
      "A shield bash goes for the foe you marked first. A sweeping blow checks again before it lands, so a fighter can duck behind a wall.",
      "Arrows and spells hit the first body or solid cover in their path. Thin walls stop shots even when the archer stands right against them. A touch spell leaves a friendly bystander alone."
    ]
  ],
  [
    "Build 18.12",
    "Reading your journal",
    [
      "The landscape holds still while your pack, map or journal is open. Change a setting or switch tabs and the view updates. Close the menu and the world moves again.",
      "If you open the menu or leave the game window in the middle of a key press, you no longer come back to an unexpected dodge, spell or lifted object."
    ]
  ],
  [
    "Build 18.11",
    "A quieter title screen",
    [
      "On a slow computer, the view of the Vale can hold still so the menu is easier to use. The title redraws when you resize the window. Character creation and the game keep moving."
    ]
  ],
  [
    "Build 18.10",
    "Who signs the paper?",
    [
      "The clerk and the First Hand now give the same figure as the world map. When one power controls seven parts in ten, the last story begins.",
      "If you sign for the world yourself, goods on display are yours too. You can take them even when the shopkeeper has gone home. Let another ruler sign and the shop still charges its usual price.",
      "The seat in the machine tells you when there’s nothing left to mend."
    ]
  ],
  [
    "Build 18.9",
    "The roads out of the Vale",
    [
      "In the Red Reach, the War Shaft now leads through both Undercity floors. Defeating the Foreman leaves Crane’s choice open. Walk back to the Counting Engine to resume an interrupted battle.",
      "In the east, an opening blow can no longer end Harron’s duel before he sends you through. If you already gave up your ember, return to the circle. Look for the stairs at Rock-Mouth and the way back through the tower.",
      "At the Sunken Throne, use the altar to resume an unfinished battle. Ixmel appears once and the Green Father can be reached inside the chamber."
    ]
  ],
  [
    "Build 18.8",
    "Back to the Vale",
    [
      "Open What’s New to read the latest changes. Choose Show earlier builds for the full list. If you open it from System, time stays paused until you return to play.",
      "Looking inland leaves the distant sea out of the draw. Grass behind you stays planted and comes back into view as you turn. The title screen waits for the last view to finish drawing before asking for another."
    ]
  ],
  [
    "Build 18.7",
    "After the Vale",
    [
      "Find the person you trusted with the coin die and ask about it. There are fourteen new conversations across the four Vale stories. Odd and Osric each remember the same job a little differently.",
      "Type “What happened since we last met?” to hear a survivor’s news. People who return to Halwick remember which road they took when they fled."
    ]
  ],
  [
    "Build 18.6",
    "Who still needs word?",
    [
      "Ask the keeper of the list who is waiting to hear from you. You’ll get names and a place to start looking.",
      "If you tell someone you saw a friend escape, they’ll remember it when you ask for volunteers. You can go back and put a false report right. Check your journal when you do.",
      "The memorial in Halwick now includes people lost on the way home."
    ]
  ],
  [
    "Build 18.5",
    "A crowded counter",
    [
      "Press N or tap Nearby to choose what to use in front of you. If Odda’s apples are in the way, you can pick her name and talk to her.",
      "Use a piece of fruit, a fish or a packet of spices at a staffed counter to see the price. Buying and stealing are separate choices. Look for Dunstan at the apples in the morning, the fish at noon and the spices from three to six.",
      "Try the windows at Salter House. You can reach the shutters and each plant on the sill."
    ]
  ],
  [
    "Build 18.4",
    "A moment to strike",
    [
      "Watch the ring at your opponent’s feet. It narrows as a blow comes in. Red warns of a heavy attack. When the ring turns white, raise your guard or dodge. Green means you have an opening.",
      "A parry keeps poison off you. Rolling clear of a charging boar no longer leaves you stunned. A heavy blow costs less stamina if you started it by holding down an ordinary swing.",
      "Archers back away at a walk. Enemies have to commit to a heavy swing, and you can step aside and catch them recovering. Solid walls stop melee attacks from either side.",
      "The Gaoler takes fewer hits to beat. If he gives himself up, you can walk past him and take the stairs."
    ]
  ],
  ['Build 18.3', 'From the toll-house to the last evening', [
    'If you wake up in the temple after a bad fight under the toll-house, the journal sends you to Warden Ilse. She knows how you got there.',
    'You can wait among the graves and catch Ansel digging. On the Salt Coast, the orders tell you where to report and how long you have to wait.',
    'The camp keeps its guards when you go indoors or wait. If a witness has died or gone to jail, the survivors can find someone else to speak.',
    'When a ruler loses a capital, the journal and compass point to a town where you can still meet. Your ending is saved as soon as you finish, and you can take a spell you made yourself into your next journey.']],
  ['Build 18.2', 'Under the water', ['You can dive to the floor now, in the lake, in the sea and in the waters of the Far Lands. The light changes as you go down, the sound goes dull, and the weed leans over with the current. Sneak takes you under. Hold jump to rise, let go to sink, and press sneak again to come up for good.',
    'Kelp and grass and coral grow there, each in the water that suits it. There are oysters to be opened, and conches, sponges, starfish and dulse, and here and there something that somebody has dropped. When three days have gone by there is something new.',
    'There are sixteen kinds of fish. They go off when you come at them, and if you hold still they come back to see who you are. Some of them can be caught with your hands. There is a shark as well.',
    'In a few places air comes up out of the ground, and you can breathe there for as long as you like.']],
  ['Build 18.2', 'A rod and a line', ['Fishing is not a throw of the dice any more. You cast, and you watch the float. When it goes right under, you pull. A small fish comes straight out. A large one has to be brought in: hold to reel, and let go when it runs, or the line parts.',
    'What bites is what swims there. Every fish is weighed, and your best of each kind is in the journal, under your deeds.',
    'If you have a rod of your own you can fish from any bank, from a pier, and from your boat. Aldous sells them at Dunmere, Old Pike in Halwick, and Ness at Gullsend. Aldous and Cobb stand there with rods in their hands now.']],
  ['Build 18.2', 'What lies at the bottom', ['The lake took a chapel in the flood of sixty-one. The walls are still standing, and so are some of the pews.',
    'The Merry Gull lies in two halves, off the Shoals. The top of her mast stands out of the water, and her master kept a log.',
    'Shellhome has a lower town. The sea-folk put their lamps out when a stranger comes. If they have a reason to be glad of you, then the lamps are lit, the doors are open, and you can breathe there. Eight of them have something to say to you, and two of them have something to ask.']],
  ['Build 18.1', 'Somebody is playing', ['In the evening there is music in the inns. Three people sit in a corner with a fiddle, a lute and a drum, or with a squeezebox, or with a whistle and a small harp. It depends on where you are. What you hear is what they are playing, and you can hear it through the door when you come up the street.',
    'There are eleven tunes, and each of them has a name and a reason. Ask what it is called. Ask for a quick one or a slow one, and put a coin in the hat. Some of the guests get up and dance, and when a tune is over people clap.',
    'The bands of the four lands go round the inns, and now and then they have a night off. If you talk to them, they may tell you something about themselves. The towns in the Far Lands have bands of their own, unless one of the four holds the town.',
    'If you have a fiddle, then you can stand up and play with them. There is something in the hat for you afterwards.',
    'Jory at the fair is really playing now as well, and so is anybody else who has a fiddle under their chin.']],
  ['Build 18.1', 'Music for what is new', ['A town that one of the four holds has music of its own inside the walls, by day and by night. There is also a piece for a fight over a whole town, one for the homestead that you build in the open country, and one for the table at the end.']],
  ['Build 18.1', 'Both hands free', ['Somebody who swims can be seen now. Until this build they lay two metres under the water, with only the rings above them. There is a stroke for swimming, a way of waiting in one place, and another stroke for diving.',
    'Before you swim, climb, sail, ride or fly you put your sword and your shield on your back. They hang there as well when you put your weapon away, and they come off your back when you strike or guard yourself.',
    'A bow hangs at your side when you are not using it, and you can see it from behind.']],
  ['Build 18.1', 'Put right', ['When you loaded a saved game, the work that you had taken on in the Far Lands was missing from the journal until you went back there. It is there from the beginning now.',
    'When you play the fiddle yourself, the ring stands in the middle of the picture and nothing lies over it.',
    'On a phone the notices do not cover the name of whoever you are fighting, and the eye that tells you whether you have been seen stands at the edge of the picture.',
    'There were chairs in the inns where you could pay for a cup and never get it. It comes to you across the table now. When every cup in the house is out, she takes one from another table and fills it for you.',
    'The game comes up sooner on a slow line.']],
  ['Build 18.0', 'The whole of it: the world', ['There are realms in the Far Lands. A few of the rulers out there are not content with one land. They take in their neighbours, go to war, make friends, and lose lands again, whether you are there or not. When you come to the gate of a town you can see whose it is, by the banners, the guard, and the orders on the board.',
    'Whoever rules a town can give you work for the realm that it belongs to. With the work comes rank, and with rank the right to be heard about war and peace. You can fight for a town, on either side.',
    'You can raise a banner of your own. It begins with one town that wants to stand with you. After that there is a chest, a tax, laws, five offices to fill, neighbours who want what you have, and people waiting in the hall with things that nobody else can settle.',
    'The long story has an end. When more than two parts of the world in three are in one hand, the makers come home, and there are four quieter ways of bringing them home as well. What you have done on the way decides who sits at the table with you. You go on playing afterwards.',
    'A town that one of the four holds looks at who you are. The drowned have a nod for somebody who raises the dead, and they stop a lamp-bearer at the gate. The diggers, the wood and the ash have each got a taste of their own. If they take you for one of theirs, then it is the townspeople who keep away from you.',
    'After that there can be a second life. Keep three things, three skills, three spells and one friend, and begin on the coast, in the desert, in the jungle, in the ash, in a far town, or as somebody who was born under one of the four ruins. There are six professions that have to be found, and a school of magic that belongs to the makers.',
    'Each of the twelve societies that you can found in the Far Lands has a hall that you can go into, with people in it, and each of them does what its founder said that it would. If something goes wrong there then you have more than one way to put it right.',
    'What burns down is built again. When a house is alight people run for water. If it is lost then a foreman comes after a week, and somebody has to pay him. You can raise the frames yourself, and have a say in what it is going to look like.',
    'A shop can run short, because the cart has not come, or because it has been robbed. It can shut for good, and you can buy one. People notice when something of theirs has gone, and the Watch may ask to look in your bag. When a trader in the Vale has died, somebody else comes after a while.',
    'The deep places fill up again after a month. The stories in them stay as you left them, but something else has moved in.']],
  ['Build 18.0', 'The whole of it: your own two hands', ['You can settle in the open country. Odda has four stakes and a cord. Where you drive them in, the land is yours, and after that it is wood, stone and iron: a house, a well, a field, a fence, a workshop, and more. People see the smoke, and come. If there is enough to eat then they stay, and one day there is a board by the road with a name on it.',
    'You can found something of your own: a guild, a faith, a school of magic, or a company of thieves. It takes a charter, three names under yours, a first rule, and a room with a door. People come, there is work to send them out on, and as it grows it has something to give you.',
    'A child can live with you. The sisters at a temple may know of one who has nobody, and whoever you are married to may have been thinking about it too.',
    'You work the forge yourself. Heat it, strike it, cool it, and put the edge on it. How well you do it decides how good it is. A smith may want to be paid for the coal, and there are tags over the bench, with work on them. If you do not care for the forge, then you can switch it off at the bench.',
    'What lies on a shelf in a shop is for sale. Walk up to it, and buy it. If you sneak, then you are stealing it.',
    'Sit down at a table in an inn, and somebody will come and ask what you would like. They bring it in a cup that was really standing there. Everybody else in the room is served in the same way.',
    'Where there is no bread, people steal bread. You may see it happen. What you do then is up to you.',
    'An ordinary thing can be enchanted, at any rune bench: a cup that stays warm, a candle that does not go out, a bottle that rings when somebody is coming, a broom that gets up before you do.',
    'There is something in the bottles now. Fill them, pour from one into another, mix it, and offer somebody a drink. If you have had too much of it then the ground leans. In Hardcore food goes off, unless it has been salted, dried or smoked.',
    'Things can be piled up, and climbed. You can lift a table, if you are strong enough or if a friend takes the other end, and the key for rolling turns it while it is in your arms. People who are after you come through the door behind you now. Put something heavy in front of it, and they will have to lean on it.',
    'The system menu is in order. How it plays, the view, the picture and the sound each have a place of their own.']],
  ['Build 18.0', 'On a phone', ['The button for rolling can be pressed. The one for casting with both hands had been lying on top of it.',
    'If you go to another app and come back, then the ground and the walls are still there. Some phones throw the pictures of a game away while you are gone, and the game did not ask for them again.',
    'A long journey does not fill the memory of the phone any more. Every far land that you had been in was kept there, whole. Now it is let go when you leave it.',
    'A notice stays on the screen for as long as it takes to read it, and there are never so many of them that you cannot see where you are going.',
    'In a shop you can turn from what they are selling to what you are selling, and back. A chest and your pack work in the same way.',
    'While the game loads there is a bar, so that you can see how far it has got.']],
  ['Build 18.0', 'The maps', ['The maps are painted now, on old paper, with every house and road on them: the four lands, the lands beyond them, and the whole round of the world with the banners of whoever holds it.']],
  ['Build 18.0', 'Put right', ['Hats sit above the eyes of all sixteen peoples now. On a kobold or a troll they used to come down over them. Trousers go into tall boots, a cloak hangs over whatever is beneath it, and the Watch wear their tabards over the mail and not under it.',
    'People who are a little way off are drawn more neatly: what is under an apron or a coat no longer shows through it.',
    'A house that is alight has flames in its windows and in its roof, with dark smoke over it.',
    'If you left a fight through a door, some of the quests waited for ever for people who had gone. They come back now.',
    'Axes, maces and hammers that were made in the Far Lands did nothing when they hit. They do now.',
    'Notes that somebody has left lying, the notice boards, and the braziers of the old riddles can be read and lit again. The plain things that they are made of had been in the way.',
    'A lock looks like a lock, and you can see what the pick is doing in it.',
    'You pay for a bed where it stands, and you sleep until the morning unless you say something else.',
    'If you look at somebody, then you talk to them, whatever is lying on the counter between you.']],
  ['Build 17.4', 'Where you left off', ['A game that was saved in an inn, a house, a dungeon or a far town came back with the Vale drawn through it. The paving of Halwick lay over the floor and hid most of what was there. It is gone now, and those places also run faster after you continue.']],
  ['Build 17.3', 'What people say', ['The script has been written again, from the first cell to the far side of the world: about 190,000 words. It is told straight now. People say what has happened to them, and they take the time to say it.',
    'All 126 people of the four lands have new greetings, new stories of their own, and new words in every quest that they give you.',
    'So do the Far Lands. The rulers, the quest steps, the jobs, what is going on in the town, whom you meet on the road, and what the four ruins ask of you have all been written anew.',
    'There are 198 words that people mark for you to ask about, and everybody has at least one. Every one of them has a new answer, and most have several, from different people.',
    'The books on the shelves, the letters that you carry and the notes that you find have been written again. Some of them tell you things that nobody will say aloud.',
    'Ages, families and dates agree with each other. If somebody tells you where they were in the flood of \'61, then so will their neighbour.',
    'Everybody in the four lands has a past of their own now. Before this, 48 of them had none, and the game made one up. Families tell it from both sides: ask Dapple and Rose about their father, or Wick and his mother about the year of the fever.',
    'The children talk like children. There are six of them, and each has their own answers. Nothing can hurt a child now, and none is lost when the Vale falls.',
    'Jory has real verses for the song about you.',
    'Hands close round what they hold. An open hand and a closed one used to be drawn over each other, on everybody, and the hilt lay beside the fist. Now the fist is shut, the shaft goes through it, and the hand turns with the wrist. The small holes that one could see in a forearm, next to a jerkin, are closed as well.']],
  ['Build 17.2', 'The deep places', ['A far land used to have one place to go down into. Now it has from three to seven, out in the country, with a trail to each: barrows, mines, prisons, temples, cisterns, caves, vaults, libraries, forges, nests, smugglers\' holds, robbers\' forts, engines, gardens, catacombs and fighting pits.',
    'They are laid out in twelve ways, from your world\'s seed, so no two are the same. There are fifteen new looks underground, 60 new furnishings, and sixteen new ways in. Caves and mines have walls of rock now.',
    'Somebody in the town knows about each of them, and wants something from it. Forty-three stories lie down there. You find them in pieces, on the way.',
    'At the bottom is a last chamber, and there are eleven kinds of those. Water rises, fires feed what you are fighting, a bell stops everything for a moment. Each has a rule, and you can use it.',
    'If you have read enough on the way down, you may know what to say to whoever is at the bottom. A good many of them can be ended with no blow struck. Afterwards you decide what is done with the place, and the town remembers it.',
    'Where one of the four ruins holds the land, it has moved into a deep place or two of its own.',
    'The map shows the place where you are now. In a far town it has the streets, the inn, the temple and every shop by name; tap it for the whole land, with the places that you have found or been told of. Underground it draws the floor as far as you have walked it, with gates, stairs and the chests that you have not opened.',
    'If you fall in a far land, somebody carries you to that land\'s own temple. You no longer wake up in Halwick.',
    'Twenty-seven perks could be bought and did nothing. They all work now. Strike while you hold your guard up and you hit with the shield. You can fight from the saddle, knock the weapon out of a hand, put two runes on one blade, and set a trap that bites harder.',
    'People who had nowhere to sleep have a bed. Those who live under the open sky sit down when it gets dark.']],
  ['Build 17.1', 'What is left of the Vale', ['When the Vale falls, that is where a new story begins. Those who got out are in the towns of the four lands and the Far Lands, and one of them has started a list. Find them, and bring them word of each other.',
    'What took the Vale decides what has to be done about it. The Choir, the Folly, Harron and the river have a line each. Who is still alive decides who stands beside you, and what they have to say.',
    'They ask after people you may have let die. You can tell them the truth, or not. It is remembered, and it is all counted at the end.',
    'The Long War: each of the four ruins that march on the Far Lands can be beaten for good. It begins with the first town you take back, and it ends with the lord in the hall. If somebody from the Vale has fled that way, that is who leads it.',
    'Thirty days after a war is over, another begins from another side.']],
  ['Build 17.0', 'Cities, and who holds them', ['Every town in the Far Lands is a real place now, made from your world\'s seed. There are villages, towns and walled cities in fourteen layouts, each in the building style of its land. Some stand in the water, some climb a hill, some lie around a harbour.',
    'Every door opens. Behind it is a shop, an inn, a temple, a bank, a school, a bath house, a guardhouse, a villa or somebody\'s home.',
    'Everybody who lives there has a name, a trade, a house and a day. They work, eat, talk, drink and sleep. Shops shut in the evening, doors are locked at night, and people mind if you pick them.',
    'The bank lends, and sends somebody if you forget. The school teaches. The oracle\'s stone answers one question a day. After dark you will find the ruler in the hall. A ferry goes from the end of the pier.',
    'When one of the four ruins reaches a town, it takes it: the Dead Fleet in the north, the Combine in the west, the Overgrowth in the south, the Brood in the east. The streets, the sky, the people and the law all change.',
    'Each ruin has rules of its own, posted at the gate. You are told once. After that you can pay, serve, or fight your way out. If you wear that ruin\'s mark, they leave you alone.',
    'Somebody in every held town has not given in. Find them, and there is work to do in secret, then one great thing in front of everybody, and then the officer in the hall. A town that is freed becomes itself again.',
    'An older journey carries on as it was. If you were standing where there is a house now, you are moved to the street.']],
  ['Build 16.48', 'The sixteen peoples', ['Everybody is made again: you, the townspeople, travellers, raiders and ghosts. Faces are drawn now, with eyes that look about and blink and change with a mood, and no two people have the same one.',
    'All sixteen peoples are themselves again: the Axolotl with its gills, the Grael in stone and embers, the Varr with mask and horns, the Moth with its wings, and the rest. Each has a head and a body of its own, and most come in eight sets of colours.',
    'A new journey opens with a new character maker. Pick your people, begin from a ready-made face or press Surprise me, then change what you like: height, weight and build, the shape of the head, eyes, brows, nose, mouth and ears.',
    'There are 33 ways to wear your hair and 12 beards, in any colour, besides freckles, scars, war paint, years, and colour for lids and lips. Horns, tails, gills, crests and wings have their own choices.',
    'Turn the figure by dragging, and pinch or roll the wheel to come closer.', 'Any mirror lets you change how you look later on. So does the System tab.',
    'Every piece of clothing and armour fits every people and every build, hats and helmets too.', 'An older character becomes the nearest likeness. If it is not right, change it at a mirror.', 'Trees from the Vale no longer hang in the air over the Far Lands.']],
  ['Build 16.47', 'Everything has a use', ['Everything standing in the world can be used now: in the streets, in every house, out in the country and underground. Out of doors alone that is more than two thousand things.',
    'Barrels, sacks, cupboards, desks, carts and boats open. Mugs, jugs, fruit, books, rope and tools go in your pack. Sit on chairs, benches, logs and stumps, sleep in beds, put lamps out and light them again.',
    'Read signs, headstones, letters and charts. A signpost marks the places it names on your map. Look in at a window to see who is home. Shake a tree, pick flowers, search a bush.',
    'Lift what a person could lift, then carry it, set it down or throw it. It stays where you leave it. What you take is back after four days.', 'Barrels, crates, jars and chairs break under a weapon, and what was in them falls out.', 'On a phone, tap the thing itself. If it is too far off, you walk over to it first.',
    'Taking what belongs to somebody is still theft, and they may see you.', 'A gold mark shows which thing you are about to use. System has a switch for all this if you want it quieter.']],
  ['Build 16.46', 'Fighting, and what things are made of', ['Weapons swing for real now. The blade is in your hands, your arms and body move with it, and it goes where you aim: at whoever you are facing, or the way you push as you strike. Swords, daggers, axes, maces, mauls, great axes, spears, staves and bare hands each have blows of their own.',
    'A ring on the ground shows who your next blow will go to. With a foe close by, the view lifts and steps to one side so that he is not hidden behind you. Both can be switched off in the System tab.', 'On a phone you can pull the red button: pull it to the right and you strike to the right. With a bow, pulling it aims, so one thumb can draw, aim and loose.',
    'Taps are kept, so a string of taps is a string of blows. Hold for a heavy blow with any weapon. You step in to reach a foe a little too far off, and strike down at small things. A roll gets you out once a blow has landed.', 'Foes fight the same way. You can see each blow coming, and what hits you is the weapon you saw. Giants bring both fists down on you.',
    'In first person you see your own arms and what they hold.', 'Weapons sound like what they are, and like what they hit: flesh, bone, mail, wood, stone.', 'Houses, furniture and rooms are made of something now: grain in the wood, courses in the stone, plaster, thatch, tiles, iron and cloth.']],
  ['Build 16.45', 'The ground, the light and the sky', ['The ground is remade everywhere: grass, trodden earth, beaches, cracked clay, ash, forest floor and cliffs, and the paving of every town. Country roads have cart tracks with grass between them, and moss grows in the joints of old stones.',
    'Grass stands thick around you and parts at your feet, and gusts run through it in waves. Daisies, poppies, buttercups, bluebells and clover grow in drifts across the fields.', 'The light is new. The sun, the moon and every lamp throw real shadows, from trees, houses, walls, people and beasts. It is darker under eaves and branches. Clouds pass over and their shadows cross the land, and mist lies in the low ground at dawn.',
    'Every place underground has a floor of its own kind: worn flags, dark crypt stone, wet slabs with weed on them, iron plates, roots, basalt. More of the torches count, and wet stone shines back at them.', 'The Far Lands stand on the new ground as well, each country on its own: snow, sand, clay, bare rock, meadow.', 'Shadows can be switched off in the System tab. A slow machine turns them off by itself.']],
  ['Build 16.44', 'The Vale after it falls', ['If the Vale falls, each of the four endings leaves its own ruin. The singing dead: graves open in the streets, doors boarded, pale fires in stone bowls. The counting town: shafts in the paving, split walls, doors off their hinges. The ash Vale: pools of fire, soot up the walls, roofs burned through. The drowned Vale: brown water in the streets, reeds, a tide-line on every house. The market is wrecked in all four, and the street lamps are out.',
    'The places you made safe before the fall stay whole: the lamps by the shrine, the Watch\'s barricade round the square, Harron\'s stones at Little Hollin, and the ground within the sound of the Dunmere bell.', 'A house that burns is black over its windows and loses part of its roof. If Gullsend burns, its houses are shells.',
    'Remade: the glider, kites, the barrel you hide in, the throwing-stick, the archery range, hooking-posts, ferry bells, the ropewalk, cairns and graves, the throne in the Keep of Mourne, and the clock tower at Saltmarrow.',
    'The Merrow Cave has a mouth at the waterline, and you can swim in. You can reach the signal flag at Blackwater Cove from the pier. Jem Vossel\'s grave is no longer under a tent.']],
  ['Build 16.43', 'The old forts, the Keep of Mourne and Saltmarrow harbour', ['Fort Kell and Fort Grimhold are proper ruins now: coursed walls broken down towards the gap, a corner tower that has fallen in, and a keep in the middle with the garrison\'s banners still hanging by the door.',
    'The Keep of Mourne is rebuilt from the ground up. Black walls with skulls set in them, a horned skull over the gate, green light behind the windows, and the great tower standing over it all. You can make it out from far off at sea, by day and by night.', 'At Saltmarrow the quay has a stone face with ladders, mooring rings and fenders. The dock cranes carry a load in slings, shore pines stand in stone tubs, the bunting hangs from painted masts, and there are flower pots on the terraces.',
    'The landing on the Isle of Mourne runs out into the water. It used to lie buried in the hillside.', 'Balanced boulders and powder kegs are remade. A boulder rolls about its own middle now, and leaves behind the stones it stood on.']],
  ['Build 16.42', 'Ships, the coast and the landmarks of the Vale', ['Every ship on the Salt Coast is a proper model: planked hulls, gun ports, rigging, a wheel, stern lanterns. Canvas is furled at the quay and set at sea. When you take the warship out you stand at her wheel, with her whole length ahead of you.',
    'The Gullwatch Light, the watchtower at Cragwick, the flags of Blackwater Cove, and the shell houses and coral at Shellhome are remade.', 'In the Vale: the Hollow Oak, the mouth of the old mine, the Ossuary, the Folly, the dock, the bridge to Little Hollin, the raiders\' stakes, the Beast-Graves, the Varr, Grael and Sallow camps, the post boxes, the buoys and the stingers\' nests.',
    'In the far towns: the wind engine, sign arches, street lamps and boardwalks of Ironwater, the pump at Dustwell, the avenue, pools, braziers and standards at Itzala, the gate at the Landing, the chimneys and fire channels of Cragholm, and the beacon at Last Ember.', 'Halwick\'s east gate carries a fir tree now, and the waystones carry a star and a winding road.']],
  ['Build 16.41', 'Walls, gates and great works', ['Halwick and Saltmarrow stand behind proper town walls: coursed stone, battlements, buttresses, arrow slits that are lit after dark, and gate towers under shingled roofs. The North Gate is rebuilt to match, and so are the timber gates that shut the passes.',
    'The timber gate below the North Gate now opens when the Warden opens the way. It used to stay shut, and you had to squeeze round the end of it.', 'In the canyon: the lift heads, the water tower, Deepcut\'s chained gate, Red Mesa\'s stakes and flag, the cave homes of the Hollow, and what lies in the crater. In the Cinderlands: the Ash Circle, the heart of Cragholm, the ring of wagons at Last Ember, the door and chain of Deepforge, and the Titan\'s Seat.',
    'In the jungle: the Landing, the Thorn Stockade, the temple at Itzala, the Moon Temple, the altar in the Ape Ruins, the Sun Shrine and the Sunken Throne. You can walk up on to the floor of the Moon Temple.', 'The Way On, in each of the four lands, is a standing arch now. Light turns in it once the way is open.', 'High Priestess Ixmel, Warden Kaya, Ness Tarry and the two Thorn Sisters no longer stand inside a wall, and the lamp posts at Saltmarrow are out of the gateways.']],
  ['Build 16.40', 'Trees, stones, fields and landmarks', ['Every tree, bush, rock and plant of the four lands is a proper model now: oaks, pines, birches, willows, apple trees, dead trees, palms, jungle trees with their creepers, wind-bent shore pines, cactus, ferns, reeds, heather, boulders, sea rocks, red rock, basalt and the standing stones. Leaves stir in the wind, and when a tree is felled it is that tree that falls.',
    'When leaves come between you and the view, they open. You can always see yourself in a wood.', 'Everything that can be picked or mined is remade: flowers, berries, roots, mushrooms, thistle, moss, reeds, wheat and the ore in the rock.', 'The farms have standing wheat, turnips in their rows, dug furrows and haycocks. The grass is finer, and the wild flowers have petals.',
    'The landmarks of seventeen towns are remade, from the square at Halwick to Deepforge. Crows, sparrows and ducks are remade too.', 'The low graphics setting on a computer now draws the lighter models, as a phone does.']],
  ['Build 16.39', 'The towns of the Far Lands', ['Each of the 24 Far Lands has a house of its own now: log halls under snow, upturned hulls, stilt houses, felt tents, domes, mud-brick, stepped stone, tiled eaves, crypts, brass drums, mushroom caps, tree houses, honeycomb and more. Their windows light up at night.',
    'A great landmark stands in the middle of every far town, a different one in each land. You can see it from a long way off.', 'Far towns have street lamps that light the ground after dark, goods by the house walls, seats round the square, and trees between the houses. The trees, cactus, giant mushrooms, crystals, ice and old gears out in the country are remade.',
    'Also remade: the founding stone and the society hall, the travel posts, the camps, the doors of the deep places, everything a secret can lead you to, what each ravage leaves behind, and the Makers\' Ground.', 'Fire, lava, crystals and runes on furniture and in the streets now shine by day as well as by night.']],
  ['Build 16.38', 'Furniture, streets and the places underground', ['Beds, tables, bookcases, chests, barrels, crates, forges, wells, market stalls, carts, lamps, fences, gravestones, tents, boats and the rest are proper models now, about a hundred and sixty of them. Chests, cupboards and drawers open as they did.',
    'Every place underground is built of cut stone, with footings, piers, arches and torches in iron brackets, and is dressed for what it is: banners and chains, burial shelves and coffins, roots and vines, nets and coral, glowing cracks, pipes and gears, pit props and ore.', 'Gates, locked doors, levers, stairs, braziers and traps are modelled too, and the bone walls of the Ossuary are bone.',
    'Underground, the gap that opens when a wall stands between you and the view now clears the tops of stones as well.', 'The Undercroft of Fort Kell had no way through from its own entrance. It does now, so Captain Kell\'s tomb can be reached.']],
  ['Build 16.37', 'Beasts, monsters and machines', ['Every animal is a proper model now, with a coat, a face and a skeleton under it: wolves, dogs, foxes, cats, boars, pigs, deer, stags, sheep, cows, horses, ponies, bears, rabbits, rats, hens and crows. They walk, trot and gallop with their feet on the ground, graze, look about them, and bite, gore, swipe or kick in their own way.',
    'Horses you can ride wear a saddle, a blanket and a bridle, and you sit properly in the saddle. Thursday carries the post in two satchels.',
    'The dead look dead. Skeletons have ribs, jaws and teeth. The risen and the drowned are what is left of somebody. A wraith is a shroud with nobody in it, and ghosts are the people they were.', 'The makers\' machines are machines at last: the Rust-Walkers, the Engine-Warden, the Hollow Shells, the Tally-Keepers, the Auditor and the Counting Engine each have a body of their own. So do the Woken Stone and Mister Tatters.',
    'Spiders, crabs, stingers, walking trees and fire spirits are remade. The Dust Scorpion, the Great Ape, the Jaguar, the Magma Crawler and the Lava Hydra no longer borrow another animal\'s shape, and the Many-Headed Titan has the heads.', 'All 72 creatures of the Far Lands are modelled, three to a land, and every master wears its crown.']],
  ['Build 16.36', 'Every spell and every blow', ['All 258 spells now have an effect of their own. 182 of them had none. Alteration, Conjuration, Druidry, Necromancy, Lamplight, Illusion, Mysticism and Binding each have their sign on the ground, and summonings, bolts, drains, curses and wards look like what they do.',
    'People show what a blow did to them. A shield takes it and shoves back. A broken guard is beaten wide. Someone staggered reels for as long as he is open to you, then gets ready again.', 'Bandits, guards and the dead now swing with the same motions you do. Staves and bare hands have a full set of their own, and a bow drawn right back is let go properly.',
    'Blades leave a trail: white for yours, reddish for theirs. A cut, a heavy blow, a parry, a broken guard and a hammer on the ground each leave a different mark. You can turn both off in the System tab.']],
  ['Build 16.35', 'Everything has its own look', ['Every item in the game now has its own picture. You will see them in your pack, in shops, at the bench, in chests and on your quick slots.', 'Anything you drop, find lying about or see in an open chest is now a proper model: 406 new ones, from herbs, ores and gems to keys, tools, letters, instruments and books. Spellbooks and scrolls show the school they belong to.',
    'Clothes and armour you put down lie on the ground as themselves.', 'Dropping a Cure Disease no longer causes an error.']],
  ['Build 16.34', 'Armour, robes and cloaks', ['There are 228 new pieces to wear, each with its own model: plate, mail, leather, robes, cloaks, helms, hats, gloves, leggings and boots. They fit all sixteen peoples, from goblins to trollkin.', 'Cloaks have their own place in your pack and go on over anything. Mail, scale and brigandine are now medium armour, which uses and teaches Heavy and Light together.',
    'Each of the 24 Far Lands dresses its own way. The people there wear it, the sellers have it, and settling a land can win you a piece. Nearer home, see Hetta, Bram, Tobin and Nan in Halwick, Tamsin and Gorm in Saltmarrow, and Hix in Ironwater.', 'Townsfolk are dressed for what they do, and raiders no longer all match. Foes sometimes drop what they had on.', 'A new character can choose from fourteen outfits, under Clothing. To see your outfit over your armour later, switch on Your own clothes in the System tab.']],
  ['Build 16.33', 'The armouries of the Far Lands', ['There are 191 new weapon and shield models. Every metal, from rusty to Lampwrought, now has its own shape for each kind of weapon, and all 14 spell staves look like what they do.', '138 of them are new things to find. Each of the 24 Far Lands makes arms its own way: someone on the square sells them, the thing troubling the land carries one, and whoever rules it gives you one when you settle it.',
    'Nearer home, Hetta in Halwick, Gorm in Saltmarrow, Brann in Ironwater and Oro in the south each have a few for sale. Good chests sometimes hold one.', 'Broad-headed peoples no longer hold a maul through their own ear.']],
  ['Build 16.32', 'A full larder and heavier blows', ['Axes, maces and mauls have their own swings: chops, slams, uppercuts, wide sweeps, and a charged and a running attack for each.', 'Every food and drink has its own model when you drop it or find it lying about, from Dunmere Pike Pie to the Ghost Loaf. Odda has fresh pears and oranges beside the apples.', 'New hoe, broom, fishing rod, torch and lantern. Lanterns hang from the hand and torches stand upright.', 'Gilt Shield-Bearers raise the shield as they close and show their attacks sooner. Watch for the overhead.']],
  ['Build 16.31', 'New weapons, shields and food', ['Every sword, dagger, axe, mace, maul, spear, bow, staff and shield has a new model, and each metal keeps its own colours. The pickaxe and shovel are new too.', 'Seventeen named pieces now have a look of their own, from Kell’s Oath and Stroud’s Cutlass to Pip’s Wooden Sword and Clatter’s Shell.', 'Apples, bread, buns, cheese, turnips, jam, stew, chowder and beans have been remade. Odda’s apple crate is a good place to look.']],
  ['Build 16.30', 'From the Shrine Road to Gullsend', ['Ask Wenlock who learned the lamps. If he promises to teach Tam, they need a later working day together in the Vale.', 'After the north escape, Rose can help even if Dapple never sent you. Gullsend remembers defeated raiders when you leave or reload.', 'Finishing the Choir starts its countdown that day. Waiting in an Ossuary deep now preserves the guardian at the stairs.']],
  ['Build 16.29', 'The Shrine Road', ['Track When the Lanterns Go Out in your journal. As you relight each road lamp, the marker now points to a lamp that is still dark.']],
  ['Build 16.28', 'Everyday goods and regional character art', ['All eight apples at Odda’s are ordinary stock. Speak to Harry Bell to begin Follow the Baskets.', 'Look for new work clothes, shaped produce and prepared food. Far Lands characters carry their traits through calamities, and spear and sword grips have been revised.']],
  ["Build 16.27", "Characters in play", ["Headwear now fits the sculpted head on all sixteen visual ancestries. Mounts, stools, chairs and benches use the character’s seated height.", "The conversation camera frames the speaker’s face and checks whether the player’s headgear, crest or wings block the view."]],
  ["Build 16.26", "Follow the baskets", ["Ask what happened to the missing apples in Halwick. Talk to the people who handled the baskets and compare their accounts before telling Harry what you found."]],
  ['Build 16.24', 'Character creation and new conversations', [
    'Choose from sixteen visual ancestries. Customize your face, eyes, markings and clothes. Far Lands travellers use the same features and carry them into their calamity forms.',
    'Listen with Wick at the old graves, ask Harron about his notes, or follow Rose’s letter to Saltmarrow. The Admiral will wait for your answer and recognizes a Gullwatch Light you lit early.'
  ]],
  ['Build 16.23', 'Windows, market rounds and the Vale clock', [
    'On touch, tap Aim, then tap an object to select it. Tap the action prompt to use it or Inspect to look closer. Nearby detailed models are available on Low sharpness with HD models enabled.',
    'Dunstan now walks between his fruit, fish and spice stalls without disappearing during a shift change.',
    'Finishing a major Vale storyline now preserves its full seven-day countdown even late in a run.'
  ]],
  ['Build 16.22', 'Fish, spices and orchard fruit', [
    'Find Dunstan at the northeast apple stall from 8 to noon, northwest fish stall from noon to 3 and southeast spice stall from 3 to 6. Hold Z and press E to buy a piece of stock. Sneaking makes it theft.'
  ]],
  ['Build 16.21', 'Kitchen gardens', [
    'Pick the yellow Sunwort and red Hollinberries below the side windows. Each grows back after three days.'
  ]],
  ['Build 16.20', 'Window shutters', [
    'With HD models enabled, try the side windows at Odda’s shop and the cottages in Little Hollin. Hold Z to aim, then press E to open or close the shutters. Your save remembers each window.'
  ]],
  ['Build 16.19', 'The Saltmarrow market', [
    'Hold Z and aim at an apple at the fruit stall northeast of Saltmarrow’s square. Press E to buy when Dunstan is there. Sneaking makes it theft.',
    'Try Z and E on a cupboard or drawers. Point at a stack to take it, the frame to browse, or a moving panel to close. Owners can walk over to put misplaced goods back.',
    'Turn the ledgers over in Halwick’s Registrar’s Office. Your journal keeps both clues. Try the locked desk with Z and E.',
    'Explore 27 newly modelled interiors across the northern coast. Look for new harbour details, forts, boats and islands outside.'
  ]],
  ['Build 16.18', 'What people notice', [
    'Hold Z to point at objects in modelled Vale interiors. I examines, E uses. Try the sacks at the mill, the altar at the temple or the workbenches at Hobb’s.',
    'Take a close look at the soldier’s tag in Little Hollin. Turn it over and zoom in before you pick it up. Check your journal afterward.',
    'Drag table settings and shop apples with Z and the left mouse button. Point at a moved item and press R while holding Z to put it back. Keep the original spot clear.',
    'An owner who sees you move something can ask for it back. Nearby owners can tidy up later. Steal in front of them and they may remember it when you speak.',
    'Each hinged chest now opens and closes independently. Aim at the body to browse everything inside or at the lid to close it.',
  ]],
  ['Build 16.17', 'A closer look', [
    'With modelled interiors on, hold Z and point at an apple at Odda’s or a target in Little Hollin. Press I to examine it. Drag to turn it over, scroll to zoom and press Escape to return.',
    'Looking leaves goods where they are. Open a chest before examining individual items inside.',
    'Closed chests release their temporary displays. Loading a save checks furniture ownership and keeps item identities intact.',
  ]],
  ['Build 16.16', 'Inside the Vale', [
    'Visit Little Hollin, the farms and Haskett’s Mill. Look for new details at the graveyard, shrine, tower and cottages.',
    'With modelled art enabled, hold Z and point. At Odda’s, E buys a red apple or steals it while sneaking. Drag with the left mouse button and turn the wheel to rotate. Release on green to place.',
    'Try the table settings in Little Hollin. After buying the Widow’s Cottage you can move both chairs and the table. Objects on top travel with it.',
    'Hold Z and press E on an unlocked Little Hollin chest. Aim at an item to take it, the chest body to browse all contents, or the lid to close it. Ordinary interaction still opens the inventory directly.',
  ]],
  ['Build 16.15', 'Weaver House and Wallside House', [
    'Follow the double diamonds on the weaving outside Weaver House to find the matching tapestry inside. At Wallside, look for the blue bench and the flowers by the door. Inside, two wood inlays show the valley at sunset.',
  ]],
  ['Build 16.14', 'Three more homes in Halwick', [
    'Look for clipped shrubs outside Mott’s House, twin lamp stands at Old Wenlock’s, and lengths of freshly dyed cloth at Dyer House. Mott’s strongbox now sits beside the barrel. Wenlock’s bookshelf stands to the right of the hearth.',
  ]],
  ['Build 16.13', 'At home in Halwick', [
    'Find the cat among the pots at Tallow House, a game under the awning at Holloway’s Rooms, and a little sailboat outside Marsh House. Each home has a new interior, too.',
  ]],
  ['Build 16.12', 'At work in Halwick', [
    'Look for sealed letters behind the guild clerks, belts and dye samples at Bram’s, and a clock with a repair ticket at Hobb’s Workshop. The tanning rack now stands clear of Bram’s bed.',
  ]],
  ['Build 16.11', 'Music for the Far Lands', [
    'Every kind of far land now has its own piece, each built on the Call in its own way, with a quieter version for the night.',
    'Listen for a harvest dance in the Golden Shires, harp and sunken bells in the Drowned Isles, a lonely harmonica in the Canyon Frontier, clockwork in the Machine Wastes and a street band in the Thousand Markets.',
    'Further out: log drums in the Deep Jungle, fiddle and drums in a driving seven in the Fire Lands, horn calls echoing in the High Peaks, a giant\'s tread with a small whistle answering in Giant Country, and a ghostly waltz in the Dead Marches.',
    'The Makers\' ground has music of its own, with the Call on horns as on the title screen.'
  ]],
  ['Build 16.10', 'Three doors in Halwick', [
    'Follow the route pins on the Watch-House wall, walk the red aisle beneath the rose window at the Temple of the Four, and visit the brass-trimmed counters at Mott & Nephew.',
    'The evidence chest now stands beside the bunks. The alms box sits clear of the nearest statue.',
  ]],
  ['Build 16.9', 'Coalhand’s Smithy', [
    'In Halwick, look for the wheel and hanging order tags behind the anvil. Hetta’s chest now stands against the east wall, clear of her bed. Find her working outside during the day.',
  ]],
  ['Build 16.8', 'Odda’s General Goods', [
    'In Halwick, look for the brass scales and bins of fruit on Odda’s counter. Cloth, pottery and drying herbs line the back wall. Two containers have moved clear of her bed.',
  ]],
  ['Build 16.7', 'The streets of Halwick', [
    'Look for the clock at Hobb’s Workshop and the produce stalls at Odda’s. Nine Halwick storefronts have new details, and lanterns light the street after dark.',
    'Step inside The Wrong Cat to see the new bar, curtained beds and hearth. One table has moved to give the first bed more room.',
  ]],
  ['Build 16.6', 'The soundtrack', [
    'Wayfarer has music. Every land has its own piece, and all of them grow from one short tune, the Call: up, up again, and a step down. You hear it first on the title screen as a horn call. Listen for it in every land.',
    'The Vale is a jig for whistle and fiddle. The Salt Coast is a sea song for accordion, low whistle and the men of the docks. The Thornwild has marimba, log drums and pan pipes. The Red Reach is a tune whistled over a galloping guitar. The Cinderlands have war drums, horns and a chant.',
    'Each land has a quieter night version, and indoors you hear it softly. If the Vale falls, it has a lament of its own.',
    'Dungeons and caves have slow music in the style of the land above them. Fights have battle music, with a short fanfare when you win. Finishing a quest and rising a level have fanfares too.',
    'On a boat you hear the sea music and three shanties in turn.',
    'The music comes and goes, like weather: a piece plays, then there is quiet for a minute or three. The Far Lands use the music of the land they are most like until their own pieces are done.',
    'Settings: Music volume, under Music. All of it is made here in code, with no recorded instruments.'
  ]],
  ['Build 16.5', 'A morning in Saltmarrow', [
    'Look for the citrus stall outside the Admiralty, the bells at the Chapel of the Tides and the letter waiting under the roses. Fourteen Saltmarrow streets and doorways have new details.',
    'Open System, then Character gallery, to see the Quay Courier. Human travellers with modelled people can also turn on Quay Courier in System. Switch it off to return to your usual appearance.',
    'The town uses simpler details in the distance. The Buildings setting still lets you return to the drawn town.'
  ]],
  ['Build 16.4', 'Spells glow.', [
    'The art chat\'s spell light now glows in the game as it does in its reels: every piece has a soft halo and a bright shell, moving pieces leave afterglow behind them, and the ground under you lights up in the spell\'s colour while it plays.',
    'Settings: Spell glow, on or off. Off is lighter on an old phone.' ]],
  ['Build 16.3', 'Swings and spells, animated.', [
    'Sword, spear, dagger and two-handed sword now move as the art chat animated them: every regular swing, the finisher, the charged move and the sprint attack. Each lands on the same beat as before, so timing, reach and damage are unchanged.',
    'Every spell has a casting motion from the art chat (snap, sweep, gather, heave, crown, flick, clasp, siphon, quake, heart, seal, douse, mantle, gust, gale, pulse, stamp, lift, tempest), chosen by the spell. The bow\'s release is animated too.',
    '76 spells now show the art chat\'s own spell light when cast: fire, frost, storm, stone, water, wind and the rest. Bolts gather and leave the hand; the game\'s bolt still carries them to the target.',
    'Settings: Fighting and casting, animated or classic.',
    'Fixed: Raise the Host named itself "3" in the spellbook.' ]],
  ['Build 16.2', 'Everyone as the art chat made them.', [
    'The people of Wayfarer are now modelled in the art chat\'s style. Humans are built from a new kit made from the art chat\'s Courier: five hairstyles, two beards, four hats (cap, hood, straw, helm), a dress, a robe and an apron, chosen and coloured from who each person is.',
    'Every Varr, Grael and Sallow you meet is now the modelled figure from the Character Gallery, moving the way people in Wayfarer move: walking, running, working, fighting, holding their tools and weapons. The Varr keep their six kinds of horns, and their tails and ears move. The Sallow\'s veils trail behind them.',
    'Grael and Sallow take their skin and clothes from who they are, so no two are quite alike. The Varr wear the art chat\'s twelve coats as painted.',
    'Settings: People, modelled or drawn. Faces no longer change expression on modelled people yet; they still blink.' ]],
  ['Build 16.1', 'The Character Gallery.', [
    'Settings: Character gallery. All sixteen peoples from the art chat, moving: Human, Varr, Grael and Sallow (already in the game) and twelve more who are not (Deepforge dwarves, Shellhome merfolk, axolotl, quetzal, troll kin, treant, goblin, kobold, bee, mushroom, moth and clockwork folk). Each walks, runs, waves and has a move of its own. Drag to turn them.',
    'Looking only: none of them is in play yet, and the people you meet are drawn as before.' ]],
  ['Build 16.0', 'Answers for the words Rod marked.', [
    'Anyone in Halwick can now tell you about the Four, each in their own way, as well as the Tuskwood, the south and the old kings who built the Kingsroad.',
    '"I can tell you where it is" now asks the way to the place they just named, and the Salt Cellar in Saltmarrow is no longer treated as a secret like the cellars under the Wrong Cat.',
    'A word highlighted with a capital (the Four) no longer turns every "four" in conversation into a question.' ]],
  ['Build 15.9', 'The talk log can go straight to Claude.', [
    'Talk log: Send to Claude. Paste a key once on each device and your talk log goes to a private repository on your GitHub, where Claude can read it whenever you say "check the log". It sends every two minutes, when you mark a line or highlight words, and when you put the game away.' ]],
  ['Build 15.8', 'Four storylines of equal weight, and an art colour slider.', [
    'Gharro and the Folly, Harron and the hum, and Dunmere and the river now run as deep as the Choir. Each has a fourth quest: The Hill\'s Weight (shore up the ground under Halwick), Who Holds the Door (Harron\'s ward-book) and The Flood Mark (warn the low houses and choose who keeps the watch on Dunmere).',
    'Under each line there are now twenty-five things that can quietly give way: people, promises, timber, bells and ledgers. What gave way decides how the line ends, and how the Vale falls. Listen to the town\'s talk; it never says outright.',
    'When enough has gone wrong, the trouble comes closer at night: rats out of the workings by the Folly, fire spirits round Harron\'s crag, the drowned on the shore of Dunmere.',
    'Settings: an Art colour slider, from Bright (matches the rest of the world) to Deep (the art as it was made, darker and richer).',
    'Talk: "the Salt Coast" in someone\'s answer is now a place you can ask about. It used to take you to Brina Salt.' ]],
  ['Build 15.7', 'The Vale does not wait.', [
    'The Vale does not wait for you for ever. If none of its troubles has been seen to its end in time, the worst of them comes anyway, and you get out by whichever road you know best.' ]],
  ['Build 15.6', 'The Vale\'s story points the way, and more yards.', [
    'A new main quest, The Vale\'s Troubles, opens after your first night. It names the four troubles (the singing graves, Gharro\'s tower, the hermit\'s humming floor and the drowned chapel in Dunmere) and marks the nearest one you have not taken up.',
    'When the Vale falls and you get out, the first quest of the land you reach is the one you follow.',
    'Thirty-six more home yards from the art chat, in Bramblemoor, Cragwick, Deepforge, Dustwell, Ironwater, Itzala, Last Ember, the Moon Temple, Red Mesa, Shellhome, the Hollow and the Landing.' ]],
  ['Build 15.5', 'Rod\'s answers: climbing anything, both hands, beasts, the College.', [
    'Climbing: jump at any wall to take hold of it, hold forward to climb, and go over the top and down the other side. Climbing skill makes you faster and cheaper on stamina; when your stamina runs out, you fall.',
    'Both Hands has its own button (the small double spark, or H). Press it, then cast, with no shield and no two-handed weapon.',
    'A perk point for every twenty-five skills you raise, as well as the one each level brings.',
    'Persuade is on the main row when you talk to someone.',
    'With Tongues at ten or more you can speak to beasts: calm them, tell them to go, or ask what they have seen.',
    'Harron keeps only the Vale\'s house of the Ashlar College. His apprentice, Edda Fenwick, sits in the tower, and if Harron is lost she keeps the College going in his place.',
    'The modelled buildings and yards from the art handoff, the coast\'s new yards, places told in local voices, and a key word for everyone.' ]],
  ['Build 15.3', 'The world: sickness, curses, guild rank, and what each house teaches.', [
    'Diseases: rats, the drowned, the dead, wolves and fire-things can make you sick. Grave Cough, Rat Fever, Bog Rot, Wolf Shakes and Ashlung each cost you something until cured. Sister Maren cures them for thirty coin; Cure Disease potions (Maren, Odda) do it too.',
    'Three curses. Undeath, from Orvane the Gravelord and the great dead: strong and sharp-eyed at night, unmending in the sun, and the living keep away. The Beast Curse, from the great beasts at night: fast and fierce after dark, and frightening. Godling Taint, from the godlings of the south: stronger, cheaper magic and less of you to hurt. Sister Maren, Granny Wenlow and Harron can lift them, for a price and something they need.',
    'Guild rank now needs skill as well as work: the second rank needs 25 in one of the house\'s skills, the third 40, the fourth 60. The house tells you when the work is there and you are not.',
    'Every house teaches its own: at the second rank a perk of the house, at the third its spells or its way of fighting. Examples: Watch Drill, Temple Rites and the Litany, the Lamp-keeper\'s Eye, the Hand\'s Prices, the Choir\'s Hymn and the Mother\'s Gift, Cellar Hands, the Quiet Blade and the Book\'s Poisons, Circle Study, and Company Drill.',
    'Skills shows what is wrong with you and what your houses have taught you.',
  ]],
  ['Build 15.2', 'Survival and talk, part three: persuasion.', [
    'Flatter and the twenty-coin bribe are now one button in talk: Persuade. It shows how the person feels about you and how far they trust you.',
    'Five ways in, each once a day per person: Admire them (works on people already in a good mood), Reason with them (works on people who trust you), Intimidate them (your level and strength; costs trust even when it works, and the Watch report it), Tell them what they want to hear (a lie: if they notice, they trust you less for a week), and Bribe them (always works; dearer with people who dislike you or have money).',
    'Speech now makes people warm to you sooner, and makes your lies harder to see through.',
  ]],
  ['Build 15.1', 'Survival and talk, part two: picking a lock, our own way.', [
    'Inside every lock is a row of pins, one more for each grade: three in a Novice lock, seven in a Master lock. Each bobs on its own spring.',
    'Tap (or Space, E, or the Set button) as the moving pin\'s top crosses the gold line. Too early or too late strains the pick; too much strain snaps it and the last pin drops.',
    'Lockpicking widens the line and slows the springs. Its perks light the line as a pin crosses it, halve breakage, and in the end mean picks never break.',
  ]],
  ['Build 15.0', 'Survival and talk, part one: seven new skills.', [
    'Mercantile: prices are its now, not Speech\'s. It rises when you trade. Perks: better prices, selling stolen goods to any merchant, a tenth more when you sell, and never paying far over the odds.',
    'Tongues: the Varr tongue, Grael stone-speech, Sallow hand-sign and the noises beasts make. Varr, Grael and Sallow warm to you; at higher ranks beasts, and then the dead, weaker than you leave you be.',
    'Climbing: push into a cliff and you go up it, slowly, for stamina. Higher skill climbs higher faces for less.',
    'Swimming: swim faster as it rises. Press sneak while swimming to dive; hold your breath (a bar shows it) and search the bottom for pearls, coin and lost things.',
    'Riding (your mount is faster) and Boating (the boat turns and sails better) rise as you use them. Hunting rises when you kill wild beasts: more meat and hide, harder blows against beasts, and beasts that notice you later.',
  ]],
  ['Build 14.9', 'Crafting, part three: poisons for blades and arrows, marks on fine gear, and thirst.', [
    'A poison now coats your weapon for several blows (more as Alchemy rises). With a bow in hand it coats your next arrows instead.',
    'New poisons to brew or buy: Wither (weakness), Numbwort (slow), Manabane (drains mana), Exhaustion (drains stamina) and Deathcap.',
    'Every unique weapon, armour piece and piece of jewellery has an effect of its own, and so does anything Superb or Masterwork: weapons burn, drink, bite the dead, stagger or swing quicker; armour adds health, stamina, mana, or a resistance.',
    'Hardy now has thirst. Drink from a waterskin (Odda sells them; it fills when you stand in water or by a well), or have ale, milk, soup or stew. Thirsty saps stamina; parched stops health mending.',
  ]],
  ['Build 14.8', 'Crafting, part two: build your own home.', [
    'On your field above the mill road, read the board to build each part yourself: the house, the kitchen, the workshop, the stall and the garden. It takes planks, nails, iron, and furniture you make, and some hours of work. Old Hobb will still build for coin.',
    'Furnish the house with what you make at a carpenter\'s bench: a bookshelf, a weapon rack, a strongbox, a loom (tailoring at home) and a workbench (every craft but cooking and alchemy).',
    'Carpentry decides what you can raise; its last perk halves the materials.',
  ]],
  ['Build 14.7', 'Crafting, part one: Enchanting, and four new crafts.', [
    'Runecraft is now Enchanting: cutting runes and binding spells into gear are one skill.',
    'Four new crafts, each a skill with its own perk tree: Fletching (arrows and bows), Tailoring (cloth, robes, padded coats, bowstrings), Carpentry (planks, shafts, staves, shields, furniture) and Jewelry (rings and amulets, set with gems).',
    'Each bench offers its sister crafts as tabs: the anvil does Smithing, Jewelry and Carpentry; the tanning rack does Leatherwork, Tailoring and Fletching.',
    'New materials: fleece, yarn, silk, dye, pine resin, planks, arrow shafts, nails, copper and gold ingots, and amber, jade, sapphire, ruby and diamond. Odda, Hetta, Brann, Old Hobb and Ama sell them; chests and vaults hold the rarer ones.',
    'New things to make include steel and kilnsteel arrows, the Oak Tower Shield, the Scholar\'s Robe and Silk Robe, the Padded Gambeson, and eight gem rings and amulets.',
  ]],
  ['Build 14.6', 'Combat, part four: foes use what you use.', [
    'Casters draw on the same spellbook you do, in their own element, up to the rank their level allows. A level 10 wraith throws Ice Spear and Ice Storm as well as Frost.',
    'Stronger casters mend themselves when badly hurt, and ward themselves against their own element once a fight.',
    'Fighters take the same perks you can: past level 4 a fifth more harm, past 8 a third more on heavy blows, past 12 armour that turns more. Past level 6, many cast Oakflesh, Stoneflesh or Ironflesh on themselves once a fight.',
  ]],
  ['Build 14.5', 'Combat, part three: every weapon tree has moves.', [
    'Blade: Flurry (three quick cuts in one blow) and Lunging Cut (the power attack becomes a long staggering lunge).',
    'Axe: Whirling Axe (the power attack spins) and Cleave (the last blow of the chain splits the ground). Mace: Ground Breaker and Crushing Chain.',
    'Spear: Running Thrust (a sprinting blow) and Leg Sweep. Unarmed: Haymaker and Flurry of Fists. Archery: Quick Nock (draw a quarter faster) and Twin Arrows (a full draw looses two).',
  ]],
  ['Build 14.4', 'Combat, part two: a weapon in each hand.', [
    'Any one-handed weapon can go in the off hand: select it in the Pack and press Off hand. Light blows alternate hands; a power attack swings both.',
    'The off hand strikes a little softer until you take the Dual perk in that weapon\'s tree (Blade, Axe, Mace, Spear).',
    'At the top of the Block tree, two strength perks: Bulwark Arms (Strength 70) lets a shield go with a two-handed weapon, and Titan\'s Grip (Strength 80) lets a two-handed weapon go in each hand.',
  ]],
  ['Build 14.3', 'Combat, part one: Unarmed, Unarmored, Armorer; what heavy armour costs; light and sound.', [
    'Unarmed is its own skill: fists, elbows and knees. Its perks make punches hit harder, stagger, pass armour and knock foes flat.',
    'Unarmored is its own skill: every piece of you with nothing on turns blows, more as the skill rises. Its perks add speed, a chance to slip blows, and cheaper spells, all with no armour on.',
    'Armorer is its own skill: whetstones and armour kits mend more as it rises, and its perks make gear wear slower.',
    'Heavy armour now costs you: each heavy piece makes you a little slower, louder when you sneak, quicker to tire, and every spell a little dearer. The Heavy Armor skill takes half of that away by 100.',
    'The sneak eye shows two meters: how lit you are, and how much noise you make.',
  ]],
  ['Build 14.2', 'Character, part three: strengths and weaknesses, your own calling, and Legendary skills.', [
    'Your people, how you grew up (the first life choice on the last page of a new journey) and your calling each give you one strength and one weakness. They are shown when you choose, and under Skills.',
    'Your own way (the custom calling), Daggerfall style: choose five major skills (they start at 25) and five minor skills (they start at 15 and rise a quarter faster), two favoured attributes (ten higher), and strengths paid for with weaknesses.',
    'Strengths include Fast learner, Tough, Gifted, Tireless, Early training (two more perk points), Fleet, Thrifty caster, Trader and Hardy. Weaknesses include Slow learner, Frail, Dull to magic, Short of breath, Heavy-footed, Bad with money, Burns easily and Weak arm.',
    'Legendary: a skill at 100 can be made Legendary from its perk tree. It goes back to 15, every perk you took in it is given back to spend again, and raising it counts toward levels again.',
  ]],
  ['Build 14.1', 'Character, part two: a perk tree for every skill.', [
    'Every skill now has a perk tree, not only magic. The four perks each skill used to give for free at 25, 50, 75 and 100 are now taken with perk points, in order.',
    'Each tree also has two perks of its own. Weapon skills: a fifth more harm, then a third more on power attacks. Armour and Block: armour that turns more. Crafts and thieving: the skill rises a quarter faster, and better prices or a standing effect. Athletics: more stamina and more to carry.',
    'You still get one perk point each level, and two at the start.',
  ]],
  ['Build 14.0', 'Character, part one: eight attributes, and levelling at once.', [
    'Speed joins the seven attributes: it makes you faster on foot. Varr start with ten more, Grael with ten less.',
    'You rise a level the moment you have learned enough. There is no need to sleep on it. The card waits until you are out of a fight and out of talk.',
    'At each level, choose three attributes. Each one rises by five.',
  ]],
  ['Build 13.9', 'The Ashlar College, and real spellmaking.', [
    'Harron\'s tower takes students now as the Ashlar College. Ask Harron about "The College". You need one school of magic at 25, or Intelligence 50.',
    'Students can make spells at Harron\'s table. Choose how the spell is cast: on yourself, by touch, as a bolt, or in a burst around you.',
    'Then add up to three effects you already know from your own spells, each with its strength and how long it lasts, and choose how wide it lands.',
    'The table shows the mana the spell will cost, the rank it needs, and the fee. Students pay half. You can name the spell.',
    'This replaces Harron\'s old way of making a spell stronger for a fee.',
  ]],
  ['Build 13.8', 'The elements meet; the Sallow and the art; the Quiet Circle.', [
    'Oil burns: fire on an oiled foe does double harm and sets it burning. A spark of storm lights oil too.',
    'Water puts out burning. Wet things freeze faster and carry storm to those near them, as standing in water or rain already did.',
    'Fire on something wet, frozen or chilled makes steam, which blinds everyone close for a few seconds. Frost on something burning does the same.',
    'Magic that strikes something wet with earth or stone leaves it stuck in mud, slowed.',
    'New spells: Naphtha Bolt and Flash Freeze (Blasting); Douse, Oil Slick, Mudslide and Steam Burst (Shaping).',
    'The Sallow and the art: Sallow pay a fifth less for Necromancy and for forbidden summons. Those spells hit a fifth harder for them, the raised last half again as long, and every Sallow resists shadow by a quarter.',
    'The Quiet Circle: a secret society of necromancers, apart from the Pale Choir. Brother Ansel will speak for you once you have Necromancy 15, or at once if you are Sallow.',
    'The Circle has five ranks: Initiate, Gravewright, Bonecaller, Deathspeaker and Master of the Circle. Each rank needs both jobs done for the Circle and Necromancy skill, and each gives its own tomes and one more perk point.',
  ]],
  ['Build 13.7', 'Scrolls, staves and spell tomes.', [
    'Every spell has a scroll. Read one aloud to cast its spell once, free.',
    'Each scroll you read aloud also counts toward learning its spell. A Novice spell takes 2 readings and a Master spell 6; with Intelligence of 60 or more, each reading counts double.',
    'Every spell has a tome. Reading a tome teaches you the spell at once. Tomes of forbidden magic are a crime to own.',
    'Fourteen staves: Embers, Rime, Sparks, Lightning, the Ice Spear, Fireballs, Chain Lightning, Thornwood, Lantern, the Sun, Grave, the Pack, Bone and Mending. Strike with a staff to cast its spell from a charge. It gets one charge back every twenty minutes of the day.',
    'Scrolls and tomes turn up in chests, coffins, urns, shelves, camps and vaults. Master tomes are rare and found only in the best chests and in vaults.',
    'Harron sells scrolls, two staves and two tomes. Sister Maren sells healing scrolls and the Mending Staff.',
  ]],
  ['Build 13.6', 'Perk trees for the eleven schools of magic.', [
    'Perks are now chosen, not given. You have two perk points at the start and one more for every level.',
    'Open Skills, tap a school of magic, and take perks from its tree. Each perk needs a skill level and the perk before it.',
    'Every school has five rank perks: Novice, Apprentice, Journeyman, Expert and Master spells of that school cost half.',
    'Every school also has four perks of its own. Examples: Kindled, Rimed and Charged for Blasting; Mage Armour and Atronach for Alteration; Summoner and Lord of the Host for Conjuration; The Four Remember for Lamplight, which mends you once a day at the edge of falling; Master of the Mind for Illusion.',
    'Rank in a school still comes from the skill: a Journeyman spell needs 50, or it costs four times the mana.',
  ]],
  ['Build 13.5', 'Magic, part two: every school has twenty or more spells.', [
    'There are now 252 spells. Blasting, Touch, Shaping, Druidry, Necromancy, Lamplight, Illusion and Binding each have between 21 and 25. Alteration, Conjuration and Mysticism have between 22 and 27.',
    'Blasting adds Lightning Bolt, Ice Spear, Chain Lightning, Ice Storm, Meteor and Incinerate. Touch adds Thunder Palm, Rime Hand, Mana Burn, Stone Fist and Hand of Ruin.',
    'Shaping adds Ring of Fire, Frost Nova, Earthquake, Thunderstorm, Blizzard, Firestorm, and wards against fire, frost and storm.',
    'Druidry adds Entangle, Root, Thornskin, Spore Cloud, Swarm, Calm the Wild and Plague of Thorns. Necromancy adds Wither, Life Tap, Black Bolt, Death Mark, Lichskin and Soul Harvest. All of them are forbidden.',
    'Lamplight adds Cure Poison, Sunlight, Restoration, Dawnbreak, Aegis and Miracle. Illusion adds Night-Eye, Blind, Frenzy, Rout, Mass Calm, Mayhem, Invisibility and Dominate.',
    'Binding adds bound daggers, axes, maces, spears and mauls, Bound Armour, Greater and Master Open, Mass Hold and Spirit Chains.',
    'Spells that affect everyone near you (calm, fear, frenzy, hold) now work on each person within reach, up to the level the spell can overpower.',
    'Harron, Granny Wenlow, Brother Ansel, Sister Maren, Old Wenlock, Mrs. Gubbins and Quiet Tam teach more of their schools. Master spells are not for sale.',
  ]],
  ['Build 13.4', 'Magic, part one. This build needs a new journey: saves from before it do not open.', [
    'Three new schools of magic: Alteration, Conjuration and Mysticism. Each has twenty or more spells.',
    'Conjuration now holds every summon: wolves, bears, spirits, golems and the raised dead all moved there. Mark and Return moved to Mysticism.',
    'Spells never fail. A spell above your rank in its school still works, at four times the mana.',
    'Hold the cast key (Q, or the blue button) to charge a spell: stronger, wider and longer, for more mana. A quick press casts it plain.',
    'Press Both Hands (the small double-spark button, or H) and then cast, with no shield and no two-handed weapon, to cast with both hands: far stronger, far dearer.',
    'Utility magic: Levitate and Flight (hold jump to climb, sneak to sink), Soft Fall, Leap, Water Walking, Gills, Featherweight, Telekinesis.',
    'Detect Life, Sense the Dead and Detect Treasure mark what they find through walls.',
    'Reflect, Spell Absorption and Will Ward turn spells aside. Silence stops a caster casting. Dispel strips a foe\'s spells and unmakes summoned things.',
    'Temple Intervention and Guild Intervention take you to the door of the Temple of the Four or the Guild Registrar in Halwick.',
    'Command Beast, Command the Dead and Command Person turn a foe to your side for a while. Dismiss sends back what you called. Tend the Called heals it.',
    'Teachers: Harron teaches Alteration, Mysticism and Conjuration; Granny Wenlow calls beasts; Brother Ansel raises the dead; Sister Maren, Quiet Tam, Mrs. Gubbins and Old Wenlock each teach a few.',
  ]],
];
const entry = ([b, lead, list]) => `<h3 style="margin:6px 0 2px">${esc(b)}</h3><p class="say">${esc(lead)}</p><ul style="margin:6px 0 12px;padding-left:20px">${list.map(t => `<li style="margin:3px 0">${esc(t)}</li>`).join('')}</ul>`;
X.news = () => {
  const t = document.getElementById('title'), up = t && !t.classList.contains('hide');
  const fromSystem = !up && G.menu === 'menu';
  // Several notes can belong to one build. Keep all its entries together.
  const older = NEWS.findIndex(([version]) => version !== NEWS[0][0]);
  const recent = older < 0 ? NEWS : NEWS.slice(0, older);
  const c = card({ title: "What's new", cls: 'sm', body: recent.map(entry).join(''),
    foot: (older < 0 ? '' : '<button data-a="earlier">Show earlier builds</button>') + '<button data-a="close">Close</button>' });
  bind(c, { earlier: (data, b) => {
    const body = c.querySelector('.body');
    const recentEnd = body.lastElementChild;
    body.insertAdjacentHTML('beforeend', NEWS.slice(older).map(entry).join(''));
    b.remove();
    recentEnd.nextElementSibling.scrollIntoView({ block: 'start' });
  } });
  if (up) t.classList.add('hide');
  open(c, { name: 'news', onClose: () => {
    if (up) t.classList.remove('hide');
    else if (fromSystem && !G.menu) X.menu?.('system');
  } });
};
