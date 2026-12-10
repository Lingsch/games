// Wayfarer: asking the way, asking how someone is, and a log of what you said (Build 10.2, from Rod's playtest).
//   Where is it: any place or person in the world can be asked after, in any words that name it. You are told the
//     way (direction and distance from where you stand) and the compass follows it, unless it is a secret they
//     keep, a place they have never been, or they cannot stand you.
//   How are you: anyone can be asked, the living and the dead, and the answer comes from their outlook and from
//     what is on their mind now.
//   The talk log: every line you type is kept with what came back. Any answer can be marked "That missed", and
//     the log can be copied out whole, so the misses can be sent back and taught to the game.
import { G, S, X, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import { NPCS, whereIs } from './people.js';
import { BUILDINGS } from './places.js';
import { MAPN, card, bind, open, close } from './ui.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickBy = (arr, key, salt = '') => arr[hashS(key + salt) % arr.length];
// ---------- the places of the world ----------
const SECRET = /cellar|quiet|sallow|squiet|mags/;      // kept from strangers by the people who use them
const KEEPERS = { cellar: 1, quiet: 1, sallow: 1 };
const LANDS = [['saltmarrow', 'Saltmarrow', 'salt'], ['the salt coast', 'the Salt Coast', 'salt'], ['ironwater', 'Ironwater', 'ironwater'], ['the red reach', 'the Red Reach', 'ironwater'], ['itzala', 'Itzala', 'itzala'], ['the thornwild', 'the Thornwild', 'itzala'], ['cragholm', 'Cragholm', 'cragholm'], ['the cinderlands', 'the Cinderlands', 'cragholm'], ['gullsend', 'Gullsend', 'gullsend'], ['cragwick', 'Cragwick', 'cragwick'], ['red mesa', 'Red Mesa', 'redmesa'], ['the north gate', 'the North Gate', 'northgate'], ['the north pass', 'the north pass', 'northgate'], ['halwick', 'Halwick', 'square'], ['the square', 'the square in Halwick', 'square']];
const ALIAS = { in_temple: ['temple', 'the temple'], in_inn: ['inn', 'the cat', 'wrong cat', 'tavern', 'pub'], in_smithy: ['smithy', 'smith', 'forge', 'blacksmith'], in_bank: ['bank'], in_watch: ['watch house', 'watch-house', 'the watch', 'barracks', 'jail', 'gaol'], in_store: ['store', 'shop', 'general goods'], in_mayor: ['mayor'], in_registrar: ['registrar', 'guild hall', 'guild office'], in_tanner: ['tannery', 'tanner'], graveyard: ['graveyard', 'cemetery', 'graves'], dock: ['dock', 'the lake', 'dunmere', 'ferry'], tower: ['tower', 'hermit', 'harrons tower'], mill: ['mill', 'the mill'], folly: ['folly'], ossuary: ['ossuary'], hollin: ['hollin', 'little hollin'], stones: ['standing stones', 'the stones'], varr: ['varr', 'varr camp'], raid: ['gilt camp', 'raiders camp', 'raiders'], hollowoak: ['hollow oak', 'the oak'], mines: ['mines', 'the waste', 'old workings'], shrine: ['shrine'], islet: ['pearlers rock'], beastgraves: ['beast graves', 'beast-graves'], grael: ['grael'], wolfden: ['wolf den', 'wolves'], stable: ['stable', 'stables', 'horses', 'post rider'] };
let PL = null;
function places() { if (PL) return PL; const sp = G.cells?.vale?.spots || {}, out = [];
  const add = (key, name, x, z, al = []) => { if (x == null || z == null || !name) return; const base = name.toLowerCase().replace(/[’']/g, '').replace(/^the /, ''); out.push({ key, name, x, z, words: [base, ...al].filter(w => w.length > 2) }); };
  for (const k in MAPN) if (sp[k]) add(k, MAPN[k], sp[k].x, sp[k].z, ALIAS[k] || []);
  for (const k in BUILDINGS) { const b = BUILDINGS[k]; add('in_' + k, b.name, b.x, b.z, [...(ALIAS['in_' + k] || [])]); }
  for (const [w, nm, sk] of LANDS) if (sp[sk]) add(sk, nm.replace(/^the /, 'the '), sp[sk].x, sp[sk].z, [w.replace(/^the /, '')]);
  if (BUILDINGS.inn) add('cellar', 'The cellars under the Wrong Cat', BUILDINGS.inn.x, BUILDINGS.inn.z, ['cellars', 'cellar', 'the market below', 'black market', 'under the inn']);
  return PL = out; }
// the place a sentence names, longest name first
export function placeIn(text) { let best = null, bl = 0; for (const p of places()) for (const w of p.words) { if (w.length <= bl) continue; const re = new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)'); if (re.test(text)) { best = p; bl = w.length; } } return best; }
// where the speaker is standing, out of doors
function standAt(e) { const c = G.cell; if (c?.outdoor) return e.x != null ? { x: e.x, z: e.z } : { x: G.player?.x || 0, z: G.player?.z || 0 }; const k = (c?.id || '').replace(/^in_/, ''); const b = BUILDINGS[k]; return b ? { x: b.x, z: b.z } : { x: G.player?.x || 0, z: G.player?.z || 0 }; }
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function way(from, to) { const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz); if (d < 14) return 'Right here. You are standing in it, near enough.'; const a = Math.atan2(dx, -dz), i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  const far = d < 60 ? 'a short walk' : d < 180 ? `about ${Math.round(d / 10) * 10} paces` : d < 500 ? `a good way, ${Math.round(d / 50) * 50} paces or so` : d < 1200 ? 'most of a day on foot' : 'days off, on the road'; return `${DIRS[i][0].toUpperCase() + DIRS[i].slice(1)} of here, ${far}.`; }
const HATE = ['Find it yourself. I have nothing to say to you, and I would rather you asked somebody else from now on.', 'Ask someone who thinks better of you than I do. There must be one or two left in this town.', 'I know where it is, and I am not going to tell you. You have not earned so much as directions from me.'];
const NOTKNOW = ['I have never been. Somewhere past the passes, they say. I would ask someone who has.', 'I could not tell you. I have not been further than the market in years.', 'I have heard the name. That is all I have.'];
const KEEP = ['I have never heard of it. I have lived here long enough that I would have, if it were anywhere near.', 'There is no such place that I know of. Whoever told you about it was having a joke at your cost.', 'You have been listening to the wrong people. I would leave that question alone, if I were you, and not ask it twice.'];
const TOLD = ['', 'Mind how you go.', 'You cannot miss it, though people do.', 'Keep to the road and you will not go wrong.'];
// where a place is, as this person would tell it
export function wayTo(e, p) { const n = e.npc, T = R.dispOf(n);
  if (T < 22) return { lines: [pickBy(HATE, e.key, p.key)] };
  if (SECRET.test(p.key) && !KEEPERS[n.faction] && T < 70) return { lines: [pickBy(KEEP, e.key, p.key)] };
  const from = standAt(e), d = Math.hypot(p.x - from.x, p.z - from.z);
  if (d > 600 && hashS(e.key + p.key) % 3 === 0) return { lines: [pickBy(NOTKNOW, e.key, p.key)] };
  S.world.dirTo = { name: p.name, x: p.x, z: p.z, day: dayOf() }; S.track = 'dirto';
  return { lines: [`${p.name}? ${way(from, p)} ${pickBy(TOLD, e.key, p.key)}`.trim()], toast: `The compass is following the way to ${p.name}.` }; }
// where a person is, at this hour
export function whereWho(e, o) { const n = e.npc, T = R.dispOf(n); if (T < 22) return { lines: [pickBy(HATE, e.key, o.id)] };
  if (o.id === n.id) return { lines: ['That is me. You are talking to me, and I am standing here in front of you.'] };
  const w = whereIs(o, hourOf()); if (!w || w.gone) return { lines: [`${o.name}? Not about, these days. I have not seen them in a good while, and I could not tell you where they have gone.`] };
  let at; if (w.cell === 'vale') at = { x: w.x, z: w.z }; else { const b = BUILDINGS[(w.cell || '').replace(/^in_/, '')]; at = b ? { x: b.x, z: b.z } : null; }
  if (!at) return { lines: [`${o.name}? Somewhere about, I expect. I do not keep track of where people go. Try asking at the inn, where somebody usually knows.`] };
  const bn = w.cell !== 'vale' ? BUILDINGS[w.cell.replace(/^in_/, '')]?.name : null, from = standAt(e);
  S.world.dirTo = { name: o.name, x: at.x, z: at.z, day: dayOf() }; S.track = 'dirto';
  return { lines: [bn ? `At this hour? ${bn}, most likely. ${way(from, at)}` : `At this hour? Out and about. ${way(from, at)}`], toast: `The compass is following the way to ${o.name}.` }; }
// "how are you": everyone has an answer
const HOW = {
  fatalist: ['Still here, and that is the most anyone can say. I slept, I ate, and nothing fell on me. I do not ask for more than that from a day.', 'The same as yesterday, and I expect tomorrow will be the same as well. There is some comfort in that, once you stop wanting it to be otherwise.', 'I get up and I do the work, and when it is done I go home. It is not much of a life to describe, but it holds together.'],
  grateful: ['Well enough, thank you. Better than I have any right to be, when I think of how things might have gone for me. I try to remember that on the hard mornings.', 'Not bad at all, and thank you for asking. Not many people do. They ask for what they want and they go.', 'Good. Tired, because the day started early and has not let up, but it is the good kind of tired. I would not trade it.'],
  bitter: ['How do you think I am? I am here, doing this, the same as every day. Nobody asks unless they want something, so tell me what it is.', 'No worse than usual, and that is not saying much. My back hurts, the work does not end, and nothing I am owed has come. You asked.', 'You do not want to know, and I do not much want to tell you. Leave it at that, and we will both get on with the day.'],
  devout: ['I am at peace, most days, and today is one of the days. I said my prayers at first light and the morning has been kind since.', 'Well, by the grace of the Four. They have given me work to do and the strength to do it, and I do not think a person should ask for more.', 'Better for being asked, thank you. It is a small kindness, and small kindnesses are most of what holds a town together.'],
  striver: ['Busy, and doing well out of it. There is more work than hours, which is the right way round. Ask me again in a year and I will have more to tell.', 'It could be better, and it will be soon. I have plans laid for the season, and most of them are going the way I meant them to.', 'Well enough to be getting on with. I do not stop long enough to think about it, in truth. What is it you need from me?'],
};
const HOWDEAD = ['How am I? I am dead. I know it, and knowing it does not help. Ask me something I can answer.', 'Cold. It does not go away, whatever I stand next to. I remember being warm, and I cannot remember what it felt like.', 'Better than I was when it happened, and worse than I was before that. There is not much else to say about being as I am.'];
export function howAreYou(e, L, st) { const o = L.outlook, T = R.dispOf(e.npc), c = (st.asked.how = (st.asked.how || 0) + 1);
  if (L.dead) return { lines: [pickBy(HOWDEAD, e.key, '' + c)] };
  if (c > 2) return { lines: [pickBy(['No different from when you last asked. It was kind of you the first time, but nothing has changed since.', 'The same as I told you before. If anything changes, I expect you will see it in my face before I say it.', 'You have asked me that already today, and the answer has not moved. Was there something else?'], e.key, '' + c)] };
  const line = HOW[o][(hashS(e.key) + c + dayOf()) % HOW[o].length], now = L.ids.find(id => id[0] === '6'), M = X.lifeTest?.MOMENTS;
  const more = T >= 55 && now && M?.[now] ? [M[now].h] : [];
  const hour = hourOf(), tired = hour >= 22 || hour < 5 ? ['And it is late. You might have noticed.'] : [];
  return { lines: [line, ...more, ...tired] }; }
// ---------- the talk log ----------
const LOG = () => S.talkLog || (S.talkLog = []);
export function logLine(e, said, reply, miss) { const l = LOG(); l.push({ d: dayOf(), who: e.npc?.name || e.name || '?', said: String(said).slice(0, 200), reply: (reply || []).join(' ').slice(0, 400), miss: miss ? 1 : 0 }); if (l.length > 300) l.splice(0, l.length - 300); return l.length - 1; }
X.talkFlag = i => { const r = LOG()[i]; if (r) { r.flag = 1; X.toast?.('Marked. It is in the talk log, under Missed.', 'quest'); } };
X.talkLogCard = () => { const l = LOG(), flagged = l.filter(r => r.flag), missed = l.filter(r => r.miss && !r.flag);
  const row = r => `<div style="border-top:1px solid rgba(0,0,0,.12);padding:6px 0"><div style="font-size:12px;opacity:.65">Day ${r.d} · ${esc(r.who)}${r.flag ? ' · <b>marked</b>' : r.miss ? ' · not understood' : ''}</div><div><b>You:</b> ${esc(r.said)}</div><div style="opacity:.85">${esc(r.reply)}</div></div>`;
  const text = l.map(r => `Day ${r.d} | ${r.who} | ${r.flag ? 'MARKED' : r.miss ? 'NOT UNDERSTOOD' : 'ok'} | You: ${r.said} | Reply: ${r.reply}`).join('\n');
  const k = card({ title: 'Talk log', cls: 'sm', body: `<p class="say" style="font-size:14px">Everything you have typed to people, newest first. Mark an answer "That missed" in the talk window when it should have understood you. Copy the log and send it back, and those lines get taught to the game.</p>
    <p class="say" style="font-size:14px"><b>${flagged.length}</b> marked · <b>${missed.length}</b> not understood · <b>${l.length}</b> in all</p>
    <div style="max-height:46vh;overflow:auto;font-size:14px">${flagged.length ? '<h4 style="margin:6px 0">Marked</h4>' + flagged.slice().reverse().map(row).join('') : ''}${missed.length ? '<h4 style="margin:10px 0 6px">Not understood</h4>' + missed.slice().reverse().slice(0, 60).map(row).join('') : ''}<h4 style="margin:10px 0 6px">Everything</h4>${l.slice().reverse().slice(0, 120).map(row).join('') || '<p>Nothing yet.</p>'}</div>
    <details style="margin-top:8px"><summary>Things people understand</summary><p class="say" style="font-size:14px">Who are you · How are you · Where are you from · Tell me more · Where is (any place or person) · What do you know about (a neighbour) · What happened here · Do you believe in the gods · Are you happy · What do you think of (the Warden, money, strangers, death) · I am sorry · I was (something about you) · What do you know about me · That is not what I heard · Show me your wares · Any news · Goodbye. And anything they have told you about themselves, by name.</p></details>`,
    foot: '<button data-a="copy">Copy the log</button><button data-a="clear">Clear it</button><button class="pri" data-a="close">Close</button>' });
  bind(k, { copy: () => { const ok = () => X.toast?.('Copied. Paste it into a message.', 'quest'); try { navigator.clipboard.writeText(text).then(ok, () => fallback()); } catch (e) { fallback(); } function fallback() { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e2) { X.toast?.('Could not copy here.', 'warn'); } ta.remove(); } },
    clear: () => { S.talkLog = []; close(); X.toast?.('Talk log cleared.'); } }); open(k, { name: 'talklog' }); };
// the compass follows the way you were told
X.dirTask = () => { const d = S.world?.dirTo; if (!d) return null; const p = G.player; if (p && G.cell?.outdoor && Math.hypot(p.x - d.x, p.z - d.z) < 12) { S.world.dirTo = null; if (S.track === 'dirto') S.track = 'none'; X.toast?.(`${d.name}.`, 'place'); return null; } return { id: 'dirto', name: `The way to ${d.name}`, text: `The way to ${d.name}, as I was told it`, mark: { x: d.x, z: d.z } }; };
// a person named anywhere in a sentence: full name first, then a first name of four letters or more
export function personIn(text, not) { let best = null, bl = 0; for (const k in NPCS) { const o = NPCS[k]; if (!o?.name || k === not || /Sellsword|^Marine |^Deputy [A-Z][a-z]+$|^Thorn Sister/.test(o.name)) continue; const full = o.name.toLowerCase().replace(/[’'.]/g, ''); const first = full.replace(/^(old|sister|brother|warden|watchman|watchwoman|teller|clerk|junior clerk|master|mayor|mrs|goodwife|granny|captain|ma|big|netmender|widow|farmer|lieutenant|admiral|high priestess|chief|forgemaster|sheriff|deputy|baron|slag-sister|quiet|mother|quartermaster) /, '').split(' ')[0];
    for (const w of [full, first]) { if (w.length < 4 || w.length <= bl) continue; if (new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(text)) { best = o; bl = w.length; } } } return best; }
X.talkWhere = { placeIn, personIn, wayTo, whereWho, howAreYou, logLine, places };
