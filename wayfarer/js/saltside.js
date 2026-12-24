// Wayfarer: the Salt Coast's side work. Thirteen smaller stories, none of them about the Gravelord, all of them about
// the people who live here while he is busy:
//   Saltmarrow: Cobb's fish and Old Clatter, Tamsin's lost cargo, Mother Oona's drowned, Peg's ropewalk, Gorm's sword.
//   Gullsend: Ness's list, the Widow's turnips, Merrin's daughter and the sealskin.
//   Bramblemoor: wolves in Ottery's barley.  Cragwick: Harl's beacon night, Agna's brother at Fort Kell.
//   Gull Isle: Dunstan's grandad's cairn.
// Places they need (a body, a cairn, crates, a sealskin, a figure on the ropewalk) are built into the outdoor map here.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { standing } from './propart.js';
import { ISLES } from './world.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const take = (id, n = 1) => R.removeItem(id, n);
const isle = k => ISLES.find(i => i.k === k);
// ---------- the places ----------
const PL = {};
EXTRA.push(cell => {
  const { GB, M, yOf, P, stat, WOOD, DARKW } = PH;
  const mesh = (x, z, yaw, fn, n, o, file) => standing(cell.group, x, yOf(x, z), z, yaw, fn, n, o, file);
  const touch = (id, x, z, name, verb, act) => { const o = { kind: 'touch', id, x, y: yOf(x, z), z, r: 2.2, name, verb, act, gone: true }; cell.objs.push(o); return o; };
  // Fort Kell: Wil Gale, by the broken east wall
  { const s = cell.spots.fortkell, x = s.x + 19, z = s.z + 6; PL.body = touch('wilbody', x, z, 'A Body by the Wall', 'Look', () => X.ssBody?.());
    PL.bodyM = mesh(x, z, .6, g => { g.box(.5, .22, 1.7, { p: [0, .11, 0], col: 0x5a4a3a }); g.sph(.2, 6, 5, { p: [0, .2, .95], col: 0xe8e0c8 }); g.box(.9, .05, .5, { p: [.4, .02, -.4], col: 0x3a2a1a }); }, 'g_body', { t: [0x4a6a8a] }); }
  // Gull Isle: four stones on top of each other
  { const I = isle('gullisle'), x = I.x - 9, z = I.z + 7; PL.cairn = touch('cairn', x, z, 'A Cairn of Four Stones', 'Dig', () => X.ssCairn?.());
    PL.cairnM = mesh(x, z, .3, g => { for (let i = 0; i < 4; i++) g.ico(.55 - i * .1, 0, { p: [i * .05, .3 + i * .42, 0], col: [0x8a8f9c, 0xb8bcc8][i % 2] }); }, 'o_cairn', null, 'vale'); }
  // the Shoals: three crates, washed up
  PL.crates = []; { const I = isle('shoals'); for (const [i, dx, dz] of [[0, -6, 4], [1, 2, -7], [2, -3, -3]]) { const x = I.x + dx, z = I.z + dz;
    PL.crates.push({ o: touch('ssCrate' + i, x, z, 'A Washed-up Crate', 'Open', () => X.ssCrate?.(i)), m: mesh(x, z, i, g => { g.box(1, .8, .8, { p: [0, .3, 0], col: [0x8a5a34, 0xb07a44], tile: PH.TILE.planks, uvS: .6 }); g.box(1.04, .1, .1, { p: [0, .55, .4], col: 0x3a3a44 }); }, 'crate', { s: 1.05 }) }); } }
  // Seal Rock: a sealskin, folded on a rock
  { const I = isle('sealrock'), x = I.x + 4, z = I.z - 3; PL.skin = touch('sealskin', x, z, 'A Sealskin on the Rocks', 'Look', () => X.ssSkin?.());
    PL.skinM = mesh(x, z, .8, g => { g.box(1.1, .12, .7, { p: [0, .35, 0], col: 0x5a6068 }); g.sph(.18, 6, 5, { p: [.55, .38, 0], s: [1, .5, 1], col: 0x4a5058 }); }, 'k_skin', null, 'coast'); }
  // the ropewalk, outside the east wall: a long rope on posts, and at night somebody walking it
  { const x0 = 82, z0 = -1032; for (let i = 0; i < 6; i++) mesh(x0 + i * 4, z0, -Math.PI / 2, g => { g.cyl(.07, .08, 1.2, 5, { p: [0, .6, 0], col: DARKW }); g.cyl(.04, .04, 4, 5, { p: [0, 1.1, -2], r: [Math.PI / 2, 0, 0], col: 0xd8c8a0 }); }, 'k_ropewalk', null, 'coast');
    PL.walker = touch('ropewalker', x0 + 12, z0 - .9, 'A Wet Figure on the Ropewalk', 'Speak', () => X.ssWalker?.());
    PL.walkerM = mesh(x0 + 12, z0 - .9, -Math.PI / 2, g => { g.cyl(.22, .28, 1.3, 7, { p: [0, .65, 0], col: 0x4a6a7a, glow: .2 }); g.sph(.18, 7, 6, { p: [0, 1.45, 0], col: 0x9ab8c4, glow: .3 }); }, 'k_ghost', null, 'coast'); }
});
// ---------- 1. Nine Thousand Fish (Cobb, the west pier) ----------
QD.ss_cobb = { name: 'Nine Thousand Fish', mark: s => s === 10 ? { x: -34, z: -1092 } : null, stages: {
  10: 'Cobb Netter has been catching the same kind of fish for forty years. He would like to hold an eel once, or a pike.',
  100: 'I brought Cobb a fish that he had never caught before. He looked at it for a long time.' } };
