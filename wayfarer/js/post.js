// Wayfarer: the post. Now and then somebody writes to you about something you did. Dapple keeps it at the stable; ask
// him for it. Letters go in the pack and can be read again.
import { S, X } from './core.js';
import * as R from './rules.js';

const st = id => S.quests[id]?.st || 0, flag = k => S.world.flags[k];
export const MAIL = [
  { id: 'm_fennick', when: () => st('marbles') >= 100, gift: ['f_pie', 1] },
  { id: 'm_harrow', when: () => !!flag('bellHeard') },
  { id: 'm_brand', when: () => !!flag('fairShoot') },
  { id: 'm_gilly', when: () => !!flag('pigWon') },
  { id: 'm_rose', when: () => !!flag('pic_pony'), gift: ['gold', 15] },
  { id: 'm_ilse', when: () => flag('bonesEnd') === 'watch' },
  { id: 'm_thorne', when: () => flag('bonesEnd') === 'gilded', gift: ['gold', 40] },
  { id: 'm_maren', when: () => flag('bonesEnd') === 'temple' },
];
export const waiting = () => S.world ? MAIL.filter(m => !(S.world.mail || {})[m.id] && m.when()) : [];
X.postWaiting = () => waiting().length;
X.takePost = () => { const w = waiting(), box = S.world.mail = S.world.mail || {}; for (const m of w) { box[m.id] = 1; R.addItem(m.id, 1); if (m.gift) R.addItem(m.gift[0], m.gift[1]); } return w.map(m => m.id); };
let tCheck = 4;
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tCheck -= dt; if (tCheck > 0 || !S.world) return; tCheck = 6;
  const seen = S.world.mailSeen = S.world.mailSeen || {}, fresh = waiting().filter(m => !seen[m.id]); if (!fresh.length) return;
  for (const m of fresh) seen[m.id] = 1; X.toast?.('Dapple has post for you at the stable.', 'quest'); };
