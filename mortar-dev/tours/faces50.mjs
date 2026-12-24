// The gifted people and the looks of one age, as they are shown under the draws. M age id
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, e = process.env; await city(T, e.C || 'a9', e.CN || 'Los Angeles'); await js(async id => { app.setSpeed(0); const { FX } = await import('./js/things.js'); const m = app.meta.m; m.own.ages = [id]; for (const d of ['gifted', 'looks']) m.own[d] = Object.keys(FX[d]).filter(k => FX[d][k].age === id); for (const d of ['decor', 'special']) m.own[d] = Object.keys(FX.b).filter(k => FX.b[k].age === id && FX.b[k].coll === d); }, e.M || 'd50');
  for (const t of (e.T || 'gifted,looks').split(',')) { await js(t => app.scr.draws(t), t); await wait(+(e.W || 5500)); await shot('fc_' + t); }
};