topic('cobb', 'Caught anything?', () => !st('ss_cobb'), ["Same one. I’ve caught him about nine thousand times off this pier. Had a bit of a rest from him one summer when I thought somebody’d eaten him. Come September there he was again with a little bit more weight on him.", "I’d give fifty to hold a pike in these hands just once. Or an eel. Bring me either one and I’ll throw in a bit of something for your dinner as well. You can get them inland, I’m told."], () => set('ss_cobb', 10));
topic('cobb', 'Something with ambition', () => st('ss_cobb') === 10 && (has('f_eel') || has('f_pike')), () => [has('f_pike') ? "Would you look at the mouth on that. Turn him round a bit. Oh, I like him. You can see he’s given some thought to which of us he’d sooner have in there." : "Give us the end you’ve got a good hold of. Oop. Well, you had it a minute ago. How anybody ever got the first one of these to stay in the smokehouse I’ll never know.", "Aye, here’s fifty and a couple of pieces of smoked eel. Keep one for later. I generally get hungry again about ten minutes after I finish the first one and then I’m very glad I bought two."],
  () => { take(has('f_pike') ? 'f_pike' : 'f_eel'); pay(50); give('f_smokedeel', 2); set('ss_cobb', 100); disp('cobb', 15); });
// ---------- 2. Old Clatter (Cobb, after the fish) ----------
QD.ss_clatter = { name: 'Old Clatter', mark: s => s === 10 ? spot('sealrock') : s === 20 ? { x: -34, z: -1092 } : null, stages: {
  10: 'Cobb says that there is a crab on Seal Rock which is as big as a cart. It took his nets, twenty years ago, and it took the friend who had gone to fetch them. It comes up at night. He calls it Old Clatter.',
  20: "Old Clatter’s dead. Cobb’s on the west pier in Saltmarrow. I’ll go there myself before somebody brings him another story about Joss.", 100: 'Cobb cried a little, when I told him about Old Clatter. It was not about the crab.' } };
topic('cobb', 'Tell me about the nets', () => st('ss_cobb') === 100 && !st('ss_clatter'), ["Joss Hallam was going over to Seal Rock and said he’d pick them up for me on the way home. I’d put my foot through a rotten board and he was doing me a favour. Last favour I ever asked him.", "Old Clatter took him. Great bloody crab the size of a cart. Took the boat and every net I owned along with it. Go out to Seal Rock at night and put an end to it if you can."], () => set('ss_clatter', 10));
topic('cobb', 'Old Clatter is dead', () => st('ss_clatter') === 20, ["That’s that, then. I had a good deal to say to you when you came back and all I can think is I’d like to go round and tell Joss we got it.", "Two hundred and fifty and three pearls. I’d put it by for the funeral. We waited a bit in case there was anything to bury and I suppose we just went on waiting. I’d like you to have it."], () => { pay(250); give('gem_pearl', 3); set('ss_clatter', 100); disp('cobb', 20); });
let clatter = null;
// ---------- 3. Lost Cargo (Tamsin) ----------
QD.ss_tamsin = { name: 'Lost Cargo', mark: s => s === 10 ? spot('shoals') : s === 20 ? { x: 30, z: -1008 } : null, stages: {
  10: 'The ship that was bringing Tamsin\'s stock went on to the Shoals in the fog. Three of her crates have been washed up on the sandbar, to the east. There are ghost crews walking about there.',
  20: 'I have all three of Tamsin\'s crates.', 100: 'Tamsin has got her stock back. She has paid me, and she has written it down, and she has drawn a line under it.' } };
