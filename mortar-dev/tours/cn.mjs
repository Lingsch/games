import { city } from './lib.mjs'; import { fresh } from './lk.mjs';
export default async T => { const { js, shot, wait } = T, only = process.env.O || 'abcd';
  if (only.includes('a')) { await fresh(T, 'const', 'const', 'purple dome'); await js(() => { app.setSpeed(0); app.view.zoom = 16; }); await wait(1200); await shot('cn_new'); await js(() => { app.view.zoom = app.view.maxZoom; app.view.tx = app.G.n * .5; app.view.ty = app.G.n * .5; }); await wait(1200); await shot('cn_far'); }
  if (only.includes('b')) { await city(T, 'c7', 'Byzantion'); await js(() => { app.setSpeed(1); app.hud.panel(null); const c = app.G.L.start; app.view.tx = c.x; app.view.ty = c.y; app.view.zoom = 17; }); await wait(3500); await shot('cn_7'); }
  if (only.includes('c')) { await city(T, 'c18', 'Byzantion'); await js(() => { app.setSpeed(1); app.hud.panel(null); const c = app.G.L.start; app.view.tx = c.x; app.view.ty = c.y; app.view.zoom = 22; }); await wait(4500); await shot('cn_18'); await js(() => { app.view.zoom = 34; app.view.tx -= 6; app.view.ty += 6; }); await wait(1500); await shot('cn_18far'); }
};
