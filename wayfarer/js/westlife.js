// Wayfarer: life in the Red Reach (Build 6.1). Wild things (coyotes, dust scorpions, a bear gone red with dust, and
// Listeners at the crater by night), Sheriff Vantry's posse as a guild, three companions who can also be courted
// (Ketta of the Hollow, Deputy Lyle Pask, and Lark Vossel of the Red Mesa), and eight smaller stories.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { standing } from './propart.js';
import { NPCS, SPAWNS } from './people.js';
import { Q } from './quests.js';
import { HOUSES, JOBS, houseTopics } from './work.js';
import { COMP } from './companions.js';
import { ROM, addCourt, addLater } from './marriage.js';
import { card, bind, open, close } from './ui.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const ap = (k, n) => { const a = S.world.approve = S.world.approve || {}; a[k] = Math.max(-100, Math.min(100, (a[k] || 0) + n)); };
const travels = k => (S.followers || []).includes(k);
const AMB = [];
function ambush(q, stage, at, mobs, next, o = {}) { AMB.push({ q, stage, at, mobs, next, r: o.r || 30, night: o.night, say: o.say, done: o.done, ents: [] }); }
function ambTick() {
  for (const a of AMB) {
    if (st(a.q) !== a.stage) { a.ents = []; continue; } const at = typeof a.at === 'function' ? a.at() : a.at; if (!at) continue;
    if (!a.ents.length) { if (!near(at, a.r) || (a.night && !night())) continue;
      for (const [mk, n, name, hpM] of a.mobs) for (let i = 0; i < n; i++) { const q = Gm.safeSpot(at.x + (i - n / 2) * 3, at.z - 10 - (name ? 3 : 0)), m = Gm.spawnMob(mk, q.x, q.z, {}); if (name) m.name = name; if (hpM) { m.hp = m.hpMax = Math.round(m.hpMax * hpM); m.lvl += 2; } m.hostilePC = true; m.ai.tgt = G.player; a.ents.push(m); }
      X.toast?.(a.say || 'Trouble.', 'warn'); X.sfx?.('alarm'); continue; }
    if (a.ents.every(m => m.dead)) { a.ents = []; set(a.q, a.next); a.done?.(); X.toast?.(`${QD[a.q].name}: done here.`, 'quest'); continue; }
    if (!near(at, a.r * 3)) { for (const m of a.ents) if (!m.dead) Gm.removeEnt(m); a.ents = []; }
  }
}
const QQ = (id, name, at, s10, s20, s100) => { QD[id] = { name, mark: s => s === 10 ? (typeof at === 'function' ? at() : at) : null, stages: { 10: s10, 20: s20, 100: s100 } }; };
// ---------- places these stories need ----------
const PL = {};
EXTRA.push(cell => {
  const { yOf, GB, M, TILE, DARKW } = PH, mesh = (x, z, yaw, fn, n, o, file) => standing(cell.group, x, yOf(x, z), z, yaw, fn, n, o, file);
  const touch = (id, x, z, name, verb, act) => { const o = { kind: 'touch', id, x, y: yOf(x, z), z, r: 2.2, name, verb, act, gone: true }; cell.objs.push(o); return o; };
  { const x = -760, z = -238; PL.pros = touch('prosbody', x, z, 'A Dead Prospector', 'Search', () => X.wlPros?.()); mesh(x, z, .5, g => { g.box(.5, .22, 1.7, { p: [0, .11, 0], col: 0x6a5a48 }); g.sph(.2, 6, 5, { p: [0, .2, .95], col: 0xe8e0c8 }); g.cyl(.03, .03, 1.2, 4, { p: [.5, .1, 0], r: [Math.PI / 2, 0, 0], col: DARKW }); }, 'g_body', { t: [0x9a7a5a] }); }
  { const x = -720, z = 152; PL.cache = touch('proscache', x, z, 'A Cairn under the Red Rock', 'Dig', () => X.wlCache?.()); mesh(x, z, 0, g => { for (let i = 0; i < 4; i++) g.ico(.5 - i * .08, 0, { p: [0, .3 + i * .38, 0], col: [0xa0543a, 0xe0926a] }); }, 'x_cairn', null, 'west'); }
  { const s = cell.spots.redmesa, x = s.x + 16, z = s.z + 9; PL.grave = touch('jemgrave', x, z, "Jem Vossel's Grave", 'Kneel', () => X.wlGrave?.()); mesh(x, z, 0, g => { g.box(.9, .3, 1.8, { p: [0, .15, 0], col: [0x9a5a3a, 0xc07a52] }); g.box(.1, 1, .1, { p: [0, .5, -.9], col: DARKW }); g.box(.6, .1, .1, { p: [0, .75, -.9], col: DARKW }); }, 'x_grave', null, 'west'); PL.graveM = true; }
});
// ---------- wild things ----------
// (the spawn table lives in people.js; these are added to it)
SPAWNS.push(
  { id: 'wcoy1', mob: 'coyote', x: -620, z: 40, n: 3, r: 16, resp: 2 }, { id: 'wcoy2', mob: 'coyote', x: -1050, z: 120, n: 3, r: 18, resp: 2 }, { id: 'wcoy3', mob: 'coyote', x: -1330, z: -120, n: 3, r: 16, resp: 2 },
  { id: 'wscor1', mob: 'scorpion', x: -700, z: -232, n: 2, r: 10, resp: 2 }, { id: 'wscor2', mob: 'scorpion', x: -1100, z: -86, n: 2, r: 10, resp: 2 }, { id: 'wscor3', mob: 'scorpion', x: -1500, z: 196, n: 3, r: 12, resp: 2 },
  { id: 'wbear', mob: 'dustbear', x: -1300, z: 300, n: 1, r: 14, resp: 5 }, { id: 'wlisten', mob: 'listener', x: -1600, z: 80, n: 3, r: 14, resp: 1, when: 'night' },
  { id: 'wriders', mob: 'mesarider', x: -1080, z: 200, n: 2, r: 12, resp: 3 }, { id: 'wrust', mob: 'rustwalker', x: -1010, z: -316, n: 2, r: 8, resp: 3 });