topic('tamsin', 'You look like you lost something', () => !st('ss_tamsin'), ["I’m short three crates off the Merry Gull. She went onto the Shoals in the fog and everybody aboard her drowned. My stuff’s washed up on the sandbar. There’s money in it if you can get it back for me.", "Two hundred once you’ve found all three out on the Shoals. Check my name’s on each one. Leave the carting to me. I’ve got a boy with a barrow and some very grand ideas about what his time’s worth."], () => set('ss_tamsin', 10));
topic('tamsin', 'Your crates', () => st('ss_tamsin') === 20, ["Rope’s all here. You’ll know which was oil if you look at the soles of your shoes. Help me tip the other up a bit. Oh, somebody’s had a lovely time with my brandy.", "Fair’s fair. I said two hundred and there it is. If you hear anybody singing beautifully in the street who generally can’t carry a tune I’d be grateful for a word about the empties."], () => { pay(200); set('ss_tamsin', 100); disp('tamsin', 20); });
X.ssCrate = i => { const W = S.world.ss = S.world.ss || {}; (W.crates = W.crates || {})[i] = 1; X.sfx?.('chest'); const n = Object.keys(W.crates).length; X.toast?.(`That is ${n} of Tamsin's 3 crates.`, 'loot'); if (n >= 3) set('ss_tamsin', 20); };
// ---------- 4. Those Who Will Not Stay Down (Mother Oona) ----------
QD.ss_oona = { name: 'Those Who Will Not Stay Down', mark: s => s === 20 ? { x: 32, z: -976 } : null, stages: {
  10: 'Mother Oona buries the sailors, and lately they have been climbing up out of the harbour at night. She wants me to put six of them down again, near the city.',
  20: 'Six of the drowned are lying down again. I should tell Mother Oona.', 100: 'Mother Oona gave me a blessing. She asked me first if there was anybody that I wanted to have in it.' } };
topic('oona', 'Is something wrong?', () => !st('ss_oona'), ["I buried Tom Hask on Tuesday. Thursday evening I was up at that window getting a moth out of the curtain and there went Tom with the water running off him. I called down to him without thinking.", "They come up out of the harbour after dark. If you can put six of the drowned down close by the city I’ll have a little time to see to the people they’re coming home to. Come back here when you’ve done it."], () => { set('ss_oona', 10); S.world.ssOona = 0; });
topic('oona', 'Six of them, down', () => st('ss_oona') === 20, ["Thank you. I’ll say the names I know tonight. If you’re staying, there’s a place in the prayers where I leave a little time for people to say a name quietly to themselves. Take as long as you need.", "These three are for you. I’ve put the blessing of the sea on them and on the star as well. Try to remember where you put them. I meet a great many people who’ve been saving things for the very occasion they’ve just had."], () => { give('p_heal2', 3); give('r_star', 1); set('ss_oona', 100); disp('oona', 20); });
// ---------- 5. The Walker on the Ropewalk (Peg) ----------
QD.ss_peg = { name: 'The Walker on the Ropewalk', mark: s => s === 10 ? { x: 94, z: -1033 } : s === 20 ? { x: 100, z: -1020 } : null, stages: {
  10: 'Somebody walks up and down Peg\'s ropewalk at night, outside the east wall. In the morning there are wet footprints. She does not want to go and look.',
  20: "Aldric wants Peg to know her rope held when the ship gave way. He’s afraid he’ll forget to tell her. I can take her the message now.", 100: 'Peg goes out to the ropewalk at night now. I have seen the lamp. I do not go near it.' } };
