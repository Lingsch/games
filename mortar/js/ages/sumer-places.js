// What is told differently in each place of this age: its own history, its first steps and its help.
// Each entry is handed the age and gives back only the parts that change.
const mix = (a, o) => { const r = { ...a }; for (const k in o) r[k] = { ...a[k], ...o[k] }; return r; }, help = (A, o) => A.help.map(l => o[l[0]] || l), byId = (l, o) => l.map(q => o[q.id] ? { ...q, ...o[q.id] } : q);
export const NAMES = {
  memphis: ['Iunu', 'Abydos', 'Thinis', 'Nekhen', 'Nubt', 'Zawty', 'Djedu', 'Per Bast', 'Khem', 'Gebtu', 'Henen Nesut', 'Abu', 'Bubastis', 'Buto', 'Waset', 'Khmun', 'Mendes', 'Iunet'],
  mohenjo: ['Harappa', 'Dholavira', 'Lothal', 'Ganweriwala', 'Kalibangan', 'Rakhigarhi', 'Banawali', 'Chanhu-daro', 'Amri', 'Kot Diji', 'Surkotada', 'Nausharo', 'Balakot', 'Rupar', 'Sutkagan', 'Bhirrana'],
  dilmun: ['Saar', 'Barbar', 'Agarum', 'Tarut', 'Failaka', 'Kilmun', 'Arad', 'Hidd', 'Muharraq', 'Sitra', 'Samas', 'Qalat', 'Zallaq', 'Aali', 'Budaiya', 'Jidda']
};
export const ALT = {
  memphis: A => ({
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
    settle: 'Accept',
    leader: { ...A.leader, title: 'First elder', how: 'The city is choosing its first elder.', names: ['Asana', 'Veshu', 'Miru', 'Kalam', 'Tavi', 'Sindha', 'Nalu', 'Oreva', 'Pashin', 'Beluka', 'Harapu', 'Ishtaru', 'Kavar', 'Madhu', 'Ravel', 'Senak', 'Tulasi', 'Umari', 'Vanik', 'Yamuna', 'Dhola', 'Gomti', 'Lothu', 'Zhobi'] },
    w: { ...A.w, first: 'Nobody yet. The city chooses its first elder after a year.', winT: 'The elders have an offer', winP: 'The city has the people, the silver, the great work and the ideas to be remembered. The elders would like your family to be its keepers from now on. Accepting finishes this age and pays Keystones. You can keep playing the city afterwards for as long as you like.', goalT: 'To be made keepers of the city', done: 'Keepers of the city', wonK: 'Keepers of the city', wonT: 'Keepers of the city', won: (n, y, p) => `In ${y} the elders of ${n} gave the city into your family's care, and ${p} people came to see it.` },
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
