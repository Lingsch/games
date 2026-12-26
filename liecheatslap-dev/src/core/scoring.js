// Run saves carry their scoring revision. A table without one belongs to
// an earlier run or to a separately balanced trial, custom or classic game.
export const earned = s => s?.curve === 360;

// Only the level-one contributions change. Card ranks, paid levels,
// materials and character bonuses retain their full printed amounts.
const moves = {
  payday:[10,1], honest:[5,0], crook:[5,0], natural:[24,2], perfect:[12,1],
  rescue:[10,1], longshot:[12,1], flush:[8,1], drawdown:[8,1], twinscore:[8,1],
  bustline:[8,1], razor:[8,1], evening:[8,1], streak:[9,1], turnabout:[4,0],
};
const reads = {
  truth:[5,1], twin:[9,1], whole:[18,2,10,1], half:[10,1,8,1],
  white:[6,1], bold:[12,1], whopper:[20,2,8,1], catch:[5,1], bait:[10,2],
  web:[12,1], proof:[12,1], cuckoo:[6,1], hayride:[8,1], gatecrash:[14,1], lastword:[20,2],
};
export function moveValue(s,def,level=1,base=def,n=def.size) {
  let {chips,mult}=base;
  if (earned(s)) {
    if (s.game==='slap') mult=Math.ceil(mult/2);
    else {
      const v=(s.game==='lie'?reads:moves)[def.id];
      const extra=v?.length===4 ? Math.max(0,n-def.size) : 0;
      if (v) {
        chips=v[0]+(extra ? extra*v[2] : 0);
        mult=v[1]+(extra ? extra*v[3] : 0);
      }
    }
  }
  return {chips:chips+def.up[0]*(level-1),mult:mult+def.up[1]*(level-1)};
}

// Count all uses for scoring, records and achievements. Only the first
// uses per table, up to the gate number, accrue free practice XP.
export const practiceLimit = s => s.gate || 1;
export function practiceXP(s,key) {
  if (!earned(s)) return 1;
  const ticks=s.practiceXP ??= {};
  if ((ticks[key]||0)>=practiceLimit(s)) return 0;
  ticks[key]=(ticks[key]||0)+1;
  return 1;
}