topic('peg', 'You look tired', () => !st('ss_peg'), ["I’ve had somebody out on the walk three nights running. I get into bed and just as I get my feet warm I hear him go by. Takes him longer to get to the bottom than it used to.", "I do. Go out on the ropewalk after dark. Get a good look at him if you can and then come in and tell me I’ve got it all wrong and I can go to bed."], () => set('ss_peg', 10));
X.ssWalker = () => { if (st('ss_peg') !== 10) return; set('ss_peg', 20); const k = card({ title: 'A Wet Figure', cls: 'sm', body: "<p class=\"say\">Aldric. Is Peg in? I can see a bit of light through there where I never did get the door to fit. Would you mind taking a word in for me?</p><p class=\"say\">Tell Peg the rope held. She’ll want to know that first. It was the ship that gave way under us. I’ve brought a bit along to show her and I can’t seem to get my hand to open.</p>", foot: '<button data-a="close">Leave him to it</button>' }); bind(k, {}); open(k, { name: 'walker' }); };
topic('peg', 'It was Aldric', () => st('ss_peg') === 20, ["Was he having much trouble with the knee? His left one. He’d get to the end of the walk in winter and have to turn a great wide circle to get himself coming back.", "The ship went under him? He said that? Oh, my dear. Nine years I’ve been trying to remember which of us did the last stretch of that order. I was ill that week and he made me go indoors.", "I’ll go out tonight. Here, these were his. There’s eighty with them for doing me a kindness. If you see me getting as far as the step and turning to come back you have my leave to give me a little push."], () => { pay(80); give('k_whet', 2); set('ss_peg', 100); disp('peg', 30); });
// ---------- 6. A Sword for Nobody (Gorm) ----------
QD.ss_gorm = { name: 'A Sword for Nobody', mark: () => null, stages: {
  10: 'Gorm made the Admiral\'s sword, and he says that he has not made a good one since. If I brought him four iron ingots, and a hundred and fifty coin, then he would try to make one for me.',
  100: 'Gorm made me a sword with silver along the edge. He says that it is better than hers. He said it very quietly.' } };
topic('gorm', 'Tell me about the Admiral\'s sword', () => !st('ss_gorm'), ['That was twenty years ago. I folded it myself, and there is a bit of sea glass in the pommel, a green one. I picked it up on the beach on the day that my son was born. I had never made anything as good as that, and I had not meant to. It only came.', 'She was a lieutenant. She paid me for it, a little every month, for four years. She never once said what she thought of it. I have made two hundred since, and I look at every one of them and I think, no. If you brought me four iron ingots, and a hundred and fifty, then I would try again. I think that it might be different, if it was for somebody else.'], () => set('ss_gorm', 10));
topic('gorm', 'Four ingots, and the coin', () => st('ss_gorm') === 10 && has('g_iron', 4) && S.gold >= 150, ['This is good iron. Leave it with me tonight. You had better not wait. I talk to them, and I do not like to be heard.', 'There. It has got silver on the edge, for the drowned. Hold it up. Do you see how the light goes all the way along? ...It is better than hers. Do not tell her that. No. I do not think that I would mind if you did.'], () => { take('g_iron', 4); S.gold -= 150; give('w_sword_silver'); set('ss_gorm', 100); disp('gorm', 20); });
// ---------- 7. Ness's List (Gullsend) ----------
QD.ss_ness = { name: "Ness's List", mark: () => null, stages: {
  10: 'Ness Tarry has a list of the things that Gullsend needs. She has put me on it, next to six lengths of wood, and two bolts of cloth, and five fish.',
  100: 'There are roofs at Gullsend now, and sails, and something for supper. Ness crossed them off the list. She left my name on.' } };
topic('ness', 'What is on the list?', () => !st('ss_ness'), ['The roofs let in the rain. The sails are more holes than sail. And people have to eat. I need six lengths of wood, and two bolts of cloth, and five fish. I have put your name next to it. I hope that you do not mind. I have put a name next to everything, and I was running out of them.'], () => set('ss_ness', 10));
topic('ness', 'Everything on the list', () => st('ss_ness') === 10 && has('m_wood', 6) && has('m_cloth', 2) && has('f_fish', 5), ['That is the wood. That is the cloth. That is the fish. Do you know, I have not crossed off three things on one day since the spring? Wait, let me do it slowly.', 'This is a hundred and fifty. It is from all of us. I went round with a bowl. You must not say that it is too much, they will ask me what you said.'], () => { take('m_wood', 6); take('m_cloth', 2); take('f_fish', 5); pay(150); set('ss_ness', 100); disp('ness', 25); disp('tolly', 10); });
// ---------- 8. The Widow's Turnips (Pruitt) ----------
QD.ss_pruitt = { name: "The Widow's Turnips", mark: s => s === 10 ? spot('gullsend') : null, stages: {
  10: 'There are crabs which come up from the beach at night, and eat Widow Pruitt\'s turnips. She would like somebody to kill five of them.',
  20: 'I have killed five of the crabs. Widow Pruitt will be able to go out to her garden.', 100: 'Widow Pruitt paid me. She gave me some turnips as well. I had not the heart to say that I had enough.' } };
