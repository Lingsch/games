// Wayfarer: talking freely to people in the Far Lands, and the people who lie or keep a secret (Build 12.0).
// Rod (11 December): far-land people get the typed talk box, like the Vale; and a few people in each land lie about
// places or keep one secret. In every far land the seed picks one person in the square who lies about one place
// (they make it sound like nothing, and if you ask the way they send you wrong), and another who will not talk about
// one place because of something that happened to them there. You can press either of them ("is that true?",
// "why not?"): a Speech check, easier once you have settled the land. Others in the square may warn you about the liar.
// No screen code here: it runs in node, so the checks can read every answer for every land.
// Written straight.
import { placesOf, askPlace } from './farlore.js';
import { personOf, rumourOf } from './farscript.js';
import * as LW from './liewords.js';

const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pk = (a, ...k) => a[hashS(k.join('|')) % a.length];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const nrm = raw => String(raw || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ?-]/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- the liar ----------
// what they say about the place instead of the truth
export const LIE_WHAT = [
  '{P}? There is nothing much out there. Some old stones and a few sheep.',
  '{P} is just a name for a bit of rough ground. I would not waste the walk.',
  'An old ruin, {P}. Children go out there to dare each other. That is all it is good for.',
  '{P}. It used to be something, a long time ago. Now it is grass and a few walls.',
  'Nobody goes to {P}, because there is no reason to. It is empty.',
  '{P}? I go past it most weeks. You would not look at it twice.',
  'It is a quiet spot, {P}. There is a spring there, and nothing else.',
  'People make a lot of {P}, but it is only a hill with a story attached to it.',
];
export const LIE_SAFE = [
  'There is nothing to be careful of out there. Nobody has had trouble at {P} in years.',
  'Careful of {P}? No. The trouble in this land is somewhere else entirely.',
  'You will be safe enough at {P}. The worst you will meet is a bad-tempered ram.',
  'I have slept out at {P} more than once, and woken up with everything I went with.',
  'It is the safest place outside the town, {P}. The stories about it are for children.',
  'Nothing lives out at {P} that would bother a grown person.',
  'Whatever you have heard about {P}, it is old talk. It has been quiet since before I was born.',
  'If you want somewhere quiet to camp, {P} is the place. Nobody will bother you there.',
];
// why they lied, told once they are caught
export const MOTIVE = [
  'I keep my goats out at {P}, and I do not want strangers near them.',
  'My son is hiding out there from {R}\'s men. He did nothing wrong, but they would not believe that.',
  'There is silver out at {P}. I found it, and I have not finished taking it.',
  'I was paid to send strangers the wrong way. I will not say who paid me.',
  'I meet someone out at {P}, someone I should not be meeting. I did not want you walking in on it.',
  'I owe money to the people who camp at {P}. If I send them trouble, they will want it back at once.',
  'My family is buried out at {P}. I do not want strangers walking over them.',
  'I tell every stranger the same thing. Most of them are no good, and the ones who are no good do not come back to ask again.',
  'There is something of mine hidden out at {P}. I did not want you finding it.',
  'The last stranger I told the truth about {P} went out there and did not come back. I did not want that on me twice.',
  'I sell the herbs that grow at {P}. If everyone knew the way, I would have nothing to sell.',
  'I did not know you. I do now, a little. That is all it was.',
];
export const ADMIT = [
  'All right. I lied to you.',
  'You are right. That was not true.',
  'I did not tell you the truth. I am sorry for it.',
  'No. It is not true, and you have worked that out.',
  'Fine. I will tell you straight, since you will not let it go.',
  'I lied. I am not proud of it.',
];
export const DOUBLE = [
  'I told you what I know. If you do not like it, ask someone else.',
  'It is true. Why would I lie to you?',
  'I have nothing more to say about it.',
  'You are calling me a liar, in my own town. I would think about that.',
  'Believe it or do not. It is all the same to me.',
  'I said what I said.',
];
// someone telling the truth, asked if it is true
export const AFFIRM = [
  'It is true. I would not send a stranger out there with a lie.',
  'It is true, as far as I know it. Go and see, if you doubt me.',
  'Yes. I have no reason to tell you anything else.',
  'It is the truth. Ask anyone else in the square and they will say the same.',
  'I am sure. I have lived here all my life.',
  'It is true. I do not make things up about the country. People die out there.',
];
// someone else in the square, asked about the liar
export const WARN = [
  'I would not take what {N} says about the country as the truth. Ask someone else as well.',
  '{N} tells strangers what suits {N}. Check anything you hear from that quarter.',
  'Be careful with {N}. Not dangerous. Just not honest about where things are.',
  '{N} has sent people the wrong way before. I do not know why, and I have not asked.',
];
export const WRONG = [
  'There is nothing here. Somebody told you wrong.',
  'Nothing here but grass. You were sent the wrong way.',
  'This is not it. Whoever told you the way did not tell you the truth.',
];
// ---------- the secret ----------
export const KEEP = [
  'I would rather not talk about that place.',
  'Ask someone else about {P}. Not me.',
  'I do not talk about {P}. Leave it there.',
  'No. Not that one. Ask me about anywhere else.',
  'That is not something I talk about with strangers.',
  'I have my reasons for not talking about {P}. They are mine.',
];
export const KEPT = [
  'Because it is mine to tell, and I do not tell it. Leave it.',
  'You do not know me well enough. I do not know you at all.',
  'I said no. Asking twice does not change it.',
  'Some things are not for travellers. That is one of them.',
];
export const SECRET = [
  'My brother went out to {P} on a dare when we were young. I dared him. He did not come back, and I have never told our mother whose dare it was.',
  'I found a body at {P} three winters ago. I knew who it was. I never told anyone, because I knew who had put it there as well.',
  '{R} keeps something hidden at {P}. I carried it out there myself, at night, for pay. I do not know what it was and I did not look.',
  'I was married once. The one I married is buried at {P}, under a name that was not theirs. Nobody here knows that.',
  'There is a way into {P} that nobody else knows about. I use it when I need to be somewhere nobody will look for me.',
  'I went into {P} with five others, looking for what is said to be in it. I am the only one who walked out. I left the others there.',
  'When I was young I stole from the temple of {G} and hid it at {P}. It is still there. I have never had the nerve to go back for it.',
  'My father dealt with whatever lives at {P}. Grain and salt every new moon, so it would leave our farm alone. Since he died, I do it.',
  'The fire at {P} was not an accident. I know who set it. They still live in {T}, and they still buy from me.',
  'I heard a voice at {P} once, saying my name. I have never been back, and I have not slept a whole night since.',
  'There is a grave at {P} with no stone. My sister is in it. She took sick, and the town would not let us bury her in the yard.',
  'I owe money to the people who meet at {P}. More than I can pay. If they knew I had talked about it, they would want it all at once.',
  '{P} is where I go when I cannot stand the town. I have a hut there that nobody knows about. If you go, leave it alone.',
  'I saw {B} at {P}, years before the trouble started. I told nobody. I have wondered every day since whether it would have made a difference.',
];
export const TOLD = [
  'There. Now you know, and nobody else does. Keep it that way.',
  'I have not said that out loud before. Do not make me sorry I did.',
  'That is all of it. Do not ask me about it again.',
  'Now you know why I do not talk about it.',
];

