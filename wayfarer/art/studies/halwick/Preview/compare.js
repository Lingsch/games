// This helper runs only on an isolated QA save. Approach the real interaction
// target, then use a test unlock for the locked interiors after checking the lock.
async (key) => {
  const { G, S, Gm, X } = wf;
  const b = B[key], p = G.player, base = G.cell;
  const door = base.objs.find(o => o.kind === 'door' && o.to === 'in_' + key);
  const slot = [...X.artTest.SLOTS].find(a => a.key === 'front/' + key);
  const result = { key, file:slot.cur, solids:slot.solids.length, blocks:[] };
  for (let d = 5; d >= 0; d -= .125) {
    const pt = {x:b.door.x+Math.sin(b.yaw)*d, z:b.door.z+Math.cos(b.yaw)*d};
    const test = {...pt};
    base.col.resolve(test,.4);
    if (Math.hypot(test.x-pt.x,test.z-pt.z)>.015) result.blocks.push(d);
  }
  const all=[...X.artTest.SLOTS].filter(a=>a.parent && a.inst).flatMap(a=>a.solids);
  result.before=[];
  for(const c of all)c.off=true;
  for (let d=5;d>=0;d-=.125){
    const pt={x:b.door.x+Math.sin(b.yaw)*d,z:b.door.z+Math.cos(b.yaw)*d},test={...pt};
    base.col.resolve(test,.4);
    if(Math.hypot(test.x-pt.x,test.z-pt.z)>.015)result.before.push(d);
  }
  for(const c of all)c.off=false;
  result.routes=[];
  for(let dx=-5;dx<=5;dx+=.25) {
    let clear=true;
    for(let i=0;i<=80;i++){
      const d=5*i/80,x=dx*Math.max(0,(d-1)/4),sn=Math.sin(b.yaw),cs=Math.cos(b.yaw);
      const pt={x:b.door.x+sn*d+cs*x,z:b.door.z+cs*d-sn*x},test={...pt};
      base.col.resolve(test,.4);
      if(Math.hypot(test.x-pt.x,test.z-pt.z)>.015){clear=false;break}
    }
    if(clear)result.routes.push(dx);
  }
  p.x = b.door.x; p.z = b.door.z; p.y = base.hgt(p.x,p.z);
  p.yaw = b.yaw + Math.PI; G.camYaw=b.yaw; wf.step(3);
  result.focus = G.focus?.ob?.to || G.focus?.ent?.key || G.focus?.ob?.kind;
  result.locked = !!Gm.lockState(door);
  result.visible = !!(slot.inst && slot.parent?.inst && !b.mesh.visible && slot.solids.every(c=>!c.off));
  if (result.focus !== door.to) return result;
  S.world.unlocked[door.lockId] = true;
  Gm.interact();
  result.inside = G.cell.id;
  if (G.cell !== base) {
    wf.step(3);
    const back = G.cell.objs.find(o => o.kind === 'door' && o.to === 'vale');
    if (back) { G.focus={ob:back}; Gm.interact(); }
    result.back = G.cell.id;
    if (G.cell !== base) Gm.enterCell('vale',b.door);
    X.artSync();
    result.recovered = slot.cur===result.file && !!slot.inst;
  }
  return result;
}
