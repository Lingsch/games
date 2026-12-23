// What is told differently in each place of this age: its own history, its first steps and its help.
// Each entry is handed the age and gives back only the parts that change.
const mix = (a, o) => { const r = { ...a }; for (const k in o) r[k] = { ...a[k], ...o[k] }; return r; }, help = (A, o) => A.help.map(l => o[l[0]] || l), byId = (l, o) => l.map(q => o[q.id] ? { ...q, ...o[q.id] } : q);
// the same seven steps, with other people in them
const tell = (A, n, l, ch) => ({ n, steps: A.story.steps.map((s, i) => ({ ...s, t: l[i], ...(s.choice ? { choice: s.choice.map((c, j) => [...ch[j], c[2]]) } : {}) })) }), game = (A, d) => ({ ...A.jobs, game: { ...A.jobs.game, d } });
export const NAMES = {
  memphis: ['Tjebnutjer', 'Abydos', 'Thinis', 'Nekhen', 'Nubt', 'Zawty', 'Djedu', 'Per Bast', 'Khem', 'Gebtu', 'Henen Nesut', 'Abu', 'Bubastis', 'Buto', 'Waset', 'Khmun', 'Mendes', 'Iunet'],
  mohenjo: ['Harappa', 'Dholavira', 'Lothal', 'Ganweriwala', 'Kalibangan', 'Rakhigarhi', 'Banawali', 'Chanhu-daro', 'Amri', 'Kot Diji', 'Surkotada', 'Nausharo', 'Balakot', 'Rupar', 'Sutkagan', 'Bhirrana'],
  dilmun: ['Saar', 'Barbar', 'Agarum', 'Tarut', 'Failaka', 'Kilmun', 'Arad', 'Hidd', 'Muharraq', 'Sitra', 'Samas', 'Qalat', 'Zallaq', 'Aali', 'Budaiya', 'Jidda']
};
export const ALT = {
  memphis: A => ({
    story: tell(A, 'The Name on the Block', [
      'An old man named Meru has walked down from the quarries with a rope burn across both hands. He hauled stone for a pyramid for twenty years. Every gang painted its name on its blocks, he says, on the side that nobody would ever see. He would like a field now, and somewhere to sleep that is not a barracks.',
      'Meru has taken a strip of ground by the canal and talks about it the way other men talk about a son. The far end is white where the water stood last year. He has never grown anything before, and he asks everybody for advice, including the children.',
      'His granddaughter Nofret follows the tax scribe around all day and copies what he writes into the dust with a stick. It is backward, but it is all there. The scribe says that girls do not become scribes. Meru says that he has moved heavier things than that.',
      'Eleven men from his old gang have turned up, and every one of them owes grain to the temple. They were hurt at the work, or they are old, and what they were paid is gone. Nofret has read the list out to them. The priest says, politely, that the gods have to eat too, and that a list nobody keeps to is not worth the paint.',
      'Nofret says that the list was never the trouble. The trouble was that only one man in the city could read it. She thinks that what people owe, and what they are owed, should be written on the wall by the gate, too high to rub out and low enough to read.',
      'The gangs have started on your great work, and they have taken names again: the Drunkards, the Friends of the River, the Men Who Do Not Complain. Meru is too old to pull. He sits in the shade with a pot of red paint and puts the names on the blocks, on the side that will not show.',
      'Meru died in the spring, and people agreed that he should have a house with his own name over the door. When they dug for it they came down on an old wall, and on one of the bricks was a painted hand and a word. Nofret read it out. It is the name of a gang that nobody has ever heard of. She has put the brick back where it was.'
    ], [['Wipe the list', 'The list is washed off with a wet cloth. The old men stand there for a while, as if somebody might write it again. The priest goes home without a word.'], ['Let it stand', 'The list stands, and the old men go to work in the temple fields. The temple sends you silver. Meru does not greet you in the street for a month.']]),
    feasts: ['The running of the Apis bull', 'The opening of the year', 'The feast of the sowing', 'The feast of Sokar'], jobs: game(A, 'A race with seven pieces a side. Traders brought it up the river from the east, and people here have a board of their own that is not very different.'),
    shows: byId(A.shows, { wrestle: { n: 'Boatmen fighting', d: 'Two crews with long poles, two reed boats, and everybody wet.' }, flood: { n: 'The tale of the magician', d: 'He made a crocodile out of wax, and it swam away with somebody in it.' }, lyre: { n: 'A night of harps', d: 'The harpists are blind, and they know every song there is.' }, boat: { n: "The god's boat", d: 'Ptah is carried around the walls in a gold boat, with the first of everything.' } }),
    leader: { ...A.leader, title: 'Governor', how: 'The elders are choosing a governor.', names: ['Kagemni', 'Nebet', 'Sabu', 'Meresankh', 'Khety', 'Iput', 'Hetep', 'Neferu', 'Weni', 'Ankhes', 'Mereruka', 'Nofret', 'Idut', 'Senedjem', 'Hemiunu', 'Peseshet', 'Metjen', 'Tjenti', 'Henut', 'Kanefer', 'Rahotep', 'Khentka', 'Bener', 'Djau'] },
    w: { ...A.w, first: 'Nobody yet. The elders choose the first governor after a year.' },
    events: mix(A.events, {
      queen: { n: 'The third pyramid', d: "Down the river at Giza the king's pyramid is finished. It is smaller than his father's and his grandfather's. Every village sent men to haul stone for it, and some of them have not come back." },
      border: { n: 'Trouble upriver', d: 'Two towns in the south are fighting over an island that was under water last year. Families are coming down the river with what they can carry.' },
      reform: { n: "The king's decree", d: 'An order from the king has been cut in stone at Abydos. People who work for a temple cannot be taken away for other work, whatever any official says. Everyone here has heard about it by evening.' },
      akkad: { n: 'The overseer of the south', d: 'The king has set one man over every district upriver. His scribes count the cattle, the fields and the people every second year, and take a share of all of it. The river is safe from end to end now, and ships come from everywhere.' },
      poet: { n: 'A letter from the king', d: 'The king is eight years old. He has written to a captain on his way home from the far south, who is bringing him a dancer, and tells him to put good men on both sides of the boat so that the dancer does not fall into the water. The captain is having the letter carved on a wall.' },
      drought: { n: 'The low river', d: 'The river hardly rose this summer. People walk across where the boats used to pass, the far ends of the canals are cracked mud, and travelers say that the south is starving.' },
      hills: { n: 'Two kings', d: 'There is a king at Herakleopolis and another at Thebes, and nobody is sure which of them to obey. The river is not safe.' },
      newking: { n: 'One kingdom again', d: 'A king from Thebes has put the two halves of the country back together, and he likes to build. Masons and brickmakers are arriving from every town.' },
      rich: { sea: 2 }, wreck: { d: 'A cedar ship from Byblos broke up on the sandbank. The crew are safe and they are selling what floats.' }
    }),
    help: help(A, {
      Canals: ['Water', 'Fields beside the Nile drink straight from it. A canal carries the water farther from the river: drag one out from the bank and put fields along both sides. Water gives out after about twenty squares, and silt slowly fills every canal unless keepers dig it out.'],
      Floods: ['The flood', 'The Nile rises in summer, after the harvest, and it rises gently. It wets walls, washes the salt out of the fields and leaves good mud on them. Levees stop it, and raised ground stays dry.'],
      'Founding a dynasty': ['Founding a dynasty', 'When you have enough people and silver, a great work and every key idea, your family can hold the city from then on. That finishes the age, and you can keep playing the city afterwards.']
    }),
    hints: byId(A.hints, { field: { t: 'It is sowing time. Put a field beside the river or the canal, so that it has water.' }, field2: { t: 'One harvest has to feed everyone for a year. Plant two more fields along the water.' } })
  }),
  mohenjo: A => ({
    story: tell(A, 'The True Weights', [
      'A bead maker called Sanu has set down his bag beside the great well. He drills holes through red stone as long as a finger, and one bead takes him twelve days. He needs a quiet room, clean water, and people with enough barley to pay him. He has asked how many of you there are.',
      'Somebody is cheating in the barley market. Sanu was paid ten measures and got home with eight. The woman who sold it is as angry as he is, because her weights came from her mother and she has never looked at them twice. It would be easier to forgive if the near fields were not turning white with salt.',
      'Sanu has cut a set of small stone cubes. The second weighs twice the first, the next one twice that, and so on. He wants every stall to use them. He also wants a mark on each one, so that nobody can make a light one in the night, and he does not know how to make a mark that people will trust.',
      'Now that there are true weights, people have been weighing their old debts. A good many of them were measured out with a light stone and paid back with a heavy one. The families who owe want everything struck off. The families who lent say that they did not know, and some of them are telling the truth.',
      'They have agreed on something at last. The weights will be the same in every street, the bricks the same in every wall, and the drains covered. They want it set down, so that it will still be so when none of them are here to argue about it.',
      "Sanu's eyes are going. He cannot see the end of the drill anymore, so his daughter Miru does the fine work while he sorts stones by touch. She has started on a long string of beads for the day the great work is done. She thinks that the two will take about as long as each other.",
      'They were raising a street yesterday and came down on a floor, and a hearth, and one long red bead under the ash. Miru held it up to the light. She says that the hole is straight from end to end, and that she could not have done it better. Nobody knows who made it. She has put it back, and she wants the new street to go on top.'
    ], [['Strike it all off', 'Every debt is gone, the crooked ones and the honest ones together. There is dancing by the well, and some people who did nothing wrong stay at home.'], ['Let them stand', 'The debts stand, and the lenders show that they are grateful. Sanu weighs out his own share on the old stones, to see how much it was, and then throws them in the river.']]),
    feasts: ['The harvest fair', 'The coming of the new water', 'The day of the first furrow', 'The night of lamps'], jobs: game(A, 'A race with seven pieces a side. The sailors brought it home from Ur, and dice here are the best in the world.'),
    shows: byId(A.shows, { wrestle: { n: 'Leaping the bull', d: 'You run at it, take hold of the horns, and go over. Most people do.' }, flood: { n: 'The puppet show', d: 'A clay bull that nods its head, and a man inside a box who does all the voices.' }, lyre: { n: 'Drums and dancing', d: 'Bracelets up to the shoulder, until the oil runs out.' }, boat: { n: 'The bathing day', d: 'Everyone goes down to the great bath, street by street, in clean clothes, with the first of everything.' } }),
    settle: 'Accept',
    leader: { ...A.leader, title: 'First elder', how: 'The city is choosing its first elder.', names: ['Asana', 'Veshu', 'Miru', 'Kalam', 'Tavi', 'Sindha', 'Nalu', 'Oreva', 'Pashin', 'Beluka', 'Harapu', 'Ishtaru', 'Kavar', 'Madhu', 'Ravel', 'Senak', 'Tulasi', 'Umari', 'Vanik', 'Yamuna', 'Dhola', 'Gomti', 'Lothu', 'Zhobi'] },
    w: { ...A.w, first: 'Nobody yet. The city chooses its first elder after a year.', can: 'You have everything the elders were waiting for.', winT: 'The elders have an offer', winP: 'The city has the people, the silver, the great work and the ideas to be remembered. The elders would like your family to be its keepers from now on. Accepting finishes this age and pays Keystones. You can keep playing the city afterwards for as long as you like.', goalT: 'To be made keepers of the city', done: 'Keepers of the city', wonK: 'Keepers of the city', wonT: 'Keepers of the city', won: (n, y, p) => `In ${y} the elders of ${n} gave the city into your family's care, and ${p} people came to see it.` },
    events: mix(A.events, {
      queen: { n: 'The oldest of the elders', d: 'She has died in her sleep, and nobody can say how old she was. There is no tomb and no treasure, because nobody here is buried with such things. People stood along the main street from end to end all day.' },
      border: { n: 'The river has moved', d: 'Far to the east a river has left its bed, and the towns along it have no water. Families are coming with what they can carry.' },
      reform: { n: 'News from the west', d: "A trader back from Lagash says that the king there has canceled debts, cut the fees for burials and forbidden officials to walk into poor men's gardens. Everyone here has heard about it by evening." },
      akkad: { n: 'Sargon of Akkad', d: 'One king has taken every city between the two rivers of the west. He boasts that ships from here tie up at his quay, and it is true. His buyers want everything, and many of the best hands have gone to sea.' },
      poet: { n: 'Ten white signs', d: 'At Dholavira they have set ten signs of white stone over the north gate, each as long as a forearm. People walk for days to look at them.' },
      drought: { d: 'The summer rains have failed again. The river is lower than anyone has seen it, the far ends of the canals are cracked mud, and travelers say that the towns to the east are empty.' },
      hills: { n: 'Herders from the hills', d: 'They have come down through the passes with all their animals, and there is not grass enough for everyone. The roads are not safe.' },
      newking: { n: 'Every street again', d: 'The elders have decided it. Every street will be raised and leveled, and every drain laid again. Builders are arriving from Harappa and from the coast.' },
      rich: { sea: 2 }
    }),
    help: help(A, {
      Floods: ['Floods', 'In summer, after the harvest, the river comes over its banks, and here it comes high. It wets walls and floors. It also washes salt out of the fields and leaves good mud. Levees stop it, and raised ground stays dry.'],
      'Founding a dynasty': ['Finishing the age', 'When you have enough people and silver, a great work and every key idea, the elders will ask your family to keep the city. That finishes the age, and you can keep playing the city afterwards.']
    })
  }),
  dilmun: A => ({
    story: tell(A, 'The Diver and His Sister', [
      'A diver named Bahla has come ashore with a basket of oysters and a cough. He goes down with a stone tied to his foot and a rope around his waist, and his sister Asma holds the other end. They have been sleeping in the boat. They would like to know whether there is room for two more, and something to eat that is not fish.',
      'Asma has found the place where sweet water comes up through the floor of the sea. You can take a jar down through the salt and bring it up full of fresh. She says that the same water runs under the whole island, and that some of the fields turn white because people dig their wells in the wrong place.',
      'A captain has bought their whole season, forty pearls, for a price that he will pay when he comes back from Magan. Bahla shook his hand on it. Asma wants more than a hand. She has heard that on the mainland they press such things into clay.',
      'The captain is back, and he has the tablets of half the island in his chest. They all owe him: for rope, for boats, for barley in the winter. He is not a cruel man. He says that he can forgive it once, and that after that no captain will give credit on this beach again. Asma wants to know what you think.',
      'There was a meeting on the beach last night, and it went on until the tide came in. They want it settled what a diver gets and what a captain gets, who pays for the rope, and who pays when it breaks. And they want it written down where both of them can see it.',
      'Bahla does not dive anymore. He mends nets under the palms and tells the young ones how deep he used to go, and it gets deeper every year. Asma has a boat of her own now, with six ropes and six divers. She has put one pearl aside, the best she ever saw, for the day when the great work is finished.',
      'They dug for a new house by the quay and came down on an old one. Under its doorstep was a clay bowl with the bones of a snake in it, curled up, and beside them one small blue bead. Nobody knows what it was for. Asma knelt there for a long time. Then she put the pearl in with it, and they covered the bowl, and the house went on top.'
    ], [['Throw them in the sea', 'Every debt on the island lies in four fathoms of water. That evening two of the divers went down to look at them. The captain sailed in the morning.'], ['Let them stand', 'The debts stand. The captain leaves rope and silver for the next season. Bahla goes back down with the stone on his foot, and says that his cough is nothing.']]),
    feasts: ['The feast of first dates', 'The pearl fair', "The blessing of the boats", 'The night of the spring'], jobs: game(A, 'A race with seven pieces a side. Every ship from Ur has a board on it, and every crew says that it has the right rules.'),
    shows: byId(A.shows, { wrestle: { n: 'Wrestling on the beach' }, flood: { n: 'The man who looked for life', d: 'He walked to the end of the world, dived down to the bottom of the sea for a plant that keeps you young, and lost it to a snake. He is supposed to have dived here.' }, boat: { n: "Inzak's boat", d: 'The god of the island is rowed out to the sweet water in the sea and back, with the first of everything.' } }),
    leader: { ...A.leader, names: ['Usiananum', 'Yagli', 'Rimum', 'Sumulel', 'Panipa', 'Ilmilku', 'Yazil', 'Inzakum', 'Meskila', 'Shamtu', 'Ziusu', 'Rubatum', 'Napsan', 'Ishme', 'Bahla', 'Samhari', 'Tahnu', 'Asma', 'Duri', 'Wailu', 'Kudda', 'Mannai', 'Lahmu', 'Nurel'], traits: { ...A.leader.traits, farm: [["sailor's child", 'Boats land a third more fish.', { fish: .33 }], ...A.leader.traits.farm.slice(1)] } },
    events: mix(A.events, {
      queen: { n: 'A new mound', d: 'The old king of the island has been laid in the ground with his seal, a short sword and a jar from the mainland. The mound over him is as tall as a house, and everyone who could carry a basket carried earth for it.' },
      border: { d: 'Lagash and Umma are fighting again over the same ditch between the same two fields. Families are crossing the water in anything that floats.' },
      reform: { d: "A king there has canceled debts, cut the fees for burials and forbidden officials to walk into poor men's gardens. A captain brought the news this morning, and everyone has heard about it by evening." },
      akkad: { d: 'A new king has taken every city on the mainland, and washed his weapons in the sea. His governor will want a share. There is one set of weights now, and ships come from everywhere.' },
      poet: { d: "Enheduanna, the king's daughter, serves the moon god at Ur. A captain has brought a tablet of her hymns with her own name on it. Nobody has done that before." },
      drought: { d: 'No rain has fallen for three winters. The wells are low, and captains say that whole cities on the mainland are empty.' },
      hills: { d: 'The Gutians have come down out of the mountains, and nobody on the mainland is sure who is king. Half the ships do not come.' },
      newking: { d: 'There is one kingdom again on the mainland, and its king likes bricks with his name on them. He is buying everything, and builders are arriving on every ship.' },
      storm: { d: 'The sky went orange, then brown. When it cleared there was sand in the bread, the beds and the wells.' }, fever: { d: 'It came ashore with a ship from the marshes.' }, rich: { n: 'A wet winter', d: 'It rained for nine days. The old farmers are smiling.' }, marsh: { n: 'Boats from the coast', d: 'Three boats of families from the mainland ask if they can stay.' }
    }),
    ideas: mix(A.ideas, {
      gates: { n: 'Stone channels', by: ['harvests', 5], byT: 'Bring in 5 harvests', fx: { reach: 1 }, d: 'A groove cut in the rock carries spring water a long way. Wells water fields one square farther off.' },
      drains: { by: ['harvests', 16], byT: 'Bring in 16 harvests' }, lifter: { d: 'A pole, a bucket and a lump of mud. Wells water fields another square farther off.' }
    }),
    laws: mix(A.laws, { duty: { n: 'Quay duty', d: 'Every household gives a few days to the quays and the wells. Building and trade go better, and farmers are tired of it.', fx: { build: .12, trade: .03 } } }),
    goals: byId(A.goals, { canal: { n: 'Have 8 wells', t: s => s.S.b.filter(b => b.k === 'well' && b.done >= 1).length, k: 8 } }),
    help: help(A, {
      Canals: ['Water', 'The sea is salt, so fields drink from wells. The middle of a field has to lie within about six squares of a well, so a new well opens up more land.'],
      Floods: ['Storms', 'In winter a storm may push the sea in over the beach. It wets walls, and it leaves salt in the fields it covers. A sea wall stops it, and raised ground stays dry.']
    }),
    hints: byId(A.hints, { field: { t: 'It is sowing time. Put a field close to a well, so that it has water.' }, field2: { t: 'One harvest has to feed everyone for a year. Plant two more fields. A new well waters more land.' } })
  })
};
