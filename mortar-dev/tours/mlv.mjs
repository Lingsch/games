// Manchester's colored maps
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, n = process.env.N || 'p'; await city(T, process.env.C || 'm26', 'Manchester'); await js(() => { app.setSpeed(0); app.hud.panel(null); app.view.zoom = 15; });  for (const l of (process.env.L || 'smoke,power,pumps,haul,clean').split(',')) { await js(async l => { const m = await import('/mortar/js/ages/' + (window.UIF || 'mills') + '-ui.js'); m.lens(app, l); }, l); await wait(500); await shot('mv_' + l + '_' + n); } };
