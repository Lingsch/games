import { city } from './lib.mjs';
export default async T => {
  await city(T, 'ur14', 'Ur'); await T.js(() => { app.setSpeed(0); });
  await T.js(() => app.play('tablet')); await T.wait(900);
  // read the number asked for from the picture's own state is not possible, so press every line by trying values
  await T.js(() => { const j = app.job.job; window.fillText0 = CanvasRenderingContext2D.prototype.fillText; window.last = ''; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (/^\d+ [a-z]/.test(t)) window.last = t; return window.fillText0.call(this, t, ...a); }; });
  for (let r = 0; r < 5; r++) { await T.wait(350); await T.js(() => { const n = parseInt(window.last), j = app.job.job; for (let i = 0; i < Math.floor(n / 60); i++) j.key({ key: '6' }); for (let i = 0; i < Math.floor(n % 60 / 10); i++) j.key({ key: '0' }); for (let i = 0; i < n % 10; i++) j.key({ key: '1' }); }); } await T.wait(500); await T.shot('sk_t'); await T.js(() => app.job.quit()); await T.wait(300);
  await T.js(() => app.play('plough')); await T.wait(5200); await T.shot('sk_p'); await T.js(() => app.job.quit()); await T.wait(300);
  await T.js(() => { app.G.S.seal = { c: 0, m: [['bull', 1, 230, 230], ['palm', 1, 420, 220], ['man', 1, 560, 220], ['star', 0, 660, 90], ['moon', 0, 830, 90], ['goat', 1, 810, 270], ['', 0, 20, 415, 980, 415], ['', 0, 20, 25, 980, 25]] }; app.play('seal'); }); await T.wait(900); await T.shot('sk_s'); await T.js(() => { [...document.querySelectorAll('#job .ft button')].find(b => /Roll/.test(b.textContent)).click(); }); await T.wait(2300); await T.shot('sk_r'); await T.js(() => app.job.quit());
};
