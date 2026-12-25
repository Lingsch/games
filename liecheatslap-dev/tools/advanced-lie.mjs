// Hold a reserve while upgrading, then spend it in the last shops.
// Growth effects are more valuable with many tables left to play.
const multipliers = new Set([
  'old_magistrate','temple_dues','scroll_rack','balanced_heart','infamous',
  'two_faced','clean_record','wool_spinner','apep','barnstormer','old_reputation',
  'tall_stack','empty_net','one_voice','set','maat','last_cards','silo_king'
]);
const amulets = new Set([
  'plume1','plume2','scales1','scales2','scarab1','scarab2','loop1','loop2',
  'knot1','djed1','djed2','eye1','eye2','quilt','ear1','ear2','spurs'
]);
const tractor = id => ({
  g_catch:9, g_bait:8, g_whopper:6, g_lastword:2, g_twin:3, g_whole:4, g_bold:4,
  g_white:2, g_truth:4, g_half:3, g_proof:4, g_web:2, g_cuckoo:2, g_hayride:2
}[id] || 1);
const spell = id => ({
  s_purse:9, s_market:9, s_names:7, s_iron:6, s_shine:5, s_mouth:4, s_hearts:4, s_lapis:3, s_carnelian:3
}[id] || 0);

export function farmShop(run) {
  const s = run.s, tables = s.stats.tables, left = 24-tables, early = tables<14;
  function rate(j) {
    const n = j.state?.n || 0;
    const rating = {
      old_magistrate:20+28*n+3.8*left, practiced_liar:6+2.1*n+left*3.7, salted_wound:6+n*.44+left*4.6,
      fishing_cat:5+n*.44+left*3.5, street_argument:4+n*.44+left*1.6, temple_dues:8+21*n+left*1.3,
      apep:105, barnstormer:95, medjed:105, anubis:85, wool_spinner:84, silo_king:78, blue_ox:67, molly_mule:54,
      infamous:52, scroll_rack:64, close_enough:52, deep_sleeves:12, light_pack:9,
      mimic_ibis:58, old_echo:58, two_faced:24, clean_record:29+19*n, balanced_heart:23, empty_net:18,
      loose_count:17, loud_mouth:16, guard_goose:22, fresh_bread:15, cheap_perfume:24, throwing_sticks:22,
      loud_relative:23, silver_tongue:29, fine_print:36, kindling:14, small_talk:13,
      night_porter:early?44:4, fine_collector:early?41:4, buried_savings:early?36:4,
      crocodile_tears:early?22:4, gold_tooth:Math.max(12,Math.min(58,s.gold*.7)),
      stammer:8, choir_of_frogs:15, repeated_oath:12, old_witness:21, one_voice:17, short_memory:12,
      clay_seal:24, scapegoat:13, sworn_witness:22, lucky_horseshoe:13, sore_loser:14, truth_feather:10,
      limestone_block:11, stray_dog:10, bright_faience:9, lotus_pond:9, heart_scarab:9, digging_stick:9,
      nervous_laugh:17, odd_one_out:13, pair_of_oxen:9, bean_counter:9, name_dropper:15,
      hungry_goat:14, thin_excuse:12, cold_hands:17, candle_end:j.state?n*.26:20,
      crowd_pleaser:22, baited_hook:9, river_delta:19, first_impression:10, careful_count:8,
      overloaded_donkey:21, old_reputation:10, set:32, maat:37
    }[j.id] || 1;
    const finish = {ka:2,jeweled:41,gilded:18,painted:23}[j.finish] || 0;
    return (rating+finish) * (j.tablesLeft ? .65 : 1);
  }
  function order() {
    const rank = j => (multipliers.has(j.id) ? 1000 : 0) + rate(j);
    const sorted = [...s.jokers].sort((a,b)=>rank(a)-rank(b));
    const mimic = sorted.find(j=>j.id==='mimic_ibis'), echo = sorted.find(j=>j.id==='old_echo');
    const seq = sorted.filter(j=>!['mimic_ibis','old_echo'].includes(j.id));
    if (!seq.length) return;
    const high = seq.at(-1);
    if (echo && !multipliers.has(high.id)) seq.unshift(seq.pop());
    if (mimic) seq.splice(seq.indexOf(high),0,mimic);
    if (echo) seq.push(echo);
    seq.forEach((j,i)=>{ if (s.jokers[i]!==j) run.move(s.jokers.indexOf(j),i); });
  }
  function recruit(j,key,jar=false) {
    if (!j || j.sold || j.taken) return false;
    const weakest = s.jokers.filter(x=>x.finish!=='ka').sort((a,b)=>rate(a)-rate(b))[0];
    const full = run.jokerSpace()<=0 && j.finish!=='ka';
    const rating = rate(j), floor = jar ? 0 : s.jokers.length<2 ? 6 : tables<9 ? 14 : 8;
    if (rating<=floor || full && (!weakest || rating<rate(weakest)+3)) return false;
    if (!jar && s.gold-(j.price||0)<19 && tables<16 && s.jokers.length>=3 && rating<18) return false;
    if (full) return run.trade(key,s.jokers.indexOf(weakest)).ok;
    return (jar ? run.take(key) : run.buy(key)).ok;
  }
  const targets = c => s.cards.filter(x=>!x.up).slice(0,run.game.spells[c.id]?.targets?.max||0).map(x=>x.id);
  function choose() {
    const value = j => j.taken ? -1 : j.kind==='joker' ? rate(j) : j.kind==='god' ? tractor(j.id) : spell(j.id);
    while (s.phase==='jar') {
      const cards = s.jar.cards, scores = cards.map(value);
      const i = scores.indexOf(Math.max(...scores)), j = cards[i];
      const got = j.kind==='joker' ? recruit(j,i,true) : run.take(i,targets(j)).ok;
      if (!got) run.skip();
    }
  }
  function use() {
    for (let i=s.items.length-1; i>=0; i--) {
      const c = s.items[i];
      if (!c || run.definition(c.kind,c.id).table) continue;
      if (c.id==='s_purse' && s.gold<8 && tables<16) continue;
      if (c.id==='s_market' && s.jokers.length<3 && tables<12) continue;
      run.useItem(i,targets(c));
    }
  }
  function buy(c) {
    if (c.can && run.itemSpace()>0 && run.buy(c.key).ok) use();
  }
  use();
  const reserve = tables<6 ? 15 : tables<16 ? 25 : tables<21 ? 16 : 0;
  for (let q=0; q<6 && s.phase==='shop'; q++) {
    const shop = run.shop(), goods = shop.goods.filter(c=>!c.sold);
    for (const c of goods) if (c.kind==='spell' && spell(c.id)>=8) buy(c);
    for (const c of goods.filter(c=>c.kind==='joker').sort((a,b)=>rate(b)-rate(a))) recruit(c,c.key);
    use();
    for (const c of goods) if (c.kind==='god' && (tractor(c.id)>=7 ||
        s.gold>reserve+3 && tractor(c.id)>=4 || s.jokers.some(j=>j.id==='temple_dues'))) buy(c);
    for (const c of goods) if (c.kind==='spell' && spell(c.id)>=5 && s.gold>reserve+3) buy(c);
    const a = shop.amulet;
    if (a?.can && !a.sold && s.gold>=a.price+10 && amulets.has(a.id)) run.buy(a.key);
    for (const j of shop.jars) {
      if (j.sold || !j.can) continue;
      const cost = j.price + reserve;
      if (j.id.startsWith('joker') && s.gold>=j.price+Math.max(0,reserve-6)
          || j.id.startsWith('god') && s.gold>=cost || j.id.startsWith('spell') && s.gold>=cost+6) {
        if (run.buy(j.key).ok) { choose(); use(); }
      }
    }
    if (s.gold<reserve+run.rerollPrice() || q===5 || !run.reroll().ok) break;
  }
  order();
  run.leave();
}
