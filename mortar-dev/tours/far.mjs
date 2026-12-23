import { city } from './lib.mjs';
export default async T => { const { shot, wait, js } = T; await city(T, 'mid'); await js(() => { app.view.zoom = 50; app.view.tx = app.view.ty = 28; }); await wait(1500); await shot('k4'); };
