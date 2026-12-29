// Wayfarer: shops that can run dry, and people who miss their things (Build 17.8). Rod's design, 15 December: "Merchants have finite funds. Suppliers
// travel. Shortages affect neighbouring markets. Businesses can fail, close permanently or be bought by the player. Owners may hire managers."
// "Owners remember possessions and where they last saw them. NPCs can search for missing property, recover it and report losses." And Marta's week: "If
// the inn is stripped, Marta raises prices across her offerings to finance replacement purchases. Target a week for restocking. If the player sells her
// replacement plates, money changes hands."
//   S.world.missing: [{item, owner, day, where, told, uid?, replaced?}] what has been taken from whom. S.world.biz[who] = {loss, tight (since when), shut, mine, mgr, paid, how}.
import { G, S, X, on, dayOf, hourOf, esc, openAir } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as F from './farscript.js';
import { ITEMS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { fallen } from './lands.js';
import { landOf } from './world.js';
import { BUILDINGS } from './places.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
const { topic, pay } = Q, { max, min, round, floor, hypot, random } = Math, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const hash = (a, b = 0) => { let h = 2166136261; for (const c of String(a) + '|' + b) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; }, week = () => floor((dayOf() + 2) / 6);
const say1 = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), BZ = () => S.world.biz || (S.world.biz = {}), MISS = () => S.world.missing || (S.world.missing = []);
const trader = k => { const n = NPCS[k]; return !!n && n.gold > 0 && (n.sells || []).length > 0 && !n.fence; };

// ---------- what there is, and what there is not ----------
// a thing belongs to one kind of goods; each kind comes from somewhere, and somewhere can stop sending it
const KIND = d => { if (!d) return ''; const id = d.id || ''; if (/^(g_|o_)/.test(id) || /iron|steel/.test(d.mat || '') || d.type === 'weapon' && d.wtype !== 'bow' && d.wtype !== 'staff') return 'metal'; if (/fish|perch|eel|crab|salt|pike/.test(id)) return 'fish'; if (d.type === 'food') return 'food'; if (d.type === 'ingr' || /^i_/.test(id)) return 'herbs'; if (d.type === 'potion') return 'physic'; if (/cloth|robe|leather|m_cloth|hide|pelt/.test((d.cls || '') + id) || d.type === 'armor') return 'cloth'; if (/^m_wood|arrow|bow/.test(id) || d.wtype === 'bow') return 'wood'; return ''; };
const WORD = { metal: 'iron', fish: 'fish', food: 'bread and meat', herbs: 'herbs', physic: 'medicine', cloth: 'cloth and leather', wood: 'good timber' }, KINDS = Object.keys(WORD);
const WHY = { metal: ['The ore cart has not come. It is a week late. There was a man who went to look for it, and he is late as well.', 'They have put up the price at the mine. I sent the cart back empty, on principle, and I have regretted it every day since.'], fish: ['The boats have not gone out. They say it is the weather. I looked at the weather, and I do not think that it is the weather.'], food: ['There was a rat in the granary. Not one rat. They said one, so as not to upset people.', 'The mill has been standing still. The stone cracked, and there is only one man who can dress a stone, and he has gone to his sister\'s.'], herbs: ['It has been too dry. Or it has been too wet. I have asked two people who ought to know, and I got both.'], physic: ['Everybody has had the same cough. I sold the last of it to somebody who only wanted it in case.'], cloth: ['There is moth in it. The whole bale. I opened it, and it got up and left.', 'Somebody has bought all of it. A buyer from over the hills, with a good coat on. He would not say what it was for.'], wood: ['The river is too low to float it down. It is all lying on a bank, eight miles off, and one can go and look at it.'] };
const LOST = { metal: ['west', 'Nothing has come out of the Reach since it fell. There is iron there, they say. It is only that there is nobody left who would sell it to us.'], fish: ['north', 'We used to get it from the Salt Coast. There is no coast now that one would eat out of.'], herbs: ['south', 'It came up the river, from the Thornwild. Now other things come up the river.'] };
// how short a kind of goods is where you are: 0 there is plenty, 1 there is hardly any
const here = () => G.cell?.far || G.cell?.city?.land || null;
export function short(kind, L = here()) { if (!kind || !S.world) return 0; if (!L) { const l = LOST[kind]; if (l && fallen(l[0])) return .85; const farms = ['hartley', 'barrow', 'ysolde', 'haskett'].filter(k => NPCS[k]); if (kind === 'food' && farms.length && farms.filter(k => !npcAlive(k) || Object.keys(S.world.mend || {}).some(b => b === k)).length >= 2) return .7; return hash('vale' + S.seed, week()) % 7 < 3 && KINDS[hash('k' + S.seed, week()) % 7] === kind ? .65 : 0; }
  const one = (x, y) => hash(x * 131 + y * 7 + (S.seed || 0), week()) % 7 < 3 && KINDS[hash(x * 17 + y * 91 + (S.seed || 0), week() + 3) % 7] === kind; if (one(L.gx, L.gy)) return .7; const n = F.SIZES[S.worldSize || 'medium'] || 16; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (one((L.gx + a + n) % n, (L.gy + b + n) % n)) return .3; return 0; }
