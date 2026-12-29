// Local frame intervals only. Never save player locations or send measurements.
import { G, S, X } from './core.js';

const names = ['Town', 'Combat', 'Other play', 'Paused menus'];
const samples = names.map(() => new Float64Array(600));
const totals = names.map(() => 0);
let start = null, previous = null, lastMode = -1, nextCheck = 0, populated = false;
let current = null, settings = '', lastCell = null;

export function readyAt(ms) { start ??= ms; }
export function suspendTiming() { previous = null; nextCheck = 0; }
export function clearTiming() { totals.fill(0); suspendTiming(); }
export function frameTiming(now) {
  if (document.hidden || !G.player || G.titleCam || G.creator || G.cut || G.player.dead) {
    suspendTiming();
    return;
  }
  const opts = S.opts || {};
  const modeKey = G.quality + (opts.fps30 ? 4 : 0) + (opts.art === false ? 8 : 0)
    + ((opts.shadows ?? !X.shadeLow) ? 16 : 0) + (opts.newPeople === false ? 32 : 0);
  const canvas = G.renderer?.domElement;
  if (current !== G.player || modeKey !== settings || canvas?.width !== width || canvas?.height !== height) {
    clearTiming();
    current = G.player;
    settings = modeKey;
    width = canvas?.width;
    height = canvas?.height;
  }
  if (lastCell !== G.cell) { lastCell = G.cell; suspendTiming(); }
  if (now >= nextCheck && !G.paused) {
    nextCheck = now + 500;
    let count = 0;
    for (const e of G.ents) {
      if (!e.npc || e.gone || e.dead || e.far) continue;
      if ((e.x-current.x)**2 + (e.z-current.z)**2 <= 625 && ++count >= 3) break;
    }
    populated = count >= 3;
  }
  const mode = G.paused ? 3 : G.combatT > 0 || G.threat ? 1 : populated ? 0 : 2;
  // A menu with a cached backdrop polls input without drawing. Its samples
  // measure response cadence, not rendered frames. Exclude mode transitions.
  if (previous !== null && mode === lastMode && now > previous) {
    const buf = samples[mode];
    buf[totals[mode]++ % buf.length] = now - previous;
  }
  previous = now;
  lastMode = mode;
}
let width, height;
export function timings() {
  return samples.map((buf,i) => {
    const n = Math.min(buf.length, totals[i]);
    const sorted = buf.slice(0,n).sort();
    return {name:names[i], n, median:sorted[Math.ceil(n*.5)-1], p95:sorted[Math.ceil(n*.95)-1]};
  });
}
export function timingBody() {
  const opts = S.opts || {};
  const art = X.artTest?.stats?.();
  const fmt = n => n == null ? '·' : n.toFixed(1);
  const rows = timings().map(({name,n,median,p95}) =>
    `<div class="row"><span class="n">${name}<small>${n} samples</small></span>
    <b>${n ? fmt(median)+' / '+fmt(p95)+' ms' : 'No samples'}</b></div>`).join('');
  return `<p>Title ready in ${start == null ? '…' : (start/1000).toFixed(2)+' s'} · ${width || 0} × ${height || 0} · ${['Low','Medium','High'][G.quality] || 'Auto'} · ${opts.fps30 ? 30 : 60} setting</p>
    <p class="dim">Detailed art ${opts.art === false ? 'off' : 'on'} · ${art?.shown || 0} scenery models · ${art?.loading || 0} loading · ${(window.wfArtErrors || []).length} reported art errors</p>
    <h4>Median / 95th percentile</h4><div class="rows">${rows}</div>
    <p class="dim">Lower is smoother. For 60 frames a second, aim for 16.7 ms. For 30, aim for 33.3 ms. The second figure shows how long slower frames take.</p>
    <p class="dim">Town counts three or more living townsfolk within 25 m. Paused menus measure how often controls are checked while the picture can stay still. The latest 600 intervals per row stay on this device only until you reload or change character, resolution or graphics quality.</p>`;
}