// who lies and who keeps a secret in this land, and about what
export function trickOf(L) { const h = hashS('trick|' + L.id), n = Math.min(5, L.folkNames?.length || 5), liar = h % n, secret = (liar + 1 + ((h >>> 4) % (n - 1))) % n;
  const W = ['w0', 'w1', 'w2', 'w3', 'w4'], lieKey = W[(h >>> 8) % 5], secretKey = (h >>> 12) % 4 === 0 ? 'deep' : W[((h >>> 8) % 5 + 1 + (h >>> 14) % 4) % 5];
  return { liar, secret, lieKey, secretKey, motive: (h >>> 16) % MOTIVE.length, story: (h >>> 20) % SECRET.length, turn: (h >>> 24) % 2 ? 1 : -1 }; }
export function fillS(t, L, p, extra = {}) { const v = { P: p ? p.name : 'that place', T: L.town, R: `${L.ruler.title} ${L.ruler.name}`, G: L.god || 'the god', B: L.threat?.boss || 'the thing behind the trouble', L: L.name, ...extra };
  return t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m).replace(/^(.)/, c => c.toUpperCase()); }
// tk: this land's state { caught, told }; returns { lines, lie?, refuse? }
// Build 12.1: anyone may lie, not only the one liar the seed picks. st.like is how much this land likes you (settling it
// makes it 75 or more, and then nobody lies to you), st.bounty and st.murders your name, st.day today. Nobody lies about where the town or the next land is.
export function farLies(L, p, who, st = {}, tk = {}) { if (!p || p.kind === 'town' || p.kind === 'next' || tk.honest?.[`${who.i}|${p.key}`]) return null;
  const I = { like: st.like ?? 50, bounty: st.bounty || 0, murders: st.murders || 0, helpful: who.i === -1 }; if (!LW.liesNow(`${L.id}|${who.i}`, p.key, st.day || 0, LW.lieChance(I))) return null; return LW.causeOf(I); }