const shortNow = L => KINDS.map(k => [k, short(k, L)]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
const whyOf = (k, L) => { if (!L && LOST[k] && fallen(LOST[k][0])) return LOST[k][1]; if (L && short(k, L) < .5) return `It is not us, it is the next town along. When they have none they come here, and buy ours.`; return WHY[k][hash(week(), k) % WHY[k].length]; };
// a trader has been robbed, or things are scarce: there is less on the shelf, and it costs more
const localMarket = n => String(n.id).startsWith('cshop_') ? here() : null;
const struggling = b => b?.tight && dayOf() - b.tight < 7;
X.shopClosed = n => !!S.world?.biz?.[n?.id]?.shut;
// Dispatch one order per delivery. Keep its arrival day fixed even if the
// market changes while the goods are on the road or the player saves.
const source = { metal:'the mine', fish:'the quay', food:'the farms', herbs:'the gatherers', physic:'the apothecary', cloth:'the weavers', wood:'the sawmill' };
X.stockUp = (n, st) => {
  const b = BZ()[n.id], L = localMarket(n);
  if (b?.shut) { st.stock = []; st.gold = 0; return; }
  const thin = struggling(b), size = (thin ? .45 : 1) * (1 + (b?.fund || 0) * .25);
  let worst = -1, load = '';
  for (const a of st.stock) {
    const kind = KIND(ITEMS[a[0]]), scarcity = n.fence || n.sea ? 0 : short(kind, L);
    if (kind && scarcity > worst) { worst = scarcity; load = kind; }
    const amount = a[1] * size;
    a[1] = scarcity >= .6 ? floor(amount * .3) : max(1, round(amount * (1 - scarcity * .5)));
  }
  if (thin) st.gold = round(st.gold * .5);
  const days = worst >= .6 ? 4 : worst > 0 ? 3 : 2;
  st.delivery = { day:thin ? b.tight + 7 : dayOf() + days, load };
  X.planSupply?.(n, st.delivery, st.stock);
};
// A shortage raises the asking price. The merchant's offer is calculated
// separately so the same shortage does not first depress the offer.
X.shopMarkup = (n, d) => {
  if (!n || n.fence || n.sea) return 0;
  const b = BZ()[n.id];
  return (struggling(b) ? .28 : 0) + short(KIND(d), localMarket(n)) * .8 +
    (b?.how === 'dear' ? .16 : b?.how === 'cheap' ? -.16 : 0);
};
// what somebody who has not got a thing will give you for it
const wants = (m, n, id) => m.owner === n.id && m.item === id && !m.replaced && dayOf() - m.day < 30;
X.replacements = (n, id) => !n || n.fence || n.sea ? 0 : MISS().filter(m => wants(m, n, id)).length;
X.wantK = (n, d, offset = 0) => {
  if (!n || !d || n.fence || n.sea) return 1;
  const miss = X.replacements(n, d.id) > offset;
  return (miss ? 1.7 : 1) * (1 + short(KIND(d), String(n.id).startsWith('cshop_') ? here() : null) * .9);
};
function credit(m) {
  const b = BZ()[m.owner];
  if (!b || m.replaced) return;
  b.loss = max(0, (b.loss || 0) - (m.v || ITEMS[m.item]?.val || 0));
  if (b.tight && b.loss < TIGHT(NPCS[m.owner])) {
    b.tight = 0;
    const route = S.npc[m.owner]?.delivery;
    if (route) route.day = min(route.day, dayOf() + 2);
  }
}
function resolve(m) {
  const i = MISS().indexOf(m);
  if (i < 0) return;
  MISS().splice(i, 1);
  credit(m);
}
// A clean replacement satisfies demand once. Only the original settles a tracked loss.
// Other people's property keeps its mark even on the shelf of a fence.
X.soldTo = (n, id, k, origins = []) => {
  const stillHot = [];
  for (const origin of origins) {
    if (origin?.owner !== n.id) { stillHot.push(origin); continue; }
    const m = MISS().find(q => q.uid === origin.uid && q.owner === n.id);
    if (m) resolve(m);
  }
  if (!n.fence) for (let i = 0; i < k - origins.length; i++) {
    const m = MISS().find(q => wants(q, n, id));
    if (!m) break;
    if (m.uid) { credit(m); m.replaced = 1; } else resolve(m);
    S.stats.soldBack = (S.stats.soldBack || 0) + 1;
  }
  return stillHot;
};
X.shopLine = n => {
  if (n.sea || n.fence) return '';
  const b = BZ()[n.id], L = localMarket(n), route = S.npc[n.id]?.delivery, out = [];
  if (b?.shut) return 'The shop is shut.';
  if (struggling(b)) out.push('Somebody has robbed this shop. Until it has been made good, everything costs more.');
  for (const [k, v] of shortNow(L).slice(0, 2)) {
    if ((n.sells || []).some(a => KIND(ITEMS[a[0]]) === k) || v >= .6)
      out.push(`There is ${v >= .6 ? 'hardly any' : 'not much'} ${WORD[k]} to be had here this week. Whoever brings some will be paid well for it.`);
  }
  if (route) {
    const left = route.day - dayOf(), from = route.from === 'hollin' ? 'Little Hollin' : source[route.load];
    out.push(`The next delivery${from ? ' from ' + from : ''} is due ${left <= 0 ? 'today' : left === 1 ? 'tomorrow' : 'in ' + left + ' days'}.`);
  }
  return out.join(' ');
};

// ---------- things that have gone ----------
// Expire reports by age in days(). A quiver can contain more than sixty
// arrows, and taking it must not clear another person's outstanding loss.
const place = c => { const b = c?.b; return b?.name ? `in ${/^(the|a) /i.test(b.name) ? b.name.replace(/^The /, 'the ') : b.name}` : c?.city ? `in ${c.city.land?.town || 'the town'}` : openAir(c) ? 'outside' : 'on the shelf'; };
X.stolen = (g, val) => { if (!g?.item || !g.owner || g.owner === 'nobody') return; const L = MISS(); L.push({ item: g.item, owner: g.owner, uid: g.uid, day: dayOf(), where: place(G.cell), v: ITEMS[g.item]?.val || val || 1 }); const k = g.owner; if (!trader(k)) return; const b = BZ()[k] = BZ()[k] || { loss: 0 }; b.loss = (b.loss || 0) + (ITEMS[g.item]?.val || 1); b.last = dayOf(); };
const TIGHT = n => max(60, (n.gold || 100) * .45), RUIN = n => max(500, (n.gold || 100) * 4);
function days() {
  const day = dayOf(), previous = S.world.bizDay ?? day - 1;
  if (previous === day) return;
  S.world.bizDay = day;
  for (const k in BZ()) {
    const b = BZ()[k], n = NPCS[k];
    if (!n || !npcAlive(k) || b.shut || b.mine) continue;
    const st = S.npc[k] ||= {};
    if (b.loss >= RUIN(n)) {
      b.shut = day; b.tight = 0;
      // Keep marked property in storage while the counter is closed.
      st.stock = (st.stock || []).filter(a => a[2]?.length).map(a => [a[0], a[2].length, a[2]]);
      st.gold = 0; delete st.delivery;
      X.toast?.(`${n.name} has shut up the shop. There is a board across the window.`, 'warn');
      S.stats.shopsRuined = (S.stats.shopsRuined || 0) + 1;
      continue;
    }
    if (b.tight && !struggling(b)) b.tight = 0;
    if (b.loss >= TIGHT(n) && !b.tight && day - (b.last ?? 0) <= 2) {
      b.tight = day;
      // A loss cannot refill an empty purse or regenerate merchandise.
      if (st.stock) {
        st.gold = min(st.gold || 0, round(((n.gold || 0) + (st.invest ? 400 : 0)) * .5));
        for (const a of st.stock) a[1] = max(a[2]?.length || 0, round(a[1] * .45));
        st.delivery = { ...st.delivery, day:day + 7 };
      }
    }
    // A fortnight away costs the same as fourteen separate nights.
    const elapsed = day - max(previous, (b.last ?? 0) + 9);
    if (!b.tight && elapsed > 0) b.loss = max(0, (b.loss || 0) - TIGHT(n) * .25 * elapsed);
  }
  S.world.missing = MISS().filter(m => day - m.day < 40);
}
on('time', () => S.world && days());
const GONE = [['Somebody has had my {i}. It was {w}. I keep on looking at the place. I looked there four times this morning, as if it would have come back by itself.'], ['You have not seen a {i}, have you? It was {w}. It is not worth anything. It is only that I put my hand out for it, and my hand does not know yet.'], ['There is something missing. It is my {i}, that was {w}. I have asked everybody who came in. They were all very kind, and one of them was lying, and I do not know which.'], ['I have been robbed. I have never said that before. It sounds like something that has happened to somebody else. It was a {i}, and it was {w}.']];
const BACK = { q: 'Is something the matter?', give: 'Here it is. I found it on the road.', own: 'I took it. I am sorry. Here.', no: 'I have not seen it.', x: 'I will keep my eyes open.',
  yes: ['You found it? On the road? ...Well. There are still people. Take this. No, take it, I had already spent it in my head on a new one.'], hm: ['On the road.', 'It has been wiped. I never wiped it. ...Thank you for bringing it back. I am going to say thank you, and I am going to look at you while I say it.'], sorry: ['...', 'I had thought of all the things that I would say, if I ever knew who it was. And here you are, and you have gone red. Put it down there. We will not talk about it again. I would like you to come back, some time, and buy something.'], sure: ['No. Of course you have not. Why should you have?'], worn: ['That is odd. It is just like the one that you have got there. It has got the same mark on it, where the boy dropped it.', 'I am not going to shout. I only want you to know that I can see it.'] };
// Marks survive reforging or enchantment. For old unmarked reports only a clean
// substitute is safe. Never surrender an unrelated stolen copy by type.
function held(m) {
  return S.inv.find(e => m.uid ? e.origins?.some(o => o?.uid === m.uid && o.owner === m.owner)
    : e.id === m.item && e.n > (e.s || 0));
}
// Only the particular loss a person saw can affect their conversation.
const saw = (m, k) => m.witnesses?.includes(k) ||
  (!m.witnesses && S.npc[k]?.sawTheft?.item === m.item && S.npc[k].sawTheft.day === m.day);
X.recalledLoss = k => {
  const rows = S.world.missing || [];
  for (let i = rows.length - 1; i >= 0; i--) {
    const m = rows[i];
    if (!m.witnesses?.includes(k) || dayOf()-m.day >= 40 || !ITEMS[m.item]) continue;
    const whose = m.owner === k ? 'my' : NPCS[m.owner]?.name ? NPCS[m.owner].name + '’s' : 'the';
    const item = ITEMS[m.item].name.toLowerCase();
    return m.magic ? 'I saw you pull ' + whose + ' ' + item + ' to you with a spell.' :
      'I saw you take ' + whose + ' ' + item + '.';
  }
};
const lost = k => {
  const open = MISS().filter(m => m.owner === k && (m.day < dayOf() || saw(m, k)));
  return open.find(m => m.uid && held(m)) || open.find(m => !m.told && !m.replaced);
};
for (const k in NPCS) if (k && NPCS[k].name) topic(k, BACK.q, () => !!lost(k), () => {
  const m = lost(k);
  if (saw(m,k)) return ['I want my ' + (ITEMS[m.item]?.name || 'property').toLowerCase() + ' back.'];
  return GONE[hash(k, m.item) % GONE.length].map(t => say1(t, { i: (ITEMS[m.item]?.name || 'thing').toLowerCase(), w: m.where }));
}, null, () => {
  const m = lost(k), n = S.npc[k] ||= {}, have = held(m), out = [];
  const giveBack = () => {
    const e = held(m);
    if (!MISS().includes(m) || !e || !R.takeItem(e.id, 1, m.uid)) return false;
    resolve(m);
    return true;
  };
  if (have) {
    out.push({ t: BACK.give, then: () => {
      if (!giveBack()) return null;
      const ok = !m.replaced && !saw(m,k) && random() * 100 < 46 + R.sk('speech') * .5 - (S.stats.soldBack || 0) * 4;
      R.gain('speech', 4);
      if (ok) {
        const c = max(2, round((ITEMS[m.item]?.val || 5) * .3));
        pay(c); n.disp = (n.disp || 0) + 10; S.stats.broughtBack = (S.stats.broughtBack || 0) + 1;
        return { lines: BACK.yes };
      }
      n.disp = (n.disp || 0) - 12;
      return { lines: saw(m,k) ? ['You found it? I watched you take it.'] : BACK.hm };
    } });
    out.push({ t: BACK.own, then: () => {
      if (!giveBack()) return null;
      n.disp = (n.disp || 0) - 4;
      if (n.sawTheft?.item === m.item && n.sawTheft.day === m.day) delete n.sawTheft;
      S.stats.owned = (S.stats.owned || 0) + 1;
      return { lines: saw(m,k) ? ['Put it back where it was. Ask me next time.'] : BACK.sorry };
    } });
  }
  out.push({ t: BACK.no, then: () => {
    m.told = 1;
    if (have && have.n === 1 && R.isEquipped(have.id)) {
      n.disp = (n.disp || 0) - 18; return { lines: BACK.worn };
    }
    return { lines: BACK.sure };
  } });
  out.push({ t: BACK.x, then: () => { m.told = 1; return null; } });
  return out;
});

// ---------- the Watch would like to look in your bag ----------
const BAG = { say: ['Stop there for a moment, would you? There have been some things missing. I am asking everybody. ...No, I am not asking everybody. I am asking you.', 'May I look in the bag?'], yes: 'Look, then.', no: 'It is my own business what is in it.', talk: 'Do I look like somebody who steals {i}?', clean: ['Bread. Rope. ...What is this for? No, do not tell me. I am sorry. Somebody has got to be asked, and you were the one with the bag.'], found: ['Ah.', 'I had hoped that I would be wrong. I nearly always hope that. This goes back, all of it, and I shall have to write down what it came to.'], swayed: ['No. No, you do not. ...I do not know what somebody like that does look like, now that I come to think of it. Go on.'], not: ['I have been told that four times this week, and one of them had a goose under his coat.'], bad: ['Then I shall have to write down that you said so.'] };
let tW = 8; function bagStop() { const p = G.player, c = G.cell; if (!c?.outdoor || c.far || G.menu || p.dead || G.combatT > 0 || S.bounty > 0 || hypot(p.x, p.z) > 95 || hourOf() < 7 || hourOf() > 20) return; if (dayOf() - (S.world.bagDay ?? -9) < 3) return; const hot = MISS().filter(m => dayOf() - m.day <= 6), mine = S.inv.filter(i => i.s > 0); if (hot.length < 3 || !mine.length) return; const g = G.ents.find(e => e.t === 'npc' && e.npc?.guard && !e.dead && !e.asleep && hypot(e.x - p.x, e.z - p.z) < 9); if (!g) return; S.world.bagDay = dayOf(); g.yaw = Math.atan2(p.x - g.x, p.z - g.z); const nm = (ITEMS[hot[hot.length - 1].item]?.name || 'things').toLowerCase();
  const say = (lines, rows) => { const acts = {}, k = card({ title: esc(g.npc.name), sub: 'of the Watch', cls: 'sm', noX: true, body: `${lines.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px">${rows.map(([a, t, fn]) => { acts[a] = fn; return `<div class="row" data-a="${a}"><span class="n">${esc(t)}</span></div>`; }).join('')}</div>` }); bind(k, acts); open(k, { name: 'bag' }); X.sfx?.('ui'); }, bye = [['x', 'Go.', () => close()]];
  const look = () => { const L = S.inv.filter(i => i.s > 0); if (!L.length) { X.repGain?.(1); return say(BAG.clean, bye); } const v = L.reduce((sum, i) => sum + min(i.s, i.n) * (ITEMS[i.id]?.val || 1), 0); Gm.confiscate(); S.bounty += max(10, round(v * .8)); X.toast?.(`They have taken it back. ${S.bounty} coin is what you owe.`, 'warn'); X.sfx?.('alarm'); say(BAG.found, bye); };
  say(BAG.say, [['y', BAG.yes, look], ['t', say1(BAG.talk, { i: /s$/.test(nm) ? nm : 'a ' + nm }), () => { R.gain('speech', 4); random() * 100 < 24 + R.sk('speech') * .7 ? say(BAG.swayed, bye) : say(BAG.not, [['y', BAG.yes, look], ['n', BAG.no, no]]); }], ['n', BAG.no, no]]); function no() { S.bounty += 40; say(BAG.bad, bye); } }

// ---------- a shop of your own ----------
const COST = n => round((600 + (n.gold || 100) * 7) / 50) * 50, YIELD = n => max(6, round((n.gold || 100) / 14)), HOW = { cheap: ['Cheap', .7, 1], fair: ['Fair', 1, 0], dear: ['Dear', 1.45, -1] };
const MGR = ['edwin', 'ada', 'tobin', 'jory', 'pim', 'tam', 'nell'];
const OWN = { shutQ: 'You have shut?', shut: ['I sold the scales this morning. It is a strange thing, to sell the scales. I did not know how to price them.', 'It was one thing after another that went, and each time I thought, well, that is the last. I could not buy any more to put in the window. I am not angry. I would only like to have been asked.'], buyQ: 'Would you sell me the business?', buy: ['Sell it? To you? ...I would have to think about who I would be, on a Monday.', 'It would be {c} coin. I would stay on, if you wanted, and stand where I always stand. I would only stop lying awake.'], shutBuy: ['You would open it again? It would be {c} coin, that is for the shelves, and for what I owe. I would come back and stand behind the counter. I would like that. I have been standing behind the kitchen table.'], sold: ['Then it is yours. There is a trick to the lock. I will show you. ...You will want to know everything about it, I suppose. The left-hand drawer sticks.'], poor: ['You have not got that. It is all right. I only said yes because I was sure that you would not.'], asQ: 'How is the shop?' };
function canBuyShop(n) {
  const k = n.id, b = BZ()[k];
  if (b?.mine || !npcAlive(k) || S.world.moved?.[k]) return false;
  // All four regions share the outdoor cell. Check the actual stall or
  // shop location, independent of the player's location and the Vale's fate.
  const spot = n.work?.cell === 'vale' ? n.work : BUILDINGS[n.home];
  if (fallen(spot ? landOf(spot.x, spot.z) : 'vale')) return false;
  return !!b?.shut || (S.npc[k]?.disp || 0) >= 30 && R.sk('merc') >= 20;
}
for (const k in NPCS) { if (!trader(k)) continue; const n = NPCS[k];
  topic(k, OWN.shutQ, () => !!BZ()[k]?.shut && !BZ()[k].saidShut, OWN.shut, () => { BZ()[k].saidShut = 1; });
  topic(k, OWN.buyQ, () => canBuyShop(n),
    () => (BZ()[k]?.shut ? OWN.shutBuy : OWN.buy).map(t => say1(t, { c: price(k) })), null, () => {
      const c = price(k);
      return [{ t: `Buy it (${c} coin)`, then: () => {
        if (!canBuyShop(n) || price(k) !== c) return null;
        if (S.gold < c) return { lines: OWN.poor };
        S.gold -= c;
        X.sfx?.('coin');
        const b = BZ()[k] ||= {};
        Object.assign(b, { mine: dayOf(), shut: 0, loss: 0, tight: 0, paid: dayOf(), how: 'fair', fund: 0 });
        const st = S.npc[k] ||= {};
        st.stockDay = -99;
        st.disp = (st.disp || 0) + 10;
        S.stats.shopsOwned = (S.stats.shopsOwned || 0) + 1;
        R.journal(`I have bought ${n.name}'s business.`);
        return { lines: OWN.sold };
      } }, { t: 'Not today.', then: () => null }];
    });
  topic(k, OWN.asQ, () => !!BZ()[k]?.mine, () => [report(k)], null, () => shopRows(k)); }
const price = k => { const b = BZ()[k]; return b?.shut ? round(COST(NPCS[k]) * .6 / 50) * 50 : COST(NPCS[k]); };
// what it has made since you last took the money: by how you set the prices, by who looks after the book, and by what there is to sell
const dayYield = (k, d) => { const b = BZ()[k], n = NPCS[k], h = hash(k, d) % 100, busy = d % 7 === 0 ? 1.8 : 1; return YIELD(n) * HOW[b.how || 'fair'][1] * busy * (h < 8 ? 0 : h < 30 ? .5 : h > 92 ? 2.2 : 1) * (b.mgr ? .85 : 1) * (1 + (b.fund || 0) * .25) * (b.how === 'dear' && hash(k, d + 9) % 3 === 0 ? .3 : 1); };
// Close the books before changing terms. Keep at most 60 daily figures,
// including fractions, and round once when the player draws the proceeds.
function balance(k, record = false) {
  const b = BZ()[k], book = {};
  let t = 0;
  for (let d = max(b.paid, dayOf() - 60) + 1; d <= dayOf(); d++) {
    book[d] = b.earned?.[d] ?? dayYield(k, d);
    t += book[d];
  }
  if (record) b.earned = book;
  return round(t);
}
const due = k => balance(k);
function report(k) { const b = BZ()[k], d = due(k), h = hash(k, dayOf()) % 5; return `${['We had a queue this morning. It was only three people, but they stood one behind another.', 'It has been quiet. I have dusted everything twice, and I have begun on the ceiling.', 'Somebody brought a thing back, because it was the wrong colour. It was the same colour as when they bought it. I gave them their money. I did not know what else to do.', 'I sold the thing in the window that nobody would ever buy. I had got quite fond of it.', 'There was a child in here for an hour, choosing. He had one coin. In the end he asked if he could have the coin back, and come again tomorrow.'][h]} There are ${d} coin for you in the drawer. The prices are ${HOW[b.how || 'fair'][0].toLowerCase()}.${b.mgr && NPCS[b.mgr] ? ` ${NPCS[b.mgr].name} keeps the book.` : ''}`; }
function shopRows(k) { const b = BZ()[k], d = due(k), out = []; if (d > 0) out.push({ t: `Take the money (${d} coin)`, then: () => { if (!d || due(k) !== d) return null; b.paid = dayOf(); delete b.earned; pay(d); S.stats.shopCoin = (S.stats.shopCoin || 0) + d; return { lines: ['There. I counted it twice, and then I counted it once more because I like to.'] }; } }); for (const h in HOW) if (h !== (b.how || 'fair')) out.push({ t: `Make the prices ${HOW[h][0].toLowerCase()}`, then: () => {
    const old = b.how || 'fair'; if (old === h) return null;
    balance(k, true); b.how = h;
    for (const q in S.npc) if (NPCS[q]?.home && hash(q, k) % 5 === 0) S.npc[q].disp = (S.npc[q].disp || 0) + (HOW[h][2] - HOW[old][2]) * 3;
    return { lines: [h === 'cheap' ? 'They will be glad. I shall have to order more bags.' : h === 'dear' ? 'If you say so. I will write the new ones small.' : 'That is what I would have done.'] }; } });
  if ((b.fund || 0) < 3) out.push({ t: `Put ${300 + (b.fund || 0) * 300} coin into the stock`, then: () => { if (b.fund >= 3) return null; const c = 300 + (b.fund || 0) * 300; if (S.gold < c) return { lines: ['You would have to have it first.'] }; S.gold -= c; X.sfx?.('coin'); balance(k, true); b.fund = (b.fund || 0) + 1; (S.npc[k] = S.npc[k] || {}).stockDay = -99; return { lines: ['We could have the good kind, with that. I have always wanted to have the good kind.'] }; } });
  if (!b.mgr) { const m = MGR.filter(q => NPCS[q] && npcAlive(q) && !Object.values(BZ()).some(z => z.mgr === q))[0]; if (m) out.push({ t: `Let ${NPCS[m].name} keep the book`, then: () => { if (b.mgr || !npcAlive(m) || Object.values(BZ()).some(z => z.mgr === m)) return null; balance(k, true); b.mgr = m; const st = S.npc[m] = S.npc[m] || {}; st.disp = (st.disp || 0) + 15; return { lines: [`${NPCS[m].name}? Yes. I can add up, but I take it so much to heart. It would cost you a little out of every day. I think that I would sleep.`] }; } }); } out.push({ t: 'Go on as you are.', then: () => null }); return out; }

{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tW -= dt) > 0 || !S.world || !G.player) return; tW = 2.5; days(); bagStop(); }; }
X.shopTest = { short, shortNow, KIND, MISS, BZ, days, bagStop, lost, due, COST, price, report, shopRows, week };
