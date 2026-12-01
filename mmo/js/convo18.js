// Build 18: real conversations. A quest is offered and handed in as a back-and-forth:
// the person speaks, you pick a reply (a short summary with a tone), your hero says the full line, they answer.
// Some replies change things: a reward, a flag a later conversation remembers, a shortcut. Tones are remembered:
// each person keeps a regard for you, and the game keeps count of your manner. Your party reacts to what you say.
import { S, X, chat, pick } from './core.js';
import { QUESTS, GIVERS, CLASSES } from './data.js';
import * as Game from './game.js';
import * as Cb from './combat.js';

export const CONVO = {};          // quest id -> { likes, dislikes, offer: [exchange], done: [exchange] }
// an exchange is [npcLine | null, ...replies]; null means "the quest's own offer (or hand-in) lines"
// a reply is [tone, short, full, answer, opts?]   tone: k kind, b blunt, f funny, h hard, ? a question (asked, then gone)
// opts: { need: {race, cls:[...], over, gold, flag:[k,v], friend}, fx: {gold, xp, flag:[k,v], pay, regard}, end: 'decline'|'leave', react: {persona: line} }
export function C(id, def) { CONVO[id] = def; }
// Build 18d: friends' stories are made per friend (fs_<name>_<step>), so their talks are kept by story kind: 'fs:home:1'
export const convoOf = q => q && (CONVO[q.id] || (q.friendQ && q.fstep && CONVO['fs:' + (S.ext.fr?.story?.[q.friendQ]?.kind || '') + ':' + q.fstep]) || (q.daily && dailyOf(q)));
// Build 18g: dailies share a small pool of talks (picked by quest id), and only the first time you take each one
const dailyOf = q => { if (R().dly?.[q.id]) return null; const pool = Object.keys(CONVO).filter(k => k.startsWith('daily:')); return pool.length ? CONVO[pool[hash(q.id) % pool.length]] : null; };

export const TONES = { k: ['Kind', '#6fd08c'], b: ['Blunt', '#7fb6ff'], f: ['Funny', '#ffd34d'], h: ['Hard', '#ff7a6a'] };
const R = () => (S.ext.c18 = S.ext.c18 || { rg: {}, mn: { k: 0, b: 0, f: 0, h: 0 }, met: {} });
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ---------- regard: what each person thinks of you ----------
export const REGARD = [[-6, 'Cold', '#7fa0c8'], [-2, 'Wary', '#b0a890'], [2, 'Neutral', '#d8d0b8'], [6, 'Warm', '#e8c46a'], [99, 'Trusted', '#6fd08c']];
export const regardOf = k => R().rg[k] || 0;
export const regardName = v => REGARD.find(r => v < r[0] || r[0] === 99);
function tastes(k, q) {
  const c = convoOf(q);
  if (c?.likes) return [c.likes, c.dislikes];
  const g = GIVERS[k]; if (g?.likes) return [g.likes, g.dislikes];
  const t = 'kbfh', h = hash(k || 'x'), a = t[h % 4], b = t[(h >> 3) % 4] === a ? t[(h % 4 + 2) % 4] : t[(h >> 3) % 4];
  return [a, b];
}
export function bumpRegard(k, d) {
  if (!k || !d) return; const r = R(), was = regardName(r.rg[k] || 0)[1];
  r.rg[k] = Math.max(-10, Math.min(10, (r.rg[k] || 0) + d)); r.met[k] = 1;
  const now = regardName(r.rg[k])[1]; if (now !== was) chat('sys', null, `${GIVERS[k]?.name || k} now regards you as ${now.toLowerCase()}.`);
}
export function manner() { const m = R().mn, best = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return best && best[1] >= 3 ? TONES[best[0]][0] : null; }

