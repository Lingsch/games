import { Battle, DT } from '../fourfold/js/engine.js'; import { makeMap, MAPS } from '../fourfold/js/maps.js'; import { Waves, purse, growth } from '../fourfold/js/waves.js'; import { node, buildName } from '../fourfold/js/tree.js';
const m = makeMap('bend'), W = new Waves({ map: m, act: 1, seed: 5, waves: 20 });
for (let n = 1; n <= 20; n++) { const w = W.wave(n); console.log(n, w.theme, w.list.length, 'till', w.list.at(-1).t, w.show.map(s => s.n + ' ' + s.k + (s.elite ? '*' : '')).join(', ')); }
