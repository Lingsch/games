// Wayfarer: fuller first tellings (Build 12.8). Rod's to-do: "lengthen the short life pieces so 'what happened?' after
// 'how are you' never gets a one-line answer." What people say about their past to a stranger (each moment's `h`) was
// one short line for 70 of the 80 moments. Each now has a second sentence, chosen by what the moment is about: it adds
// how they feel about it and how it sits with them now, and still keeps back what they would only tell a friend.
// Written straight.
import { MOMENTS } from './lives.js';

export const MORE = {
  loss: ['It was a long time ago, and some days that helps and some days it does not.', 'You learn to carry it. You do not learn to put it down.', 'I still set out one cup too many some mornings, before I remember.', 'People tell you it gets easier. It gets quieter, which is not the same thing.'],
  law: ['The Watch has its version and I have mine, and they do not meet in the middle.', 'I paid for it, one way and another. I am still paying for some of it.', 'I keep to the right side of things now. Mostly because I know what the other side costs.', 'There are people in this Vale who will never look at me the same, and I cannot say they are wrong.'],
  love: ['I do not say more than that to people I have only just met.', 'It is the best thing that ever happened to me, and the hardest, and I would not trade it.', 'Some things you keep close, or they stop being yours.', 'If you have ever had someone like that, you know why I will not say more.'],
  road: ['I have walked more roads than I can name, and none of them were as long as the first one.', 'You get used to sleeping where you stop. You never quite get used to leaving.', 'Every place I stopped took something off me, and gave something back I did not ask for.', 'I came here meaning to move on in a week. That was years ago.'],
  debt: ['It is paid now, or near enough. The people I owed are not the kind who forget.', 'Money is the easy part of a debt. The rest of it takes longer to settle.', 'I learned what a promise costs. I do not make them lightly any more.', 'There are still some doors in this Vale I would rather not knock on.'],
  faith: ['I do not push it on anyone. It holds me up, and that is enough.', 'There were years I did not believe a word of it. Those were not good years.', 'The Four have never answered me in words. I have learned to listen for other things.', 'I keep my prayers short. I think they prefer it.'],
  sea: ['You never quite get the salt out of you, once it is in.', 'I still wake up some nights listening for water that is not there.', 'The sea gives and it takes, and it never tells you which it is going to do.', 'Land is steadier. I miss it all the same, the moving.'],
  hunger: ['I do not waste bread. I never will.', 'You remember a hungry winter in your body, long after your head has let it go.', 'When I see someone thin in the face, I know what they are not telling me.', 'We came through it. Not everyone did, and I think of them when I eat.'],
  magic: ['I do not do it in front of people. It makes them nervous, and I understand why.', 'It is not what the stories say. It is harder, and it costs more.', 'Some days I wish I had never found out I could. Most days I am glad.', 'There are things it will do and things it will not, and the second list is longer.'],
  beasts: ['Animals are honest. They want what they want and they show you.', 'I have the scars to prove I did not always know what I was doing.', 'I would rather sit up all night with a sick beast than an hour in company.', 'You learn their moods. People take longer.'],
  war: ['I do not tell the stories people want to hear about it. There are none worth telling.', 'I came home. That is the most I will say about it to someone I do not know.', 'Loud noises still find me before I find them.', 'Everyone who was there lost something. Some of us lost it slower.'],
  fire: ['I keep a bucket by the door. I always will.', 'The smell of it still turns my stomach, even on a cooking fire.', 'We built again, after. It was not the same house.', 'I check the hearth twice before I sleep. Everyone who knows me knows why.'],
  water: ['I can swim now. I made myself learn.', 'Still water bothers me more than rough. I could not tell you why.', 'I go down to the bank sometimes and just look at it. I do not know what I am looking for.', 'It took more than it gave, that year.'],
  craft: ['My hands know it better than my head does now.', 'It is honest work. You can see what you did at the end of the day.', 'I was bad at it for years before I was any good. Nobody tells you that part.', 'Someone taught me patiently, and I try to do the same.'],
  bandits: ['I do not walk the roads alone after dark. Not since.', 'They took what they wanted and left the rest of us to make sense of it.', 'I would know some of their faces again. I hope I never have to.', 'The Watch said they would look into it. I expect they did, a little.'],
  ravage: ['Nobody who saw it talks about it easily.', 'We put things back as best we could. Some of it does not go back.', 'There are places I will not go now, and I do not need to say which.', 'It changed the shape of things. Not only the land.'],
  any: ['That is the short of it. The long of it is for people I know better.', 'I do not tell it often, and I do not tell it all.', 'It made me who I am, more or less. I am still deciding if I mind.', 'There is more, but not for today.'],
};
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// add the second sentence to every short first telling, once. Not to what is written for one person (17.3): the Warden
// was made to say that the Watch had its version and she had hers. Theirs get the line for their temper in lives.js.
let n = 0; for (const id in MOMENTS) { const m = MOMENTS[id]; if (!m?.h || m.own || m.h.length >= 120 || m.hMore) continue; const t = (m.tags || []).find(t => MORE[t]) || 'any', pool = MORE[t]; m.h = `${m.h} ${pool[hashS(id) % pool.length]}`; m.hMore = 1; n++; }
export const LENGTHENED = n;
export const COUNT = Object.values(MORE).reduce((a, b) => a + b.length, 0);