// the tell, if Speech notices it
export const farTell = (L, p, who, st = {}) => LW.noticed(`${L.id}|${who.i}`, p.key, st.day || 0, LW.noticeChance(st.speech ?? 5, st.per ?? 40)) ? LW.pick(LW.TELL, L.id, who.i, p.key, st.day || 0) : null;
export function askTrue(L, p, who, k, st = {}, tk = {}) { const T = trickOf(L);
  if (!tk.caught && who.i === T.liar && p.key === T.lieKey && (k === 'what' || k === 'why')) { const t = farTell(L, p, who, st); return { lines: [fillS(pk(k === 'what' ? LIE_WHAT : LIE_SAFE, L.id, k), L, p), ...(t ? [t] : [])], lie: true }; }
  if (k === 'what' || k === 'why') { const cause = farLies(L, p, who, st, tk); if (cause) { const t = farTell(L, p, who, st); return { lines: [LW.fillP(LW.pick(k === 'what' ? LW.LIE_WHAT : LW.LIE_SAFE, L.id, who.i, p.key), p.name), ...(t ? [t] : [])], lie: true, cause }; } }
  if (!tk.told && who.i === T.secret && p.key === T.secretKey && k === 'past') return { lines: [fillS(pk(KEEP, L.id, p.key), L, p)], refuse: true };
  if (tk.told && who.i === T.secret && p.key === T.secretKey && k === 'past') return { lines: ['I told you already, and I will not tell it twice.', fillS(SECRET[T.story], L, p)] };
  return { lines: askPlace(L, p, who, k, st) }; }
// pressing someone: 'true' (is that true?) after an answer, 'why' (why not?) after a refusal. ok: the Speech check passed.
export function press(L, p, who, kind, last, ok, st = {}) { const T = trickOf(L);
  if (kind === 'true') { if (!last?.lie) return { lines: [pk(AFFIRM, L.id, who.i, p?.key || '')] };
    if (!ok) return { lines: [pk(DOUBLE, L.id, who.i)], failed: true };
    const truth = askPlace(L, p, who, last.q === 'way' ? 'why' : last.q || 'what', st);
    return { lines: [pk(ADMIT, L.id), last.cause ? LW.pick(LW.WHY[last.cause] || LW.WHY.plain, L.id, who.i, p?.key || '') : fillS(MOTIVE[T.motive], L, p), 'The truth is this. ' + truth.join(' '), last.q === 'way' ? 'And it is not where I said. I will tell you the right way if you ask me again.' : ''].filter(Boolean), caught: true }; }
  if (!last?.refuse) return { lines: ['I am not keeping anything from you. Ask what you want to ask.'] };
  if (!ok) return { lines: [pk(KEPT, L.id, who.i)], failed: true };
  return { lines: [fillS(SECRET[T.story], L, p), pk(TOLD, L.id)], told: true }; }
// the chance of a Speech check working: 0-100
export const pressChance = (speech, done, kind) => Math.min(90, Math.round((kind === 'why' ? 15 : 25) + speech * .6 + (done ? 25 : 0)));

