// What is told differently in each place of this age. Each entry is handed the age and gives back only the parts that change.
const mix = (a, o) => { const r = { ...a }; for (const k in o) if (o[k] === 0) delete r[k]; else r[k] = { ...a[k], ...o[k] }; return r; }, help = (A, o) => A.help.map(l => o[l[0]] || l), byId = (l, o) => l.map(q => o[q.id] ? { ...q, ...o[q.id] } : q);
// the same seven steps, with other people in them
const tell = (A, n, l, ch) => ({ n, steps: A.story.steps.map((s, i) => ({ ...s, t: l[i], ...(s.choice ? { choice: s.choice.map((c, j) => [...ch[j], c[2]]) } : {}) })) });
// away from Rome a town council runs things, and nobody is called a consul or a senator
const town = (A, names) => ({
  leader: { ...A.leader, title: 'Magistrate', how: 'The council is choosing a magistrate.', ...(names ? { names } : {}) }, groups: { ...A.groups, senate: ['Councilors', 'column'] },
  w: { ...A.w, first: 'Nobody yet. The council chooses the first magistrate after a year.', can: 'You have everything the council was waiting for.', winT: 'The council has an offer', winP: 'The city has the people, the silver, the great work and the ideas. The council would like to name you father of the city. Accepting finishes this age and pays Keystones. You can keep playing afterwards for as long as you like.', won: (n, y, p) => `In ${y} the council of ${n} voted you the title, and ${p} people came out to hear it read.` }
});
export const NAMES = {
  pompeii: ['Herculaneum', 'Stabiae', 'Oplontis', 'Nuceria', 'Surrentum', 'Misenum', 'Baiae', 'Cumae', 'Puteoli', 'Neapolis', 'Salernum', 'Abellinum', 'Paestum', 'Liternum', 'Atella', 'Acerrae'],
  londinium: ['Camulodunum', 'Verulamium', 'Eboracum', 'Deva', 'Glevum', 'Lindum', 'Aquae Sulis', 'Isca', 'Corinium', 'Calleva', 'Venta', 'Durovernum', 'Ratae', 'Viroconium', 'Noviomagus', 'Durnovaria'],
  alexandria: ['Canopus', 'Naukratis', 'Pelusium', 'Ptolemais', 'Arsinoe', 'Berenike', 'Taposiris', 'Marea', 'Oxyrhynchus', 'Paraetonium', 'Philadelphia', 'Karanis', 'Hermopolis', 'Nikopolis', 'Antinoe', 'Damietta']
};
export const COUNCIL = { n: 'Council house', d: 'Marble steps, bronze doors and long speeches. You can hold one more law, and all four groups are a little easier in their minds.' };
export const ALT = {
  pompeii: A => ({
    ...town(A), feasts: ['The feast of Flora', 'The feast of Vulcan', 'The grape harvest', 'Saturnalia'],
    story: tell(A, 'The Writing on the Walls', [
      'Every wall in this town has writing on it, and most of it is rude. The best of it goes up at night, by lantern light. A slave named Crescens paints it: notices for elections, for shows, for rooms to let. He has come to ask whether you are planning more walls. A town that is opening bakeries, he says, will soon have something to announce.',
      'Crescens belongs to a man who makes fish sauce. He is paid a copper for every notice and is allowed to keep one in four. His price is high, because he can write, and it goes up whenever he learns something new. Under last night\'s notice he has added a line of his own. It says that the bread was late again.',
      'Somebody is answering him. He writes on the wall by the fountain at night, and in the morning there is a line under it in another hand. He has never seen her. She spells better than he does, and he would like to know where she learned it.',
      'Her name is Fortunata, and she belongs to the laundry. Crescens took his whole jar of coins there this morning, and the launderer would not have it. He does not want money. He wants her at the vats, and the law says that he can keep her there. By noon the story was painted on the front of your own house in letters a foot high, and nearly everyone in town had been past to read it.',
      'However it was done, there is a shop by the gate now with two names over the door. They paint signs for anyone who pays, and in the morning, before the heat, they teach letters in the back room. Fortunata says that it is too small, and that the town needs a proper school. It also needs a doctor who knows what white paint does to a person.',
      'The town is building upward, and every new house has a blank wall on the street side. Crescens is very pleased about it. Fortunata has asked for the ground floor of one of them, on the corner, where the light is good. She wants the walls left plain. She says that she has done enough reading.',
      'They uncovered the great work this morning. The architect has his name on it in bronze, and so do you. Low down at the back, where the scaffolding stood, somebody has painted two more names with a line under them. The workmen were told to clean it off. They have not found the time.'
    ], [['Make him sell', 'You name a price, and the launderer has to take it. From now on nobody can refuse a slave who brings the money. The families on the hill are furious. There is a new line on the wall of your house, and all it says is thank you.'], ['Leave the law alone', 'You have your wall painted over. In the morning it is still white. Nobody in this town can remember seeing a white wall.']]),
    dated: [...A.dated, [7, 'blacksoil']].sort((a, b) => a[0] - b[0]),
    events: mix(A.events, {
      greatfire: { n: 'The great earthquake', d: 'It was the fifth of February. The ground shook from the morning until dark. Temples are down, the pipes are broken, and six hundred sheep lie dead on the mountain.', blaze: 0, shake: .34, vis: 0 },
      vesuvius: { n: 'The mountain', d: 'Vesuvius has blown itself open. Stones and ash fell for a day and a night, and in the morning the wind turned and took the worst of it out to sea. Herculaneum is gone. Here the roofs have come in, and the fields are gray from end to end.', arrive: 20, shake: .42, dead: .05, fx: { mood: -9, crop: -.45, days: 24 } },
      blacksoil: { n: 'New soil', d: 'Grass came up through the ash in the spring. The old farmers say that nothing grows like a vine in ash, and this year they are right.', fx: { crop: .25, x_wine: .3, mood: 3, days: 96 } },
      citywall: { n: 'Walls again', d: 'Rome has put a wall around itself, twelve miles long, and every city in Italy is doing the same. Everybody is glad of it, and nobody likes what it means.' },
      flood: { n: 'High seas', d: 'Three days of wind from the southwest. The low streets by the harbor have to be shoveled out.' }
    })
  }),
  londinium: A => ({
    feasts: ['The feast of the mothers', 'Midsummer fires', 'The end of the harvest', 'Saturnalia'],
    story: tell(A, 'Wax', [
      'A wine merchant from Gaul has a slave who writes his letters. Her name is Cata, and she was born here, in a round house on the south bank, before there was any town. Her father borrowed silver from the first Roman he ever met, and nobody explained interest to him. She asks how many people are going to live here. She would like to know how high she has to be able to count.',
      'Nobody throws a writing tablet away. The wax is scraped off and used again, and the wood underneath is covered in old scratches. Cata can read them. She has found the one that her father put his mark on, with the sum, and what it came to in the end. She has been putting coppers aside for six years. The merchant is more worried about wheat.',
      'Her father is alive. He is at the lead mines in the west. A driver brought her a message by mouth, because her father cannot write, and he had forgotten half of it on the road. She says that this is what writing is for.',
      'Cata has the money for her father now, and the man who runs the mine will not take it. He bought forty men at so much a head, he says, and he is not going to sell them back one at a time to their daughters. The law is on his side. She has read it to him, and he laughed. Now she is outside your door in the rain, and a good part of the town is standing there with her.',
      'However it was done, there is an old man by the river steps in the mornings with a cough from the mines. Cata is teaching him to write his name. He holds the pen as if it were a chisel. Children stop to watch, and some of them stay. She could use a proper room for it, and he could use a doctor.',
      'Cata writes letters for people now, at a table under the stairs of a new house. Most of them are soldiers who want their mothers to know that they are warm enough, and who need socks. Her father cannot get used to the house. There are people living over his bed. He goes up to the top floor and looks for the place where his own house stood.',
      'The old man died in the winter. By then he could write eleven words. When the great work was finished they swept up, and threw everything into the stream, as they always do: shoes, broken pots, a few hundred old tablets. One of them has a name on it in big careful letters, over and over, all the way down the wood. The mud there keeps everything.'
    ], [['Make him sell', 'You send a soldier with a tablet and your seal on it. From now on nobody can refuse a slave who brings the money. Nine days later an old man climbs down from a lead cart and asks where the town came from.'], ['Leave the law alone', 'She thanks you for listening. The merchant sends you a barrel of wine. He had been afraid that it would give the others ideas.']]),
    ...town(A, ['Vitalis', 'Docca', 'Verecunda', 'Belator', 'Senuna', 'Cintusmus', 'Sabina', 'Novantico', 'Catus', 'Tretia', 'Vindex', 'Litugenus', 'Cunovendus', 'Melisus', 'Julia', 'Saturnina', 'Brica', 'Vacia', 'Mato', 'Aesica']),
    events: mix(A.events, {
      greatfire: { n: 'Boudica', d: 'Camulodunum has been burned to the ground, and the Iceni and their queen are coming down the road. The governor says that he cannot hold the town, and he has marched his men away. By evening there was fire in every street north of the river.', blaze: 9, dead: .07, fx: { mood: -9, build: .3, days: 24 } },
      vesuvius: { n: 'A new governor', d: 'Agricola is building roads, baths and schools, and the sons of the chiefs are learning Latin. He also wants the north, and every ship that brings him men and bread comes through here.', arrive: 14, fx: { ideas: .25, trade: .15, days: 48 }, vis: 0 },
      wall: { n: 'The wall', d: 'There is a wall across the north now, from one sea to the other. Every boot, blanket and loaf of bread for the men on it comes through this harbor.', fx: { trade: .25, mood: 2, days: 48 } },
      citywall: { n: 'The river wall', d: 'There has been a wall on the land side for years. Now there are ships in the estuary that nobody knows, and the city is closing the river side as well, out of old altars and gravestones.' },
      flood: { n: 'A spring tide', d: 'The river came up higher than anyone remembers. The low streets by the water have to be shoveled out.' },
      vintage: { n: 'A gift from Gaul', d: 'A merchant who made his money here has sent a whole ship of wine for the feast.' },
      exiles: { d: 'A ship full of people who heard that there is work here.' }
    }),
    help: help(A, { Bread: ['Bread', 'One harvest a year will not feed a big city, least of all with this much rain. Fields help at the start, and after that the grain comes by ship. Order fleets from the City button. Nobody sails in winter, so fill the granaries before the season closes.'] })
  }),
  alexandria: A => ({
    feasts: ['The feast of Serapis', 'The day the river rises', 'The finding of Osiris', 'The night of torches'],
    story: tell(A, 'From the Ships', [
      'Every ship that docks here is searched, and what they are looking for is books. The library takes the book, makes a copy, and gives the owner the copy. Slaves do the copying, and the best of them is a man named Demas. He has written out Homer four times and says that it gets shorter. He would like to know whether there is bread for the year, because when there is not, the library is the first to go without.',
      'When a copy goes back to a ship, the owner is usually angry. Now and then he gives the copyist a coin anyway. Demas keeps them in an empty book box. He is fifty, and he has worked out that he can buy himself at fifty-six. After that, he says, he would like to read something.',
      'A box has come in from a Syrian ship with thirty rolls in it, all in the same hand. How to deliver a child. What to do when it is turned the wrong way. What to do when there is too much blood. There is no name on any of them. Demas asked the crew. The cook, they said. Those are hers.',
      'Her name is Marta, and she delivered babies in Antioch until she was sold. Demas took his whole box of coins down to the captain and asked for her. The captain likes his cook, his ship sails in the morning, and nobody can make him sell. A crowd has followed Demas from the harbor to your door. A surprising number of them are pregnant.',
      'However it came about, Marta is still here. She delivers half of the children in the harbor quarter, and last week she stopped a doctor in the street to tell him that he was wrong. She says that the city needs a better one. It also needs a place where girls can learn to read, because she is not going to write all of it down twice.',
      'Demas has his freedom, two years early. His eyes are going, and the library let him have himself cheap. He has a room on the fourth floor of a new house, and Marta has the one below it. In the evening she reads to him up the stairs. He corrects her Greek. She tells him to come down and do it himself, then.',
      'The great work is finished, and the scholars made speeches about what will be remembered. Nobody mentioned the box from the Syrian ship. It is on the shelf for medicine, third from the left, and the label says: from the ships, by a woman. Demas wrote the label. After four Homers, it is the only thing in the library that he wrote himself.'
    ], [['Make him sell', 'You name the price, and the captain has to take it. From now on nobody can refuse a slave who brings the money. In the morning the ship sails with a very bad cook.'], ['Leave the law alone', 'The captain is within his rights, and the families let you know that they are pleased. Demas copies all thirty rolls in nine nights and will not say who they are for.']]),
    ...town(A, ['Apollonia', 'Dioskoros', 'Theon', 'Isidora', 'Ammonios', 'Sarapion', 'Berenike', 'Nilos', 'Didymos', 'Thaisa', 'Kleon', 'Philon', 'Zoe', 'Horion', 'Eudaimon', 'Tryphaina', 'Nikias', 'Pachom', 'Lysandra', 'Hermione']),
    dated: [[2, 'heron'], [4, 'vespasian'], [6, 'arenaopen'], [11, 'dacia'], [16, 'hadrian'], [23, 'plague'], [32, 'citizens'], [33, 'caracalla'], [37, 'soldiers'], [44, 'zenobia']],
    events: mix(A.events, {
      greatfire: 0, vesuvius: 0, wall: 0, citywall: 0,
      heron: { n: 'A ball that turns', d: 'Heron, who teaches at the Museum, has shown a hollow ball that spins by itself when water boils under it. He has also made temple doors that open when a fire is lit on the altar. People stood in line all day to see them.', fx: { ideas: .3, favour: .15, days: 30 } },
      vespasian: { n: 'An emperor is made', d: 'The legions here have sworn themselves to Vespasian. He is staying in the city, and until Rome agrees he is holding every grain ship in the harbor.', fx: { tax: -.1, trade: -.15, crowd: .25, days: 24 }, vis: 'banner' },
      hadrian: { n: 'Hadrian at the Museum', d: 'The emperor has come to see the city. He spends his days with the scholars, asking them questions and then answering the questions himself.', fx: { ideas: .35, mood: 3, days: 30 } },
      caracalla: { n: 'The emperor takes offense', d: 'People here had made fun of the emperor, who killed his own brother. He came to visit, and the city met him with music and incense. Then he had the young men called together, and his soldiers killed them. It went on for days.', dead: .07, fx: { mood: -14, trade: -.25, days: 36 }, vis: 'dusk' },
      zenobia: { n: 'The queen of Palmyra', d: 'Her army has held the city for a year, and now the emperor has come to take it back. The palace quarter is rubble.', blaze: 6, fx: { trade: -.25, mood: -6, days: 40 }, vis: 'smoke' },
      flood: { n: 'The lake is up', d: 'The canal from the Nile has spilled over, and the low streets have to be shoveled out.' },
      good: { d: 'The river rose to just the right mark this year. The threshing floors are full, and the price of bread has dropped by half.' }
    }),
    help: help(A, { Bread: ['Bread', 'The Delta grows more grain than any other country, and grain boats come down the river at half the usual price. A big city still eats more than its own fields can give. Order fleets from the City button. Nobody sails in winter, so fill the granaries before the season closes.'] }),
    hints: byId(A.hints, { harbor: { t: 'Your own fields will not keep up for long. Build a harbor, then order grain boats with the City button.' }, fleet: { t: 'Order a grain fleet. Nobody sails in winter, so the boats have to come before then.' } })
  })
};