// ---------- the party listens ----------
// what each kind of player likes to hear; friends' loyalty and other players' mood move with it
export const PTASTE = { chill: ['kf', 'h'], tryhard: ['b', 'f'], joker: ['f', 'h'], newbie: ['k', 'b'], veteran: ['bh', 'k'], grumpy: ['h', 'kf'] };
export const PLINES = {
  chill: { y: ['Nice. Easy does it.', "See? Nobody had to get stabbed.", 'I like this version of you.'], n: ['Bit much, that.', 'Steady on.', "You didn't have to say it like that."] },
  tryhard: { y: ['Good. Straight to it.', "Efficient. I'll allow it.", 'Finally, someone who reads the brief.'], n: ['Can we focus?', "We're losing daylight.", 'Was the joke necessary.'] },
  joker: { y: ['Ha! Keep that one.', "I'm stealing that.", 'Ten out of ten. No notes.'], n: ['Yikes.', 'Tough crowd. You, I mean.', 'Somebody hug this one.'] },
  newbie: { y: ["That was nice of you.", "Oh, good. I wasn't sure what we were doing.", "I'm learning a lot."], n: ['Was that... rude?', "Are we allowed to say that?", 'I thought we were the good guys.'] },
  veteran: { y: ["That's how it's done.", 'Right answer.', "You'll do."], n: ["They'll walk all over you.", 'Soft.', "That's how people get robbed."] },
  grumpy: { y: ['Finally, someone said it.', 'Hmph. Fair.', 'About time.'], n: ['Ugh.', 'Spare me.', 'Why are we still talking?'] },
  friendly: { y: ['Ha. That sounds like you.', 'Good one.', 'Agreed.'], n: ['Hm.', 'Really?', "Not how I'd have put it."] },
};
function react(tone, rep) {
  if (!'kbfh'.includes(tone)) return null;
  const mates = S.party.filter(p => !p.isHero && !p.dead && p.fake);
  if (!mates.length) return null;
  const custom = rep?.[4]?.react;
  if (!custom && Math.random() > .36) return null;
  const order = mates.slice().sort(() => Math.random() - .5);
  for (const m of order) {
    const per = m.fake.persona || 'friendly', [lk, dk] = PTASTE[per] || ['', ''];
    const liked = lk.includes(tone), dis = dk.includes(tone);
    const line = custom?.[per] || (liked ? pick(PLINES[per]?.y || PLINES.friendly.y) : dis ? pick(PLINES[per]?.n || PLINES.friendly.n) : null);
    if (!line) continue;
    if (m.fake.bff && X.loyaltyBump) X.loyaltyBump(m.name, liked ? 2 : dis ? -1 : 0, liked ? 'liked what you said' : 'didn\'t like what you said');
    else m.fake.mood = Math.max(-5, Math.min(5, (m.fake.mood || 0) + (liked ? 1 : dis ? -1 : 0)));
    return [m.name, line];
  }
  return null;
}

// ---------- who can say what ----------
const RACES = { human: 'Human', varr: 'Varr', grael: 'Grael', sallow: 'Sallow' };
function friendInParty() { return S.party.find(p => !p.isHero && !p.dead && p.fake?.bff); }
export function tagOf(o, q) {
  const n = o?.need; if (!n) return '';
  if (n.race) return RACES[n.race] || n.race;
  if (n.cls) return CLASSES[n.cls.find(c => c === S.heroCls) || n.cls[0]]?.name || 'Class';
  if (n.over) return 'Lv ' + (q.lvl + n.over);
  if (n.gold) return `Pay ${n.gold}g`;
  if (n.friend) return friendInParty()?.name || 'Friend';
  if (n.flag || n.regard) return 'Remember';
  return n.tag || '';
}
export function canSay(o, q, k) {
  const n = o?.need; if (!n) return true;
  if (n.race && (S.ext.race || 'human') !== n.race) return false;
  if (n.cls && !n.cls.includes(S.heroCls)) return false;
  if (n.over && S.hero.lvl < q.lvl + n.over) return false;
  if (n.gold && S.gold < n.gold) return false;
  if (n.friend && !friendInParty()) return false;
  if (n.flag) { const [f, v] = n.flag; if (v === undefined ? S.flags[f] == null : S.flags[f] !== v) return false; }
  if (n.regard && regardOf(k) < n.regard) return false;
  return true;
}

