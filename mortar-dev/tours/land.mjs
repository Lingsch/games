// panels on a phone held sideways: C town, TB tabs of City, N name
import { city, panel } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, e = process.env; await city(T, e.C || 'v16', 'Town'); await js(() => { app.setSpeed(0); }); for (const t of (e.TB || 'bank').split(',')) { await panel(T, 'own', t); await wait(500); await shot('la_' + (e.N || '') + t); } await js(() => { app.hud.panel(null); app.select(app.G.S.b.find(b => b.k === 'home' && b.lv < 2 && b.done >= 1)); }); await wait(500); await shot('la_' + (e.N || '') + 'info'); };
