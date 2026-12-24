// The questions of the 1950s, one after another. K keys
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, e = process.env; await city(T, e.C || 'a24', 'Los Angeles'); await js(() => { app.setSpeed(0); app.hud.panel(null); }); for (const k of (e.K || 'names,cells,red,siege,stop').split(',')) { await js(k => { app.G.S.cards = {}; app.G.ask(k); }, k); await wait(500); await shot('ask_' + k); await js(() => { for (let m; (m = document.querySelector('.modal'));) m.shut?.() ?? m.remove(); }); await wait(150); await js(() => { app.hud.panel(null); }); } };
