// Wayfarer: life in the Red Reach (Build 6.1). Wild things (coyotes, dust scorpions, a bear gone red with dust, and
// Listeners at the crater by night), Sheriff Vantry's posse as a guild, three companions who can also be courted
// (Ketta of the Hollow, Deputy Lyle Pask, and Lark Vossel of the Red Mesa), and eight smaller stories.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { westNpc, westExit, westObject } from './west.js';
import { ambush, ambMark, reportBoard } from './westwar.js';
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
const ap = (k, n) => { const a = S.world.approve = S.world.approve || {}; a[k] = Math.max(-100, Math.min(100, (a[k] || 0) + n)); };
const travels = k => (S.followers || []).includes(k);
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
  no: ['The bounties belong to the Combine. I cannot give them to somebody whom they do not trust. If you have been riding with Ruby Carn, then I would sooner that you did not tell me about it.'],
  up: ['You can ride with us, then. When I say that we are going, we go, and when I say that we are going home, then we go home. I have buried two who did not hear the second part.', 'You had better have a badge. It is not very bright. The man who had it before you was called Tull, and he was a good man. I would like you to know that.', 'Senior Deputy. You will find that people cross the street when they see you. I have never got used to it. I hope that you do not, either.', 'I am making you Marshal. There is more law in the Reach than there used to be, and I did not do that by myself. It is fifteen a day, out of the bounty fund. My father was the last Marshal here. I have never given it to anybody.'],
  gifts: { 2: ['p_heal2', 'p_heal2', 'arrow_iron'], 3: ['a_helm_steel', 'sh_kite'], 4: ['gem_star', 'a_cuirass_steel'] },
  done: ['That is right. Here is the money. Did you have any trouble? Sit down for a minute.', 'You brought back what you were sent for, and nothing else. I do not often see that.', 'It comes out of the fund. Go over to Dora\'s, and eat something hot, before you do anything else.'] } });
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} of: ${item === 'x_humore' ? 'singing ore' : item}.` });
Object.assign(JOBS, { posse: [slay('riders', ['mesarider'], 3, 140, 'There are three riders from the Mesa, out on the trail. They have been stopping the water carts. I would sooner have had them in a cell. I have asked them twice.', 'Kill three Mesa riders.'),
  slay('coyote', ['coyote'], 4, 70, 'There are coyotes getting into the mule pens. There are four of them, and they are starving, and I cannot blame them for it. But we have lost two mules.', 'Kill four coyotes.'), slay('scorp', ['scorpion'], 3, 90, 'There are three scorpions on the Ore Road, big ones. A boy was stung on Tuesday. He will keep the leg. Wear something thick on your feet.', 'Kill three dust scorpions.'),
  slay('listen', ['listener'], 3, 150, 'There are three Listeners at the crater, after it gets dark. They used to work at the Deepcut. I knew one of them. I would be grateful if you did not tell me which ones you had met.', 'Put down three Listeners at night.'), bring('ore', 'x_humore', 2, 120, 'They want two lumps of the singing ore, in the office upstairs. I do not know what it is for. I have asked, and I was told that it was a very good question.')] });
houseTopics('posse');
{ const owed = () => { const w = S.world.work?.posse; if (!w || (S.fac.posse | 0) < 4) return 0; const from = Math.max(w.cut ?? w.rankDay ?? dayOf(), dayOf() - 30); return (dayOf() - from) * 15; };
  topic('vantry', "The marshal's cut", () => owed() > 0, () => [`There are ${owed()} coin for you, out of the bounty fund. Sign just there. I have to fill in the rest of it myself, and I am always a week behind.`], () => { const n = owed(); S.world.work.posse.cut = dayOf(); pay(n); }); }

// ---------- companions ----------
Object.assign(COMP, {
  ketta: { mor: { murder: -25, theft: -4, necromancy: -30 }, gift: [['arrow_iron', 30]], join: () => st('west4') === 100 && S.world.westSide !== 'combine', joinSay: 'Would you like me to walk with you? You put your feet down as if there was nothing under the ground. Somebody ought to be with you who knows that there is.',
    say: ['Stop. Do not put your foot there. Do you see it? It is the same colour as the sand. There.', 'The hum is louder tonight. Or perhaps we have all been talking less.', 'In the Vale they used to say that we were thieves. My grandmother could not read. She thought for years that it was the name of our family.', 'Mother Ash says that the sky is a lid. I lie on my back, at night, and I look for the edge of it.', 'I sat for three years, looking at one thing. I had not known that there was so much to look at.'] },
  pask: { mor: { murder: -20, theft: -8, assault: -4 }, gift: [['p_heal2', 3]], join: () => st('west4') === 100 && S.world.westSide !== 'redmesa', joinSay: 'I am supposed to keep an eye on you. The Sheriff told me to. I could do that a good deal better if I came along. I would like to come along.',
    say: ['Get behind something if I shout. I do not always have the time to say why.', 'It cost me a month\'s pay, this badge. I look at it in the evenings. I have not made up my mind about it.', 'There used to be a duck pond in Ironwater. I learned to swim in it. It is the yard behind the office now.', 'Do you ever wonder which side you would have been on? I was born in the middle, and I still do not know.', 'I have never drawn this on anybody who was not running away.'] },
  lark: { mor: { murder: -10, theft: 2 }, gift: [['w_dagger_iron', 1]], join: () => (S.world.westRep?.redmesa || 0) >= 15 || flag('larkForgave'), joinSay: 'Ruby says that you are all right. She has been wrong before, and she says so herself. I should like to find out. May I bring my own horse?',
    say: ['Jem could ride before he could walk. Mother used to tie him on. I had to learn by falling off.', 'They have got the water, and so we go about at night, when nobody is thirsty.', 'Ruby took us in when I was eleven. She gave me her own bed. She slept in a chair for a month, and told everybody that she preferred it.', 'If you hear somebody whistle, then get down. It might only be me. Get down all the same.', 'Do you smell that? That is rain, a long way off. It will not come here. It never does. I still like to know that it is somewhere.'] },
});
Object.assign(ROM, {
  ketta: { want: 'x_crowfeather', date: { cell: 'vale', x: -1440, z: -196, yaw: Math.PI, hours: [20, 23], where: 'the Hollow, at the fire, after dark' },
    talk: ['Why do the Hollowfolk stay out here?', ['Because the Vale put us out, and nobody here did. My grandmother walked the whole way, with my mother on her back. She had a key round her neck, to a house in Halwick. She was buried with it.', 'I was born in the caves. I am twenty-seven, and I have never seen it rain on grass. People tell me about it, and they always stop in the middle, and look at something that is not there.'],
      [['I will show it to you one day.', 'good', 'Will you? People do say things like that. I am going to remember that you said it. I will not ask you about it. I will only remember.'], ['They were wrong to put you out.', 'good', 'Would you say that again? No. Would you come and say it at the fire, where the old ones can hear? There are three of them left who walked.'], ['There is not much to see. It is only grass.', 'bad', 'I dare say it is, when you have always had it. I will go back to my place now.']]],
    ask: ['I would like a crow\'s feather. A black one, from the Vale. All of our birds are the colour of dust, and so are our clothes, and so are we. I would like to have one thing that is really dark, to put in my hair.'],
    got: ['Oh. It is not black at all. Look, when you turn it. There is blue in it, and green.', 'I shall wear it on this side, where the fire is. Then they will all see it.'], gotStolen: null,
    dateAsk: ['Will you come to the fire at the Hollow, tomorrow night? Come when it is late. The old ones go to bed, and then there is nobody there but whoever has the watch, and that is me.'],
    dateLines: ['Sit here. Lie back. You have to let your eyes get used to it.', 'When I had the lift to watch, I used to do this. I looked at the lift, and then at that one, the red one, and then at the lift again. I have told it a good many things. I thought that you two ought to meet.'],
    dateChoice: [['Say good evening to it.', 'good', 'You say it. She laughs so much that somebody coughs, in one of the caves. She puts her hand over her mouth, and her other hand is holding on to your sleeve, and she does not take it away.'], ['Kiss her.', 'good', 'She smells of wood smoke. When she opens her eyes again she looks up, over your shoulder, at the red star. "Well," she says to it. "There you are."']],
    trouble: ['The Combine have offered us water. It would come in a pipe, all the way to the fire, and we would pay nothing. We would only have to move out, so that they can dig underneath us.', 'Mother Ash will say no. She knows what is under there. But I have been up with the children every night this week. It is the water that is making them ill. I hold the bowl for them. I do not know what I am going to say, when somebody asks me.'],
    troubleChoice: [['Say no to them. I will find water somewhere else.', 'good', 'You do not know this country. There is not any somewhere else. ...But you came up in that lift, when I had stopped looking. Very well. I will tell them that somebody has gone to look for it.'], ['Take the water, and not the digging. Bargain with them.', 'soft', 'With the Baron? He would give me a chair, and some water in a glass. I would drink it, too. Would you sit next to me? If I look at you, then I will not look at the glass.'], ['Take it. Children come first.', 'bad', 'I have held the bowl. You need not tell me that. But I have lain down and put my ear on that floor, and you have not. Please go.']],
    confess: ['They gave me the lift to watch because they had nothing else for me to do. I knew that. I went there every day for three years, and I did it properly. I used to think, what if it did come up? What if there was somebody in it?', 'I love you. I had only ever got as far as the door opening. I had never thought about what came next.'],
    yes: 'Then I am glad that I did it properly. I might have been looking the other way.', no: 'All right. It is quite all right. I know how to go on sitting there.',
    propose: ['We give each other a feather. You have given me one. Did you know? I did not like to say. I thought that you probably did not. Ask me, though. I would like to be asked.'], accept: 'Yes. In the Vale? In the Temple? Then I shall see it. I shall see the grass. Do you think that it might rain?',
    vow: 'I am good at watching for somebody. I will watch for you. You need not be on time, and you need not have anything with you. When the door opens I will be there, and I will know who it is.',
    home: ['Would you mind if I slept on the roof, the first night? I would like to see if it has got the same sky. After that I will come in. I have never had an in to come to.'], meal: 'f_ration' },
  pask: { want: 'b_law', date: { cell: 'vale', x: -852, z: -60, yaw: Math.PI, hours: [20, 23], where: 'the water tower in Ironwater, after dark' },
    talk: ['Why did you buy the badge?', ['My father worked at the Deepcut. He came home one night, and he was humming. He had never hummed. He did it at the table, and he did it in his sleep, and it was only the one note. One morning he went to work, and he did not come up.', 'It was the mine or the badge. I had been moved along by every deputy in this town, and I thought, if I was one, then I would know what to say to people. I would say it kindly. I have not managed that yet.'],
      [['You still could.', 'good', 'Do you think so? I have tried it. I said to a man, "Would you mind?" He looked at me as if I had gone mad. But he did move. I might try it again.'], ['I am sorry about your father.', 'good', 'Thank you. I went down there and asked for him. They had a list. He was on it, and somebody had already drawn a line through him, with a ruler.'], ['It is only a bit of tin.', 'bad', 'I know what it is. I polish it. I had better go round again. Good night.']]],
    ask: ['There is a book, in the Vale, with your law in it. I am told that they sell it at the Temple. I would like to read one. In Ironwater the law is whatever the Baron said last, and nobody writes it down, and so you are always a day behind.'],
    got: ['Is this all of it? You could read this in an evening. You could read it to somebody.', '"You shall keep your word." Is that for everybody? Does that mean the Baron, too? I am going to read this to the Sheriff. I will do it when he is eating. He listens, when he is eating.'], gotStolen: null,
    dateAsk: ['I go up the water tower at night, when I want to think. Would you like to come up it with me tomorrow? You have to be able to stand the height.'],
    dateLines: ['Mind the third rung. It is not there. I found that out in the dark.', 'You can see the whole of it from here. That is the Hollow, that little light. That is the Mesa. I have been told to be afraid of both of them. When you are up here they only look as if they were cold.'],
    dateChoice: [['Sit with him, against the tank.', 'good', 'The iron is still warm from the day. You put your backs against it. He takes off the badge, and puts it into his pocket. The lamps go out in the town, one after another, and neither of you says that it is time to go down.'], ['Kiss him.', 'good', 'He is so surprised that he lets go of the rail. You both grab hold of it. After that he does not let go of you.']],
    trouble: ['I have to put a family out of the boarding house. They owe for eleven weeks of water. There are four children. The smallest one calls me "Badge". She thinks that it is my name.', 'If I do not do it, then I have to hand this in. Somebody else will have it by the evening, and he will not carry their things down for them.'],
    troubleChoice: [['Do not do it. I will pay what they owe.', 'good', 'You must not. It is two hundred and fifty, they put the interest on every... You would do that? I do not know what to say. I shall go up there now, and I shall say that there was a mistake in the book.', 250], ['Say that you could not find them.', 'soft', 'I am a dreadful liar. He would only have to look at me. ...He has got children, though. I think that he might look at something else, if I gave him the time to do it.'], ['It is your job, Deputy.', 'bad', 'Yes. That is what I said to myself on the stairs. I had hoped that you would say it differently. Good night.']],
    confess: ['I have arrested eleven people. I can tell you all of their names. I used to go over them, before I went to sleep. This week I got as far as the fourth one, and I found that I was thinking about you.', 'I love you. I have not got anything to give you. I have got a badge, and half a room. I thought that you ought to know, before you said anything.'],
    yes: 'Do you? With the half a room, and everything? Wait. I want to write down what time it is.', no: 'No. I see. Thank you for telling me, and for looking at me while you did it. People here do not.',
    propose: ['Is that for me? You would like to be married to a man who has to be shown where to stand? All right. I am standing. Ask me.'], accept: 'Yes. In the Vale, at noon. I will not wear the badge. I took it off just now, while you were talking. Did you see?',
    vow: 'I bought the last oath that I took, and I paid too much for it. This one I would like to give. I promise that I will be on your side. I will say, "Would you mind?" And I will always tell you about the third rung.',
    home: ['And nobody can put us out of it? You have got a paper that says so? May I see it? I believe you. I would only like to read it.'], meal: 'f_stew' },
  lark: { want: 'f_candyapple', date: { cell: 'vale', x: -1180, z: 256, yaw: 0, hours: [21, 24], where: 'the top of the Red Mesa camp, late' },
    talk: ['What happened to your family?', ['We had a well. It had our name on it. The summer that I was eleven, a man came with a paper, and after that it was the Combine\'s well, and it was two coin a bucket. My mother said that she would not pay for her own water. She was a very stubborn woman.', 'It took nine days. Jem dug, in the yard, every night. He was thirteen. After that we walked to the Mesa. Ruby was standing there. She had seen us coming for half a day, and she had put the kettle on.'],
      [['Somebody ought to answer for that.', 'good', 'Yes. I used to lie there and think about what I would say to him. I had it all by heart. I am twenty-six now, and I have forgotten the middle.'], ['You and Jem got there.', 'good', 'We did. He carried me for the last bit. He told everybody that I had walked. ...Thank you. Nobody ever talks about that part.'], ['She could have paid.', 'bad', 'She could have. I have thought that as well, and I hated myself for it. I did not need you to do it for me.']]],
    ask: ['My mother went to a fair, in the Vale, before she was married. She had an apple on a stick, with sugar on it. She told us about it so many times. I have never had a thing that was not any use for anything. I would like to have one of those.'],
    got: ['It is so red. She did say that it was red. I thought that she had made that part up.', 'You can see yourself in it. I do not want to bite it. Would you hold it for a minute? I am all right. It is only that she got it exactly right.'], gotStolen: null,
    dateAsk: ['Will you come up to the top of the camp tomorrow, when it is late? There is a rock there that Jem and I used to sit on. I would like you to see it.'],
    dateLines: ['That is Ironwater, down there. It looks like something that you could put your hand over.', 'When we first came here I used to do that. I shut one eye, and I put my hand over it, and it was gone. Jem said that one day we would go down there with a bucket, and fill it up, and pour it out on the ground, in front of everybody. Only to watch it go in.'],
    dateChoice: [['Tell her that you will bring the bucket.', 'good', 'She laughs, and then she stops laughing. She puts her head down on your shoulder. "It would have to be a big one," she says after a while.'], ['Kiss her.', 'good', 'She gets hold of your collar first. "I was just going to do that," she says. "I had counted to three. I had counted to three about nine times."']],
    trouble: ['Ruby wants me to take the water wagon. It would be my first. I would be in front. It has six guards on it, and two of them are boys from the town. I know their mother.', 'If I do it then I am a captain. And if anybody is killed, then I shall be a person who did that, and I will have to be that person on every single day after it.'],
    troubleChoice: [['Lead it. I will ride with you, and nobody will be killed.', 'good', 'You cannot promise that. ...But we could do it at the ford. They have to get down and lead the horses. If we were already in the water, and we were only standing there. Yes. Will you really come?'], ['Tell Ruby that you do not want to.', 'soft', 'She will look at me. She does not say anything, she only looks. She did it when I broke her cup. ...She put the pieces in a box. She has still got them. I think that I could tell her.'], ['A captain does what has to be done.', 'bad', 'That is what they said to my mother. The man with the paper did. In those words. You had better go down before it gets light.']],
    confess: ['I take things, and I give them away again, or I sell them. I never keep any of it. Ruby asked me once what I wanted, and I could not think of a single thing.', 'I have thought of it now. I love you. I would like to keep this one.'],
    yes: 'You would let me? Then I shall need somewhere to put you. I have only got a saddle bag.', no: 'All right. No, I am not angry. I am going to go for a ride. I will be back by the morning.',
    propose: ['We do not do it, up here. If two people want to share a tent then they just move the one closer to the other, a bit every night, until everybody has noticed. Yours is quicker. Go on.'], accept: 'Yes. In the Vale, at noon. Ruby will want to come. She will cry, and she will tell you that it is the dust. You are not to say anything.',
    vow: 'I had a mother who would not pay for what was hers, and a brother who told people that I had walked. I promise that I will be as stubborn as she was, about you. And if you cannot walk, then I will carry you, and I will not tell anybody.',
    home: ['It has got a well? In the yard? And it is ours? Can I go and look at it? You need not come. I would like to go by myself. I will not be long.'], meal: 'f_roast' },
});
for (const k of ['ketta', 'pask', 'lark']) { addCourt(k); addLater(k); }
// ---------- the smaller stories ----------
// 1. Water in the Well (Dora)
QQ('wl_dora', 'Water in the Well', null, 'The pump at the Dry Well has cracked, and Dora cannot buy iron. If somebody brought Brann three iron ingots, then he could make her a new arm for it.', 'Brann has made a new arm for Dora\'s pump. I should take it to her.', 'There is water at the Dry Well again. It costs two coin. I have noticed how many people drop their cups.');
topic('dora', 'Business good?', () => st('west4') === 100 && !st('wl_dora'), ['The pump has cracked. It was my mother\'s. I have been round the back, telling people that we are only shut for cleaning. There were two families who walked in from the Gash for it, this morning, and I had to give them beer. I gave it to the children, as well.', 'Brann could make me a new arm, but he would need three iron ingots, and the Combine will not sell me any. They have got a well of their own, you see.'], () => set('wl_dora', 10));
topic('brann', 'Iron for Dora\'s pump', () => st('wl_dora') === 10 && has('g_iron', 3), ['Three ingots. That will do it. Sit down, it will not take me an hour. I could do that arm with my eyes shut. I made the last one.', 'There. Tell her that there is nothing to pay. No, do not tell her that, she will come round here. Tell her that I will take it off what she owes me. She does not owe me anything. It will keep her busy for a month, trying to remember.'], () => { R.removeItem('g_iron', 3); set('wl_dora', 20); });
topic('dora', 'Your pump-arm', () => st('wl_dora') === 20, ['He said that I owed him? What for? I pay that man on the day. ...Oh. Oh, I see. The silly old fool. I will send him round his dinner, and I will tell him that somebody had left it.', 'There. Listen to that. Do you hear it coming up? Take this, and there is a room at the top of the stairs. It is yours, whenever you are here. You need not ask.'], () => { set('wl_dora', 100); pay(90); disp('dora', 20); setFlag('doraRoom'); });
// 2. Singing Steel (Brann)
QQ('wl_brann', 'Singing Steel', null, 'Brann Coldiron does not like the ore that comes up from the Deepcut. He wants to know what it does in a forge, once, so that he can stop thinking about it. He needs three lumps of singing ore.', '', 'Brann made a hammer out of the singing ore. It hums when it hits something. He does not want it in his forge.');
topic('brann', 'The ore from Deepcut', () => st('west6') === 100 && !st('wl_brann'), ['It sings, when it gets hot. I have sent it all on to the Baron, and I have never made one single thing out of it. I tell people that it is because of the mules.', 'It is because I want to. I lie there and think about how it would move under the hammer. I do not like it, to want a thing as much as that. If you brought me three lumps then I would do it once, and then it would be done.'], () => set('wl_brann', 10));
topic('brann', 'Three lumps of singing ore', () => st('wl_brann') === 10 && has('x_humore', 3), ['Put them down there. Go and stand by the door. If I start to hum, then I want you to throw that bucket over me. I mean that.', '...It is finished. It is the best thing that I have ever made. It went where I wanted it before I had hit it. Take it away. Please take it now, while I am telling you to.'], () => { R.removeItem('x_humore', 3); set('wl_brann', 100); give('w_humhammer'); });
// 3. The Lost Wagon (Hix)
QQ('wl_hix', 'The Lost Wagon', { x: -700, z: -232 }, 'Hix Morrow\'s wagon went off the road into the Red Gash. The driver got away. He says that there was a scorpion there as big as a door.', 'The scorpions round Hix\'s wagon are dead, and the goods are safe.', 'Hix has got his goods back. He asked after the driver before he asked about the lamp oil.');
topic('hix', 'Something wrong?', () => st('west4') === 100 && !st('wl_hix'), ['I have lost a wagon. It is in the Gash, north of the Dust Well. The driver walked in this morning, without his boots. He says that there was a scorpion as big as a door. He is a liar, but he generally keeps to things that might have happened.', 'Everything that I had was on that. If I do not get it back then I shall have to shut, and I shall have to tell my wife that her brother was right about me. I would pay you for it.'], () => set('wl_hix', 10));
const lostWagon = ambush('wl_hix', 10, { x: -700, z: -232 }, [['scorpion', 3], ['scorpion', 1, 'Old Stinger', 2.4]], 20, { say: 'A wagon is lying on its side. There is a clicking noise all round it. Then something as big as a door climbs over the top.' });
topic('hix', 'Your wagon', () => st('wl_hix') === 20, ['All of it? And the big one was real? Then I have called that boy a liar in front of the whole street. I shall have to go and find him. He was sitting outside the Dry Well with his feet in a bucket.', 'Here, this is for you. It is what I said, and some over. And if you want anything from the shop, then I will not charge you what I charge the others.'], () => { set('wl_hix', 100); pay(150); disp('hix', 25); });
// 4. The Book of Names (Ell, then Mother Ash)
QQ('wl_ell', 'The Book of Names', () => spot('hollow'), 'Quartermaster Ell wants her book taken up into the light. It has the names in it of everybody who served in the Undercity. Mother Ash keeps the names of the Hollow\'s dead. She might know what to do with it.', '', 'Mother Ash has the book of names from the Undercity. She reads one page of it aloud, every night, at the fire.');
topic('ell', 'Is there anything else?', () => flag('ellRest') && !st('wl_ell'), ['There is this. It is only the roll. There are four hundred names in it. I called it every morning, and they answered, and then I went on calling it. I did not like to stop.', 'I should like it to go up into the light. There must be somebody up there who still says people\'s names. It has been so long since anybody said "Here."'], () => { set('wl_ell', 10); give('b_ellbook'); });
topic('ash', 'A book of names from below', () => st('wl_ell') === 10 && has('b_ellbook'), ['Names. From down there. Give me that. My eyes are not good. Read me the first one. ...And the next.', 'When one of us dies we say the name at the fire, and somebody has to answer for them. It does not matter who. We will do that for these. There are four hundred of them, and there are sixty of us, so everybody will have to be six or seven people. The children will like that.'], () => { R.removeItem('b_ellbook', 1); set('wl_ell', 100); disp('ash', 25); give('gem_star'); });
// 5. A Dead Prospector, and his cairn
QQ('wl_pros', "A Prospector's Last Map", () => ({ x: -720, z: 152 }), 'I found a dead prospector in the Red Gash. He had a map on him, with a cross on it, under the red rock south of the Dust Well.', '', 'I dug up what the prospector had buried. He had got as far as the Gash, on his way back to it.');
X.wlPros = () => { if (st('wl_pros')) return true; set('wl_pros', 10); R.journal('There is a dead man in the Gash. He has been there for a long time. He had taken his boots off, and put them side by side. In his coat there was a map, with a cross on it, north of the Dust Well.'); X.toast?.('There is a pick, and a map, wrapped up in oilskin. It has a cross on it, north of the Dust Well, under a red rock.', 'quest'); return true; };
X.wlCache = () => { if (st('wl_pros') !== 10) { X.toast?.('It is only a pile of stones.'); return true; } set('wl_pros', 100); S.gold += 180; give('x_humore', 2); give('a_wreckboots'); X.sfx?.('coin'); X.toast?.('There is an oilskin bag, with 180 coin in it, and two lumps of singing ore, and a pair of iron boots.', 'loot'); return true; };
// 6. Jem's Grave (Lark), if Jem died at the Dust Well
QQ('wl_jem', "Jem's Grave", () => spot('redmesa'), 'Lark Vossel\'s brother, Jem, died at the Dust Well. I killed him, and she knows it. His grave is behind the tents at the Red Mesa. I could go there.', '', 'I went to Jem Vossel\'s grave, and I told him that I was sorry. Lark was standing behind me.');
topic('lark', 'You know who I am', () => st('west5') === 100 && !st('wl_jem'), ['Yes. You killed my brother. It was at the Dust Well, and it was over a water ticket. I washed him. I know exactly where you hit him.', 'I am not going to do anything to you. Ruby made me promise. But I do not want to talk to you. If you have got something to say then you can go and say it to him. He is behind the tents. He would have listened to you. He listened to anybody.'], () => set('wl_jem', 10));
X.wlGrave = () => { if (st('wl_jem') !== 10) { X.toast?.('There is a cairn, and a cross. Somebody has nailed a water ticket to it.'); return true; } set('wl_jem', 100); setFlag('larkForgave'); disp('lark', 30); R.journal('I knelt at Jem Vossel\'s grave, and I said that I was sorry. When I got up, Lark was there. She did not say anything. She had brought two cups of water, and she gave me one of them, and she poured the other one out on the ground.'); X.toast?.('You kneel, and you say his name. There is somebody behind you. She has been holding her breath.', 'quest'); return true; };
// 7. Badge Money (Pask's own quest)
QQ('wl_pask', 'Badge Money', null, 'Pask wants to leave the Combine, and still be a deputy. The badge belongs to them, although he paid for it. The Sheriff would sell it to him outright for three hundred coin.', '', 'The badge belongs to Pask now. He keeps taking it off to look at the back.');
topic('pask', 'You look like you have a question', () => travels('pask') && !st('wl_pask') && (S.world.approve?.pask || 0) >= 10, ['It is not a question. I have been thinking, while we were walking. I do not want to be the Combine\'s deputy. I want to be the deputy of the people who live here. I do not know if there is such a thing.', 'The badge is theirs, they say, although I paid for it. The Sheriff would let me have it for three hundred. I have got ninety. I am not asking you for it. You wanted to know what I was thinking about, that is all.'], () => set('wl_pask', 10));
topic('vantry', "Pask's badge", () => st('wl_pask') === 10, ['He wants to own it? He paid for it once already. I took the money myself, and I have never felt very well about it. The Baron would want three hundred. After that it would be nobody\'s business who he was a deputy for.'], null, () => [{ t: 'Pay 300', then: () => { if (S.gold < 300) return { lines: ['It is three hundred. You have not got that much. I would let you off the rest, if it was only up to me.'] }; S.gold -= 300; set('wl_pask', 100); ap('pask', 30); disp('pask', 25); return { lines: ['There is the paper for it. Give it to him yourself. And tell him that if he should ever have to come here for me, then I hope that he will do it properly.'] }; } }, { t: 'Not yet.', then: () => null }]);
// 8. Ketta's Rain (Ketta's own quest): water for the Hollow, from the Undercity's old cistern
QQ('wl_ketta', "Rain for the Hollow", null, 'The children at the Hollow are ill, because of the water. The old people say that a pipe once ran there from the buried city. Quartermaster Ell would know, if anybody does.', '', 'There is clean water at the Hollow. It comes from the old city, through a pipe that nobody had turned on for a hundred years.');
topic('ketta', 'Something on your mind?', () => travels('ketta') && !st('wl_ketta') && (S.world.approve?.ketta || 0) >= 10, ['It is the children. I ought to be there, holding the bowl. They were ill again last night, I could tell from the smoke. When somebody is ill they burn sage, and it goes up white.', 'The old ones say that there was a pipe, which came out of the wall, from the city underneath. I used to put my ear against it when I was small. I thought that I could hear somebody breathing. What if it was water?'], () => set('wl_ketta', 10));
topic('ell', 'The old cistern', () => st('wl_ketta') === 10, ['The cistern? Of course there is one. I signed for it. It holds enough for four hundred, for a year. There is a pipe that goes north-west, to the caves. We had a picket there.', 'We shut it off at the end, to keep it for ourselves. There were people in those caves. I knew that. It was an order, and I wrote it down in the book. The valve is by the lift, the wheel with a drop on it. I would like it to be somebody else\'s hand that opens it.'], null, () => [{ t: 'Turn the valve', then: () => { set('wl_ketta', 100); ap('ketta', 30); disp('ketta', 25); disp('ash', 20); R.journal('Ell showed me the valve in the Undercity. There is clean water at the Hollow again. When I got there, a child was standing under the pipe with her mouth open, and nobody was telling her to come away.'); return { lines: ['There. Do you hear it go? It has been standing there in the dark, all this time, and it was perfectly good. I shall write that in the book. "Valve opened." I shall put the date.'] }; } }]);
// ---------- the tick ----------
let tL = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tL -= dt) > 0 || !S.world || !G.player || !PL.pros) return; tL = 1;
  PL.pros.gone = !!st('wl_pros'); PL.cache.gone = st('wl_pros') !== 10; PL.grave.gone = st('wl_jem') !== 10; }; }
X.westLifeTest = { AMB: [lostWagon], PL, ambTick: () => X.westWarTest.ambTick() };

// Follow the person once the goods are in hand. Doors on the world map
// and people inside a building have different coordinate systems.
function destination(id) {
  switch (id) {
    case 'wl_dora': return st(id) === 20 ? 'dora' : 'brann';
    case 'wl_hix': return st(id) === 20 ? 'hix' : null;
    case 'wl_brann': return has('x_humore', 3) ? 'brann' : null;
    case 'wl_ell': return 'ash';
    case 'wl_pask': return 'vantry';
    case 'wl_ketta': return 'ell';
  }
}
for (const id of ['wl_dora', 'wl_hix', 'wl_brann', 'wl_ell', 'wl_pask', 'wl_ketta']) {
  const quest = QD[id];
  quest.mark = () => {
    const key = destination(id);
    if (key === 'ell') return westObject('liftdown', 'lifthead');
    if (key) return westNpc(key);
    if (id === 'wl_hix') return ambMark(id);
    if (id === 'wl_brann') return spot('deepcut');
  };
  quest.localGoal = c => {
    const key = destination(id);
    return (key && Q.speakTo(key)) || westExit(c);
  };
}
QD.wl_jem.mark = () => westObject('jemgrave', 'redmesa');
QD.wl_brann.stages[10] = () => has('x_humore', 3) ?
  'Take three lumps of singing ore to Brann in Ironwater.' :
  'Find three lumps of singing ore near Deepcut. Brann wants to try them in his forge.';
QD.wl_ketta.stages[10] = 'Take the lift down to Quartermaster Ell. Ketta says the children at the Hollow are ill. A pipe once ran there from the buried city.';

// A return to Ironwater. The Engine's fate determines what stopped the pump.
// Stages 10, 20 and 30 are mutually exclusive on acceptance. They converge at 40.
const pumpJob = 'wl_water';
const notices = {
  shut: [10, 'The pump has no power. Salvage a counterweight at the crater and fit it at the Dust Well.'],
  take: [20, 'The motor runs so fast it split the pipe. Bring two iron ingots to the Dust Well to brace the joint.'],
  call: [30, 'Every night the pipes sing. Drive the Listeners away from the Dust Well after 8 pm.']
};
const atBoard = () => {
  const b = reportBoard(), p = G.player;
  return b && p && G.cell?.id === 'vale' && Math.hypot(p.x - b.x, p.z - b.z) < 5;
};
QD[pumpJob] = {
  name: 'Water for the Dry Road',
  mark: s => s === 10 ? westObject('starwreck', 'crater') : s === 20 ? westObject('dustpump', 'dustwell') :
    s === 30 ? ambMark(pumpJob) : s === 40 ? reportBoard() : null,
  localGoal: c => westExit(c),
  stages: {
    10: 'Find a counterweight in the metal ribs at the crater. The Dust Well needs a hand pump.',
    20: () => S.world.heartEnd === 'take' ?
      'Use the Dust Well with two iron ingots. Brann sells them in Ironwater.' :
      'Fit the counterweight at the Dust Well. The handle should turn by hand.',
    30: 'Defend the Dust Well between 8 pm and half past four in the morning.',
    40: 'Collect 120 coin at the Ironwater notice board. The water is running again.',
    100: 'The Dust Well runs clean. My first drink there each day heals me if I am out of danger.'
  }
};
ambush(pumpJob, 30, () => spot('dustwell'), [['listener', 3]], 40, {
  night: true, say: 'Three Listeners are kneeling round the well. One gets to his feet.'
});
{
  const before = X.boardItems;
  X.boardItems = () => {
    const rows = before?.() || [];
    const world = S.world, task = notices[world?.heartEnd], stage = st(pumpJob);
    if (!task || st('west13') !== 100 || !atBoard() || stage === 100) return rows;
    const ready = stage === 40;
    return [{
      title: QD[pumpJob].name,
      text: ready ? 'The first wagon filled all six barrels before breakfast.' : task[1],
      state: ready ? 'Collect 120 coin.' : stage ? 'In your journal.' : 'Take the job for 120 coin.',
      take() {
        if (world !== S.world || !atBoard() || st(pumpJob) !== stage) return;
        if (!stage) {
          set(pumpJob, task[0]);
          if (!S.track || st(S.track) >= 99) S.track = pumpJob;
        } else if (ready) {
          set(pumpJob, 100); pay(120);
          R.journal(QD[pumpJob].stages[100]);
          if (S.track === pumpJob) S.track = null;
        } else return;
        R.save();
      }
    }, ...rows];
  };
}
X.reachSalvage = () => {
  if (st(pumpJob) !== 10) return false;
  set(pumpJob, 20);
  X.toast?.('A weight slides out of its socket. The hole through it will take a pump rod.', 'quest');
  R.save(); return true;
};
X.pumpVerb = () => st(pumpJob) === 20 ? 'Repair the pump' : null;
X.reachPump = () => {
  const stage = st(pumpJob);
  if (stage === 20) {
    if (S.world.heartEnd === 'take' && !R.removeItem('g_iron', 2)) {
      X.toast?.('Bring two iron ingots to brace the pipe.', 'warn');
      return true;
    }
    set(pumpJob, 40);
    X.toast?.('A rush of brown water, then clear. Your pay is in Ironwater.', 'quest');
    R.save(); return true;
  }
  if (stage >= 40 && !G.threat && !(G.combatT > 0) && G.player.hp < R.maxHp() && flag('pumpDay') !== dayOf()) {
    setFlag('pumpDay', dayOf());
    G.player.st = R.maxSt(); G.player.hp = R.maxHp();
    X.sfx?.('drink'); X.toast?.('The water is cold and clean. Your strength comes back.');
    R.save(); return true;
  }
  return false;
};
