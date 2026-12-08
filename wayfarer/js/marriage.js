// Wayfarer: courtship and marriage. Eight people can come to love you, slowly: Moth, Hesk Ironside, Brakka Thornhide,
// Bryn Holloway, Marta Vane, Hetta Coalhand, Dapple and Quiet Tam. Each courtship has six steps, at most one a day:
//   1. they tell you something true (and how you answer matters),   2. they want something, and you bring it,
//   3. they ask to meet you somewhere at a certain hour, and you go,  4. something hard from their past, and you choose,
//   5. one of you says it,                                            6. you ask, with an amulet, and the Temple marries you
// (Sister Maren, noon the next day). Answer coldly and it ends. Say "I love you" to one and the others you were
// courting are told, gently, and close. A spouse lives in a house of yours (ask them), cooks for you once a day,
// shares their takings if they keep a shop, and will travel with you as a companion.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import { ITEMS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';
import { COMP } from './companions.js';

const { topic, flag, has } = Q;
const RM = () => S.world.rom || (S.world.rom = {});
const st = k => RM()[k] || (RM()[k] = { s: 0, day: 0, aff: 0 });
const spouse = () => S.world.spouse || null;
const amulet = () => ['j_amulet_gold', 'j_amulet_silver', 'j_amulet_bone', 'x_necklace'].find(id => has(id));
const near = (q, r = 7) => Math.hypot(G.player.x - q.x, G.player.z - q.z) < r;
const inWin = ([a, b]) => { const h = hourOf(); return h >= a && h < b; };
// each: who, when they will start, the six steps. Choices: good (advances), soft (advances, remembered), bad (ends)
export const ROM = {
  moth: { want: 'j_ring_silver', date: { cell: 'vale', x: -14, z: 229, yaw: Math.PI, hours: [21, 24], where: 'Dunmere dock, after dark' },
    talk: ['Tell me about your mother', ['She could walk across a gravel yard without a sound. She taught me the Sallow way: you do not take what you need, you take what nobody will miss.', 'The Watch did not see it that way. She died in the cells two winters back. A cough. Nobody came.'],
      [['I am sorry. She sounds like someone worth knowing.', 'good', 'She was. You would have liked her. She would have robbed you blind and you would have thanked her.'], ['She taught you well. You are hard to look away from.', 'good', 'That is a very bad line. ...Say it again some time.'], ['Thieves end up in cells.', 'bad', 'Get out of my Cellars.']]],
    ask: ['There is a silver ring at Odda\'s. Not to steal. I want to have something bought, once, with money, and see what it feels like. I have not got the money.', 'Do not steal it. I will know.'],
    got: ['Bought. You actually bought it. ...It feels strange. Good strange.', 'I am going to wear it and look at it and not tell anyone why.'],
    gotStolen: ['This is stolen. I can tell; I can always tell. ...It is still the nicest thing anyone has done. Idiot.'],
    dateAsk: ['Meet me tomorrow night, at Dunmere dock, by the water. Nobody goes there after dark. Nobody looks.'],
    dateLines: ['You came. I was going to pretend I was not waiting.', 'Look. The lake holds the stars still. Out here nobody is watching me. Except you. I do not mind that.'],
    dateChoice: [['Sit with her and say nothing.', 'good', 'She leans on your shoulder. Neither of you says anything for a long time. It is the best conversation you have had in weeks.'], ['Kiss her.', 'good', 'She kisses you back, then laughs at herself, then does it again.']],
    trouble: ['Mags wants me to do a house in Hollin. The family will be home. She says it is easy money.', 'I do not do houses with people in. My mother never did. But Mags is the only one who ever fed me.'],
    troubleChoice: [['Do not do it. I will square it with Mags.', 'good', 'You would do that? ...All right. I will tell her no. You tell her the rest.'], ['You have to stand on your own some time. Tell her no yourself.', 'soft', 'You are right. I hate that you are right. I am going to go and be brave now. Do not watch.'], ['A job is a job.', 'bad', 'Then you do not know me at all.']],
    confess: ['I keep thinking about the dock. I am bad at this. I steal things; I do not say things.', 'I love you. There. Somebody take it back before it gets stolen.'],
    yes: 'Good. Good. Nobody tell Mags; she will want a cut.', no: 'Right. Fine. I am still going to watch your back. I just will not enjoy it as much.',
    propose: ['An amulet. For me. Ask me properly, then.'], accept: 'Yes. Yes, you idiot. The Temple, tomorrow, noon, before I come to my senses.',
    vow: 'I promise to steal nothing of yours except the covers. And to come back. Every time. That one is the real one.',
    home: ['Home. I have never said that and meant a place.'], meal: 'f_huntpot' },
  hesk: { want: 'f_huntpot', date: { cell: 'vale', x: -96, z: 27, yaw: Math.PI, hours: [18, 21], where: 'the Shrine of the Four, at sunset' },
    talk: ['Why did you leave the Hand?', ['Gharro sent us to clear a farm that was behind on its debt. Clear it, he said. He did not mean the weeds.', 'I took the pay for the quarter and walked. I did not do the farm. I did not stop the others doing it either. I think about that.'],
      [['You walked away. That is more than most do.', 'good', 'Is it? Maybe. It does not feel like much from inside.'], ['You could still make it right.', 'good', 'Could I. ...You keep saying things like that. I keep listening.'], ['Sounds like you are still a sellsword. Just a cheap one.', 'bad', 'Then go and buy a better one.']]],
    ask: ['I have not had a proper meal since I left. Gilded food is all boiled. If somebody made me a hunter\'s pot, I might cry, and I would deny it.'],
    got: ['Hunter\'s pot. Proper. With the bay leaf.', 'I am not crying. It is the steam. Sit down; you are having half.'], gotStolen: null,
    dateAsk: ['Tomorrow, at sunset. The Shrine of the Four. I want to say something to the Four, and I want somebody there who will not laugh.'],
    dateLines: ['You came. Good. Stand there. No, there. Where the light is.', 'Four, I am Hesk Ironside, and I did nothing at Barrow\'s End when I should have. I am done doing nothing. That is all. ...That is all I had.'],
    dateChoice: [['Take his hand.', 'good', 'His hand is shaking. Then it is not.'], ['Tell him the Four heard.', 'good', 'Maybe they did. You did. That is plenty to be going on with.']],
    trouble: ['The farm. Barrow\'s End. The widow is alive. She lives in Little Hollin. I could go and tell her it was me there that day.', 'Or I could leave it buried. She has a life. I would be doing it for me.'],
    troubleChoice: [['Go. I will come with you.', 'good', 'Then we go. If she spits at me, I will deserve it. If she does not, I will not know what to do.'], ['Leave it. Make it right some other way.', 'soft', 'Some other way. All right. I will find one. I will keep finding one.'], ['You were a sellsword. It is what you were paid for.', 'bad', 'That is what Gharro said. Get away from me.']],
    confess: ['I have been running for a year and a half. I stopped when I met you. I did not notice I had stopped until I tried to leave and could not.', 'I love you. I am saying it now in case something kills me tomorrow; most things try.'],
    yes: 'Then I am not running anywhere. Ever. You are stuck with me.', no: 'All right. Thank you for saying it straight. Most people do not.',
    propose: ['That is an amulet. You are asking me something. Ask it.'], accept: 'Yes. Noon tomorrow, at the Temple. I will polish everything. Twice.',
    vow: 'I promise to stand where you stand. I am good at standing. I was trained for it. This is the first time it has meant anything.',
    home: ['A house with a door I do not have to watch. I will watch it anyway. Habit.'], meal: 'f_huntpot' },
  brakka: { want: 'm_bearpelt', date: { cell: 'vale', x: -316, z: 38, yaw: 0, hours: [5, 8], where: 'the Beast-Graves, at dawn' },
    talk: ['What does Hunt-Second mean?', ['Second to the Hunt-Mother. When she dies, I lead the Varr of the Weald. She is very old and very stubborn and I hope she lives forever.', 'I do not want to lead. I want to hunt. Nobody asks what the second wants.'],
      [['I am asking.', 'good', '...You are. Huh. Ask again some time. I will have an answer by then.'], ['You would lead well. People follow you without being told.', 'good', 'They follow because I walk fast. Do not make it a poem.'], ['Sounds like you want to be told what to do.', 'bad', 'And you sound like a townling who talks too much. Go.']]],
    ask: ['A cave bear pelt. Mine is old and full of holes and the Hunt-Mother laughs at it. Bring me a better one. Kill the bear yourself; I will know if you did not.'],
    got: ['A good pelt. A clean kill; one wound. You did not let it suffer.', 'I will wear it to the Hunt-Mother\'s fire. She will ask who killed it. I will tell her.'], gotStolen: null,
    dateAsk: ['Come to the Beast-Graves at dawn tomorrow. The antler-stones. The Varr go there to tell the dead beasts thank you. I want to show you how.'],
    dateLines: ['Hand on the stone. Like this. Say their names if you know them. Say thank you if you do not.', 'Thank you, Old Greymane. Thank you, the boar by the river. ...You are supposed to say something too.'],
    dateChoice: [['Thank you for the hunt.', 'good', 'Good. Simple. The dead like simple. So do I.'], ['Thank you for Brakka.', 'good', 'That is not how it works. ...Say it again anyway.']],
    trouble: ['The Hunt-Mother is sick. If she dies, I must choose: lead the Varr in the Weald, or stay with you, out here, and be nobody.', 'The Varr will call me a coward. They will be right.'],
    troubleChoice: [['Lead. I will come to the Weald.', 'good', 'You would? Townling, the Weald will eat you. ...I will make sure it does not.'], ['Choose yourself, for once.', 'soft', 'Myself. Huh. I do not know who that is yet. I would like to find out with you watching.'], ['That is your problem, not mine.', 'bad', 'Then I was wrong about you. The Weald is never wrong about people. I should have listened to it.']],
    confess: ['The Varr say love is a trail you find, not one you make. I have found it. It goes wherever you go. It is very annoying.', 'I love you. Say something before I throw this spear at you.'],
    yes: 'Good. Then we walk the same trail. Try to keep up.', no: 'Then I will walk mine. No anger. The Weald teaches that too.',
    propose: ['An amulet. Townlings give these. The Varr give a spear. ...I will take the amulet. Ask.'], accept: 'Yes. Your Temple, noon tomorrow. I will wear the pelt. Do not tell me it smells.',
    vow: 'I promise to hunt with you, and to come home with you, and to tell you when you are wrong. Often.',
    home: ['Walls. Fine. I will sleep by the door. It is not a Varr thing; I just like doors.'], meal: 'f_roast' },
  bryn: { want: 'b_luck', date: { cell: 'in_inn', x: -.5, z: 1.2, yaw: Math.PI, hours: [22, 24], where: 'the Wrong Cat, after it empties' },
    talk: ['Why dice?', ['Because everyone thinks they know the odds, and nobody does, and for one roll everybody is equal. A lord and a ratcatcher lose the same way.', 'My father was a lord, by the way. A small one. He lost us everything on one roll. I liked him better after.'],
      [['So you are a lady, technically.', 'good', 'Technically. Do not tell Marta; she will charge me more.'], ['Equal for one roll. I like that.', 'good', 'Do you. Most people just want to win. You are a strange one.'], ['Gambling ruined your family and you took it up?', 'bad', 'Wow. You should do sermons. Go and do one somewhere else.']]],
    ask: ['There is a book, The Book of Luck. Odda had one and sold it to some idiot. I want to read it so I can tell everyone it is wrong.'],
    got: ['The Book of Luck. Oh, this is terrible. Listen: "Luck favours the bold." It does not. It favours the house. I love it. Thank you.'], gotStolen: null,
    dateAsk: ['Come to the Cat tomorrow, late, when it empties out. I will teach you a game nobody else knows. I made it up.'],
    dateLines: ['It is called Two Liars. You roll, you lie about the roll, I lie about believing you. Whoever laughs first pays.', 'You are terrible at it. Good. I wanted to see your face.'],
    dateChoice: [['Laugh first, on purpose.', 'good', 'You let me win. Nobody has ever let me win. I do not know what to do with my hands.'], ['Lie about how you feel about her.', 'good', 'I think that was the truth. Damn. You win. I pay. What do you want?']],
    trouble: ['There is a man in town from my father\'s old creditors. He says I still owe. Three hundred coin, or he goes to the Watch with a paper that says I am my father\'s heir.', 'I could just leave town. I am good at leaving.'],
    troubleChoice: [['I will pay it.', 'good', 'You... all right. I will pay you back. I will not pay you back. I will think about paying you back with great affection.', 300], ['Do not leave. Face him; I will stand with you.', 'soft', 'Face him. With you standing there looking like that. ...All right. He will fold. They always fold.'], ['Leaving sounds right.', 'bad', 'Then I will. Goodbye, then. It was a good game.']],
    confess: ['I have bet on everything my whole life. I am not betting on this. I am just saying it.', 'I love you. No odds. No tricks. You can check the dice.'],
    yes: 'Then we are both in. All in. That is the only bet worth making.', no: 'Fair. The house usually wins. I just thought, this once.',
    propose: ['An amulet? You are betting on me? Terrible odds. Ask anyway.'], accept: 'Yes. The Temple, noon tomorrow. I will bring dice for the vows. Not loaded. Lightly seasoned.',
    vow: 'I promise never to bet against you. And to lose to you on purpose, now and then, so you feel good.',
    home: ['A house! I have never had a house. Can I paint the door red? I am painting the door red.'], meal: 'f_pie' },
  marta: { want: 'i_honey', date: { cell: 'vale', x: -239, z: 16, yaw: 0, hours: [14, 17], where: 'the orchard by Little Hollin, in the afternoon' },
    talk: ['How long have you kept the Cat?', ['Twenty-two years. My husband kept it before me. He died of the Cat, if you want the truth. Too much of his own ale.', 'I do not drink it. I pour it. That is the difference between running a place and being run by one.'],
      [['You have made it the warmest place in the Vale.', 'good', 'Flatterer. ...Keep going, it is a slow night.'], ['Do you ever close the door and keep the warm for yourself?', 'good', 'Never. ...I might. If somebody asked me to.'], ['A widow running a tavern. Brave or stubborn?', 'bad', 'Both, and none of your business. Drink up and go.']]],
    ask: ['I want to try mead. Proper mead. For that I need honey, and the bees in the Vale do not like me. Bring me some honey and I will name the first barrel after you.'],
    got: ['Honey! Good honey. Clover, by the smell.', 'The first barrel is yours. I will call it something rude.'], gotStolen: null,
    dateAsk: ['I close the Cat tomorrow afternoon. First time in two years. Meet me in the orchard by Little Hollin. Bring nothing. I am bringing everything.'],
    dateLines: ['Bread, cheese, the good ale, and a pie I did not make for anybody but me. Sit.', 'I have not sat down in daylight since my husband died. It is strange. The sky is very large.'],
    dateChoice: [['Lie back and look at the sky with her.', 'good', 'She lies back. After a while she says: I could get used to this. Then: do not let me.'], ['Kiss her.', 'good', 'She tastes of ale and apple. She says: well. Then she says it again, more slowly.']],
    trouble: ['The Gilded Hand wants to buy the Cat. Gharro has offered a lot. I could stop working. I could rest.', 'It is his name on the sign next year, though. The Gilded Cat. It makes my teeth hurt.'],
    troubleChoice: [['Do not sell. I will help you keep it.', 'good', 'Then I will not. He can find another tavern to make shiny. Thank you. I mean it.'], ['Sell it and rest. You have earned it.', 'soft', 'Earned it. Maybe. I will think. ...No. I will not sell. But you asked about me, not the Cat. Nobody does that.'], ['It is just a building.', 'bad', 'It is not just a building. Get out of it.']],
    confess: ['I am too old for this. I have been saying that to myself for a month, and it has not worked once.', 'I love you. There. Now drink something; you have gone pale.'],
    yes: 'Good. Then the Cat has two keepers. One of them is useless behind the bar. I will teach you.', no: 'Ah. Well. The ale is still on the house. Some of it.',
    propose: ['An amulet. Oh, you fool. Ask me, then. Quickly, before somebody wants a drink.'], accept: 'Yes. Noon tomorrow. I will close the Cat for a wedding. The town will think somebody died.',
    vow: 'I promise to keep a fire lit and a chair warm and a pie I made only for you. That last one is the big one.',
    home: ['I keep a room at the Cat. But yes. I will come home to you at night. The Cat can manage. It always says it cannot.'], meal: 'f_pie', shop: 15 },
  hetta: { want: 'g_silver', date: { cell: 'vale', x: -21, z: -2.5, yaw: Math.PI, hours: [20, 23], where: 'the smithy yard, after dark' },
    talk: ['Who taught you to smith?', ['Nobody. My father said smithing was not for girls. I watched him through a knothole for six years, and the day after he died I lit the forge and nobody has said a word since.', 'Some of that is true. The knothole is true.'],
      [['Your work is the best in the Vale.', 'good', 'It is. Thank you for noticing. Most people notice the sword, not the smith.'], ['What is the part that is not true?', 'good', 'He did teach me. He just never said I was good. I am saying it now, for him.'], ['Nobody? Then how do you know you do it right?', 'bad', 'Because nothing I have made has broken. Unlike this conversation. Go.']]],
    ask: ['I want to make something that is not a weapon, for once. I need a silver ingot. Proper silver; the ore round here is half lead.'],
    got: ['Silver. Clean silver. I will make something with it. You will find out what.'], gotStolen: null,
    dateAsk: ['Come to the yard tomorrow after dark. I will be working. I want you to watch something.'],
    dateLines: ['There. It is cooling. Do not touch it. It is a rose. Silver, every petal hammered. It took me all night and I burned my thumb twice.', 'It is for you. I do not know how to say things. I know how to make them.'],
    dateChoice: [['Take the rose, and her burned hand.', 'good', 'She lets you hold her hand. Her grip could crack walnuts. It does not.'], ['Tell her it is the most beautiful thing you own.', 'good', 'Good. It should be. I made it.']],
    trouble: ['Master Terrothy wants me to make blades for the Watch. A hundred of them. It is a fortune. It is also a hundred people with my swords, and I do not choose who they swing at.'],
    troubleChoice: [['Make them. Make them well. The Watch keeps the peace.', 'soft', 'Mostly. All right. I will make them well. If one goes bad, I will know which.'], ['Make half. Make the rest into ploughs.', 'good', 'Ploughs. Ha. Terrothy will choke. ...I like it. I like you.'], ['A fortune is a fortune.', 'bad', 'That is my father talking. I did not like it from him either. Go.']],
    confess: ['I have been hitting things for thirty years to avoid saying things. It stops working.', 'I love you. Do not make a fuss. Hand me that hammer.'],
    yes: 'Good. Then that is decided. Now hand me the hammer.', no: 'Fine. Fair. I will make you a knife anyway. A small one.',
    propose: ['An amulet. You did not make it. ...I will forgive that. Ask.'], accept: 'Yes. Noon tomorrow. I will wear the clean apron.',
    vow: 'I promise to make you things that do not break. And not to break either. That one will be harder.',
    home: ['I will sleep there and work here. The forge does not like being left alone; neither do I, it turns out.'], meal: 'f_roast', shop: 15 },
  dapple: { want: 'x_ribbon', date: { cell: 'vale', x: 38, z: 8, yaw: Math.PI, hours: [5, 7], where: 'the Halwick stable, at dawn' },
    talk: ['Why the post?', ['Because the letters have to get there. Somebody\'s mother, somebody\'s debt, somebody saying sorry. If the post is late, sorry is late.', 'Also Thursday likes it. He does not like anything else.'],
      [['You carry the whole Vale\'s heart around in a bag.', 'good', 'That is either very lovely or very heavy. Both, today.'], ['Does anyone ever write to you?', 'good', 'Never. I carry everyone\'s letters and nobody writes to the post-rider. ...You could. If you wanted.'], ['It is just paper.', 'bad', 'Then you have never had a letter worth reading. Mind the horse.']]],
    ask: ['Thursday\'s mane is a disgrace. I want a ribbon for it. A red one. He will hate it, and I will love that.'],
    got: ['Red! Oh, he is going to sulk for a week.', 'Thank you. I am going to put it on him right now and you are going to watch his face.'], gotStolen: null,
    dateAsk: ['Ride out with me tomorrow at dawn, before the post. From the stable. There is a place on the coast road where the sun comes up out of the lake.'],
    dateLines: ['There. Watch. ...There.', 'I have seen it four hundred times. I wanted to see it once with someone who had not.'],
    dateChoice: [['Watch the sun, then her.', 'good', 'She catches you looking. She does not look away either.'], ['Write her a letter, there and then.', 'good', 'She reads it twice. She folds it very small and puts it inside her cap. She does not say anything. She does not need to.']],
    trouble: ['The Crown wants the post to go through the north pass. Faster. Also nobody who has gone through the north pass this year has come back.', 'If I say no, they give the post to someone else.'],
    troubleChoice: [['Say no. Some letters can wait.', 'good', 'Some can. ...I am going to say no. It will be the first time I have said no to the post. It feels terrible and wonderful.'], ['Go, but not alone. I will ride with you.', 'soft', 'Through the pass? You would. You would actually. ...Let us see if they really mean it first.'], ['Your job is to carry letters.', 'bad', 'And yours is apparently to tell me so. Thursday, we are leaving.']],
    confess: ['I wrote you a letter. I did not send it. I am the post; I could have, and I did not.', 'It says I love you. It says it about nine times. I am sorry about the spelling.'],
    yes: 'Then you get it delivered. By hand. By me. Always.', no: 'Oh. Then I will keep it. Letters can be kept. That is what they are for.',
    propose: ['An amulet. Is this a delivery? Do I sign for it? Ask me.'], accept: 'Yes! Noon tomorrow. The post will be late. The whole Vale can wait for once.',
    vow: 'I promise to come back by sundown, every day, and to tell you about every letter. Even the dull ones. Especially the dull ones.',
    home: ['A house! I will hang the post bag by the door. Thursday will stay at the stable. He is not a house pony.'], meal: 'f_sunbread' },
  qtam: { want: 'wicklamp', date: { cell: 'vale', x: -144, z: 333, yaw: 0, hours: [21, 24], where: 'the marsh lamps, after dark' },
    talk: ['Why do you keep the lamps?', ['...Someone has to.', 'My sister drowned in the marsh, at night, between two lamps that were out. Since then, none have been out.'],
      [['Say nothing. Stand with them a while.', 'good', '...Thank you. Most people need to say something.'], ['She would be proud of you.', 'good', 'Maybe. She was always more proud of me than I deserved. Some habits outlast people.'], ['It is only a marsh.', 'bad', '...Go home. Use the road. It is lit.']]],
    ask: ['There is a lamp the Lantern Compact makes. A wick-lamp. It burns longer than mine. I would like one for the deepest post, where it was.'],
    got: ['A wick-lamp. ...I will hang it where she went in. Thank you. I do not say that often. You will notice.'], gotStolen: null,
    dateAsk: ['Tomorrow night. Walk the lamps with me. I want to light the new one with someone there.'],
    dateLines: ['This is the place.', '...There. It is lit. It will burn till morning. Every morning.'],
    dateChoice: [['Stand close in the dark with Tam.', 'good', 'Tam does not move away. Tam has not stood this close to anyone in a long time. It is very quiet. It is a good quiet.'], ['Say her name, if Tam will tell you.', 'good', '...Wren. Her name was Wren. Nobody has said it out loud in nine years.']],
    trouble: ['The Choir has been seen at the edge of the marsh. Singing. My sister\'s grave is there. If they raise her...', 'I will not let them. I do not know how to stop them. I keep lamps.'],
    troubleChoice: [['We stop them together. Tonight.', 'good', 'Together. ...Yes. Bring a light.'], ['Move her. Somewhere they will not look.', 'soft', 'Move Wren. ...It is right. It hurts. It is right.'], ['The dead are the dead.', 'bad', 'Then you are one of them. Go.']],
    confess: ['I do not talk. You know that. So listen carefully, because I will only say this once. ...Twice, maybe.', 'I love you. That is all. That is a lot, for me.'],
    yes: '...Good. Good. I will say it again tomorrow. Practise.', no: '...All right. The lamps are still lit for you. They always will be.',
    propose: ['An amulet. ...Yes. Ask. I want to hear it.'], accept: '...Yes. Noon. I will come out of the marsh for it. I have not been to Halwick in daylight for nine years.',
    vow: 'I promise to keep a light on. Always. That is the only promise I know how to make. I will make it every night.',
    home: ['A roof. ...I will still walk the lamps. I will walk back.'], meal: 'f_smokedeel' },
};
// non-companions need a voice on the road when they travel with you as your spouse
Object.assign(COMP, {
  marta: { mor: { murder: -30, theft: -3 }, gift: [['f_ale', 4]], join: n => spouse()?.k === n.id, joinSay: 'The Cat can manage a day. It will say it cannot. Lead on.', say: ['I have never been this far from a bar. I feel naked.', 'If we stop, I am cooking. You are not.', 'Somebody owes me for a slate of ale three years old, and he lives near here.'] },
  hetta: { mor: { murder: -25, theft: -5 }, gift: [['k_whet', 3]], join: n => spouse()?.k === n.id, joinSay: 'The forge will sulk. Fine. Lead.', say: ['That gate hinge is mine. 1189. Still swinging.', 'Your sword wants an edge. Later.', 'Fresh air. Overrated. Fine.'] },
  dapple: { mor: { murder: -30, theft: -6 }, gift: [['x_ribbon', 2]], join: n => spouse()?.k === n.id, joinSay: 'The post can be late. Once. Do not tell anyone I said so.', say: ['I know everyone on this road. That one owes me a stamp.', 'Thursday would have taken this hill at a canter.', 'Letters go faster when you talk to them. Do not tell the Crown.'] },
});

