// Wayfarer: the Wind-Reed. Quiet Tam's people bring the marsh mist in with it, and send it out again. Look the way you
// want the wind to go and blow: it comes round over a few breaths and stays that way until somebody blows again. The
// boat, the glider, the kites, the grass, the ribbons and the leaves all go with it.
import { G, S, X, WIND, angDiff, rnd } from './core.js';
import { setWind } from './world.js';
import { V } from './vfx.js';

export const HOME = Math.atan2(.809, .588);      // the Vale's own wind, toward the south-east
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const windDir = (yaw = WIND.yaw) => { const b = Math.atan2(Math.sin(yaw), -Math.cos(yaw)); return DIRS[((Math.round(b / (Math.PI / 4)) % 8) + 8) % 8]; };      // compass word for where it blows to
let turning = false;
X.windReed = () => {
  const c = G.cell; X.sfx?.('reed');
  if (!c?.outdoor) { X.toast?.('A thin note. There is no wind in here to turn.'); return true; }
  const to = G.camYaw + Math.PI;      // where you are looking
  S.world.windYaw = Math.atan2(Math.sin(to), Math.cos(to)); turning = true; S.stats.winds = (S.stats.winds || 0) + 1;
  X.toast?.(`The reed gives one long note. The wind comes round, and blows toward the ${windDir(S.world.windYaw)}.`);
  return true;
};
function tick(dt) {
  if (!S.world) return; const want = S.world.windYaw ?? HOME, d = angDiff(WIND.yaw, want);
  if (Math.abs(d) < .002) { turning = false; if (WIND.yaw !== want) setWind(want); return; }
  if (!turning) { setWind(want); return; }      // a load or a new journey: no ceremony
  setWind(WIND.yaw + d * Math.min(1, dt * 1.4));
  const p = G.player; if (p && G.cell?.outdoor && Math.random() < dt * 16) V.leaf?.(p.x + rnd(-3, 3), p.y + rnd(.5, 2.5), p.z + rnd(-3, 3), [.62, .86, .44]);
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.windTest = { state: () => ({ yaw: +WIND.yaw.toFixed(3), x: +WIND.x.toFixed(3), z: +WIND.z.toFixed(3), want: S.world?.windYaw ?? null, turning, dir: windDir() }) };