// ---------- running a conversation ----------
export const has = (q, part) => !!(convoOf(q)?.[part]?.length) && !(S.ext.c18skip);
// c is the ui's conversation object; part is 'offer' or 'done'. Returns true when the talk is over.
export function step(c, q, part, ri) {
  const D = convoOf(q), ex = D[part], v = c.cv;
  const cur = ex[v.i], rep = cur[ri + 1]; if (!rep) return false;
  const [tone, , full, ans, o] = rep, k = c.k;
  if (o?.need?.gold) { S.gold -= o.need.gold; chat('sys', null, `You pay ${o.need.gold} gold.`); }
  v.log.push(['you', full]);
  for (const a of [].concat(ans || [])) v.log.push(Array.isArray(a) ? a : [k, a]);
  // tone: regard, manner, party
  if ('kbfh'.includes(tone)) {
    const [lk, dk] = tastes(k, q); bumpRegard(k, tone === lk ? 2 : tone === dk ? -2 : 0); R().met[k] = 1;
    R().mn[tone]++;
    const r = react(tone, rep); if (r) v.log.push(r);
  }
  const fx = o?.fx; if (fx) {
    if (fx.flag) S.flags[fx.flag[0]] = fx.flag[1] ?? true;
    if (fx.regard) bumpRegard(k, fx.regard);
    if (fx.pay) { S.gold -= fx.pay; chat('sys', null, `You pay ${fx.pay} gold.`); }
    if (fx.gold || fx.xp) { const st = S.quests[q.id]; v.bonus = v.bonus || { gold: 0, xp: 0 }; v.bonus.gold += fx.gold || 0; v.bonus.xp += fx.xp || 0; if (st) st.b18 = v.bonus; }
    if (fx.now) { if (fx.now.gold) { S.gold += fx.now.gold; chat('sys', null, `+${fx.now.gold} gold.`); } if (fx.now.pot) { S.pots.hpot = (S.pots.hpot || 0) + fx.now.pot; chat('loot', null, `You receive ${fx.now.pot} healing potion${fx.now.pot > 1 ? 's' : ''}.`); } }
  }
  if (tone === '?') { v.asked.add(v.i + ':' + ri); return false; }
  if (o?.end === 'decline' || o?.end === 'leave') { v.end = o.end; return true; }
  v.i++;
  if (v.i >= ex.length) { v.end = 'done'; return true; }
  return false;
}
export function start(c, q, part) { c.cv = { part, i: 0, log: [], asked: new Set() }; const k = c.k; R().met[k] = 1; }
// the lines of an exchange's opening: null means the quest's own lines
export function openLines(q, part, i) {
  const cur = convoOf(q)[part][i]; let npc = cur[0];
  if (npc === null) { if (part === 'offer') npc = q.say || [q.text]; else npc = (typeof q.done === 'function' ? q.done(S.flags) : q.done) || ['Well done.']; }
  return [].concat(npc).map(l => Array.isArray(l) ? l : [null, l]);
}
// a stored bonus pays out when you hand the quest in; warm and trusting people pay a little more
X.turnin.push(q => {
  if (q.daily) { const r = R(); r.dly = r.dly || {}; r.dly[q.id] = 1; }
  const st = S.quests[q.id], b = st?.b18;
  const rg = regardOf(q.turnTo || q.giver), extra = rg >= 6 ? .1 : rg >= 2 ? .05 : 0;
  const g = Math.round((b?.gold || 0) * Math.max(1, (q.gold || 0) / 15)) + Math.round(q.gold * extra), xp = b?.xp || 0; // Build 18d: bonuses scale with the quest's own pay
  if (g) { S.gold += g; chat('sys', null, `+${g} gold${extra ? ` (${regardName(rg)[1].toLowerCase()} regard)` : ''}.`); }
  if (xp) Cb.giveXp(S.hero, xp);
  if (st) delete st.b18;
});
// on a keyboard, 1-4 pick a reply while a conversation is open (and don't cast spells)
addEventListener('keydown', e => {
  const opts = document.querySelectorAll('#sheet:not(.hide) .t18 .opt'); if (!opts.length || e.repeat) return;
  const n = +e.key; if (n >= 1 && n <= opts.length) { e.preventDefault(); e.stopImmediatePropagation(); opts[n - 1].click(); }
}, true);
// Build 18g: townsfolk. After a topic's answer you get a few replies in the four tones; they move regard like quest talks.
export const TOPIC18 = {};   // person key -> [replies for topic 0, replies for topic 1, ...]; a reply is [tone, short, full, answer, opts]
export const T18 = (k, arr) => { TOPIC18[k] = arr; };
export const topicReplies = (k, ti) => (TOPIC18[k] || (k?.startsWith('villager:') ? TOPIC18['villager:Hollin Villager'] : null))?.[ti] || null;
export function reactTo(k, rep) {
  const [tone, , full, ans, o] = rep, out = [['you', full]];
  for (const a of [].concat(ans || [])) out.push(Array.isArray(a) ? a : [k, a]);
  if ('kbfh'.includes(tone)) { const [lk, dk] = tastes(k, null); bumpRegard(k, tone === lk ? 2 : tone === dk ? -2 : 0); R().met[k] = 1; R().mn[tone]++; const r = react(tone, rep); if (r) out.push(r); }
  const fx = o?.fx; if (fx) { if (fx.regard) bumpRegard(k, fx.regard); if (fx.flag) S.flags[fx.flag[0]] = fx.flag[1] ?? true; if (fx.now?.gold) { S.gold += fx.now.gold; chat('sys', null, `+${fx.now.gold} gold.`); } if (fx.now?.pot) { S.pots.hpot = (S.pots.hpot || 0) + fx.now.pot; chat('loot', null, `You receive ${fx.now.pot} healing potion${fx.now.pot > 1 ? 's' : ''}.`); } }
  return out;
}
// Build 18g: a topic of their own for townsfolk who had none (added at the menu, never to TALK itself)
export const EXTRA18 = {};   // person key -> [{ q, a: [lines], r: [replies] }]
export const X18 = (key, q, a, r) => { (EXTRA18[key] = EXTRA18[key] || []).push({ q, a: [].concat(a), r }); };
export const extraTopics = key => EXTRA18[key] || [];
X.convo18 = { CONVO, convoOf, TOPIC18, EXTRA18, extraTopics, topicReplies, reactTo, has, step, start, openLines, canSay, tagOf, TONES };

