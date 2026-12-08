// Wayfarer: Saltmarrow's companions and courtships. Six more who can travel with you (two at a time, as ever):
// Rose (once you have stood up for Gullsend), Captain Tolland (once the Free Captains sail), Lieutenant Prentice
// (once he has chosen you over the Admiral), Siv (once the Pearl is home), Old Jonas Wake (once the Drowned Captain
// who sank his ship is dead) and Darro Finch (for money; he is honest about that). All six can be courted, the long
// way, with the same six steps as the Vale's eight (marriage.js).
import { G, S, X, on, dayOf } from './core.js';
import * as R from './rules.js';
import { NPCS } from './people.js';
import { Q } from './quests.js';
import { COMP } from './companions.js';
import { ROM, addCourt, addLater } from './marriage.js';

const { topic, st, flag, setFlag, disp, pay } = Q;
const adm = () => S.world.adm || {};
Object.assign(COMP, {
  rose: { mor: { murder: -30, theft: -6, assault: -5 }, gift: [['x_spyglass', 1]], join: () => st('salt3') === 100, joinSay: 'Me? Out from behind the harbour book? Somebody else can write down who comes back. I would like to be someone who comes back.',
    say: ['I have written that ship\'s name down twice. Once going out.', 'My brother would hate this. Too much sea. Not enough pony.', 'Everyone in Saltmarrow knows my handwriting. Not my face. My handwriting.', 'If we do not come back, somebody will write us down. Probably badly.'] },
  tolland: { mor: { murder: -10, theft: 1 }, gift: [['x_goodrod', 1]], join: () => st('salt6') === 100, joinSay: 'You got Bess Redd to sail for somebody. I have seen her refuse a king. Fine. The Kestrel can do without me for a while. She will sulk.',
    say: ['Wind backing west. Rain by dark.', 'I had a mate once who talked as much as you. He is a fish now. Not because of the talking.', 'Land is fine. It just stays still in a very boring way.', 'Never trust a sailor who says the sea is calm. The sea is never calm. It is waiting.'] },
  prentice: { mor: { murder: -30, theft: -8, assault: -6, trespass: -2 }, gift: [['a_helm_steel', 1]], join: () => flag('prenticeOurs') || adm().final === 'you', joinSay: 'I have spent my whole life following orders. I would like to try following a person. You will do.',
    say: ['Regulation four: never volunteer. I keep volunteering.', 'The marines are calling you something behind your back. It is a compliment. Mostly.', 'My mother wanted me to be a clerk. On days like this I see her point.', 'Is it always like this, being you? It must be very tiring.'] },
  siv: { mor: { murder: -20, necromancy: -40 }, gift: [['gem_pearl', 3]], join: () => st('salt7') === 100, joinSay: 'Shellhome sang your name. Badly. I will come and see what all the singing was about.',
    say: ['Your feet are so loud.', 'The rain is just the sea visiting. You should be polite to it.', 'Dry-landers name everything. We just know what things are.', 'That gull is lying. Gulls always lie.'] },
  jonas: { mor: { murder: -20, necromancy: 10 }, gift: [['w_sword_steel', 1]], join: () => flag('capDead'), joinSay: 'He is dead. The one who sank the Bright Mary. I thought I would feel better. I feel wetter. Let me come along; I have nothing left to haunt.',
    say: ['I do not need to sleep any more. I do it anyway. Habit.', 'My heart stopped in the spring. It still knows the way to the Salt Cellar.', 'Do not tell my wife. She thinks I am at sea. I suppose I am.', 'The cold does not bother me. It used to. I miss being bothered.'] },
  finch: { mor: { murder: -5, theft: 3, pickpocket: 3 }, gift: [['w_dagger_iron', 1], ['gem_pearl', 2]], join: () => flag('finchPaid'), joinSay: 'Paid in full. That makes me loyal until somebody pays more. Nobody has yet. Lucky you.',
    say: ['I could steal that. I am not going to. I am just saying I could.', 'Bess Redd once threw me off a ship for cheating at cards. I was not cheating. I was winning.', 'You have a very honest face. It is a terrible waste.', 'Every coast has a story about a pirate. This one has me.'] },
});
topic('finch', 'What would it cost to sail with you?', () => !flag('finchPaid'), ['For you? Two hundred and fifty, and I bring my own knife. And I keep what I find. Most of it.'], null,
  () => [{ t: 'Pay 250', then: () => { if (S.gold < 250) return { lines: ['You are short. I can tell. I count purses for a living.'] }; S.gold -= 250; X.sfx?.('coin'); setFlag('finchPaid'); return { lines: ['Pleasure doing business. Ask me to come along whenever you like.'] }; } }, { t: 'Not today.', then: () => null }]);
