// Wayfarer: slipping things into pockets, and the Watch. When you go through someone's pockets you can also slip
// something of yours in (easier than taking). Slip in something stolen, tell Warden Ilse, and she has them searched:
// three days in the Watch-house cells (Gharro is out by the next supper), and ten coin for a good eye. Nobody asks
// who put it there. A failed slip is caught like a failed lift.
import { G, S, X, dayOf, pick, clamp } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';
import { close } from './ui.js';

const nst = k => S.npc[k] || (S.npc[k] = {});
const chance = (e, id) => Math.round(clamp(46 + R.sk('pick') * .85 + R.sk('sneak') * .15 - ITEMS[id].wt * 6 + (e.asleep ? 22 : 0) + (R.hasPerk('pick', 2) ? 32 : 0), 6, 99));
const mine = () => S.inv.filter(x => ITEMS[x.id] && x.id !== 'gold' && ITEMS[x.id].wt <= 2 && !R.isEquipped(x.id)).sort((a, b) => ((b.s || 0) > 0) - ((a.s || 0) > 0)).slice(0, 8);
X.plantRows = (e, row, icon) => { const l = mine(); if (!l.length) return '';
  return `<p class="dim" style="margin:10px 0 4px">Slip something in</p><div class="rows">${l.map(x => row(icon(x.id), ITEMS[x.id].name, `${chance(e, x.id)}%`, { a: 'plant', id: x.id, sub: x.s > 0 ? 'stolen' : '' })).join('')}</div>`; };
X.plant = (e, id) => {
  const x = S.inv.find(q => q.id === id), st = nst(e.key); if (!x) return;
  if (Math.random() * 100 < chance(e, id)) {
    const hot = (x.s || 0) > 0; const origins = R.takeItem(id, 1, true);
    R.putRow(st.pocket ||= [], id, 1, origins);
    if (hot) st.hot = (st.hot || 0) + 1; R.gain('pick', 4); X.sfx?.('pick'); X.toast?.(`${ITEMS[id].name}: in ${e.name}'s pocket now.`); X.pickpocket(e);
  } else { close(); e.asleep = false; e.pose = e.pose ? { ...e.pose, sleep: false } : null; R.gain('pick', 1.5); st.disp = (st.disp || 0) - 20;
    if (!Gm.commit('pickpocket', ITEMS[id].val, e)) Gm.bark(e, pick(['What are you putting into my pocket?', 'Take your hand out of there. Whatever that is, I do not want it.'])); }
};

// ---------- telling the Warden ----------
const framed = () => Object.keys(S.npc).filter(k => NPCS[k] && k !== 'ilse' && (S.npc[k].hot || 0) > 0 && !(S.npc[k].jail > dayOf()) && npcAlive(k));
function report(k) {
  if (!framed().includes(k)) return null;
  const st = S.npc[k], n = NPCS[k], days = k === 'thorne' ? 1 : 3;
  // A search seizes the marked copies, even in a mixed stack. Leave the
  // owner's money, personal belongings and any clean copies in the pocket.
  for (const row of st.pocket || []) {
    const [id, , origins] = row;
    if (!origins?.length) continue;
    R.putRow(S.world.cont.evidence ||= [], id, origins.length, origins);
    row[1] -= origins.length;
    row.length = 2;
  }
  st.hot = 0;
  st.pocket = (st.pocket || []).filter(a => a[1] > 0);
  st.jail = dayOf() + days;
  S.stats.framed = (S.stats.framed || 0) + 1; Q.pay(10); window.__framed = k;
  return { lines: k === 'thorne' ? ['Aurelian Gharro? With stolen goods on him? I have been waiting for nine years for somebody to say that to me.', 'He will be out by supper tomorrow, he has a man for it. But he will have had to sit on that bench. Here is ten coin. You have sharp eyes.']
    : n.guard ? ['It is one of mine. I see.', 'I will see to it. It will be three days in the cells, and I shall have to talk to his wife. Here is ten coin. I do not like this, and I would like you to be very sure.']
    : [`${n.name}? With stolen goods on them? I would never have thought it. I will go and ask what they have to say.`, 'It will be three days in the cells, while I find out whose it is. Here is ten coin, you have sharp eyes.'] };
}
Q.topic('ilse', 'Somebody has stolen goods on them', () => framed().length > 0, ['Who? You will have to say it plainly. I write it down, and then I go and look. If you are not sure then I would sooner that you did not say it.'], null,
  () => framed().slice(0, 6).map(k => ({ t: NPCS[k].name, then: () => report(k) })).concat([{ t: 'Never mind.', then: () => null }]));

// in the cells they have things to say
const SAY = ['I did not do it.', 'Somebody put that in my pocket.', 'I was in there for three days. It was a spoon.', 'I know your face. I cannot think where I know it from.'];
let barkT = 0;
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((barkT -= dt) > 0 || G.cell?.id !== 'in_watch') return;
  const p = G.player, e = G.ents.find(q => q.t === 'npc' && !q.dead && S.npc[q.key]?.jail > dayOf() && Math.hypot(q.x - p.x, q.z - p.z) < 7); barkT = e ? 6 : .5; if (e) Gm.bark(e, pick(SAY)); };
X.frameTest = { framed, chance, mine, report };
