// What is told differently in each place of this age. Each entry is handed the age and gives back only the parts that change.
const mix = (a, o) => { const r = { ...a }; for (const k in o) if (o[k] === 0) delete r[k]; else r[k] = { ...a[k], ...o[k] }; return r; }, help = (A, o) => A.help.map(l => o[l[0]] || l), byId = (l, o) => l.map(q => o[q.id] ? { ...q, ...o[q.id] } : q);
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
    ...town(A), dated: [...A.dated, [7, 'blacksoil']].sort((a, b) => a[0] - b[0]),
    events: mix(A.events, {
      greatfire: { n: 'The great earthquake', d: 'It was the fifth of February. The ground shook from the morning until dark. Temples are down, the pipes are broken, and six hundred sheep lie dead on the mountain.', blaze: 0, shake: .34, vis: 0 },
      vesuvius: { n: 'The mountain', d: 'Vesuvius has blown itself open. Stones and ash fell for a day and a night, and in the morning the wind turned and took the worst of it out to sea. Herculaneum is gone. Here the roofs have come in, and the fields are gray from end to end.', arrive: 20, shake: .42, dead: .05, fx: { mood: -9, crop: -.45, days: 24 } },
      blacksoil: { n: 'New soil', d: 'Grass came up through the ash in the spring. The old farmers say that nothing grows like a vine in ash, and this year they are right.', fx: { crop: .25, x_wine: .3, mood: 3, days: 96 } },
      citywall: { n: 'Walls again', d: 'Rome has put a wall around itself, twelve miles long, and every city in Italy is doing the same. Everybody is glad of it, and nobody likes what it means.' },
      flood: { n: 'High seas', d: 'Three days of wind from the southwest. The low streets by the harbor have to be shoveled out.' }
    })
  }),
  londinium: A => ({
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