// ---------- the courtships ----------
const live = k => npcAlive(k) && !st(k).end && (!spouse() || spouse().k === k);
const loved = () => Object.entries(RM()).find(([, r]) => r.love)?.[0];
const ready = k => st(k).day < dayOf() && live(k) && (!loved() || loved() === k);
const meets = k => { const n = NPCS[k]; return R.dispOf(n) >= 58 || (S.world.approve?.[k] || 0) >= 25; };
const step = (k, aff = 1) => { const r = st(k); r.s++; r.day = dayOf(); r.aff += aff; };
const endIt = k => { const r = st(k); r.end = dayOf(); const s = S.npc[k] = S.npc[k] || {}; s.disp = (s.disp || 0) - 10; R.journal(`Things between ${NPCS[k].name} and me are over.`); };
const choose = (k, list, then) => () => list.map(([t, kind, reply, cost]) => ({ t: cost ? `${t} (${cost} coin)` : t, then: () => { if (cost && S.gold < cost) return { lines: ['You have not got it.'] }; if (cost) S.gold -= cost; if (kind === 'bad') { endIt(k); return { lines: [reply] }; } step(k, kind === 'good' ? 2 : 1); if (kind === 'soft') st(k).soft = 1; then?.(); return { lines: [reply] }; } }));
export function addCourt(k) {
  const C = ROM[k], nm = NPCS[k]?.name || k;
  // 1: something true
  topic(k, C.talk[0], () => st(k).s === 0 && ready(k) && meets(k), C.talk[1], null, choose(k, C.talk[2], () => R.journal(`${nm} told me something true. I think it matters what I said back.`)));
  // 2: something they want
  topic(k, 'Is there anything you want?', () => st(k).s === 1 && ready(k) && !st(k).asked, C.ask, () => { st(k).asked = 1; R.journal(`${nm} would like ${ITEMS[C.want].name.toLowerCase()}.`); });
  topic(k, `${ITEMS[C.want].name}, for you`, () => st(k).s === 1 && live(k) && st(k).asked && has(C.want), () => { const e = S.inv.find(q => q.id === C.want); return e?.s > 0 && C.gotStolen ? C.gotStolen : C.got; }, () => { R.removeItem(C.want, 1); step(k, 2); });
  // 3: meet somewhere
  topic(k, 'Could we spend some time together?', () => st(k).s === 2 && ready(k) && !(st(k).date >= dayOf()), C.dateAsk, () => { st(k).date = dayOf() + 1; R.journal(`${nm} asked me to meet at ${C.date.where}, tomorrow.`); });
  topic(k, 'I came', () => st(k).s === 2 && live(k) && st(k).date === dayOf() && inWin(C.date.hours) && G.cell?.id === C.date.cell && near(C.date, 9), C.dateLines, null, choose(k, C.dateChoice, () => R.journal(`I met ${nm} at ${C.date.where}.`)));
  topic(k, 'About the other day', () => st(k).s === 2 && live(k) && st(k).date && st(k).date < dayOf(), ['You did not come. I waited. ...Ask me again if you mean it.'], () => { st(k).date = 0; const s = S.npc[k] = S.npc[k] || {}; s.disp = (s.disp || 0) - 5; });
  // 4: something hard
  topic(k, 'Something is wrong', () => st(k).s === 3 && ready(k), C.trouble, null, choose(k, C.troubleChoice));
  // 5: one of you says it
  topic(k, 'You wanted to tell me something', () => st(k).s === 4 && ready(k) && !(st(k).wait >= dayOf()), C.confess, null, () => [
    { t: 'I love you too.', then: () => { step(k, 3); st(k).love = 1; closeOthers(k); R.journal(`${nm} and I said it. Both of us.`); return { lines: [C.yes] }; } },
    { t: 'I need time.', then: () => { st(k).wait = dayOf() + 2; return { lines: ['Then take it. I am not going anywhere.'] }; } },
    { t: 'I do not feel the same.', then: () => { st(k).end = dayOf(); return { lines: [C.no] }; } }]);
  // 6: the amulet, and the Temple
  topic(k, 'I have something to ask you', () => st(k).s === 5 && st(k).love && live(k) && !!amulet() && !spouse() && !(S.world.wed?.k === k), C.propose, null, () => [
    { t: 'Will you marry me?', then: () => { R.removeItem(amulet(), 1); S.world.wed = { k, day: dayOf() + 1 }; R.journal(`${nm} said yes. The Temple, at noon tomorrow. Sister Maren will marry us.`); return { lines: [C.accept] }; } }, { t: 'Not yet.', then: () => null }]);
  topic(k, 'About the wedding', () => S.world.wed?.k === k && S.world.wed.day < dayOf() && !spouse(), ['You were not there. I was. In the good clothes. ...Ask me the day, and I will be there again. Once more.'], null, () => [{ t: 'Tomorrow. I swear it.', then: () => { S.world.wed.day = dayOf() + 1; return { lines: ['Noon. Do not make me wear these clothes a third time.'] }; } }]);
}
for (const k in ROM) addCourt(k);
function closeOthers(k) { for (const [o, r] of Object.entries(RM())) if (o !== k && r.s >= 1 && !r.end) { r.end = dayOf(); r.closed = 1; } }
export function addLater(k) {
  topic(k, 'We should talk', () => st(k).closed && !st(k).told && npcAlive(k), ['I heard. About you and someone else. No, it is all right. It is. I would rather know.', 'We were good company. We still are. That is not nothing.'], () => { st(k).told = 1; });
  topic(k, 'Come and live with me', () => spouse()?.k === k && HOMES.some(([, , ok]) => ok()), ['Where?'], null, () => [...HOMES.filter(([, , ok]) => ok()).map(([h, n]) => ({ t: n[0].toUpperCase() + n.slice(1), then: () => { spouse().home = h; return { lines: ROM[k].home }; } })), { t: 'Not yet.', then: () => null }]);
  topic(k, 'Anything to eat?', () => spouse()?.k === k && spouse().fed !== dayOf(), () => [pick(['Sit. Eat. Do not talk with your mouth full; you always do.', 'I made too much. I always make too much. It is a sign of love or bad sums.', 'Here. Still hot. Mind it.'])], () => { spouse().fed = dayOf(); R.addItem(ROM[k].meal, 1); });
  if (ROM[k].shop) topic(k, 'How is business?', () => spouse()?.k === k && (dayOf() - (spouse().paid ?? spouse().day)) > 0, () => [`Good enough. Here is your half: ${Math.min(30, dayOf() - (spouse().paid ?? spouse().day)) * ROM[k].shop} coin. Do not spend it on swords.`], () => { const n = Math.min(30, dayOf() - (spouse().paid ?? spouse().day)) * ROM[k].shop; spouse().paid = dayOf(); S.gold += n; X.sfx?.('coin'); });
}