topic('pruitt', 'Trouble?', () => !st('ss_pruitt'), ['It is the crabs. They come right up the beach, every night, and into the garden. He planted those. He planted them in the spring, before he went. I sit in there with the candle, and I can hear them eating.', 'If you killed five of them then I think that the others would stop. They are all round the village when it is dark. I would do it myself. I went out with the broom, and I got as far as the gate.'], () => { set('ss_pruitt', 10); S.world.ssCrab = 0; });
topic('pruitt', 'Five crabs', () => st('ss_pruitt') === 20, ['I heard it. I had the window open. It is so quiet now. I had forgotten that you could hear the sea.', 'This is for you. It is eighty coin, and there is some stew. It is the last of last year\'s. I am going to keep these ones until he comes home.'], () => { pay(80); give('f_stew', 2); set('ss_pruitt', 100); disp('pruitt', 20); });
// ---------- 9. The Sealskin (Merrin) ----------
QD.ss_merrin = { name: 'The Sealskin', mark: s => s === 10 ? spot('sealrock') : s === 20 ? { x: -100, z: -1020 } : null, stages: {
  10: 'Merrin Gale\'s daughter, Lira, swims out to Seal Rock every evening. Each time she has come back a little later. Last night she did not come back. Merrin has asked me to go and look.',
  20: 'On Seal Rock there was a sealskin. Somebody had folded it up very neatly. There were seals in the water, and they were looking at me. One of them had Lira\'s eyes.', 100: 'I told Merrin what I had found on Seal Rock.' } };
topic('merrin', 'Is everything all right?', () => !st('ss_merrin'), ['It is Lira. She is my girl. She swims out to Seal Rock, every evening, and every evening she is a bit later home. I had stopped saying anything to her about it. Last night I sat up with her supper, and it got light.', 'My husband was not her father. He knew that. He was so good about it. There was a man who came up out of the sea, one winter, and he stayed until the spring, and then he went back. I never asked him anything. I thought that if I asked him then he would have to tell me. Please, will you go and look?'], () => set('ss_merrin', 10));
X.ssSkin = () => { if (st('ss_merrin') !== 10) return; const k = card({ title: 'A Sealskin on the Rocks', cls: 'sm', body: '<p class="say">A sealskin, soft and grey, folded as neatly as a shirt. In the water, a dozen seals watch you. One of them has a girl\'s brown eyes, and she is watching the skin.</p>', foot: '<button data-a="take">Take the skin</button><button data-a="leave">Leave it</button>' });
  const done = c => { S.world.ssSkin = c; set('ss_merrin', 20); if (c === 'take') X.toast?.('The seal with the brown eyes goes under, and she does not come up.', 'quest'); else X.toast?.('The seal with the brown eyes looks at you for a long moment. Then she turns round, and goes off after the others.', 'quest'); };
  bind(k, { take: () => { close(); done('take'); }, leave: () => { close(); done('leave'); } }); open(k, { name: 'sealskin' }); };
topic('merrin', 'I found Lira', () => st('ss_merrin') === 20, () => S.world.ssSkin === 'take' ? ['You have brought it. You have got it there, under your arm. Then she will come home. She will have to. She cannot go back without it.', 'He had one like that. It was on the hook, behind the door. I found it on the first day, and I never moved it, and I never told him that I had seen it. I could have hidden it. I have thought about that for nineteen years. ...Give it to me. Take this. Please go, before I hear what I am doing.'] : ['You left it there. Then she is with them. She is with him.', 'When she was a baby she was always cold. The only thing that would stop her crying was if I put her in the water. I knew. I think that I have been saying goodbye to her since then. Thank you for telling me the truth. Did she look well?'],
  () => { pay(S.world.ssSkin === 'take' ? 120 : 60); give('j_ring_copper'); set('ss_merrin', 100); disp('merrin', S.world.ssSkin === 'take' ? 10 : 25); R.journal(S.world.ssSkin === 'take' ? 'Lira has come home to Merrin. In the evenings she sits at the end of the west pier. She does not speak.' : 'Lira stayed with the seals. Every Sunday Merrin rows out to Seal Rock, and leaves some fish.'); });
