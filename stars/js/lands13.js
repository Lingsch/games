// Stars Beneath, Build 13: Lanthorn's four fronts, each with its own sky and ground (../look/worlds.js has the first, the Wire).
import { S, X } from './core.js';
import { frontNow } from './front6.js';
import { COVER } from '../look/cover.js';
import { prop } from '../look/props.js';
const P = prop; X.land = X.land || {};
const F = [null,
  { key: 'front_city', day: ['#5a6c80', '#9aa0a4', '#dcc8a4', [1.04, .98, .88], [.54, .54, .62], '#b0aca0'], cloud: ['#8a8c90', .85, .46], ground: { base: ['cobble', 6, '#c8c4bc', .5], patch: ['ash', 5, '#a8a49c', .5], track: ['slabs', 5, '#8c8880', .3], floor: ['slabs', 5, '#b0aaa0', .30], rock: ['rock', 7, '#a89e94', .5] } },
  { key: 'front_ring', day: ['#04060e', '#0c1424', '#26324a', [1.06, 1.04, 1.02], [.42, .46, .62], '#141c2c'], dusk: ['#04060e', '#141226', '#4a3a4a', [1.0, .84, .74], [.40, .40, .58], '#1c1a2a'], night: ['#020308', '#080c18', '#18203a', [.62, .68, .90], [.28, .30, .48], '#0e121e'], stars: [1, 1, 1], neb: ['#1c4a8a', '#6a3a9a', [.8, .9, 1]], cloud: null, mist: [0, 0, 5, .01], glow: 1.1, ground: { base: ['hull', 8, '#c8ccd4', .5, .5], patch: ['circuit', 6, '#9ab4c8', .3, .7], track: ['deck', 6, '#8c94a0', .3, .6], floor: ['deck', 6, '#9ca4b0', .25, .8], rock: ['hull', 7, '#8a90a0', .5, .5] }, air: 'mote' },
  { key: 'front_green', day: ['#1f7a78', '#7cc4a4', '#f0ecb4', [1.10, 1.06, .86], [.50, .62, .60], '#a8d4b0'], dusk: ['#1c3c54', '#c87a6a', '#ffcf7a', [1.10, .82, .56], [.46, .46, .58], '#b89a7a'], night: ['#04141c', '#0e343a', '#2a6456', [.50, .74, .84], [.22, .34, .44], '#164038'], cloud: ['#e8f4dc', .7, .56], mist: [.26, 1, 9, .016], glow: 1.15, ground: { base: ['moss', 6, '#b8e0a8', .6], patch: ['roots', 6, '#c8c090', .4], track: ['dirt', 5, '#a89070', .5], floor: ['slabs', 5, '#98a890', .30], rock: ['rock', 7, '#8aa088', .5] }, air: 'pollen' }];
const GREEN = [[P('cov_city_a', ['#3a9a5a', '#2a6a4a']), 6, .74, [.9, 1.9], 'open'], [P('cov_hollow_a', ['#d87a9a', '#5a7a5a', '#f0e0c0']), 2, .34, [1, 2.2], 'clump'], [P('cov_grave_a', ['#5ac88a', '#3a6a5a', null, '#d8ff8a']), 2, .34, [1, 1.9], 'clump']];
const RING = [[P('cov_front_b', ['#7a828e', '#4a5058', '#d8b24a']), 1, .4, [.9, 1.6], 'open'], [P('cov_grave_c', ['#7a8494', '#5a6270']), 1, .3, [.9, 2.0], 'open']];
X.land.front = { land: 'front', spec: () => F[frontNow()], get coverSpec() { const i = frontNow(); return i === 3 ? GREEN : i === 2 ? RING : COVER.front; } };
