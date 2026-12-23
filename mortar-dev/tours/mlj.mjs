// Manchester's jobs at whatever size: O=o loco, l lock, p piece, c card
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T; await city(T, process.env.C || 'm26', 'Manchester'); await js(() => { app.setSpeed(0); app.hud.panel(null); }); const quit = () => js(() => { app.job?.quit?.(); document.querySelectorAll('.modal').forEach(m => m.shut?.()); }), n = process.env.N || 'p', only = process.env.O || 'olpc', run = (s) => js(s => { const j = app.job; const r = j.job.draw; for (let i = 0; i < s * 20; i++) { j.job.draw(.05); } }, s);
  if (only.includes('o')) { await js(() => app.play('loco')); await wait(700); await shot('mj_o0_' + n); await js(() => { app.job.job.key({ key: 'ArrowUp' }); app.job.job.key({ key: 'ArrowUp' }); }); await run(12); await wait(500); await shot('mj_o1_' + n); await quit(); await wait(200); }
  if (only.includes('l')) { await js(() => app.play('lock')); await wait(900); await shot('mj_l_' + n); await quit(); await wait(200); }
  if (only.includes('p')) { await js(() => app.play('piece')); await wait(700); await run(6); await wait(400); await shot('mj_p_' + n); await quit(); await wait(200); }
  if (only.includes('c')) { await js(() => app.play('card')); await wait(700); await shot('mj_c_' + n); await quit(); }
};
