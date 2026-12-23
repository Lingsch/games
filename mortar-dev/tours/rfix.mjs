import { city, panel } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, only = process.env.O || 'ab', n = process.env.N || 'p';
  await city(T, 'r8', 'Roma'); await js(() => { app.setSpeed(0); app.hud.panel(null); app.G.S.jobs = {}; });
  if (only.includes('a')) { await js(() => { app.setTool({ mode: 'build', k: 'baths' }); }); await wait(700); await shot('rfix_place_' + n); await js(() => { app.setTool(null); app.setTool({ mode: 'lay', k: 'aqueduct' }); const s = app.G.springs[0]; for (let i = 1; i < 6; i++) { app.tool.last = null; const v = app.view, p = v.screen(s.x + i + .5, s.y + .5, .2); app.tool.last = null; app.stroke(p.x, p.y); } }); await wait(500); await shot('rfix_aq_' + n); await js(() => app.setTool(null)); await panel(T, 'people', 'laws'); await wait(400); await shot('rfix_laws_' + n); await js(() => { app.G.S.slaves = 0; }); await panel(T, 'own', 'labor'); await wait(400); await shot('rfix_labor_' + n); }
  if (only.includes('b')) { for (const j of ['mosaic', 'chariot']) { await js(j => { app.job?.quit?.(); app.play(j); }, j); await wait(1200); await shot('rfix_' + j + '_' + n); } await js(() => app.job?.quit?.()); }
};