// ---------- reading what the player typed ----------
const Q_WAY = /\b(how do i get|how to get|where is|wheres|which way|how far|directions?|the way to|way there|get there|show me|point me)\b/;
const Q_WHY = /\b(why should i|careful|dangerous|danger|is it safe|safe|should i worry|whats wrong with|what is wrong with|why is it bad|why\b)/;
const Q_PAST = /\b(what happened|history|story|how did it|who built|who made|why is it called|its name|how old|how long has)\b/;
const Q_WHAT = /\b(what is|whats|tell me about|know about|heard of|what about|describe|about)\b/;
const TRUTH = /\b(is that true|is it true|are you lying|you are lying|youre lying|liar|are you sure|really|honestly|truth|swear|you lie|lying)\b/;
const WHYNOT = /\b(why not|why wont you|why will you not|why dont you|whats the secret|what are you hiding|tell me anyway|please|go on)\b/;
const THERE = /\b(there|it|that place|that)\b/;
export const TOPICS = 'this land, who rules, the trouble, the god, the deep place, the towns, the places round about, the news, work, or the people here';
const GREET = ['Good day to you.', 'Well met, traveller.', 'You are new here. I can tell.', 'Good day. Not many strangers come this way.'];
const MISS = ['I do not follow you. I can tell you about ' + TOPICS + '.', 'I am not sure what you mean. Ask me about ' + TOPICS + '.', 'I do not know about that. I know about ' + TOPICS + '.'];
const HOW = ['I am well enough. It is a hard year, with {K}, but I am still here.', 'Tired. Everyone is tired, with {K}. But I am working, and that is something.', 'I get by. Ask me again when {K} is over.'];
const HOW_SAVED = ['Better than I have been in a long time. You had a hand in that, I hear.', 'Well. People are sleeping again. That makes a difference to everything.'];
const SHOP = ['The shops are on the square in {T}. Whatever you need, someone there sells it, or knows who does.', 'Try the square in {T}. If they do not have it, nobody in {L} does.', 'There is a market in {T} most days. Prices go up when strangers ask, so do not look too keen.'];
const HELP = ['That depends what you need. I can tell you about the country, and the people here. The ruler has the real work.', 'I can tell you what I know. Ask.', 'If you need help, {R} is the one to see. If you need to know something, ask me.'];
const FAMILY = ['A wife and two children. The children are the reason I stay, with things the way they are.', 'My mother, who is old, and a brother I do not speak to.', 'Nobody now. There was, once.', 'Too many of them, and all of them in {T}. You cannot sneeze here without a cousin hearing it.', 'A husband who works the fields out by {V}, and a daughter who wants to leave {L}. I do not blame her.', 'My father, and he is the reason I do the work I do. He did it before me.', 'I had a son. {K} took him. I do not want to talk about it.', 'Just me. I like it that way, most days.'];
const OPINION = ['{Rn} is fair, as rulers go. Hard, but fair.', 'I keep my opinion of {Rn} to myself. In this town that is the wise thing to do.', '{Rn} has done more for {T} than the last one did. That is not saying a great deal.', 'People here would follow {Rn} into a fire. I am not sure I would, but they would.', '{Rn} worries about {K} more than about us. Maybe that is the job.', '{Rn} means well. Meaning well does not mend roofs.', 'I would not have {Rn}\'s job for all the coin in {L}.', 'Ask me again when {K} is over. Then we will know what {Rn} is worth.'];
const REALLY = ['Really. Ask me something and I will tell you what I know.', 'What do you want to know?'];
const WORK = ['If it is work you want, the ruler has more than anyone. {R} is in the square. There is a board as well.', 'Look at the board in the square. And talk to {R}, if you are any good with a weapon.'];
export function findPlace(L, text, P) { let best = null, bl = 0; for (const p of P) for (const w of [p.name.toLowerCase().replace(/^the /, ''), ...(p.words || [])]) { const ww = nrm(w); if (ww.length > 2 && text.includes(ww) && ww.length > bl) { best = p; bl = ww.length; } } return best; }
export function findPerson(L, text, self) { const F = L.folkNames || []; for (let i = 0; i < F.length; i++) { if (i === self) continue; const first = nrm(F[i].name.split(' ')[0]); if (first.length > 2 && new RegExp('\\b' + first + '\\b').test(text)) return i; } return -1; }
// one reply to typed text. ctx: { mem: { key, q, lie, refuse }, st, tk, P, farSay(text) }. Returns { lines, kind, key?, q?, lie?, refuse?, press? }
export function farReply(L, who, raw, ctx = {}) { const text = nrm(raw), mem = ctx.mem || {}, P = ctx.P || placesOf(L, L.homes || []), st = ctx.st || {}, tk = ctx.tk || {}, T = trickOf(L);
  if (!text) return null;
  const R0 = `${L.ruler.title} ${L.ruler.name}`, fx = t => fillS(t, L, null, { K: L.threat?.name || 'the trouble', R: R0, Rn: L.ruler.name, V: L.village || 'the village' });
  // pressing: is that true / why not
  if (mem.key && TRUTH.test(text) && !mem.refuse) return { kind: 'press', press: 'true', key: mem.key };
  if (mem.key && mem.refuse && (WHYNOT.test(text) || TRUTH.test(text) || /^why\??$/.test(text))) return { kind: 'press', press: 'why', key: mem.key };
  // a place by name, or "there" after a place
  let p = findPlace(L, text, P); const pi = p ? -1 : findPerson(L, text, who.i), back = !p && pi < 0 && mem.key && THERE.test(text); if (back) p = P.find(x => x.key === mem.key);
  const isQ = Q_WAY.test(text) || Q_WHY.test(text) || Q_PAST.test(text);
  if (p || (pi < 0 && mem.key && isQ && text.split(' ').length <= 6)) { p = p || P.find(x => x.key === mem.key);
    const q = Q_WAY.test(text) ? 'way' : Q_PAST.test(text) ? 'past' : Q_WHY.test(text) && !(Q_WHAT.test(text) && !/careful|danger|safe/.test(text) && !back) ? 'why' : 'what';
    if (q === 'way') return { kind: 'way', key: p.key, q };
    const r = askTrue(L, p, who, q, st, tk); return { kind: 'place', key: p.key, q, lines: r.lines, lie: !!r.lie, refuse: !!r.refuse, cause: r.cause || null }; }
  // somebody in the square
  if (pi >= 0) { const f = L.folkNames[pi], first = f.name.split(' ')[0], warn = pi === T.liar && who.i !== T.liar && who.i !== -1 ? (hashS(L.id + who.i) % 3 !== 0) : who.i === -1 && pi === T.liar;
    return { kind: 'person', lines: [`${f.name}? The ${f.trade}. ${pi < 5 ? `You will find ${first} in the square in ${L.town}.` : `${first} lives out at ${L.village}.`}`, warn ? fillS(pk(WARN, L.id, who.i), L, null, { N: first }) : pk(['A decent sort, as far as I know.', 'We get on well enough.', 'I do not know them well.', 'They keep to themselves.'], L.id, who.i, pi)] }; }
  if (/\b(think of|think about|opinion of|feel about|like the|like your)\b/.test(text) && (new RegExp('\\b(ruler|king|queen|lord|lady|chief|' + nrm(L.ruler.name) + ')\\b')).test(text)) return { kind: 'opinion', lines: [who.i === -1 ? 'You are asking me what I think of myself. I think I am doing what has to be done.' : fx(pk(OPINION, L.id, who.i))] };
  // the land itself (Build 11.8's answers)
  const land = ctx.farSay?.(raw); if (land) return { kind: 'land', lines: land };
  if (/\b(hello|hi|hey|good day|good morning|good evening|greetings|well met)\b/.test(text)) return { kind: 'greet', lines: [pk(GREET, L.id, who.i)] };
  if (/\bhow are you|how are things|hows life|how is life|are you well\b/.test(text)) return { kind: 'how', lines: [fx(pk(st.done ? HOW_SAVED : HOW, L.id, who.i))] };
  if (/\b(who are you|your name|whats your name|what are you called)\b/.test(text)) return { kind: 'who', lines: [who.i === -1 ? `${R0}. I rule ${L.town}, and the land round it.` : `${who.name}. I am ${who.i >= 1000 ? (/^[aeiou]/.test(who.trade) ? 'an ' : 'a ') + who.trade : 'the ' + who.trade} here${who.village ? `, out at ${L.village}` : ` in ${L.town}`}.`] };
  if (/\b(what do you do|your work|your job|your trade|what is your trade|for a living)\b/.test(text)) { if (who.i === -1) return { kind: 'who', lines: [`I rule. I keep ${L.town} fed, and I keep ${L.threat?.name || 'the trouble'} out of it, when I can.`] }; const ps = personOf(L, who.i); return { kind: 'who', lines: [`I am ${who.i >= 1000 ? (/^[aeiou]/.test(who.trade) ? 'an ' : 'a ') + who.trade : 'the ' + who.trade}.`, ...(ps.lines || []).slice(0, 2)] }; }
  if (/\b(news|rumou?rs?|heard anything|gossip|whats new|what is new)\b/.test(text)) return { kind: 'news', lines: [rumourOf(L, (who.i + 2) * 3), rumourOf(L, (who.i + 2) * 3 + 1)] };
  if (/\b(work|job|jobs|need help|can i help|earn|coin|money)\b/.test(text)) return { kind: 'work', lines: [fx(pk(WORK, L.id, who.i))] };
  if (/\b(places|round about|around here|what is there to see|where can i go|whats out there|what is out there)\b/.test(text)) { const w = P.filter(x => x.kind === 'wild').map(x => x.name); return { kind: 'list', lines: [`Out in the country there is ${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}. And ${L.dungeon.name}, which you would do better to leave alone.`, 'Ask me about any of them.'] }; }
  if (/\b(buy|sell|shop|shops|market|inn|tavern|food|eat|sword|weapon|armour|armor|supplies)\b/.test(text)) return { kind: 'shop', lines: [fx(pk(SHOP, L.id, who.i, text.length))] };
  if (/\b(help me|can you help|i need help)\b/.test(text)) return { kind: 'help', lines: [fx(pk(HELP, L.id, who.i))] };
  if (/\b(family|wife|husband|children|kids|married|parents)\b/.test(text)) return { kind: 'family', lines: [who.i === -1 ? 'My family is this town. That is the answer I give, and it is the true one.' : fx(pk(FAMILY, L.id, who.i))] };
  if (/\b(about yourself|about you|your life|your story)\b/.test(text)) { if (who.i === -1) return { kind: 'who', lines: [`${R0}. I rule ${L.town}. What I want is not your business yet.`] }; const ps = personOf(L, who.i); return { kind: 'who', lines: [`${who.name}, ${who.i >= 1000 ? (/^[aeiou]/.test(who.trade) ? 'an ' : 'a ') + who.trade : 'the ' + who.trade}.`, ps.greet, ...(ps.lines || []).slice(0, 1)].filter(Boolean) }; }
  if (/^(really|is that true|are you sure|truly)\??$/.test(text)) return { kind: 'really', lines: [pk(REALLY, L.id, who.i)] };
  if (/\b(thanks|thank you|cheers)\b/.test(text)) return { kind: 'thanks', lines: [pk(['You are welcome.', 'It is nothing.', 'Mind how you go.'], L.id, who.i)] };
  if (/\b(bye|goodbye|farewell|see you)\b/.test(text)) return { kind: 'bye', lines: ['Go carefully.'] };
  return { kind: 'miss', lines: [pk(MISS, L.id, who.i, text.length)] }; }

export const SAY_COUNTS = { lieWhat: LIE_WHAT.length, lieSafe: LIE_SAFE.length, motive: MOTIVE.length, admit: ADMIT.length, double: DOUBLE.length, affirm: AFFIRM.length, warn: WARN.length, wrong: WRONG.length, keep: KEEP.length, kept: KEPT.length, secret: SECRET.length, told: TOLD.length, talk: SHOP.length + HELP.length + FAMILY.length + OPINION.length + REALLY.length + GREET.length + MISS.length + HOW.length + HOW_SAVED.length + WORK.length + 4 + 3 };
