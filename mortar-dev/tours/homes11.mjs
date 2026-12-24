// the homes in the building list, every category of it, the first hints of London, and the placing sheet of a prefab
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait, text } = T, e = process.env; await city(T, e.C || 'g26s', e.CN || 'London'); await js(() => app.setSpeed(0)); const all = {};
  for (const k of await js(() => app.hud.A.cats.map(c => c[0]))) { await js(k => { app.hud.panel(null); app.hud.tab.build = k; app.hud.panel('build', true); }, k); await wait(250); all[k] = await js(() => document.querySelectorAll('.cards .card, .bc .card, #panel .card, .bcard').length + '/' + (app.hud.bc?.children.length ?? '-')); if (k === 'homes') await shot('h11_homes'); } console.log(JSON.stringify(all));
  await js(() => { app.hud.panel(null); const S = app.G.S; S.m = 9000; S.g.parts = 90; app.hud.tab.own = 'plan'; app.hud.panel('own'); }); await wait(300); await shot('h11_plan'); await text('Place a prefab'); await wait(900); await shot('h11_place'); };
