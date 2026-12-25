// Only limit cosmetic clicks. A fast score must never cover a slap, call or result.
const gaps = { deal:46, land:45, claim:54, tick:44, joker:72, xmult:94, combo:95, coin:68, burn:110, sample:125 };
const score = new Set(['tick','joker','combo','xmult']);

export function allowEffect(last, id, now) {
  if (now - (last[id] ?? -Infinity) < (gaps[id] ?? 26)) return false;
  if (score.has(id) && now - (last.score ?? -Infinity) < 34) return false;
  if (score.has(id)) last.score = now;
  last[id] = now;
  return true;
}

export function level(value) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) ** 1.6 : 0;
}

export function volume(param, value, now, initial = false) {
  if (initial) { param.value = value; return; }
  const start = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(start, now);
  param.linearRampToValueAtTime(value, now + .018);
}

// Safari can interrupt or deny resume until a touch. Retrying is safe on the
// next gesture. Never let a rejected audio operation affect gameplay.
export function contextAction(context, method) {
  try { context?.[method]?.()?.catch?.(() => {}); } catch {}
}

// The WaveShaper input is attenuated by four. Preserve normal levels exactly
// and soften peaks from overlapping scoring effects just below full scale.
export function peakCurve() {
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) {
    const x = i / 256 - 4;
    const over = Math.abs(x) - .72;
    curve[i] = over <= 0 ? x : Math.sign(x) * (.72 + .25 * Math.tanh(over * 4));
  }
  return curve;
}
