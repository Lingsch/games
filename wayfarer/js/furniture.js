// Cottage furniture uses the original table frame for saved pickups. Older
// saves already use these coordinates. Floor placements remain room-relative.
export function relative(t, at, inverse=false) {
  const angle = t.turn*Math.PI/6, cs = Math.round(Math.cos(angle)), sn = Math.round(Math.sin(angle));
  const from = inverse ? t : t.home, to = inverse ? t.home : t;
  const x = at.x-from.x, z = at.z-from.z, s = inverse ? -sn : sn;
  return {...at,x:to.x+x*cs+z*s,z:to.z+z*cs-x*s,y:at.y+to.y-from.y,
    turn:(at.turn+(inverse ? -t.turn : t.turn)+12)%12};
}

export function tableSpot(c,at,live) {
  const {x,y,z,turn} = at;
  if (![x,y,z].every(Number.isFinite) || Math.abs(y)>.055 ||
      ![0,3,6,9].includes(turn)) return false;
  const hw = turn%6 ? .45 : .8, hd = turn%6 ? .8 : .45;
  if (Math.abs(x)+hw>2.6 || z-hd < -2 || z+hd>2 ||
      (z+hd>1.2 && Math.abs(x)-hw<.95)) return false;
  const overlaps = (p,r) => Math.hypot(Math.max(0,Math.abs(x-p.x)-hw),
    Math.max(0,Math.abs(z-p.z)-hd)) < r-.00001;
  for (const b of c.col.all) {
    if (b.off || b===c.table.collider) continue;
    if (b.r!=null ? overlaps(b,b.r) :
      Math.abs(x-b.x)<hw+Math.abs(b.c)*b.hw+Math.abs(b.s)*b.hd &&
      Math.abs(z-b.z)<hd+Math.abs(b.s)*b.hw+Math.abs(b.c)*b.hd) return false;
  }
  if (live && (live.some(e=>!e.gone && overlaps(e,(e.r||.36)+.06)) ||
      c.loose.some(o=>!o.gone && !o.onTable && overlaps(o,.17)))) return false;
  return true;
}

export function tablePose(c,at,commit) {
  const t = c.table, yaw = at.turn*Math.PI/6;
  t.mesh.position.set(at.x,at.y,at.z);
  t.mesh.rotation.y = yaw;
  const frame = {...at,home:t.home};
  for (const o of c.loose) {
    if (!o.onTable) continue;
    const p = relative(frame,o.onTable);
    o.mesh.position.set(p.x,p.y,p.z);
    o.mesh.rotation.y = o.ry+p.turn*Math.PI/6;
    if (commit) Object.assign(o,p);
  }
  if (!commit) return;
  Object.assign(t,{x:at.x,y:at.y,z:at.z,turn:at.turn});
  Object.assign(t.collider,{yaw,c:Math.cos(yaw),s:Math.sin(yaw),off:false});
  c.col.moveCollider(t.collider,t.x,t.z);
  Object.assign(c.tableSurface,{x:t.x,y:t.y+.82,z:t.z,hw:t.turn%6?.45:.8,hd:t.turn%6?.8:.45});
}