// ---------- 10. Wolves in the Barley (Ottery) ----------
QD.ss_ottery = { name: 'Wolves in the Barley', mark: s => s === 10 ? spot('bramble') : null, stages: {
  10: 'The wolves have been coming down off the moor, into Farmer Ottery\'s barley, at Bramblemoor. He will pay me if I kill four of them, near the farm.',
  20: 'I have killed four wolves, near Bramblemoor.', 100: 'Farmer Ottery has paid me. He stood at the gate and watched me go, until I was past the last of the turnips.' } };
topic('ottery', 'How is the farm?', () => !st('ss_ottery'), ['It is wolves, this year. They lie down in the barley, to sleep. They have had eleven of the sheep. I have been getting up in the night, to stand there with a lantern, and they look at me. I do not think that they are even afraid.', 'If somebody was to kill four of them, near the farm, then I would pay ninety coin. I have worked it out. It is the seed money. But there is no use in having the seed, if I have not got anybody left to walk behind.'], () => { set('ss_ottery', 10); S.world.ssWolf = 0; });
topic('ottery', 'Four wolves', () => st('ss_ottery') === 20, ['All four? Then I am going to go to bed. I have not had my boots off since Tuesday.', 'Here is the ninety. And there is a roast. I had put it by for a feast day, and I cannot think of a better one. Would you eat it here? It is a big table, and there is only me.'], () => { pay(90); give('f_roast', 2); set('ss_ottery', 100); disp('ottery', 20); });
// ---------- 11. Beacon Night (Harl, Cragwick) ----------
QD.ss_harl = { name: 'Beacon Night', mark: s => s === 10 || s === 15 ? spot('cragwick') : null, stages: {
  10: 'Harl says that on dark nights the drowned climb up the cliff path to Cragwick. He would like somebody to stand at the tower with him, after dark.',
  15: 'The drowned are coming up the cliff, at Cragwick.', 20: 'We held them, at Cragwick. I should speak to Harl.', 100: 'Harl lit the beacon for me. He said that he had never lit it because he was glad before.' } };
topic('harl', 'Seen anything?', () => !st('ss_harl'), ['There were ships with no lamps on them. That is four times, this month. And after the ships there are the drowned. They come up the path, one behind another, and they do not make any noise, and they look at the houses.', 'Would you come back here when it is dark? You would only have to stand by the tower. I have been doing it by myself. I have got so that I do not know whether I have really seen a thing, and I would like somebody to say to me, "Yes. I saw that."'], () => set('ss_harl', 10));
topic('harl', 'It is over', () => st('ss_harl') === 20, ['They have gone. That is all of them, for tonight. You did see them? It was not only me? Thank you. You do not know what that is worth.', 'I would like you to have this. It is from the garrison at Kell. I was one of them, before the fort fell. I was sent down for more oil. I was away for an hour.'], () => { pay(150); give('a_helm_steel'); set('ss_harl', 100); disp('harl', 25); });
let harlWave = [];
// ---------- 12. The Brother at Fort Kell (Agna) ----------
QD.ss_agna = { name: 'The Brother at Fort Kell', mark: s => s === 10 ? spot('fortkell') : s === 20 ? spot('cragwick') : null, stages: {
  10: 'Agna Gale\'s brother is called Wil. He went to Fort Kell, to dig for the old garrison\'s pay chest. That was a month ago.',
  20: 'I found Wil Gale, by the east wall of Fort Kell. He was dead. I have his ring.', 100: 'I told Agna about her brother.' } };
