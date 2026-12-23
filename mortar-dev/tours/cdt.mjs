// Moorish Spain: trading in a new town and in a big one, placing sheets, books
import { city, panel } from './lib.mjs';
export default async T => { const { js, shot, wait } = T; await city(T, process.env.C || 'k14', 'Cordoba'); await js(() => { app.setSpeed(0); app.hud.panel(null); });
  await panel(T, 'bands', 'trade'); await wait(400); await shot('cdt_trade'); console.log(await js(() => document.querySelector('#panel')?.innerText.slice(0, 400)));
  await js(() => { app.hud.panel(null); app.hud.go('build:quarry'); }); await wait(500); console.log('quarry:', await js(() => document.querySelector('#place')?.innerText)); await js(() => app.setTool(null));
  for (const k of ['mosque', 'inspect', 'music']) { console.log(k + ':', await js(k => { const K = Object.keys(app.G.A.b).find(q => q === k) || Object.keys(app.G.A.b).find(q => app.G.A.b[q].serve === k); if (!K) return 'none'; app.setTool({ mode: 'build', k: K }); return document.querySelector('#place .need')?.innerText; }, k)); await js(() => app.setTool(null)); }
  await panel(T, 'own', 'books'); await wait(300); await shot('cdt_books'); await panel(T, 'own', 'plants'); await wait(300); await shot('cdt_plants');
};
