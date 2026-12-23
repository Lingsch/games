// small things after the fourth age's test: the narrow top bar, the help tabs, the colors screen, a pond with no water
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, n = process.env.N || 's'; await city(T, process.env.C || 'c18', 'Testing'); await js(() => { app.setSpeed(0); app.hud.panel(null); }); await wait(300); await shot('ck_a_' + n);
  await js(() => { app.hud.tab.own = 'colors'; app.hud.panel('own'); }); await wait(300); await shot('ck_b_' + n);
  await js(() => { app.hud.panel(null); app.scr.help(true); }); await wait(300); await shot('ck_c_' + n); };
