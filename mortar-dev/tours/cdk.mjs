// Moorish Spain's jobs at whatever size: O=t turns, w weigh, i tiles, g glide
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T; await city(T, process.env.C || 'k14', 'Cordoba'); await js(() => { app.setSpeed(0); app.hud.panel(null); }); const quit = () => js(() => { app.job?.quit?.(); document.querySelectorAll('.modal').forEach(m => m.shut?.()); }), n = process.env.N || 'p', only = process.env.O || 'twig';
  if (only.includes('t')) { await js(() => app.play('turns')); await wait(900); await shot('ck_t_' + n); await quit(); await wait(200); }
  if (only.includes('w')) { await js(() => app.play('weigh')); await wait(1300); await shot('ck_w0_' + n); const at = await js(() => { const c = document.querySelector('#job canvas'); return [c.clientWidth, c.clientHeight]; }); void at; await js(() => { const j = app.job.job, W = app.job.W, H = app.job.H; for (let y = H * .2; y < H * .8; y += 12) { j.down(W * .3, y); } }); await wait(900); await shot('ck_w1_' + n); await quit(); await wait(200); }
  if (only.includes('i')) { await js(() => app.play('tiles')); await wait(700); await shot('ck_i_' + n); await quit(); await wait(200); }
  if (only.includes('g')) { await js(() => app.play('glide')); await wait(500); await js(() => app.job.job.down(10, 10)); await wait(2600); await shot('ck_g_' + n); await quit(); }
};
