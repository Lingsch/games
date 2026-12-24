// Wayfarer: everybody has something to say (Build 7.4). Every named person gains "Talk a while", and under it six
// things to ask. What they answer comes from who they are (their trade, their town, their land, their neighbours, by
// name), from set pieces chosen by their own name so no two people draw the same hand, and from the state of the
// world: which lands have fallen, which towns were raided, what you have done, what you are wanted for, the weather.
import { G, S, X, hash2, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import { NPCS, callName } from './people.js';
import { isChild, kid } from './kidtalk.js';
import { Q } from './quests.js';
import { landOf, env } from './world.js';
import { fallen, DONE, LANDNAME } from './lands.js';
import { TOWNS, TOWNNAME, spot, SG } from './story.js';
const { topic, flag } = Q;
const sd = (k, n) => { let h = 7 + n * 131; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return (h % 10007) / 10007; };
const pk = (k, n, a) => a[(sd(k, n) * a.length) | 0];
const at = n => n.work?.cell === 'vale' ? n.work : null;
const townOf = k => { const a = at(NPCS[k]); if (!a) return null; let best = null, bd = 130; for (const t in TOWNS) { const s = spot(t); if (!s) continue; const d = Math.hypot(s.x - a.x, s.z - a.z); if (d < bd) { bd = d; best = t; } } return best; };
const landOfN = k => { const a = at(NPCS[k]); return a ? landOf(a.x, a.z) : 'vale'; };
const roleOf = n => { const t = `${n.title || ''} ${n.bio || ''}`.toLowerCase(); return n.guard ? 'guard' : n.inn !== undefined || /inn|tavern|cellar|cup|well|gale/.test(n.title || '') && (n.sells || []).some(s => /^f_/.test(s[0])) ? 'inn' : (n.buys || []).includes('weapon') || /smith|forge/.test(t) ? 'smith' : /priest|deacon|sister|temple|chapel|shrine|lantern/.test(t) ? 'priest' : /farm|pasture|shepherd|miller|plough/.test(t) ? 'farmer' : /fish|net|quay|boat|sail|captain|wright|rope/.test(t) ? 'sea' : n.sells ? 'shop' : /sheriff|warden|watch|marshal|admiral/.test(t) ? 'law' : /hunt|trapp|beast|forag/.test(t) ? 'hunter' : /mine|ore|dig|shaft|combine/.test(t) ? 'miner' : /child|small|loud|hero/.test(t) ? 'young' : /old|retired|grave|teller/.test(t) ? 'old' : n.trains ? 'master' : 'folk'; };
const WORK = {
  guard: ['I stand at the gate, and I look at whoever comes through it. After a year or two you know how everybody in the town walks. I knew that you were a stranger before I could see your face.',
    'I look inside the carts. Mostly it is turnips. Once it was a boy who was running away from home, under some sacks. I walked him back, and I did not write it down.',
    'It is mostly standing. Your feet hurt, and then your back does. Then something happens, and it is all over in a moment, and you go home and find that you cannot sleep.',
    'I stop people from fighting. Nine times out of ten they are glad to be stopped. It is the tenth one that I think about, when I am putting my boots on.',
    'I took the oath when I was nineteen. I thought that I would be out chasing robbers. What I do is walk the old people home, when the lamps are out.'],
  inn: ['I pour the ale, and I see to the beds, and I listen. People come in here when they do not want to go home yet. You do not have to say much to them. You have to remember what they said last time.',
    'I am up at five for the bread, and I am the last one to bed. In between I must climb those stairs forty times. I would not know what to do with myself if I had to sit down.',
    'It is a kitchen, really, with some beds over it. Most of what I do is chopping. But I like the noise, when it is full, and it is raining, and nobody wants to go.',
    'I look after people for a night, and then they go away, and mostly I never see them again. I used to mind that more than I do now. Some of them write.',
    'I keep the house. I put a lamp in the window when it gets dark, so that people on the road can see that there is somebody here. That was how I found this place, the first time.'],
  smith: ['I heat it, and I hit it, and I put it in the water, and then I look to see whether I was right. You can hear it if you were wrong. It is a sort of tick. I hate that sound.',
    'Anybody can make a sword that looks well on a wall. I made the hinges on that door when I was sixteen, and I still listen to them whenever somebody goes in.',
    'I mend far more than I make. People bring me a thing in two halves, and they look at me as if it was a child that they had dropped. I like to be able to give it back to them.',
    'If you bring me your blade then I can tell you how you fight, from where the nicks are. Sometimes somebody does not come back for one. I keep those on the back wall.',
    'It is nails, for the most part. There are about four hundred in a house. When I walk through the town I think, I am in that one, and that one, and that one.'],
  priest: ['I keep the lamp lit, and I leave the door open at night. Most nights nobody comes. But I would not like somebody to come all that way in the dark, and then to find that it was shut.',
    'I marry people, and I bury them, and in between I try to know their names. When somebody comes in and sits at the back, and does not say anything, I go and find something to do near them.',
    'I mend what I can. A good deal of it cannot be mended, and then I sit with them. I was no good at that when I was young. I kept wanting to say something.',
    'I say the words every morning, whether I feel them or not. Some mornings there is nothing there at all. I say them anyway, and I think that perhaps that is what they are for.',
    'People think that I must be very sure of things. I am not. But somebody has to be here, and light the lamp, and they gave me the key.'],
  farmer: ['I am up before it is light, and I come in when I cannot see my hands. This is the only time of day when I stand still. Look at that field. That was all stones when I came here.',
    'You put it in the ground, and you wait, and you hope. The crows have some of it, and the Warden has some. If there is enough left for us to get to the spring, then that was a good year.',
    'There is always something. If it is not the roof then it is the pump, and if it is not the pump then one of the animals is sick. I would miss it, though. I went away once, and I could not sleep for the quiet.',
    'It is turnips, mostly. They are not much to look at, but they kept this whole street alive in the bad winter. I do not let anybody laugh at a turnip in front of me.',
    'I like the animals. They want to be fed, and they want you to come at the same time every day. When you do that for long enough, they walk over to you, even if you have not got anything.'],
  sea: ['We go out before it gets light, and we come back when we can. If there are lamps along the quay when you come round the point, that means that somebody has counted, and they are one short.',
    'It is the nets, and the tide, and the wind. My hands know more about it than I do. If I stop to think about a knot then I cannot tie it.',
    'There is always work to do on a boat. You stop up one hole and she finds another. I would not live on land for anything, and I say that every winter, when I am bailing.',
    'I can smell the weather. It is a kind of coldness, at the back of the nose. I was wrong about it once, nine years ago. There were three of them in that boat.',
    'You have to be quick, because fish will not keep. So everybody here does everything in a hurry. Even when we are only walking about, we walk as if something was going to go off.'],
  shop: ['I buy things and I sell them. I try to charge what is right. When somebody cannot pay, I write it down in a book, and I do not look at that book very often.',
    'People come in for candles, and they stay, and it turns out that they did not really need candles. I do not mind that. I have a stool there, for them.',
    'I know what everybody here buys. I know when somebody has got a new baby, or somebody has gone off their food, or has started to drink again. I do not say anything. I put something extra in the bag.',
    'My day is counting, mostly. I count it in the morning, and I count it again at night, and I would be ashamed to tell you how often I count it in between.',
    'It is a good shop. It was a better one when the passes were open. I used to have silk, just there, in that corner. I have never been able to put anything else in that corner.'],
  law: ['I keep the peace here. It means that everybody is a little afraid of me, and I had friends before. I do think that it is worth it. I should not like you to think that I did not.',
    'It is mostly drink, and money, and brothers. I have sat in a kitchen until three in the morning, between two brothers, over a gate. They are both dead now. The gate is still there.',
    'I would sooner talk to a man than fight with him. I let him tell me the whole of it, from the beginning. By the time that he has got to the end, he is usually only tired.',
    'I know the Law by heart. There are a good many things that it does not say. When I come to one of those, I ask myself what I would want done, if it was my child.',
    'If somebody is hurt in this town, then I go round and tell the family. I do that myself. I do not send anybody. I have done it thirty-one times.'],
  hunter: ['I walk a long way, and then I sit still. That is really what it is. You sit there until the birds have forgotten about you. I think that I like that part better than the other.',
    'I take the old ones, and the lame ones, and I leave the rest alone. My teacher used to say thank you to them, out loud. I thought that it was foolish. I do it now.',
    'You can read the ground. Somebody ran here, and they stopped there, and they were carrying something heavy. I wish sometimes that I could stop doing it. I do it in the street.',
    'It is cold work, and it is slow. You lie in the wet for six hours, and then you must not shake. I have come home many times with nothing, and said that I did not see anything.',
    'I sell the skins. I also tell people where not to go. They always thank me for that, and then they go there, and I have to go out and look for them.'],
  miner: ['You go down in the dark, and you come up in the dark, for half of the year. When I have a day off, I just stand outside. My neighbours think that I am waiting for somebody.',
    'I listen to the timbers. They creak all day long, and you get so that you do not hear it. It is when they stop that you have to run.',
    'Most of it is water. Nobody tells you that. You carry it out, and it comes in again behind you. The ore is a thing that you find now and then, while you are carrying water.',
    'I have worked in three different countries, and it is the same dark in all of them. You get to know the others by their coughs. I could tell you who was on a shift, from outside.',
    'We always say goodbye properly, at the top, before we go down. Even if we have quarrelled. If somebody does not say it, then we all stand there until he does.'],
  young: ['I run errands for people. I am quick, and I do not lose things. They give me a coin, and I give it to my mother, and she pretends that she has forgotten how much it was.',
    'I am not anything yet. Everybody keeps asking me what I am going to be. I would like to do something where you can see it afterwards, when you have finished.',
    'They tell me that I will understand it when I am older. I am older than I was, and I still do not. I have started to think that they do not, either.',
    'I know the way to everywhere in this town, over the roofs. I am not meant to go up there. You can see right over to the hills, and nobody can ask you to do anything.',
    'I am learning. I am not very good at it yet. I practise at night, when nobody is about, so that when they do see me it will look as if it was easy.'],
  old: ['I do not do much now. I sit here, and I see who goes by. I used to be so busy that I did not know the names of the children. I know all of them now.',
    'I have finished working. My hands have not found out about it yet. I wake up at five, and I get dressed, and then I sit down on the bed again.',
    'I can remember when that road was a track, and there was a field where the inn is. I see it like that sometimes, for a moment, if I come round the corner too quickly.',
    'I keep things. There is a box under my bed. If I died tonight then nobody would know what any of it was. I ought to write it down, and I will, when I feel a bit better.',
    'I am getting old. It is quite interesting. You find out what you were really like, because you are too tired to be anything else.'],
  master: ['I teach. It is mostly standing and watching. You have to let them do it wrong for long enough to feel it for themselves. If you tell them too soon then it does not go in.',
    'I learned it from somebody who was never satisfied. I used to lie awake and hate her. Now I hear her voice come out of my mouth, and I know what it was that she was afraid of.',
    'I can show you in one afternoon the thing that took me ten years. I am sorry to say that it will still take you ten years. But you will know what you are looking for.',
    'Everybody asks me what the secret is. You do the dull part, every day, and you do not skip it when you are tired. They always look so disappointed.',
    'I have had about sixty of them. I remember the ones who were good, and I remember the ones who did not come back. I try to teach the next one whatever it was that I had left out.'],
  folk: ['I do a bit of whatever there is. I dig, and I carry, and I mend things. If somebody has a wall down then they send for me. I have never had a name for it.',
    'I do what my mother did. I said that I never would. I can remember exactly where I was standing when I said it. I pass the place every day.',
    'I get by. There is not much to tell you about it. I get up, and there is something that needs to be done, and I do it. Then I look up, and it is dark.',
    'I would sooner not talk about work, if it is all the same to you. I have been at it since before it was light. Tell me something about where you have been.',
    'I look after what is mine, and I try to help next door, when they will let me. It does not sound like very much. It takes the whole day.'],
};
// the second thing they say about it: what the day is like
const DAY = ['I have been doing it for so long now that I do not see it any more. Then somebody asks, like you, and I look round, and I think, so this is what I do.',
  'There is a part of the day, just before I stop, when the light comes in low. I always look up then. I do not know why I am telling you that.',
  'I sometimes wonder what I would have done if things had been different. I do not think that I would have been any happier. I would have liked to see, that is all.',
  'It is harder since the passes shut. Everybody is short of something, and nobody likes to say what it is. You can see them deciding whether to ask.',
  'I do it better than I used to. Nobody else would notice the difference. I notice it.',
  'It is all right. Some days it is more than that. I had one last week. Nothing happened, it was just a good day.',
  'I worry about who will do it after me. There is nobody, at the moment. I had hoped that there would be somebody by now.',
  'When the lamps go out along the road I still get up and do it, the same as always. I think that people like to see it. I think that I do, as well.'];
const PLACE = {
  halwick: ['Halwick has never been taken. People here say that as if it was something that they did themselves. My grandfather used to say that nobody had ever tried very hard.',
    'It is a good town. There is the market, and the well, and somebody will always notice if your shutters stay closed. When I was ill, I had soup from five different houses.',
    'Everybody knows everybody here. It is hard to be on your own, if that is what you want. If it is not what you want then it is the best place that I know of.'],
  hollin: ['There are eleven of us in Little Hollin. When somebody dies, we have to go round the table and work out who is going to do what they did.',
    'Nothing much happens here. I used to be sorry about that. Then I heard what had happened in the other places, and I went out and leaned on the gate for a while.',
    'You can hear a cart from a mile away. Everybody comes to the door. We do not mean to stare at you. It is only that we so seldom see anybody new.'],
  salt: ['There are three towns in Saltmarrow, one on top of another. There is the quay, where people work, and the middle, where they sell, and the top, where they decide things. I have lived here all my life, and I have been to the top twice.',
    'All the houses look out at the sea. So do the graves. It was so that they could watch for the boats. I do not think that anybody has the heart to turn them round.',
    'The Admiralty has the harbour, and the Company has the money. The rest of us have the smell. But when the fog lifts in the morning, and you see all the masts, you would not want to be anywhere else.'],
  gullsend: ['Everybody in Gullsend fishes, or mends nets, or is married to somebody who does. You can smell us before you can see us. I do not notice it. I am told that it never washes out.',
    'It is only a day from Saltmarrow, but nobody comes. We still leave a lamp at the end of the jetty for a boat that went out forty years ago. Somebody has always done it, and so somebody always does.',
    'When the boats are out, it is very quiet here. The women go down and stand on the shingle, and they talk about other things. Nobody ever says what they are standing there for.'],
  cragwick: ['Cragwick is built on the side of a cliff. My house has a rope on the doorpost, for the bad days. When the children are learning to walk, we tie them on.',
    'The wind never stops. After a year you do not hear it any more. I went inland once, for a wedding, and I lay awake all night, because it was so quiet that I thought that somebody had died.',
    'We keep the beacon here. We have never met the people on those ships. Sometimes one of them blows a horn, as they go by, and we all go out and wave, though I do not suppose that they can see us.'],
  ironwater: ['There is one street in Ironwater, and one well, and men with guns round the well. I have seen a woman pay for a cup of water with her ring. She drank half of it, and gave the rest to her horse.',
    'The Combine pays the sheriff, and the sheriff keeps the peace. He is not a bad man. I have seen him stand for a long time outside the Combine office, before he goes in.',
    'Water costs two coin. When I was a child it was free, and you could swim in it. I tell people that, and they think that I am making it up.'],
  dustwell: ['Dustwell is where the coach stops. There is a well, and a pump, and somewhere to sit down. People get out, and look about, and ask how long it will be. I have been asking that for fourteen years.',
    'Nobody comes from Dustwell. We were all going somewhere else. I think that is why we are kind to each other. We all know what the others are not saying.',
    'You can hear the wind-pump all night. It squeals. If it stops then everybody wakes up at once, and lies there, and waits for it to start again.'],
  hollow: ['People come to the Hollow when there is nowhere else that will have them. Nobody asks you what you did. You are given a blanket, and a place by the wall, and the next day somebody shows you where the water is.',
    'We live in the caves that the old people cut. There are handprints on the wall in mine, very small ones, low down. I put my bed so that I can see them.',
    'We share whatever there is. It is not that we are better than anybody else. It is that we have all been without. You do not forget what that was like.'],
  redmesa: ['It is a camp, not a town. We could be gone from here in an hour. I have lived here for nine years, and I still have not hung anything on a wall.',
    'You can see somebody coming for half a day before they get here. I like that. I grew up in a house where you could not see who was at the door.',
    'They call us bandits, down in Ironwater. Some of us are. Most of us had farms, and a paper came to say that they were not our farms any more.'],
  itzala: ['Itzala was a temple before it was a city. We live in between the holy things. My kitchen is where they used to wash the feet of the priests. I keep it very clean.',
    'No man may walk here unless he has been asked. People from outside think that it must be strange. I went to Saltmarrow once, and what seemed strange to me was how loud they all were.',
    'The pyramid is older than the city. Nobody knows who built it. When I was little I asked the Sun-Priestess, and she said, "Somebody who was very frightened." I have thought about that ever since.'],
  landing: ['The Landing is the last place where the river is quiet. After this it belongs to the jungle. I have seen people stand at the end of the jetty, and look at it, and then turn round and go home.',
    'Everything that comes down the river stops here. I have seen birds that nobody had a name for, and a man in a box, still alive, who had sent himself by post. It is not a dull place.',
    'We get people on their way in, and we get some of them on their way out. I always say, "See you on the way back." I try to remember their faces.'],
  moontemple: ['It is quiet here. We sleep in the day, and we get up when it is getting cool. My sister is in Itzala, with the Sun. We see each other at dawn, for a few minutes, at the gate.',
    'The Sun does not like to be reminded of things. So people bring them here. They come at night, and they say it out loud, and we write it down, and then they are able to go home.',
    'They tell the children in Itzala that we are wicked. The children come to the wall to look at us. I used to do that. I stayed too late, one night, and somebody gave me some soup.'],
  cragholm: ['We cut Cragholm out of the side of the mountain, and then the mountain woke up. My people have lived here for four hundred years. We did not see why it should be we who had to move.',
    'The ground shakes twice a day. We hang the cups on hooks. When it is over, everybody calls out, from house to house, all along the ledge, until we have heard them all.',
    'When the Titan moves in his seat, every house in Cragholm leans over. We build them so that they will. If you build a thing to stand up straight then he will knock it down.'],
  lastember: ['It is some carts, in a ring, and a fire in the middle. That fire has been burning for thirty years. On the first night they each had something from home, and they put it on, so that the children would not be cold.',
    'We are what is left. There were three hundred people in that caravan, and there are forty-one of us. The Captain can say all of the names. I have heard her do it, when she thinks that we are asleep.',
    'Nobody meant to stay. We stopped for the night, because there was a wall to keep off the wind. In the morning somebody had put up a washing line.'],
  deepforge: ['There is a door, and there is a forge behind it, and there are four hundred dwarves, who have been working in shifts since before my grandfather was born. You can feel the hammers through your feet. I cannot sleep now without it.',
    'The dwarves were here before the Titan came. They did not leave. I asked one of them why, and he said that he had been in the middle of something.',
    'They make the best steel in the world, and they hardly ever sell it. They will give it to you, though, if they think that you need it. It has to be their own idea.'],
};
const LAND = {
  vale: ['It is soft country. The grass grows, and it rains when it ought to. I think that we have forgotten that it is not like this everywhere.',
    'There are four passes out of the Vale, and the Warden has closed all of them. She says that it is only for now. She has started to have the bolts oiled.',
    'I have never seen anything worse here than a wolf. I am not saying that there is nothing worse. I am saying that nobody my age would know what to do.'],
  north: ['It is a hard coast, and it makes people a little hard, on the outside. But if your boat did not come in, then you would find your woodpile full in the morning, and nobody would say that they had done it.',
    'Everything tastes of salt here. The bread does, and the water, and your own hands. When I have been away, that is how I know that I am home.',
    'They say that the dead walk about, out past Mourne. My aunt went out there to look for her husband. She said that he was very polite, and did not know her.'],
  west: ['It is a dry country. People came here because somebody told them that there was gold. There was some. It belongs to about four people.',
    'You never waste water here. You wash the child in it, and then the clothes, and then you give it to the beans. I saw a man in Saltmarrow empty a bucket into the street, and I had to go and sit down.',
    'There is something under the Reach, and it hums. The miners hear it first. My brother heard it. He gave up his place the next day, and he would never tell me why.'],
  south: ['The jungle was here before us, and it is very patient. If you leave a path for a week, then it has gone. We go out and cut it back every morning, and it is like combing somebody\'s hair.',
    'Things grow too quickly in the Thornwild. I planted a bean on the day that my son was born. By the time that he could sit up, it had taken the roof off.',
    'The Sun and the Moon have been quarrelling for six hundred years. I have friends on both sides. We do not talk about it. We talk about the food.'],
  east: ['There must have been a wood here once. When the wind has blown the ash away, you sometimes find a whole tree, standing up. If you touch it then it goes to powder.',
    'You learn to look at the ground. If it is black then you can walk on it. If it is grey then it is still warm. We teach the children that before we teach them to count.',
    'It never gets dark here. The sky is red all night. People from outside tell us that they cannot sleep in it. I do not know what I would do, if I woke up and there was nothing to see.'],
};
const WANT = ['I would like a roof that does not leak, and a door that shuts properly. I have wanted that for about eleven years. I do not think that it is so very much.',
  'I want to see the sea. If you live beside it, I dare say that you want to see something else. But somebody told me about it when I was small, and I have never been able to put it down.',
  'I would like one quiet year. Only the one. I would like to find out what I am like, when I am not worried about anything.',
  'I should like to owe nobody anything. I would like to walk down the street, and look at every single person in it, and not have to work out how much.',
  'I want a horse. It does not have to be a good one. I would like something that was pleased to see me.',
  'There is a boat in the shed. It is about half of a boat. I would like to finish it. I do not know what I would do with it then.',
  'I want to have enough put by that I am not afraid of the winter. I start to count things in August. I have done it ever since I was a child.',
  'I would like to be asked what I think, one day. People tell me things. Nobody has ever stopped, and turned round, and asked me.',
  'I would like to have somebody to leave it all to. There is not much. There are some good pans. I would like to think of somebody using them.',
  'I would like to go back to where I was born, and see it again. They tell me that it is all changed. I still think that I would know the smell.',
  'I would like to sleep the whole night through. I did it once, two springs ago, and I woke up and did not know who I was. It was lovely.',
  'I should like to have my name on something that will last. A bench would do. People could sit on it, and say, "I wonder who that was."',
  'I want less than I used to. When I was twenty I could not have told you all of it in an afternoon. Now I would like my knees to stop hurting, and for nobody to die.',
  'I would like to learn to read properly. I can do signs, and I can do what I am owed. I would like to be able to sit down with a book, and have nobody help me.',
  'I want a dog. I had one, and he died, and I said that I would not have another. That was four years ago. I still walk round the place where he used to lie.',
  'I want this to be over. I want the passes open, and the carts coming in, and people complaining about the noise. I never thought that I would miss the noise.',
  'I would like to have said sorry to somebody. It is too late now. I say it anyway, when I am on my own. It does help a little.',
  'I want the people here to be all right. I know that is what everybody says. I lie awake and go down the street in my head, house by house.'];
const FEAR = ['The dark. I know, at my age. I keep a lamp by the bed, and I tell people that it is in case I have to get up.',
  'I am afraid that they will open the passes, and that it will not be traders who come through.',
  'Deep water. I can swim. I was in it for a night and half a day, once. That is why.',
  'I am afraid that I will be the last one who remembers how it was. There are only three of us left now.',
  'Fire. I saw a whole street go, in less than an hour. What I remember is how loud it was.',
  'That the dead will get up. I have buried people. I should be so glad to see them, and that is what frightens me.',
  'A winter like the one when I was nine. I still cannot leave anything on my plate.',
  'Soldiers. It does not matter to me whose they are. They all come in, and look at what there is.',
  'I am afraid that there is something that I ought to be doing now, and that afterwards it will be quite plain what it was.',
  'I am afraid of being ill, and nobody coming. I am sure that they would come. I think about it at night, all the same.',
  'It has been too quiet. I keep stopping, in the middle of things, to listen.',
  'I am afraid that I have left it too late. I could not tell you what. All of it, I suppose.'];
const OPIN = ['If you were ever in trouble, then I would go there first. I have done it myself, and I was not asked any questions.',
  'You may have to wait to be told a thing, but you will be told the truth. That is worth waiting for.',
  'We do not speak, at the moment. It was my fault. I have been meaning to go round.',
  'You will hear people say hard things there. I would not listen to them. They were not here in the bad winter, and I was.',
  'That is the cleverest person in this place, and has never once made me feel stupid.',
  'You would not get much of a welcome, the first time. You should go back. It is only shyness.',
  'Nobody works harder than that. I see the light on when I go to bed, and I see it on when I get up. I do worry.',
  'I would trust that one with my house, and my children, and my money. I do not know that I could say that of anybody else.',
  'There is a temper there. There is a reason for it. You may be told it one day, if you are patient.',
  'We have known each other since we were small. I have never told you how much I owe there. I have never told anybody.',
  'I like to listen, when that one is talking. You find that you have been standing there for an hour.',
  'That is somebody who has had a great deal to put up with. You would never know it. I only know because I was there.'];
const neighbours = k => { const t = townOf(k); if (!t) return []; return Object.keys(NPCS).filter(o => o !== k && townOf(o) === t && NPCS[o].name && !NPCS[o].guard).sort((a, b) => sd(k + a, 3) - sd(k + b, 3)).slice(0, 2); };
function news(k) { const land = landOfN(k), t = townOf(k), out = [], s = S.world.saga;
  for (const l of Object.keys(DONE)) if (fallen(l)) out.push(l === land ? `There is no news. This was ${LANDNAME[l]}. I still wake up in the morning, and I think of something that I have to do, and then I remember.` : `${LANDNAME[l]} has gone. ${{ north: 'The Gravelord is in Saltmarrow, and people have seen his ships. I had a cousin there.', west: 'They dug up whatever they could carry, and they shot whoever was in the way. Then they went on to the next place.', south: 'The thing under the ruins has woken up. They say that the jungle is walking, and that it knows where people live.', east: 'The Titan has killed the Hydra, and eaten it. He has got its heads now. He has left his mountain, and he is walking this way.' }[l]}`);
  if (s) { for (const [tk, v] of Object.entries(s.towns || {})) if (v.fallen) out.push(tk === t ? 'We have lost the town. I got out because I happened to be standing near the gate. I had gone out to look at the weather.' : `They have taken ${TOWNNAME[tk]}. Some of the people came through here. One of them had a clock. She did not know why she had brought it.`); else if (v.hits) out.push(tk === t ? 'They have attacked us once already. We held on. I do not think that we could do it a second time, and I do not think that anybody else does, either.' : `${TOWNNAME[tk]} was attacked. They held on, this time. We have sent them some blankets.`); if (s.titan && !s.titan.dead) out.push('The one with all the heads is out on the road somewhere. You feel it in the floor before you hear anything. Last night the cups were ringing on the shelf.'); }
  for (const l of Object.keys(DONE)) if (DONE[l]() && !fallen(l)) out.push(l === land ? 'It is quiet. It has never been quiet here in my whole life. People stop in the middle of the street, and you can see that they are listening to it.' : `They say that ${LANDNAME[l]} is at peace. A man came through who had seen it. He told us about it three times, and nobody wanted him to stop.`);
  if (S.world.saltTitle || S.world.eastTitle || S.world.southTitle) out.push(`There is somebody whom they call "${S.world.eastTitle || S.world.southTitle || S.world.saltTitle}". I think that it may be you. I was not going to say anything, if you did not.`);
  if (S.bounty > 0) out.push(`There is a paper up, with your name on it, and ${S.bounty} coin written under that. I thought that you ought to know. I have not said that I saw you.`);
  if ((S.stats?.wrecked || 0) > 6) out.push('Somebody has been going round breaking down the fences, and the haystacks. People are sitting up at night to see who it is. It is not the money. It is that they cannot think what they did.');
  if ((S.stats?.felled || 0) > 12) out.push('Somebody has been cutting down the trees along the road. My father planted some of those. I dare say that they needed the wood.');
  if (env.rain > .1) out.push('It has been raining. That is about all that anybody has talked about today, and I have been quite glad of it.');
  out.push(pk(k, 9, LAND[land] || LAND.vale)); return out.slice(0, 3); }
function ofMe(k) { const n = NPCS[k], d = R.dispOf ? R.dispOf(n) : 50, m = S.stats?.murders || 0, lv = S.lvl || 1;
  if (m > 0 && d < 60) return ['They say that you killed somebody who had not done anything. I do not know whether it is true. I would like you to stand a little further away while I talk to you, if you do not mind.'];
  if (S.bounty > 0) return ['I think that you should not be standing here, where the Watch can see you. I do not want anything to happen to you, and I do not want it to happen on my step.'];
  const base = d >= 75 ? 'I am always glad when I see that it is you. I do not say that sort of thing easily, and I have been trying to find a time to say it.' : d >= 55 ? 'I think that you are all right. You wait until people have finished talking. Not everybody does.' : d >= 35 ? 'I have not made up my mind. I do not know anything about you. You come, and you ask questions, and then you go away again.' : 'You did ask. I do not like you very much. I have tried, and I do not think that you have.';
  return [base, lv >= 12 ? 'Things happen where you are. I have noticed that. I do not know whether you bring them, or whether you only hear them coming before we do. Either way, I look at the sky when I see you.' : lv >= 5 ? 'You have been in some fights. I can tell from how you stand. You never quite put your back to the door.' : 'You are new to this. I do not mean it unkindly. You still look surprised when something hurts you. I would hold on to that, if I were you.']; }
// ---------- more to say (Build 7.5; rewritten for 17.3): how they are, what they have heard, what they would do in your place ----------
const KEEP = ['I keep some bees. I am not good at it. I go and stand near them in the evening, and I tell them what has happened, because somebody once told me that you should.',
  'I carve spoons. I have far too many of them. I give one to everybody who gets married here, and they are all very kind about it.',
  'I am teaching myself to play the fiddle. I go out to the far barn, so that nobody will have to hear it. There is one tune that I can nearly do.',
  'I walk out to the same rock, every evening, and I look at nothing. It is the best part of the day. If somebody is sitting there already, then I go home again.',
  'I collect buttons. I find them in the road. Every one of them came off somebody, and I like to think about who it was, and whether they noticed.',
  'I make some beer. It is not very good. It is something to do with my hands, and people come round when it is ready.',
  'I am writing down the stories that my grandmother told us. There are some where I cannot remember the end. I leave a space there, in case it comes back.',
  'I fish, when I can. I do not much care whether I catch anything. It is the only place where nobody asks me what I am doing.',
  'I grow a rose. I have only got the one. It is six years old, and this summer it had eleven flowers, and I took one of them to everybody whom I like.',
  'I sit down. I just sit there, with my hands in my lap. I used to think that it was a waste of time.'];
const ADVICE = {
  guard: ['If you owe a fine, then come and pay it. It is always less than it will be next month. I do not enjoy going to look for people, and I do find them.',
    'If you break a door down then I can hear it three streets away. I am not telling you to pick the lock. I am saying that I would not hear that.',
    'Do not run when somebody shouts at you to stop. They might only want to give you your hat. If you run, then they have to go after you, and somebody gets hurt.'],
  inn: ['Sleep before you go underground. I have made up a bed for a good many people who said that they would sleep when they came back.',
    'Eat something hot before you go. It will still be doing you good an hour later. And take some bread with you. You will not think that you want it, and then you will.',
    'If you are hurt, then stop, and find somewhere to lie down for the night. People come in here grey in the face and tell me that they are quite all right.'],
  smith: ['Look at the edge of your blade now and then. When it is worn, you have to hit twice as hard to do half as much. Bring it to me, or carry a whetstone, and do it yourself when you stop to rest.',
    'Use an axe for wood, and doors. Use a hammer for stone. If you use a good sword to open a crate then I will know, because you will be bringing it to me.',
    'Every weapon has its own way of moving. There are usually three strokes that go together, and the third is the one with the weight in it. Most people stop after two.'],
  priest: ['Use fire on wood, and on anything that is dry. Use frost on whatever is too quick for you. If it is standing in water, then lightning will do the rest. Please think about who else is standing in the water.',
    'There are spells that you have to touch somebody to use. They are much stronger. I think that is right. You ought to have to be near enough to see their face.',
    'When you find a shrine, then stop at it. It does not take very long. I do not say that because of what I am. I have seen people get up from one looking ten years younger.'],
  farmer: ['Get yourself a shovel. There is a lot in the ground round here. If the earth looks soft, and nothing is growing on it, then somebody has been there before you, and they were hiding something.',
    'Please do not walk through the wheat. If you cut it down for something to do, then that is somebody\'s bread. We will not always say anything to you. We will be thinking it.',
    'Be careful where you wave that torch. Hay will go up in a moment, and so will a fence, and so will a shed. There may be somebody asleep in the shed.'],
  sea: ['Do not try to swim in armour. I have pulled people out who thought that they could. I have pulled them out some days later.',
    'Look at the sky, in the west, in the afternoon. If it has gone a sort of green, then get indoors. Do not wait to see what happens.',
    'If something is washed up on the shore, then you can have it. If it is in a net then it belongs to somebody, and they got up at four in the morning for it.'],
  shop: ['If you are not going to wear it, then sell it to somebody. I see people come in bent double, with six helmets. You cannot run away with six helmets.',
    'Look at the small arrow next to a thing before you buy it. If the arrow is green then it is better than what you have on now. I would sooner tell you that than have you bring it back.',
    'The barrels in the street do belong to people. So does whatever is in them. Nobody will shout at you for looking. They will remember it, though.'],
  law: ['What you do down in a ruin is between you and whatever lives there. What you do in the street is another matter. There are people in the street.',
    'If you have a price on your head, then go in and pay it. It is only money. I have known people spend three years sleeping in ditches, over forty coin.',
    'If you see somebody being hurt, then shout. You need not do anything else. You would be surprised how often it stops, when they know that somebody has seen them.'],
  hunter: ['If you use a bow, then take your time, and aim for the head. It does twice as much. If you hurry then you will hurt it, and it will run, and you will have to go after it in the dark.',
    'Wait until the last moment, before you roll out of the way. It is hard to do, because everything in you wants to go early. If you get it right then there is a moment when it all goes slow, and you can hit it as you like.',
    'The big ones have thick hides, and a light blow will only slide off. You need to stagger it first, or else bring something heavy. Or you could leave it alone. I often do.'],
  miner: ['Every deep place has some ground over it that sounds hollow, if you knock on it. With a hammer you can go in through the roof. It is a long way down, so look first.',
    'Look at the floor. If there are holes in it, in rows, then there are spikes underneath. If there is a crack then it will not hold you. I look at the floor in my own kitchen.',
    'If a gate will not open, then there is a lever for it. It will be in some room that you have walked past. Go back, and go slowly, and look at the walls.'],
  young: ['If a window is broken then you can climb in through it. I am not saying that I have. There is one behind the store.',
    'You should look inside the pots. There is money in some of them. I think that people put it there and forget, or else they died.',
    'You can pick up a barrel and throw it. It hurts them quite a lot. I saw somebody do it at the inn. He was very sorry about it afterwards.'],
  old: ['Talk to people. Sit down when you do it. I have walked past somebody every day for ten years, and then found out that they had known my brother.',
    'Take a torch. People think that it is brave to go without one. You would be amazed at what they fall over.',
    'If you come to a fire, down below, then stop, and rest at it. You will tell yourself that you are not tired. You are. I can see it from here.'],
  master: ['You only get better at a thing by doing it. If you want to be good with an axe, then you have to use an axe. I am sorry. I would sell you something quicker if there was anything.',
    'An axe will make them bleed, and it will go through more than one of them. A mace will break their guard, and dent what they are wearing. Choose one, and stay with it for a while.',
    'If you put your shield up at the very last moment, then it will throw them back, and they stand there with their arms open. You will get it wrong nine times. Do it with somebody small.'],
  folk: ['Pay what you owe, and be home before it is dark, and do not go near the Ossuary. It is not very exciting. I have still got all my fingers.',
    'If you find something that glows, then do not put it in your mouth. My cousin did. He was all right, in the end. His teeth were never the same.',
    'Buy a shovel, and a torch, before you buy a sword. You will use them every day. With any luck you will hardly need the other.'],
};
const TODAY = k => { const h = hourOf(), out = []; if (h < 5 || h >= 22) out.push(pk(k, 21, ['It is the middle of the night. I am all right. I could not sleep, and I got tired of lying there and listening to the house.', 'I do not sleep very well now. I get up, and I walk about. It is better than lying there. Is something the matter?', 'I am tired. I ought to be in bed, and so should you. But I am glad to see somebody.'])); else if (h < 9) out.push(pk(k, 22, ['I am not awake yet. Give me a minute. I have only just got the fire to light.', 'I am well. I like this part of the day, before everybody wants something.', 'I am a bit stiff. It goes off, when I have been up for an hour or so. Did you sleep?'])); else if (h < 17) out.push(pk(k, 23, ['I am busy, but I can talk to you while I do it. I would sooner have somebody to talk to.', 'I am all right. I am better than I was last week. Thank you. Nobody had asked.', 'It has been a day like any other. I do not say that I mind. There have been some that were not.'])); else out.push(pk(k, 24, ['I am tired, but it is the good kind. I got everything done that I said I would.', 'I am glad that it is nearly over. I do not know why, there was nothing wrong with it. It was only long.', 'I am better, now that it is getting dark. I always am. I never know why people are afraid of it.']));
  if (env.rain > .1) out.push(pk(k, 25, ['My knee hurts. It always does, when it is wet. I broke it when I was a child, and it has told me about the weather ever since.', 'The roof has started to let the rain in again. I have put a bowl under it. You can hear it, if you stop talking.'])); else if (env.fog > .3) out.push('I do not like this mist. You cannot see who it is until they are right in front of you. I called out to somebody, just now, and it was a post.');
  const p = G.player; if (p && p.hp < R.maxHp() * .4) out.push('But look at you. You are bleeding on the step. Sit down. Sit down, and I will get some water.'); else if (S.wear && X.condOf && S.eq?.weapon && (X.condOf(S.eq.weapon) ?? 1) < .3) out.push('Have you looked at your blade? It is nearly worn through. I would not like you to find that out at the wrong moment.');
  out.push(`When I have some time to myself, ${pk(k, 26, KEEP).replace(/^I /, 'I ')}`); return out.slice(0, 3); };
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const dirTo = (a, b) => DIRS[((Math.round(Math.atan2(b.x - a.x, -(b.z - a.z)) / (Math.PI / 4)) % 8) + 8) % 8];
const paces = d => d < 60 ? 'a short walk' : d < 150 ? 'a few hundred paces' : d < 320 ? 'a good walk' : 'most of a morning';
function rumours(k) { const a = at(NPCS[k]), out = []; if (!a) return ['I do not hear very much, out here. You are the first person whom I have spoken to since yesterday.'];
  const BR = X.wreckTest?.BR || [], W = S.world.wrecked || {}; let m = null, md = 1e9, sl = null, sld = 1e9;
  for (const o of BR) { const d = Math.hypot(o.x - a.x, o.z - a.z); if (o.id.startsWith('md_') && W[o.id] == null && d > 12 && d < md && sd(k + o.id, 2) < .5) { md = d; m = o; } if (o.delve && W[o.id] == null && d < sld) { sld = d; sl = o; } }
  if (m && md < 400) out.push(`${pk(k, 31, ['Somebody was digging at night', 'There is some earth that has been turned over', 'My dog keeps going back to a bit of ground', 'I saw a man bury something, and he has not come back for it'])}. It is ${paces(md)} to the ${dirTo(a, m)} of here. I did not like to look. If you have got a shovel, then you might.`);
  if (sl && sld < 500) out.push(`${pk(k, 32, ['The ground sounds hollow', 'There is a slab with a crack in it', 'One of the goats went through the ground'])}, ${paces(sld)} to the ${dirTo(a, sl)}. There is something under there. I expect that it has got a proper door somewhere, but with a hammer you could go in from the top.`);
  const s = S.world.saga; if (s?.merchant && !s.merchant.done) out.push('There is a merchant on the road, with a great many guards, and hardly anything on his carts. People are asking what it is that he is guarding.');
  if ((S.world.delved && Object.keys(S.world.delved).length) > 2) out.push('They say that somebody has been going down into the old places, and coming back up again. People did use to go down. It is the other part that everybody is talking about.');
  out.push(pk(k, 33, ['You can break a locked door down with your shoulder, if you have to, or with an axe. I heard somebody do it, last month. They were looking for a child. They found her.',
    'There is a boy here who climbed into the store through a broken window. He was hungry. Nobody has told the Watch. We all just leave a bit more out than we used to.',
    'Somebody burned down a shed last month, with one word, and a snap of the fingers. Nobody was in it. I keep thinking about how small a thing it was, to do so much.',
    'A man picked up a barrel at the inn and threw it at another man. They had been friends for thirty years. They are friends again now. It was about a song.',
    'If you cut a tree down round here, then it comes back, in about a week. My father showed it to me when I was small. He said that we should be careful of a place like that.',
    'There is a cellar under the old toll-house, on the Kingsroad. The road gave way over it, once. Some people fell in. The ones who got out would not go back to fetch their cart.']));
  return out.slice(0, 3); }
// where somebody comes from is in their life (lives.js), so that is where the answer is taken from
const fromLife = k => { const e = G.ents.find(q => q.key === k && q.npc && !q.dead); try { const r = e && X.lifeSay?.(e, 'where did you grow up', []); return r?.lines?.length ? r.lines : null; } catch (x) { return null; } };
// the same two questions put to a child (17.3)
const kidNews = k => { const out = [kid(k, 'news', dayOf())], gone = Object.keys(DONE).find(l => fallen(l)); if (gone) out.unshift(`Something has happened to ${LANDNAME[gone]}. They will not tell me what it is. Everybody had to sit down.`); else if (env.rain > .1) out.push(kid(k, 'weather', 1)); return out; };
const kidYou = k => { const bad = (R.dispOf ? R.dispOf(NPCS[k]) : 50) < 35 || (S.stats?.murders || 0) > 0; return [kid(k, S.bounty > 0 ? 'youWant' : bad ? 'youBad' : 'you', dayOf())]; };
function kidTopics(k) { const all = { t: 'That is all.', then: () => null }, one = w => () => ({ lines: [kid(k, w, dayOf())] });
  topic(k, 'Talk a while', () => true, () => [kid(k, 'can', dayOf())], null, () => [{ t: 'What do you do?', then: one('does') }, { t: 'Tell me about this place', then: () => ({ lines: [kid(k, 'home'), kid(k, 'place', dayOf())] }) },
    { t: 'Who should I know here?', then: () => { const ns = neighbours(k); return { lines: ns.length ? ns.map((o, i) => `${callName(NPCS[o])} ${kid(k, 'folk', i + dayOf())}`) : [kid(k, 'deflect')] }; } }, { t: 'What is the news?', then: () => ({ lines: kidNews(k) }) },
    { t: 'What do you want most?', then: one('want') }, { t: 'What are you afraid of?', then: one('fear') }, { t: 'What do you make of me?', then: () => ({ lines: kidYou(k) }) }, all]);
  topic(k, 'Ask after them', () => true, () => [kid(k, 'about', dayOf())], null, () => [{ t: 'Where are you from?', then: one('live') }, { t: 'How are you keeping?', then: one('how') }, { t: 'Have you heard anything?', then: () => ({ lines: rumours(k) }) },
    { t: 'What would you do in my place?', then: () => ({ lines: [pk(k, 15, ADVICE.young)] }) }, all]); }
for (const k in NPCS) { const n = NPCS[k]; if (!n || !n.name || n.look?.kind === 'ghost' || n.mute) continue; if (isChild(n)) { kidTopics(k); continue; } const role = roleOf(n);
  topic(k, 'Talk a while', () => true, () => [pk(k, 1, ['Yes, all right. I have a few minutes.', 'I would like that. What shall we talk about?', 'Sit down, if you can find somewhere. What would you like to know?', 'You can ask. If I would sooner not say, then I will tell you so.', 'I was hoping that somebody would come by. What is it?'])], null, () => [
    { t: 'What do you do?', then: () => ({ lines: [pk(k, 2, WORK[role]), pk(k, 3, DAY)] }) },
    { t: 'Tell me about this place', then: () => { const t = townOf(k), land = landOfN(k); return { lines: [t && PLACE[t] ? pk(k, 4, PLACE[t]) : pk(k, 4, LAND[land] || LAND.vale), pk(k, 5, LAND[land] || LAND.vale)].filter((x, i, a) => a.indexOf(x) === i) }; } },
    { t: 'Who should I know here?', then: () => { const ns = neighbours(k); if (!ns.length) return { lines: ['There is nobody here but me. I did not plan it like that. One day I looked round, and that was how it was.'] }; return { lines: ns.map((o, i) => `There is ${NPCS[o].name}${NPCS[o].title ? ', ' + NPCS[o].title.replace(/^The /, 'the ') : ''}. ${pk(k + o, 6 + i, OPIN)}`) }; } },
    { t: 'What is the news?', then: () => ({ lines: news(k) }) },
    { t: 'What do you want most?', then: () => ({ lines: [pk(k, 7, WANT)] }) },
    { t: 'What are you afraid of?', then: () => ({ lines: [pk(k, 8, FEAR)] }) },
    { t: 'What do you make of me?', then: () => ({ lines: ofMe(k) }) },
    { t: 'That is all.', then: () => null }]);
  topic(k, 'Ask after them', () => true, () => [pk(k, 17, ['About me? You can ask. I do not know that there is very much to tell.', 'That is kind of you. What would you like to know?', 'Do you want to know about me? Well. Sit down, then.', 'People do not often ask me. Let me think. What did you want to hear?'])], null, () => [
    { t: 'Where are you from?', then: () => ({ lines: fromLife(k) || [pk(k, 5, LAND[landOfN(k)] || LAND.vale)] }) },
    { t: 'How are you keeping?', then: () => ({ lines: TODAY(k) }) },
    { t: 'Have you heard anything?', then: () => ({ lines: rumours(k) }) },
    { t: 'What would you do in my place?', then: () => ({ lines: [pk(k, 15, ADVICE[role]), pk(k, 16, ADVICE[role === 'folk' ? 'old' : 'folk'])] }) },
    { t: 'That is all.', then: () => null }]); }
X.talkTest = { roleOf, townOf, news, neighbours, rumours, TODAY };
