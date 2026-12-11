// Wayfarer: anyone can lie (Build 12.1). Rod (11 December): "Anyone in any area can lie. People are more likely to lie if
// they hate you or you have a bad reputation, but speechcraft can detect lies."
// This file holds the odds and the words; it has no game imports, so it runs in node and the checks can read it.
// Who lies: anyone, in the Vale, the four lands and the Far Lands. The chance grows as their liking for you falls and as
// your name gets worse (bounty, killings people know about). People who trust you (liking 75 or more) never lie to you.
// People whose job is to help (the Watch, clerks, priests, a far land's ruler) lie half as often.
// A lie holds for that person, that place, that day: ask twice and you hear the same thing.
// Noticing: when someone lies to you, Speech (and a sharp eye) may catch the tell. You see a line saying so, and
// "Is that true?" presses them. Caught, they own up, say why, and give you the truth (and the right way, on the compass).
// Written straight.

const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const pick = (a, ...k) => a[hashS(k.join('|')) % a.length];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// liking 0-100 (50 a stranger), bounty in coin, killings known, helpful: their job is to help. Returns 0-60 (percent).
export function lieChance({ like = 50, bounty = 0, murders = 0, helpful = false } = {}) {
  if (like >= 75) return 0;
  let c = (70 - like) * .6 + Math.min(12, bounty / 40) + Math.min(15, murders * 3);
  if (helpful) c *= .5;
  return Math.round(clamp(c, 2, 60)); }
// whether this person lies about this place today
export const liesNow = (who, place, day, chance) => chance > 0 && hashS(`lie|${who}|${place}|${day}`) % 100 < chance;
// the chance of noticing a lie: Speech 0-100, perception 0-100
export const noticeChance = (speech = 5, per = 40) => Math.round(clamp(12 + speech * .7 + (per - 40) * .4, 5, 85));
export const noticed = (who, place, day, chance) => hashS(`tell|${who}|${place}|${day}`) % 100 < chance;
// pressing someone you caught lying: 0-100. Easier with Speech, harder the more they dislike you
export const pressLieChance = (speech = 5, like = 50, helpful = false) => Math.round(clamp(20 + speech * .6 + (like - 50) * .4 + (helpful ? 15 : 0), 5, 90));
// why the lie: the reason they give when caught
export const causeOf = ({ like = 50, bounty = 0, murders = 0, helpful = false } = {}) => like < 35 ? 'hate' : (bounty > 0 || murders > 0) ? 'name' : helpful ? 'duty' : 'plain';

// ---------- the tell, when you notice ----------
export const TELL = [
  '(They looked away as they said it. You do not think that was the truth.)',
  '(The answer came too quickly, as if it was ready before you asked. You do not believe it.)',
  '(Their eyes went to the door while they spoke. Something in that was not true.)',
  '(They smiled at the end of it, and the smile was wrong. You think they lied to you.)',
  '(They said it to your shoulder, not to your face. You do not believe them.)',
  '(Their hands would not keep still while they said it. You think that was a lie.)',
  '(They told it with more care than a plain answer needs. You think it was made up.)',
  '(They watched you after they said it, to see whether you believed it. You do not.)',
  '(There was a pause before the answer, the kind people leave when they are choosing what to say. You do not trust it.)',
  '(Their voice went flat on the name of the place. You think you have been lied to.)',
  '(They said it twice, as if saying it again would make it so. You do not believe them.)',
  '(Nothing in their face moved while they said it, and that is not how people talk about a place they know. You think it was a lie.)',
];