// ---------- the Book: what people think of you ----------
const PERSONA_PICK = { chill: 'Easygoing. Likes it kind or funny; hates it hard.', tryhard: 'Wants it done right. Likes it blunt; hates jokes.', joker: 'Never serious. Likes jokes; hates it hard.', newbie: 'Still learning. Likes it kind; hates it blunt.', veteran: 'Seen it all. Likes it blunt or hard; hates soft.', grumpy: 'Complains, shows up anyway. Likes it hard; hates nice.' };
X.uiReady18 = () => {
  const rep = [...X.book].reverse().find(b => b[0] === 'rep'); if (!rep || rep.c18) return; rep.c18 = true;
  const old = rep[2];
  rep[2] = body => {
    const { el, esc } = X.ui, r = R();
    body.appendChild(el('<h3 style="font:700 13px Cinzel;margin:0 0 4px;color:var(--dim)">How people see you</h3>'));
    const mn = manner(), tot = Object.values(r.mn).reduce((a, b) => a + b, 0);
    body.appendChild(el(`<div class="card" style="padding:6px 8px;margin:4px 0"><b>Known as: ${mn ? mn.toLowerCase() : 'nobody in particular yet'}</b>${tot ? `<div class="dim" style="margin-top:3px">${Object.entries(r.mn).map(([t, n]) => `<span style="white-space:nowrap;margin-right:10px"><span style="color:${TONES[t][1]}">●</span> ${TONES[t][0]} ${Math.round(n / tot * 100)}%</span>`).join(' ')}</div>` : ''}</div>`));
    const met = Object.keys(r.met).filter(k => GIVERS[k]).sort((a, b) => regardOf(b) - regardOf(a));
    if (met.length) {
      const box = el('<div class="card" style="padding:6px 8px;margin:4px 0"></div>');
      for (const k of met.slice(0, 60)) {
        const v = regardOf(k), [, nm, col] = regardName(v), pct = Math.round((v + 10) / 20 * 100);
        box.appendChild(el(`<div class="rg18"><span style="width:44%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(GIVERS[k].name)}</span><div class="bar"><i style="width:${pct}%;background:${col}"></i></div><small style="width:56px;color:${col}">${nm}</small></div>`));
      }
      body.appendChild(box);
    }
    old(body);
  };
};
// ---------- your friends' behaviour: picked once, at the start (or after this update) ----------
let bT = 0;
export function openBehaviour() {
  const { el, esc, openSheet, closeSheet, refreshSheet } = X.ui;
  const fr = S.friends || []; const pend = {};
  for (const f of fr) pend[f.name] = PERSONA_PICK[f.persona] ? f.persona : null;
  openSheet('Your friends', body => {
    body.appendChild(el('<p class="dim" style="margin:0 0 6px">What are your friends like? It decides how they react to what you say, and what they think of you for it.</p>'));
    for (const f of fr) {
      const card = el(`<div class="card" style="padding:6px 8px;margin:5px 0"><b style="color:${CLASSES[f.cls]?.color || '#fff'}">${esc(f.name)}</b> <small class="dim">${esc(CLASSES[f.cls]?.name || '')}</small><div class="acts" style="flex-wrap:wrap;gap:4px;margin-top:4px"></div><p class="dim" style="margin:3px 0 0;font-size:12.5px">${esc(pend[f.name] ? PERSONA_PICK[pend[f.name]] : 'Pick one, or let it be a surprise.')}</p></div>`);
      const row = card.querySelector('.acts');
      for (const p of [...Object.keys(PERSONA_PICK), 'surprise']) {
        const b = el(`<button style="min-height:30px;padding:3px 9px;font-size:12.5px"${pend[f.name] === p ? ' class="pri"' : ''}>${p === 'surprise' ? 'Surprise me' : p[0].toUpperCase() + p.slice(1)}</button>`);
        b.onclick = () => { pend[f.name] = p === 'surprise' ? pick(Object.keys(PERSONA_PICK)) : p; refreshSheet(); };
        row.appendChild(b);
      }
      body.appendChild(card);
    }
    const ok = el('<div class="acts"><button class="pri">Done</button></div>');
    ok.querySelector('button').onclick = () => {
      for (const f of fr) { const p = pend[f.name] || pick(Object.keys(PERSONA_PICK)); f.persona = p; for (const e of S.party) if (e.fake && e.name === f.name) e.fake.persona = p; }
      S.ext.beh18 = true; closeSheet(); Game.save();
    };
    body.appendChild(ok);
  });
}
X.tick.push(dt => {
  if (S.ext.beh18 || (bT += dt) < 4) return; bT = 2;
  if (!S.friends?.length || S.scene || S.pendingScene || !X.ui.openSheet) return;
  const sh = document.getElementById('sheet'); if (sh && !sh.classList.contains('hide')) return;
  if (S.ents.some(m => m.mob && m.engaged && !m.dead && S.party.includes(m.target))) return;
  openBehaviour();
});

X.uiReady18();