// ---------- the wedding ----------
topic('maren', 'We are here to be married', () => { const w = S.world.wed; return !!w && w.day === dayOf() && !spouse() && inWin([10, 16]) && G.ents.some(e => e.key === w.k && !e.dead); }, () => { const k = S.world.wed.k, C = ROM[k];
  return ['Then stand together. Here, before the Four.', `${NPCS[k].name}: ${C.vow}`, 'And you have said yours, and I heard it, and so did the Four. You are married. Go on, then. Kiss. The pews have seen worse.']; },
  () => { const k = S.world.wed.k; S.world.spouse = { k, day: dayOf() }; delete S.world.wed; S.stats.married = dayOf(); R.journal(`I married ${NPCS[k].name} at the Temple of the Four.`); X.toast?.(`Married: ${NPCS[k].name}`, 'quest'); X.sfx?.('quest'); const s = S.npc[k] = S.npc[k] || {}; s.disp = Math.max(s.disp || 0, 40); });
// where they are: at the date spot on the day, at the Temple on the wedding day, at home at night
const HOMES = [['wallside', 'Wallside House', () => flag('ownWallside')], ['plothall', 'the house above the mill road', () => flag('plotHall')], ['cotD', "the Widow's Cottage", () => flag('ownCottage')], ['shome', 'the Harbour House in Saltmarrow', () => flag('ownSaltHouse')]];
X.whereOver = (n, h) => {
  const k = n.id, r = RM()[k], w = S.world.wed;
  if (r && r.s === 2 && r.date === dayOf() && ROM[k] && h >= ROM[k].date.hours[0] - 1 && h < ROM[k].date.hours[1]) { const d = ROM[k].date; return { cell: d.cell, x: d.x, z: d.z, yaw: d.yaw }; }
  if (w && w.k === k && w.day === dayOf() && h >= 10 && h < 16) return { cell: 'in_temple', x: 1.4, z: -3.2, yaw: Math.PI };
  const sp = spouse(); if (sp?.k === k && sp.home && (h >= 20 || h < 7) && !(S.world.lets?.[sp.home])) return { cell: 'in_' + sp.home, x: 1.4, z: .2, yaw: Math.PI };
  return null;
};
// a spouse: lives with you, cooks, shares the takings
for (const k in ROM) addLater(k);
on('npcdead', k => { if (spouse()?.k !== k) return; R.journal(`${NPCS[k].name} is dead. I married them before the Four. I do not know what to write.`); S.world.widowed = { k, day: dayOf() }; delete S.world.spouse; });
{ const c0 = X.compOk; X.compOk = n => spouse()?.k === n.id || !!c0?.(n); }
X.marryTest = { ROM, RM, st, spouse, closeOthers };