// ---------- what a liar says instead of the truth ({P} the place) ----------
export const LIE_WHAT = [
  '{P}? There is nothing there worth the walk. I would not bother with it.',
  '{P} is only a name for a bit of country. People make more of it than there is.',
  'It is an old place, {P}, and an empty one. Whatever was there went a long time ago.',
  'Nobody goes to {P}, because there is no reason to go.',
  '{P}? I go past it often enough. You would not look at it twice.',
  'There is not much to tell about {P}. It is quiet, and that is all it is.',
  '{P} is one of those places that sounds better than it is. I have seen it. It is nothing.',
  'You have heard stories about {P}, I expect. That is all they are.',
];
export const LIE_SAFE = [
  'There is nothing to be careful of at {P}. Nobody has had trouble there in years.',
  'Careful of {P}? No. The trouble round here is somewhere else.',
  'You will be safe enough at {P}. The worst you will meet is the weather.',
  'I have been to {P} more times than I can count and come back every time with everything I went with.',
  'Whatever you have heard about {P}, it is old talk. It has been quiet since before I was born.',
  'If you want somewhere quiet, {P} is the place. Nobody will bother you there.',
  'There is nothing at {P} that would trouble a grown person.',
  'People who tell you to keep away from {P} have never been there.',
];
// ---------- caught: they own up ----------
export const ADMIT = [
  'All right. That was not true.',
  'You are right. I lied to you.',
  'No. It is not true, and you have seen that it is not.',
  'I did not tell you the truth. Here it is.',
  'Fine. I will tell you straight, since you will not leave it.',
  'I lied. I am not proud of it.',
];
// why they lied, by what lay behind it
export const WHY = {
  hate: [
    'I do not like you, and I did not think I owed you the truth. I still do not like you, but I will not have it said that I lied.',
    'You have done nothing for me, and I have heard what you are. I did not want to help you.',
    'I wanted you gone, and a wrong answer was the quickest way to do it.',
    'I hoped you would walk off and not come back. That is the whole of it.',
  ],
  name: [
    'With the name you carry, I was not going to send you anywhere I care about.',
    'People say what you have done. I did not want to be the one who pointed you at somewhere new.',
    'There is a price on your head. I did not want it said that I helped you on your way.',
    'I have heard about the killing. I did not know whether you would do it again out there.',
  ],
  duty: [
    'I should not have. It is my job to tell you, and I did not like the look of you. That is no excuse.',
    'I was told to keep strangers away from it. I am telling you now because you asked me straight.',
  ],
  plain: [
    'I do not know you. People here have learned to be careful what they tell strangers.',
    'I keep that place to myself. There are things out there that are mine.',
    'Strangers who go out there come back with stories, and the stories bring more strangers.',
    'It is a habit. I tell every stranger the same thing, and most of them never come back to ask again.',
  ],
};
// not caught: they hold to it
export const HOLD = [
  'I told you what I know. If you do not like it, ask somebody else.',
  'It is true. Why would I lie to you?',
  'I have nothing more to say about it.',
  'Believe it or do not. It is all the same to me.',
  'I said what I said.',
  'You are calling me a liar. I would think about that before you do it again.',
];
// asked "is that true?" after a true answer
export const AFFIRM = [
  'It is true. I have no reason to tell you anything else.',
  'It is true, as far as I know it. Go and see, if you doubt me.',
  'Yes. Ask anyone else here and they will tell you the same.',
  'I am sure. I would not send someone out there on a lie.',
];
// a second press on the same day
export const AGAIN = [
  'I have answered you once today. That is enough.',
  'You asked me that already. Ask me tomorrow, if you still want to.',
];
// arriving where a liar sent you
export const WRONG = [
  'There is nothing here. Somebody told you wrong.',
  'Nothing here but open ground. You were sent the wrong way.',
  'This is not it. Whoever told you the way did not tell you the truth.',
];
// once caught, the right way
export const RIGHTWAY = ['And it is not where I said. Here is the right way.', 'The way I gave you was wrong. This is the right one.'];
export const fillP = (t, name) => t.replace(/\{P\}/g, name).replace(/^(.)/, c => c.toUpperCase());

// turn a target point so it is off by a quarter or half turn from where the speaker stands, kept within a box
export function wrongPoint(from, to, key, box = null) {
  let dx = to.x - from.x, dz = to.z - from.z; const t = hashS('turn|' + key) % 3;
  if (t === 0) [dx, dz] = [-dz, dx]; else if (t === 1) [dx, dz] = [dz, -dx]; else [dx, dz] = [-dx, -dz];
  let x = from.x + dx, z = from.z + dz; if (box) { x = clamp(x, box.x0, box.x1); z = clamp(z, box.z0, box.z1); }
  return { x, z }; }

export const COUNT = () => TELL.length + LIE_WHAT.length + LIE_SAFE.length + ADMIT.length + Object.values(WHY).reduce((a, b) => a + b.length, 0) + HOLD.length + AFFIRM.length + AGAIN.length + WRONG.length + RIGHTWAY.length;
