// Use the public swap preview and the fallback of swapping away the next hit.
export function playDeal(t, deck) {
  const v = t.view();
  if (v.phase === 'result') return t.next();
  if (v.phase !== 'play') return false;
  const slow = ['colt','penny','hardscrabble'].includes(deck);
  const short = ['high','stamp','even'].includes(deck);
  const can = v.canSwap && v.heat + v.cost < v.maxHeat;
  const best = can ? Math.max(0,...v.preview.filter(n=>n<=21)) : 0;
  const swap = () => t.swap(v.preview.indexOf(best));
  if (v.total > 21) return best ? swap() : t.stand();
  if (v.total === 21) return t.stand();
  if (best === 21) return swap();
  if (can && v.canHit) {
    const add = v.sleeve.up === 'basalt' ? 0 : Math.min(10,v.sleeve.rank);
    const sum = v.total + add;
    const fallback = sum>21 && v.soft ? sum-10 : add===1 && sum<=11 ? sum+10 : sum;
    if (fallback===21 || fallback===20 && best<20 || fallback===19 && v.total<18 && best<19) return t.hit();
  }
  const danger = v.dealerTotal >= 7;
  const stop = slow ? 18 : short || danger ? 17 : [2,3].includes(v.dealerTotal) ? 13 : 12;
  if (best>=20 && best>v.total || best===19 && v.total<=17 || best===18 && v.total<=16 && danger) return swap();
  const save = can && v.sleeve.rank<=6 && v.total<=16;
  return v.canHit && (v.total<stop || v.soft && v.total<=17 || save) ? t.hit() : t.stand();
}

const power = {
  spurs:4, lasso:3, saddle:2, colt:4, denim:9, snake:7, baron:12, tinroof:10,
  outlaw:10, timetable:10, night:9, beacon:9, twins:9, clutch:7, forty:14, posterboy:11,
  stage:9, blackboard:8, stock:9, dust:6, wagon:7, twenty:3, talltimber:6, sundown:12,
  fuse:6, whiskey:6, grace:20, dandy:4, goldrush:17, midnight:14, raven:14, reed:13,
  mesa:7, maverick:8, grizzly:10, marigold:8, echo:9, ember:4, spurline:7, fort:6,
  sawmill:6, signal:5, ice:6, ticket:5, tin:7, awakening:6, handbill:6, shackles:5,
  tailor:6, dynamite:7, border:7, soup:4, windmill:7, awning:4, wrench:4, bluff:1,
  press:5, tonic:1, carpenter:1, brand:1, auction:7, forge:1
};
const poster = id => ({wanted_payday:7,wanted_honest:4,wanted_crook:3,wanted_perfect:2,wanted_turnabout:2}[id] || 1);
const rate = j => (power[j.id] || 2) + (j.finish==='jeweled' ? 10 : j.finish ? 6 : 0) - (j.tablesLeft ? 4 : 0);
const bestFirst = (a,b) => rate(b) - rate(a);

function recruit(run,j,i=null) {
  if ((run.jokerSpace() || j.finish==='ka') && rate(j)>0) return i===null ? run.buy(j.key) : run.take(i);
  if (run.jokerSpace()) return {};
  const row = run.s.jokers.map(a=>a.finish==='ka' ? 100 : rate(a));
  const weak = row.indexOf(Math.min(...row));
  return rate(j)>row[weak] ? run.trade(i ?? j.key,weak) : {};
}

export function frontierShop(run) {
  const s = run.s;
  const market = run.shop(), a = market.amulet;
  const buyPosters = () => {
    for (const p of run.shop().goods) {
      if (p.kind==='god' && poster(p.id)>=3 && run.buy(p.key).ok) run.useItem(0);
    }
  };
  if (a && !a.sold && ['flask1','pocketwatch','chalk','eye1','eye2','loop1','loop2','scales1','scales2'].includes(a.id)) {
    run.buy(a.key);
  }
  for (const j of market.goods.filter(g=>g.kind==='joker').sort(bestFirst)) {
    if (s.jokers.length<3 || rate(j)>=5 || s.gold>22) recruit(run,j);
  }
  buyPosters();
  for (const j of market.jars) {
    const joker = j.id.startsWith('joker');
    const wanted = joker && (s.jokers.length<3 || s.gold>24 || s.gate>=7)
      || j.id.startsWith('god') && (s.gold>24 || s.amulets.includes('eye1') || s.gate>=7);
    if (!wanted || !run.buy(j.key).ok) continue;
    while (s.phase==='jar') {
      const choices = run.jar().cards;
      const values = choices.map(z=>z.taken ? -100 : z.kind==='joker' ? rate(z) : poster(z.id));
      const i = values.indexOf(Math.max(...values));
      const result = joker ? recruit(run,choices[i],i) : run.take(i);
      if (!result.ok) run.skip();
    }
  }
  const reserve = s.gate===8 ? 9 : s.gate>=7 ? 22 : 36;
  for (let n=0; n<4 && s.gold>reserve; n++) {
    if (!run.reroll().ok) break;
    for (const j of run.shop().goods) if (j.kind==='joker' && !j.sold) recruit(run,j);
    buyPosters();
  }
  if (s.jokers.length>1) {
    const best = s.jokers.filter(j=>!['twins','echo'].includes(j.id)).sort(bestFirst)[0];
    if (best) run.move(s.jokers.indexOf(best),0);
    if (s.jokers[0].id==='echo') run.move(0,s.jokers.length-1);
    const twins = s.jokers.findIndex(j=>j.id==='twins');
    if (twins>=0) run.move(twins,0);
  }
  run.leave();
}