// ---------- the posse: Sheriff Vantry's bounty work ----------
Object.assign(HOUSES, { posse: { n: "the Sheriff's Posse", boss: 'vantry', ask: 'Any bounties going?', ranks: ['Posse-Hand', 'Deputy', 'Senior Deputy', 'Marshal'], ok: () => st('west4') === 100 && S.world.westSide !== 'redmesa',
  no: ['Bounties are Combine business. Come back when the Combine trusts you, which is to say never if you ride with Ruby Carn.'],
  up: ['Posse-Hand. You ride when I say ride.', 'Deputy. Here is a badge. It cost me a month\'s pay, so do not lose it.', 'Senior Deputy. People cross the street when they see you now. Enjoy it.', 'Marshal. The Reach has more law in it than it did. Most of it is you. Fifteen a day, out of the bounty fund.'],
  gifts: { 2: ['p_heal2', 'p_heal2', 'arrow_iron'], 3: ['a_helm_steel', 'sh_kite'], 4: ['gem_star', 'a_cuirass_steel'] },
  done: ['Bounty\'s good. Here.', 'Clean. The Combine likes clean.', 'Paid out of the fund. Do not spend it at Dora\'s. Do. I do not care.'] } });
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} of: ${item === 'x_humore' ? 'singing ore' : item}.` });
Object.assign(JOBS, { posse: [slay('riders', ['mesarider'], 3, 140, 'Three Mesa riders, out on the Mesa Trail. Bounty on each. Bring back the bounty, not the riders.', 'Kill three Mesa riders.'),
  slay('coyote', ['coyote'], 4, 70, 'Coyotes in the Combine\'s mule pens. Four of them. The mules are very upset.', 'Kill four coyotes.'), slay('scorp', ['scorpion'], 3, 90, 'Dust scorpions on the Ore Road. Three. Big ones. Bring boots.', 'Kill three dust scorpions.'),
  slay('listen', ['listener'], 3, 150, 'Listeners at the crater after dark. Three of them, put down. They used to be people. They are not now.', 'Put down three Listeners at night.'), bring('ore', 'x_humore', 2, 120, 'Two lumps of singing ore. Somebody upstairs wants to know what it is. Do not tell me; I do not want to know.')] });
houseTopics('posse');
{ const owed = () => { const w = S.world.work?.posse; if (!w || (S.fac.posse | 0) < 4) return 0; const from = Math.max(w.cut ?? w.rankDay ?? dayOf(), dayOf() - 30); return (dayOf() - from) * 15; };
  topic('vantry', "The marshal's cut", () => owed() > 0, () => [`${owed()} coin from the bounty fund. Sign here. Do not read the rest.`], () => { const n = owed(); S.world.work.posse.cut = dayOf(); pay(n); }); }

// ---------- companions ----------
Object.assign(COMP, {
  ketta: { mor: { murder: -25, theft: -4, necromancy: -30 }, gift: [['arrow_iron', 30]], join: () => st('west4') === 100 && S.world.westSide !== 'combine', joinSay: 'You want me to walk with you? Somebody should, out here. You walk like the ground is not listening.',
    say: ['Do not step there. Scorpion. There. See?', 'The hum is louder tonight. Or I am listening harder.', 'In the Vale they called us thieves. Out here we are just people who are good at being thirsty.', 'Mother Ash says the sky is a lid. I think it is a window.'] },
  pask: { mor: { murder: -20, theft: -8, assault: -4 }, gift: [['p_heal2', 3]], join: () => st('west4') === 100 && S.world.westSide !== 'redmesa', joinSay: 'Ride with you? The Sheriff said keep an eye on you. This is keeping an eye on you. Technically.',
    say: ['Badge says deputy. Means duck when I say duck.', 'I bought this badge. Month\'s pay. I keep meaning to find out if it was worth it.', 'Ironwater was nice once. Before the water belonged to somebody.', 'Do you ever wonder if you are one of the good ones? I wonder that a lot.'] },
  lark: { mor: { murder: -10, theft: 2 }, gift: [['w_dagger_iron', 1]], join: () => (S.world.westRep?.redmesa || 0) >= 15 || flag('larkForgave'), joinSay: 'Ruby says you are all right. Ruby is wrong about people a lot. Let us find out.',
    say: ['My brother could ride before he could walk. He was a terrible walker.', 'The Combine owns the water. We own the night. Seems fair.', 'Ruby took me in when I was eleven. Do not tell her I said that like it mattered.', 'If you get shot, I am keeping your boots.'] },
});
Object.assign(ROM, {
  ketta: { want: 'x_crowfeather', date: { cell: 'vale', x: -1440, z: -196, yaw: Math.PI, hours: [20, 23], where: 'the Hollow, at the fire, after dark' },
    talk: ['Why do the Hollowfolk stay out here?', ['Because the Vale threw us out, and the Reach did not. That is the whole story. The rest is details and thirst.', 'I was born in the caves. I have never seen rain fall on grass. Is it as good as they say?'],
      [['It is better. I will show you some day.', 'good', 'You will? ...I will hold you to that. I hold people to things.'], ['The Vale was wrong to throw you out.', 'good', 'It was. Nobody from the Vale has ever said so. Say it again.'], ['Grass is overrated.', 'bad', 'Then go back to it.']]],
    ask: ['Crow feathers. Black ones, from the Vale. Our birds are all dust-coloured. I want something dark to wear in my hair.'],
    got: ['Black as the deep shaft. These are wonderful.', 'I will wear them where everyone can see.'], gotStolen: null,
    dateAsk: ['Come to the Hollow\'s fire tomorrow night. Late. When the old ones have gone to sleep.'],
    dateLines: ['Here. Sit. Look up.', 'Out here you can see all of them. Every star. Mother Ash says they are counting us. I say we are counting them.'],
    dateChoice: [['Count stars with her.', 'good', 'You lose count at four hundred and twelve. She does not. She does not say what number she got to.'], ['Kiss her.', 'good', 'She tastes of woodsmoke. "Count that," she says.']],
    trouble: ['The Combine has offered the Hollow water. Real water, piped, for nothing. All we have to do is move out of the caves and let them dig under them.', 'Ash will say no. Half the children are sick from bad water. I do not know what to say.'],
    troubleChoice: [['Say no, and I will find water another way.', 'good', 'Another way. With you finding it. ...All right. I believe you, which is strange for me.'], ['Take the water, but not the digging. Bargain.', 'soft', 'Bargain with the Combine. Ha. You know, you might be able to.'], ['Take it. Water is water.', 'bad', 'Then you do not understand what they would dig up. Go.']],
    confess: ['I have watched that lift for three years, waiting for something to come up it. Then you did.', 'I love you. I think I was waiting for you. Do not let it go to your head.'],
    yes: 'Good. Now we are both waiting for the same thing.', no: 'All right. I will go back to watching the lift.',
    propose: ['An amulet. In the Hollow we give a feather. Ask me anyway.'], accept: 'Yes. Your Temple, in the Vale, at noon. I will see grass. And rain, maybe.',
    vow: 'I promise to watch for you like I watched the lift, and to never stop counting the days until you come up out of whatever hole you have gone down.',
    home: ['A house. With a roof. I will sleep on it the first night. I want to see the stars from somewhere new.'], meal: 'f_ration' },
  pask: { want: 'b_law', date: { cell: 'vale', x: -852, z: -60, yaw: Math.PI, hours: [20, 23], where: 'the water tower in Ironwater, after dark' },
    talk: ['Why did you buy the badge?', ['Because it was that or the mine. My father went down Deepcut. He came up humming. Then he did not come up at all.', 'A badge was a month\'s pay. I thought it would make me somebody who could stop that happening.'],
      [['You still could.', 'good', 'Could I? You keep saying things like that. I keep half believing you.'], ['I am sorry about your father.', 'good', 'Thank you. Nobody in Ironwater says that. They just look at Deepcut.'], ['A badge is just tin.', 'bad', 'Then I am just a man with some tin. Good night.']]],
    ask: ['There is a book of the Vale\'s law, the Fourfold Law. They sell it at your Temple. I want to know what real law looks like. Ours is just whatever the Baron says.'],
    got: ['"The Watch serves the Vale, not the Warden." ...Huh. Huh! Listen to this.', 'I am going to read this to the Sheriff. Bits of it. The safe bits.'], gotStolen: null,
    dateAsk: ['Meet me at the water tower tomorrow night. I climb it when I want to think. You can climb it too, if you do not mind heights.'],
    dateLines: ['Mind the third rung. It is not there.', 'From up here the Reach looks like it could be anything. You cannot see who owns it from up here.'],
    dateChoice: [['Sit with him on the tank.', 'good', 'The tin of the tank is still warm from the sun. You sit until the lamps in town go out one by one.'], ['Kiss him.', 'good', 'He nearly falls off the tower. He does not mind.']],
    trouble: ['The Sheriff wants me to evict a family from the boarding house. They owe the Combine for water. Four children.', 'If I do not, I lose the badge. If I do, I am exactly what I bought the badge not to be.'],
    troubleChoice: [['Do not do it. I will pay what they owe.', 'good', 'You would... All right. All right. Then I keep the badge and my conscience. That has never happened before.', 250], ['Tell the Sheriff you could not find them.', 'soft', 'Lie to the Sheriff. Badly. He will know. ...He might let it go. He has children too.'], ['Do your job, Deputy.', 'bad', 'Yes. That is what I am, then. Good night.']],
    confess: ['I have arrested eleven people and liked none of it. I have liked every minute I spent with you.', 'I love you. Is that against some rule? I would like to know before I break it.'],
    yes: 'Then I will break it. Gladly. Write that down.', no: 'All right. Thank you for being honest. Nobody in Ironwater is.',
    propose: ['An amulet. Is this a proposal or an arrest? I would accept either, from you.'], accept: 'Yes. The Vale\'s Temple, noon. I will wear the badge. No. I will not wear the badge.',
    vow: 'I promise to be the law for you, and with you, and never against you.',
    home: ['A house nobody can evict us from. I will sleep for a week.'], meal: 'f_stew' },
  lark: { want: 'f_candyapple', date: { cell: 'vale', x: -1180, z: 256, yaw: 0, hours: [21, 24], where: 'the top of the Red Mesa camp, late' },
    talk: ['What happened to your family?', ['The Combine raised the water price the summer I was eleven. My mother would not pay. They shut off the Vossel well. She died of the thirst fever. Jem and I came to Ruby.', 'Ruby taught us to ride and to rob. Jem was better at both.'],
      [['The Combine has a lot to answer for.', 'good', 'It does. Somebody should make it answer. I keep thinking it might be you.'], ['You and Jem survived. That counts.', 'good', 'It does. It does count. Thank you.'], ['Lots of people pay for water.', 'bad', 'Then go and buy some.']]],
    ask: ['A candy apple. They sell them in the Vale, at the fair, my mother said. She had one once. I have never had anything that was only for being nice.'],
    got: ['It is so red. Is it supposed to be this red? ...It is. Oh.', 'I am going to eat it very slowly.'], gotStolen: null,
    dateAsk: ['Come up to the top of the camp tomorrow night. Late. You can see Ironwater from up there, and its lamps. It looks small.'],
    dateLines: ['There. Ironwater. All that water and it looks like a handful of sparks.', 'Some day I am going to walk in there and pour a bucket of their water on the ground in front of everyone. Just to watch it soak in.'],
    dateChoice: [['Promise to bring the bucket.', 'good', 'She laughs, a real one, and leans into your shoulder.'], ['Kiss her.', 'good', 'She grabs your collar first. "I was going to," she says. "You were slow."']],
    trouble: ['Ruby wants me to lead a raid on the Combine\'s water wagon. Real guards. Real fighting. If I do it, I am a captain.', 'If people die, it is my name on it.'],
    troubleChoice: [['Lead it, and I will ride with you so nobody dies.', 'good', 'Nobody dies. With you there. ...All right. We do it your way.'], ['Tell Ruby you want a different job.', 'soft', 'A different job. She will laugh. Then she will think about it. She always thinks about it.'], ['Do it. Captains do what they must.', 'bad', 'Then I will. You do not have to watch.']],
    confess: ['I steal things for a living. I have never wanted to keep anything. I want to keep you.', 'I love you. Do not make a face.'],
    yes: 'Good. You are kept, then. No returns.', no: 'Fine. Fine. I am going to go and rob something.',
    propose: ['An amulet. Mesa folk do not marry. Ask me anyway. I want to see what it is like.'], accept: 'Yes. In the Vale. At noon. Ruby is going to cry and pretend it is the dust.',
    vow: 'I promise to steal only what we need, to share the water, and to come home to you with whatever I took.',
    home: ['A house with a well. Our own well. I am going to drink until I am sick.'], meal: 'f_roast' },
});
for (const k of ['ketta', 'pask', 'lark']) { addCourt(k); addLater(k); }
// ---------- the smaller stories ----------
// 1. Water in the Well (Dora)
QQ('wl_dora', 'Water in the Well', null, 'Dora\'s pump at the Dry Well has cracked. Brann can mend it if someone brings him three iron ingots.', 'Brann has a new pump-arm for Dora.', 'The Dry Well has water again. Dora charges the same for it.');
topic('dora', 'Business good?', () => st('west4') === 100 && !st('wl_dora'), ['Pump\'s cracked. No pump, no water. No water, the Dry Well is just the Well.', 'Brann can make a new arm for it if he gets iron. Three ingots. Combine will not sell me any.'], () => set('wl_dora', 10));
topic('brann', 'Iron for Dora\'s pump', () => st('wl_dora') === 10 && has('g_iron', 3), ['Three ingots. Good. Give me an hour.', 'Here. Pump-arm. Tell her it is free. Tell her it is not free next time.'], () => { R.removeItem('g_iron', 3); set('wl_dora', 20); });
topic('dora', 'Your pump-arm', () => st('wl_dora') === 20, ['Brann made it? For free? ...I am going to give him free beer for a week. Do not tell him it is a week.', 'And you. Room upstairs is yours whenever. And this.'], () => { set('wl_dora', 100); pay(90); disp('dora', 20); setFlag('doraRoom'); });
// 2. Singing Steel (Brann)
QQ('wl_brann', 'Singing Steel', null, 'Brann Coldiron does not like the ore from Deepcut, but he wants to know what it does in a forge. Three lumps of singing ore.', '', 'Brann made a hammer out of singing ore. It hums when it hits things.');
topic('brann', 'The ore from Deepcut', () => st('west6') === 100 && !st('wl_brann'), ['That ore sings in the forge. I hate it. I want to know what it does. Bring me three lumps and I will make you something, and then I will never touch it again.'], () => set('wl_brann', 10));
topic('brann', 'Three lumps of singing ore', () => st('wl_brann') === 10 && has('x_humore', 3), ['Right. Stand back. Further.', '...There. A hammer. It hums when it hits something. I did not ask it to. Take it away from my forge.'], () => { R.removeItem('x_humore', 3); set('wl_brann', 100); give('w_humhammer'); });
// 3. The Lost Wagon (Hix)
QQ('wl_hix', 'The Lost Wagon', { x: -700, z: -232 }, 'Hix Morrow\'s supply wagon went off the road into the Red Gash. The driver ran. The scorpions did not.', 'The scorpions around Hix\'s wagon are dead and the goods are safe.', 'Hix has his goods back. He charged me for the ones that broke.');
topic('hix', 'Something wrong?', () => st('west4') === 100 && !st('wl_hix'), ['My wagon is in the Gash, south-east of the Dust Well. Driver says a scorpion the size of a door came out of the rocks. Driver is a liar, but not usually about size.', 'Get it back. I will pay. Grudgingly.'], () => set('wl_hix', 10));
ambush('wl_hix', 10, { x: -700, z: -232 }, [['scorpion', 3], ['scorpion', 1, 'Old Stinger', 2.4]], 20, { say: 'An overturned wagon, and around it, clicking. Then something the size of a door climbs over it.' });
topic('hix', 'Your wagon', () => st('wl_hix') === 20, ['All of it? Except the lamp oil. The scorpions drank the lamp oil? ...Fine.', 'Here. And a discount, for a while. Do not get used to it.'], () => { set('wl_hix', 100); pay(150); disp('hix', 25); });
// 4. The Book of Names (Ell, then Mother Ash)
QQ('wl_ell', 'The Book of Names', () => spot('hollow'), 'Quartermaster Ell wants her book of the Undercity\'s dead taken to someone who will keep it. Mother Ash keeps the names of the Hollow\'s dead.', '', 'Mother Ash took the Undercity\'s book of names. She is reading every one aloud.');
topic('ell', 'Is there anything else?', () => flag('ellRest') && !st('wl_ell'), ['My book. Four hundred names. Everyone who served down here. Take it up into the light, to someone who keeps names. Somebody up there must.'], () => { set('wl_ell', 10); give('b_ellbook'); });
topic('ash', 'A book of names from below', () => st('wl_ell') === 10 && has('b_ellbook'), ['Names. From the buried city. ...We keep names. Every Hollowfolk who dies, we say their name at the fire.', 'We will say these too. All four hundred. It will take a while. We have a while.'], () => { R.removeItem('b_ellbook', 1); set('wl_ell', 100); disp('ash', 25); give('gem_star'); });
// 5. A Dead Prospector, and his cairn
QQ('wl_pros', "A Prospector's Last Map", () => ({ x: -720, z: 152 }), 'A dead prospector in the Red Gash had a map: a cairn under the red rock north of the Dust Well.', '', 'I dug up the dead prospector\'s cache.');
X.wlPros = () => { if (st('wl_pros')) return true; set('wl_pros', 10); R.journal('A dead prospector in the Gash, a long time dead. His map shows a cairn north of the Dust Well.'); X.toast?.('Bones, a pick, and a map in an oilskin. A cross north of the Dust Well, under a red rock.', 'quest'); return true; };
X.wlCache = () => { if (st('wl_pros') !== 10) { X.toast?.('Just stones.'); return true; } set('wl_pros', 100); S.gold += 180; give('x_humore', 2); give('a_wreckboots'); X.sfx?.('coin'); X.toast?.('An oilskin bag: 180 coin, two lumps of singing ore and a pair of iron boots.', 'loot'); return true; };
// 6. Jem's Grave (Lark), if Jem died at the Dust Well
QQ('wl_jem', "Jem's Grave", () => spot('redmesa'), 'Lark Vossel\'s brother Jem died at the Dust Well. I killed him. She knows. A grave at the Red Mesa camp, and something said there, might be a start.', '', 'I knelt at Jem Vossel\'s grave. Lark watched me do it.');
topic('lark', 'You know who I am', () => st('west5') === 100 && !st('wl_jem'), ['You killed my brother at the Dust Well. Over a water ticket.', 'I am not going to kill you. Ruby says not to. If you want to say something to him, his grave is behind the tents. If not, stay away from me.'], () => set('wl_jem', 10));
X.wlGrave = () => { if (st('wl_jem') !== 10) { X.toast?.('A cairn, a cross, and a water ticket nailed to it.'); return true; } set('wl_jem', 100); setFlag('larkForgave'); disp('lark', 30); R.journal('I knelt at Jem Vossel\'s grave and said I was sorry. Lark saw.'); X.toast?.('You kneel. You say his name. Behind you, someone lets out a breath she was holding.', 'quest'); return true; };
// 7. Badge Money (Pask's own quest)
QQ('wl_pask', 'Badge Money', null, 'Pask wants to quit the Combine and keep his badge. He bought it; the Combine says it is theirs. Three hundred coin buys it outright from the Sheriff.', '', 'Pask owns his badge now. He says it feels heavier.');
topic('pask', 'You look like you have a question', () => travels('pask') && !st('wl_pask') && (S.world.approve?.pask || 0) >= 10, ['I want to stop being the Combine\'s deputy and start being the Reach\'s. The badge is the Combine\'s, they say. Three hundred buys it from the Sheriff.', 'I have ninety. I am not asking. I am telling you, in case you ever wondered what I would want.'], () => set('wl_pask', 10));
topic('vantry', "Pask's badge", () => st('wl_pask') === 10, ['Three hundred, and it is his. He will be no use to the Combine after. He was not much use before.'], null, () => [{ t: 'Pay 300', then: () => { if (S.gold < 300) return { lines: ['Three hundred. You are short. The Combine counts.'] }; S.gold -= 300; set('wl_pask', 100); ap('pask', 30); disp('pask', 25); return { lines: ['Done. Tell him it is his. Tell him not to arrest me.'] }; } }, { t: 'Not yet.', then: () => null }]);
// 8. Ketta's Rain (Ketta's own quest): water for the Hollow, from the Undercity's old cistern
QQ('wl_ketta', "Rain for the Hollow", null, 'The Hollow\'s children are sick from bad water. Quartermaster Ell said the Undercity had a cistern. Its valve-wheel is a gear like the lift\'s.', '', 'Clean water runs from the old war pipes into the Hollow again.');
topic('ketta', 'Something on your mind?', () => travels('ketta') && !st('wl_ketta') && (S.world.approve?.ketta || 0) >= 10, ['The children at the Hollow are sick. Bad water. The Combine wants us to take theirs, and move.', 'The old ones say there was a pipe from the buried city once. If the war-folk had water down there, maybe it still runs.'], () => set('wl_ketta', 10));
topic('ell', 'The old cistern', () => st('wl_ketta') === 10, ['The cistern? Of course there is a cistern. Signed for it myself. Its pipe runs north-west, to the caves where the outcasts live. Lived.', 'The valve is by the lift. Turn the gear marked with a drop. I will show you which.'], null, () => [{ t: 'Turn the valve', then: () => { set('wl_ketta', 100); ap('ketta', 30); disp('ketta', 25); disp('ash', 20); R.journal('Ell showed me the cistern valve in the Undercity. Clean water runs to the Hollow again.'); return { lines: ['There. Hear that? Water, in pipes, for the first time in a hundred years. I do like a working system.'] }; } }]);
// ---------- the tick ----------
let tL = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tL -= dt) > 0 || !S.world || !G.player || !PL.pros) return; tL = 1; ambTick();
  PL.pros.gone = !!st('wl_pros'); PL.cache.gone = st('wl_pros') !== 10; PL.grave.gone = st('wl_jem') !== 10; }; }
X.westLifeTest = { AMB, PL, ambTick: () => { tL = 0; ambTick(); } };
