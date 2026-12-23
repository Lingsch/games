// Wayfarer: the in-game "What's new" note (Build 13.4 onward). Newest first. Opened from the title screen and from System.
import { X, esc } from './core.js';
import { card, bind, open } from './ui.js';
export const NEWS = [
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
X.news = () => { const c = card({ title: "What's new", cls: 'sm', body: NEWS.map(([b, lead, list]) => `<h3 style="margin:6px 0 2px">${esc(b)}</h3><p class="say">${esc(lead)}</p><ul style="margin:6px 0 12px;padding-left:20px">${list.map(t => `<li style="margin:3px 0">${esc(t)}</li>`).join('')}</ul>`).join(''), foot: '<button data-a="close">Close</button>' }); bind(c, {}); open(c, { name: 'news', pause: false }); };