on('kill', e => { if (e.mk === 'drownedcap' && !flag('capDead')) { setFlag('capDead'); R.journal('The Drowned Captain is dead. Old Jonas Wake will want to know.'); } });
topic('jonas', 'What happened to the Bright Mary?', () => !flag('jonasTold'), ['A captain who drowned before us came up out of the fog in a ship with nobody aboard. He took the Mary, and us. I came back up. The others did not.', 'He works out of the old fort at Grimhold, on the east cliffs. While he walks, I cannot rest. Neither can they.'], () => setFlag('jonasTold'));
topic('jonas', 'The Drowned Captain is dead', () => flag('capDead') && !flag('jonasThanks'), ['I know. I felt it, the way you feel the tide turn. The Mary\'s crew are lying down, out there. All of them.', 'Thank you. If there is anything a drowned man can do, I will do it.'], () => { setFlag('jonasThanks'); disp('jonas', 30); });
// ---------- courtships ----------
Object.assign(ROM, {
  rose: ({ want: 'x_ribbon', date: { cell: 'vale', x: 0, z: -1094, yaw: Math.PI, hours: [19, 22], where: 'the end of the middle pier, at sunset' },
    talk: ['Why the harbour book?', ['Because somebody has to remember them. Every ship, every name. When a ship does not come back, the book is the only grave it gets.', 'My brother carries letters. I keep names. We are a family of people who make sure things arrive somewhere.'],
      [['That is the kindest job in Saltmarrow.', 'good', 'Kind? Nobody has called it kind. They call it morbid. I like yours better.'], ['Does anyone write your name down?', 'good', '...No. Nobody writes the clerk down. You would? Hm.'], ['Sounds dull.', 'bad', 'Then go and do something exciting somewhere else.']]],
    ask: ['I want a ribbon. A red one. My brother put one on his pony and wrote me a whole letter about it. I want to wear one and write him back.'],
    got: ['Red! He will be furious. This is wonderful.', 'I am going to write him four pages about it.'], gotStolen: null,
    dateAsk: ['Come to the end of the middle pier tomorrow at sunset. I will show you where I sit when the book gets too heavy.'],
    dateLines: ['Here. Legs over the edge. Mind the gulls; they are thieves.', 'From here you can see every ship come in. And you can pretend all of them will.'],
    dateChoice: [['Pretend with her.', 'good', 'For a while the two of you name the ships that will come in, and none of them are late.'], ['Kiss her.', 'good', 'She laughs into it. "I am writing this down," she says. "Day, hour, weather."']],
    trouble: ['The Admiral wants the harbour book. All of it. She wants to know which families have lost people so she can conscript the rest.', 'If I give it to her, it is not a grave any more. It is a list.'],
    troubleChoice: [['Hide the book. I will stand between you and her.', 'good', 'Hide it. Yes. Under the floor, with my brother\'s letters. Thank you.'], ['Give her a copy with the names left out.', 'soft', 'A copy. With holes in it. She will be furious. ...I like that.'], ['Orders are orders.', 'bad', 'Then you are one of hers. Go on, then.']],
    confess: ['I have started writing your name in the margin of the book. Every day. Just to check you came back.', 'I love you. There. It is in ink now.'],
    yes: 'Then I will stop checking the margin. Mostly.', no: 'All right. I will keep writing you down anyway. Somebody should.',
    propose: ['An amulet. Is this what I think? Ask. Properly.'], accept: 'Yes. The Temple, noon tomorrow. I will write it in the book first.',
    vow: 'I promise to write down every time you come home, and never to need the other column.',
    home: ['A house. I will bring the book. I am joking. I am bringing the book.'], meal: 'f_pikepie' }),
  tolland: ({ want: 'x_spyglass', date: { cell: 'vale', x: 34, z: -1088, yaw: Math.PI, hours: [5, 8], where: 'the end of the east pier, before dawn' },
    talk: ['Why the Kestrel?', ['Because she is mine. Half mine. The bank owns the other half and it has never once been seasick.', 'I grew up on other people\'s ships, taking other people\'s orders. Now I take the wind\'s orders. It is a better captain.'],
      [['She is a beautiful ship.', 'good', 'She is. Say it near her; she likes it.'], ['And you are a better captain than any of them.', 'good', 'I am. Nobody says it. You said it. Hm.'], ['A ship is just wood.', 'bad', 'Get off my pier.']]],
    ask: ['There is a spyglass going round the fair in the Vale, so the post-riders say. Saltmarrow brass. Mine cracked in the last blow. Find me one?'],
    got: ['A Saltmarrow glass. This is better than mine was. Where did you even...? Never mind. Thank you.'], gotStolen: null,
    dateAsk: ['Come down to the east pier tomorrow before dawn. I take her out when nobody is watching. You can watch.'],
    dateLines: ['Hold this. Pull when I say. Not now. Now.', 'There. Feel that? That is the wind deciding to like you.'],
    dateChoice: [['Take the wheel when she offers.', 'good', 'Her hands over yours on the wheel. The Kestrel leans and runs, and Tolland laughs out loud.'], ['Kiss her at the bow.', 'good', 'She tastes of salt. "Mind the boom," she says afterwards, about a second too late.']],
    trouble: ['The bank wants the other half of the Kestrel. Paid by the new moon or she is theirs. I am three hundred short.', 'I could sell her to the Admiralty. They would make her a dispatch boat. She would hate it.'],
    troubleChoice: [['I will pay the three hundred.', 'good', 'You would... She is yours too, then. A little bit. The bow, say.', 300], ['Sell the bank something else. We will find it.', 'soft', 'Find it. With you looking. All right. All right.'], ['Sell her. She is just a boat.', 'bad', 'Just a boat. Get off my pier, and do not come back to it.']],
    confess: ['I have been at sea twenty years and never once wanted to come back to land. Lately I do. You are always on it.', 'I love you. Do not make it strange; we have a tide to catch.'],
    yes: 'Good. Then come aboard, and stop standing on the dock like a passenger.', no: 'Fair winds, then. I mean it.',
    propose: ['An amulet. On a ship that would be a ring and a promise in front of the crew. Ask anyway.'], accept: 'Yes. The Temple at noon, and then we sail. Honeymoon at sea. You will be sick. I will hold your hair.',
    vow: 'I promise to come back on every tide, and to steer for you when I cannot see the stars.',
    home: ['A house. Fine. I will sleep in it when we are in port. Which will be sometimes.'], meal: 'f_grilled' }),
  prentice: ({ want: 'b_law', date: { cell: 'vale', x: 4, z: -952, yaw: 0, hours: [20, 23], where: 'the south gate, after dark' },
    talk: ['Why the navy?', ['Because my father was in it, and his father, and nobody asked if I wanted to be. I am good at it. That is not the same thing.', 'I wanted to be a lawyer. I read every law in Saltmarrow by the time I was twelve. Then I was given a sword.'],
      [['You can still be one.', 'good', 'Can I? You keep saying things like that.'], ['You would have been a good one. You argue with me all the time.', 'good', 'I do not argue. I disagree in an orderly fashion.'], ['Lawyers are worse than pirates.', 'bad', 'Then I will not bore you with either.']]],
    ask: ['There is a book of the Fourfold Law, the Vale\'s law, that I have never read. They sell it at your Temple. I would like to know how other people do justice.'],
    got: ['The Fourfold Law. Oh, this is... Look: "No summoner binds more than four." Four! Why four? I have so many questions.'], gotStolen: null,
    dateAsk: ['Meet me at the south gate tomorrow night. I have the watch. Nobody checks the watch.'],
    dateLines: ['You can see the whole bay from here. And the fog, out there, waiting.', 'I used to think the navy kept the fog out. It does not. People do. Some people.'],
    dateChoice: [['Stand his watch with him.', 'good', 'You keep the watch together until the bell. Neither of you mentions that the watch could have ended an hour ago.'], ['Kiss him.', 'good', 'He drops his lantern. It goes out. Neither of you picks it up for a while.']],
    trouble: ['I have been ordered to arrest Ness Tarry for hiding food from the Admiralty stores. She was feeding Gullsend.', 'An order is an order. That is the whole navy, in five words.'],
    troubleChoice: [['Do not do it. Lose the order.', 'good', 'Lose it. Yes. Orders get wet. It is a damp city.'], ['Arrest her, then speak for her at the hearing.', 'soft', 'Both. The law and the person. That is what I wanted to be.'], ['Do your job, Lieutenant.', 'bad', 'Yes. Ma\'am. Sir. Whatever you are. I will.']],
    confess: ['I have drafted this three times. All three were too long.', 'I love you. Is that... permitted? I am asking you, not the regulations.'],
    yes: 'Permitted. Good. I will note it in the log. I am joking. I am not joking.', no: 'Understood. Thank you for being clear. I mean that.',
    propose: ['An amulet. Is this a formal request? I would like it to be a formal request.'], accept: 'Yes. Yes. The Temple, noon. I will wear the dress uniform. It itches. Worth it.',
    vow: 'I promise to follow you. Not orders. You. And to argue with you, in an orderly fashion, forever.',
    home: ['A house! With no barracks bell. I may sleep until seven. I may sleep until eight.'], meal: 'f_stew' }),
  siv: ({ want: 'gem_pearl', date: { cell: 'vale', x: -380, z: -1000, yaw: Math.PI, hours: [21, 24], where: 'the shore below Gullsend, at night' },
    talk: ['Why did Shellhome throw you out?', ['I came up and talked to a fisherman. Just talked. About fish, mostly. Shellhome says dry-landers are noise and we should not answer noise.', 'I think noise is just singing nobody has learned yet.'],
      [['I like your noise.', 'good', 'You do? Strange dry-lander. Say more noise.'], ['Shellhome was wrong.', 'good', 'They were. They are not often. It was a very satisfying day.'], ['Dry-landers are noise.', 'bad', 'Then stop making it at me.']]],
    ask: ['A pearl. A dry-land pearl, from a dry-land oyster. Ours are different. I want to see what yours sing like.'],
    got: ['Oh. It hums lower than ours. Like it is thinking.', 'I will keep it. Next to my ear.'], gotStolen: null,
    dateAsk: ['Come to the shore below Gullsend tomorrow night. I will show you the sea from the right side.'],
    dateLines: ['Stand in it. Up to your knees. Cold? Good. Now listen.', 'That is the sea singing. You hear it as waves. I hear words. Tonight it is singing about you.'],
    dateChoice: [['Listen until you hear it too.', 'good', 'After a long time, you think you hear it: a low note, under the waves. Siv smiles when your face changes.'], ['Kiss her in the surf.', 'good', 'Her lips are cold and taste of the deep. The next wave knocks you both over. She laughs underwater.']],
    trouble: ['Shellhome has offered to take me back. Now. Because of you. If I go, I go under the sea and I do not come up.', 'If I stay, I am an exile forever.'],
    troubleChoice: [['Stay with me.', 'good', 'Then I stay. Exile is just a word they made up. I will make up a better one.'], ['Go home. I will visit, somehow.', 'soft', 'Visit? You cannot breathe it. ...You would try. I am staying. You fool.'], ['Go. It is where you belong.', 'bad', 'Then I belong somewhere you are not. Goodbye.']],
    confess: ['The sea has a word for this. It does not translate. It means "the shore that comes back for you".', 'I love you. That is the closest your language gets.'],
    yes: 'Then you are my shore. Do not erode.', no: 'The sea does not mind. The sea never minds. I mind a little.',
    propose: ['An amulet. Shellhome would give a shell. I will take the amulet. Ask.'], accept: 'Yes. In your Temple, at noon, though it will be very dry.',
    vow: 'I promise to keep a tide-pool by your door, and to come back with every tide, and to stop calling you noise. Mostly.',
    home: ['A dry house. I will put a bath in it. A big one. With salt.'], meal: 'f_smokedeel' }),
  jonas: ({ want: 'f_ale', date: { cell: 'in_ssaltcellar', x: 3, z: 2.6, yaw: 0, hours: [20, 24], where: 'the Salt Cellar, late, at the corner table' },
    talk: ['What is it like, coming back?', ['Cold. Quiet. The colours are wrong; everything looks like it is under water a little.', 'And people run. Everyone runs. You are the first one who sat down.'],
      [['I am not going anywhere.', 'good', 'No. You are not. It is very strange how much that matters.'], ['You are still you. That is what counts.', 'good', 'Am I? I hope so. I check every morning.'], ['You should not be here.', 'bad', 'No. I should not. Thank you for reminding me.']]],
    ask: ['An ale. I cannot taste it. I want to hold it and remember what it tasted like. Brina will not serve me; she says it frightens the regulars.'],
    got: ['Thank you. It smells right. That is enough.'], gotStolen: null,
    dateAsk: ['The Salt Cellar, tomorrow, late, the corner table. Brina will let me in if you are with me.'],
    dateLines: ['This was my table. Thirty years. Brina\'s mother kept the bar then.', 'I am not going to pretend to drink. I am going to pretend I am alive, for an hour. With you.'],
    dateChoice: [['Tell him about your day, like it is any evening.', 'good', 'He listens like it is the most interesting thing he has ever heard. For an hour, nobody at the table is dead.'], ['Take his cold hand.', 'good', 'His hand is cold as a stone in a stream. He does not let go.']],
    trouble: ['Mother Oona says she can lay me to rest. Properly. I would go down and stay down, and be at peace.', 'I have been waiting for that since spring. And now I do not want it.'],
    troubleChoice: [['Stay. Peace can wait.', 'good', 'Peace can wait. It has waited this long. All right.'], ['It is your choice. I will be here either way.', 'soft', 'Either way. ...Then I choose here. For now.'], ['You should rest. You are dead.', 'bad', 'Yes. I am. Thank you.']],
    confess: ['My heart does not beat. But it does something, when you come in. I do not have a word for it.', 'Yes I do. I love you. That is a ridiculous thing for a dead man to say.'],
    yes: 'Then I am a dead man who is loved. That is more than most living men get.', no: 'Of course. I understand. I am still glad I said it.',
    propose: ['An amulet. For me. Ask, then, before I wake up.'], accept: 'Yes. Mother Oona will have a fit. Let her. Noon tomorrow.',
    vow: 'I promise to stay as long as I am let, and to be cold so you never have to be warm alone. That did not come out right. I mean it anyway.',
    home: ['A house. I do not need a bed. I will sit by the fire and watch you sleep. Not in a frightening way.'], meal: 'f_fish' }),
  finch: ({ want: 'x_dice', date: { cell: 'vale', x: -442, z: -1352, yaw: 0, hours: [21, 24], where: 'the fire at Blackwater Cove, late' },
    talk: ['Why piracy?', ['Because the Admiral hanged my father for a debt he did not owe, and took his boat for the navy. I took it back. Then I took another one. It got to be a habit.', 'I have never killed anyone who did not try first. I have robbed a great many people who did not try first. I feel fine about that.'],
      [['I would have done the same.', 'good', 'You would? Careful. That is how pirates start.'], ['You are better than you pretend.', 'good', 'Do not spread that around. It is bad for business.'], ['You are a thief.', 'bad', 'And you are a very boring person. Goodbye.']]],
    ask: ['Dice. Loaded ones, from the Vale. Bryn Holloway\'s, the sailors say. I want to see the work of a master.'],
    got: ['Oh, these are beautiful. Look at the weighting. This is art.', 'I will never use them. I will just admire them, and win anyway.'], gotStolen: null,
    dateAsk: ['Come out to the fire at Blackwater tomorrow night. Late. I will be the one not singing.'],
    dateLines: ['Everyone else is drunk. Good. Now nobody is watching me be honest.', 'I have never told anyone this: I hate the sea. I am terrified of it. I just like the people on it.'],
    dateChoice: [['Tell him a secret back.', 'good', 'He listens, then laughs, then does not. "We are both terrible," he says, pleased.'], ['Kiss him by the fire.', 'good', 'Somebody whistles. Finch throws a boot at them without looking.']],
    trouble: ['Bess Redd has offered me a ship of my own. A real one. The price is I sail where she says, for a year, starting tomorrow.', 'It is everything I wanted. It is a year away.'],
    troubleChoice: [['Turn it down. Stay.', 'good', 'Turn down a ship. For you. Bess will never let me forget it. Good.'], ['Take it, and come back.', 'soft', 'And come back. You would wait? ...I am not taking it. Do not look so pleased.'], ['Take it. You are a pirate.', 'bad', 'I am. Thank you for reminding me. Fair winds.']],
    confess: ['I have lied to everyone I have ever met. So when I say this, you have to decide whether to believe it.', 'I love you. That one is true. Check my pockets if you like.'],
    yes: 'You believed me. Nobody has ever believed me. Do not stop.', no: 'Fair. I would not believe me either. No hard feelings. Mostly.',
    propose: ['An amulet. You are proposing to a pirate. In front of witnesses. Do it, then.'], accept: 'Yes. The Temple, noon. I will steal something nice to wear.',
    vow: 'I promise to steal only from people who deserve it, never from you, and to always come back with whatever I took.',
    home: ['A house with a lock I did not pick. Novel.'], meal: 'f_roast' }),
});
for (const k of ['rose', 'tolland', 'prentice', 'siv', 'jonas', 'finch']) { addCourt(k); addLater(k); }
X.saltCompTest = { COMP, ROM };