topic('agna', 'You keep looking at the door', () => !st('ss_agna'), ['I am listening for my brother. Wil. He went up to Fort Kell a month ago, to dig for the garrison\'s pay chest. He was going to buy me some new doors. He said, "I will be back on Thursday, Ag, do not lock it."', 'I have not locked it. That is why it is so cold in here. If he is dead, then I would like to be told. I would only like to know if I can shut the door.'], () => set('ss_agna', 10));
X.ssBody = () => { if (st('ss_agna') !== 10) return; give('j_ring_copper'); set('ss_agna', 20); X.toast?.('There is a copper ring, and a shovel with a broken handle. There are bones all round him, and they are not all his.', 'quest');
  const s = PL.body; for (let i = 0; i < 3; i++) { const q = Gm.safeSpot(s.x - 6 + i * 4, s.z - 8), m = Gm.spawnMob('skeleton', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = G.player; } };
topic('agna', 'I found Wil', () => st('ss_agna') === 20, ['...Tell me.'], null, () => [
  { t: 'He died fighting them. He did not run.', then: () => { take('j_ring_copper'); pay(120); set('ss_agna', 100); disp('agna', 25); R.journal('I told Agna that her brother had died fighting. I do not know whether it is true.'); return { lines: ['Did he? Wil did? He was afraid of the dog. ...Thank you. I am going to write that to our mother. I am going to write it down just as you said it.', 'You keep the money. No, give me the ring. I gave him that. It cost me two coin, at the Fair, and he never took it off. I am going to go and lock the door now.'] }; } },
  { t: 'He was digging for the money. They came up behind him.', then: () => { take('j_ring_copper'); pay(120); set('ss_agna', 100); disp('agna', 15); return { lines: ['He would have had his back to them. He would have been singing. He always sang when he was digging. Oh, the silly boy. It was only a door.', 'Thank you. You could have told me something else. I saw you think about it. Take this, and would you pull that shut behind you, when you go? Pull it hard.'] }; } }]);
// ---------- 13. Grandad's Cairn (Dunstan, Gull Isle) ----------
QD.ss_dunstan = { name: "Grandad's Cairn", mark: s => s === 10 ? spot('gullisle') : s === 20 ? { x: 84, z: -1022 } : null, stages: {
  10: 'Dunstan Salter\'s grandfather buried his savings on Gull Isle, under a cairn of four stones. He did not tell anybody until the week that he died. Dunstan cannot swim.',
  20: 'I dug up what Dunstan\'s grandfather had buried, on Gull Isle.', 100: 'I spoke to Dunstan about his grandfather\'s money, and that is the end of it.' } };
topic('dunstan', 'Something on your mind?', () => !st('ss_dunstan'), ["How far would you say it is out to Gull Isle? In a boat, I mean. Somebody told me you can get there and back in less time than it takes to be sick. I know for a fact I can be sick before they get the rope off.", "Grandad had his savings out there. Told me just before he died. Four stones piled up one on top of another and the money underneath. I asked him how much and he started telling me about a dog he used to have.", "Good. You dig it up and we’ll go halves. I can’t swim and you’ve heard how I get on in boats. If you come across anything out there with a little white ear it’s welcome to stay where it is."], () => set('ss_dunstan', 10));
X.ssCairn = () => { if (st('ss_dunstan') !== 10) return; S.gold += 240; give('gem_pearl', 1); X.sfx?.('coin'); X.toast?.('There is an oilskin bag, with 240 coin in it, and a pearl.', 'loot'); set('ss_dunstan', 20); };
topic('dunstan', 'About your grandad\'s money', () => st('ss_dunstan') === 20, ["Well? Were they big stones? I’ve been trying to work out how much a man his age could’ve lifted. Go on, how much was under there?"], null, () => [
  { t: 'Two hundred and forty. Here is your half.', then: () => { if (S.gold < 120) return { lines: ["Did you stop for a bite to eat on the way back? I’d like to know where so I can stay away from the place. Come and see me when you’ve got my half together."] }; S.gold -= 120; set('ss_dunstan', 100); disp('dunstan', 25); X.sfx?.('coin'); return { lines: ["A hundred and twenty for me? He used to come round here with his own bit of paper to wrap the fish in so I’d take a penny off. Dear old Grandad. I wish I’d let him have the penny more often.", "Keep it, you’ve done all the wet work. If my mother asks you what was in there you can tell her exactly how much I got. Give me a little while to get to the shops first."] }; } },
  { t: 'There was nothing there. Somebody got to it first.', then: () => { set('ss_dunstan', 100); return { lines: ["Oh. I suppose if he told me about it he could’ve told any number of people. We had the whole street in to see him that last week. Thank you for going all that way to look."] }; } }]);
// ---------- what happens out there ----------
on('kill', (e, byMe) => {
  if (!byMe) return; const W = S.world;
  if (st('ss_oona') === 10 && (e.mk === 'drowned' || e.mk === 'ghostcrew') && near({ x: 0, z: -1000 }, 160)) { W.ssOona = (W.ssOona || 0) + 1; if (W.ssOona >= 6) { set('ss_oona', 20); X.toast?.('That is six of the drowned. I should tell Mother Oona.', 'quest'); } }
  if (st('ss_pruitt') === 10 && (e.mk === 'crab' || e.mk === 'bigcrab') && near(spot('gullsend'), 70)) { W.ssCrab = (W.ssCrab || 0) + 1; if (W.ssCrab >= 5) { set('ss_pruitt', 20); X.toast?.('That is five crabs. I should tell Widow Pruitt.', 'quest'); } }
  if (st('ss_ottery') === 10 && e.mk === 'wolf' && near(spot('bramble'), 110)) { W.ssWolf = (W.ssWolf || 0) + 1; if (W.ssWolf >= 4) { set('ss_ottery', 20); X.toast?.('That is four wolves. I should tell Farmer Ottery.', 'quest'); } }
  if (e === clatter) { clatter = null; set('ss_clatter', 20); give('sh_clatter'); X.toast?.('Old Clatter is dead.', 'quest'); }
  if (st('ss_harl') === 15 && harlWave.includes(e) && harlWave.every(m => m.dead)) { harlWave = []; set('ss_harl', 20); X.toast?.('Cragwick has held. I should speak to Harl.', 'quest'); }
});
let tS = 0;
function tick(dt) {
  if ((tS -= dt) > 0 || !S.world || !G.player || G.cell?.id !== 'vale' || !PL.body) return; tS = 1; const W = S.world, ss = W.ss || {}, nt = night();
  PL.body.gone = st('ss_agna') !== 10; PL.cairn.gone = st('ss_dunstan') !== 10; PL.skin.gone = st('ss_merrin') !== 10; PL.skinM.visible = st('ss_merrin') !== 20 || W.ssSkin !== 'take';
  PL.walker.gone = !(st('ss_peg') === 10 && nt); PL.walkerM.visible = (st('ss_peg') === 10 || st('ss_peg') === 100) && nt;
  for (const [i, c] of PL.crates.entries()) { const got = !!ss.crates?.[i]; c.o.gone = got || st('ss_tamsin') !== 10; c.m.visible = !got; }
  // Pruitt's crabs come up the beach at night
  if (st('ss_pruitt') === 10 && nt && near(spot('gullsend'), 45) && W.ssCrabNight !== dayOf()) { W.ssCrabNight = dayOf(); const g = spot('gullsend'); for (let i = 0; i < 5; i++) { const q = Gm.safeSpot(g.x - 10 + i * 5, g.z - 22), m = Gm.spawnMob('crab', q.x, q.z, {}); m.hostilePC = true; } X.toast?.('There is a clicking noise on the beach. It is coming from a good many places.', 'warn'); }
  // Old Clatter, at night, on Seal Rock
  if (st('ss_clatter') === 10 && nt && !clatter && near(spot('sealrock'), 40)) { const s = spot('sealrock'), q = Gm.safeSpot(s.x - 2, s.z + 2); clatter = Gm.spawnMob('bigcrab', q.x, q.z, {}); clatter.name = 'Old Clatter'; clatter.hp = clatter.hpMax = 420; clatter.lvl = 12; clatter.dmgMul = 1.6; clatter.hostilePC = true; clatter.ai.tgt = G.player; X.toast?.('Something as big as a cart is climbing up out of the sea.', 'warn'); X.sfx?.('alarm'); }
  if (clatter && (clatter.dead || clatter.gone) && st('ss_clatter') === 10 && !near(spot('sealrock'), 60)) clatter = null;
  // Harl's night: the drowned climb the cliff
  if (st('ss_harl') === 10 && nt && near(spot('cragwick'), 30)) { set('ss_harl', 15); const g = spot('cragwick'); harlWave = []; for (let i = 0; i < 5; i++) { const q = Gm.safeSpot(g.x - 12 + i * 5, g.z - 30), m = Gm.spawnMob('drowned', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = G.player; harlWave.push(m); } X.toast?.('Harl is shouting. The drowned are on the cliff path.', 'warn'); X.sfx?.('alarm'); }
  if (st('ss_harl') === 15 && !near(spot('cragwick'), 90)) { for (const m of harlWave) if (!m.dead) Gm.removeEnt(m); harlWave = []; set('ss_harl', 10); }   // walked off, or reloaded: try another night
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
X.sideTest = { PL, tick: () => { tS = 0; tick(1); }, clatter: () => clatter, harl: () => harlWave };
