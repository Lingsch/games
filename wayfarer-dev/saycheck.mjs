// node check for farsay.js: every land, every speaker, a battery of typed lines; nothing empty or unfilled
const J = process.argv[2] || '/home/claude/games/wayfarer/js';
const { landAt } = await import(J + '/farscript.js');
const F = await import(J + '/farsay.js');
const { placesOf } = await import(J + '/farlore.js');
const ASK = ['hello', 'how are you', 'who are you', 'what do you do', 'any news', 'is there work', 'what is out there', 'thanks', 'what is the weather like', 'tell me about {W}', 'why should I be careful of {W}', 'what happened at {W}', 'is it dangerous', 'what happened there', 'is that true?', 'why not?', 'who is {N}', 'tell me about {D}', 'what is {T}', 'tell me about the village', 'really?'];
let n = 0, bad = [], kinds = {}, lies = 0, refuses = 0, caught = 0, told = 0, warns = 0, distinct = new Set();
for (let s = 1; s <= 60; s++) for (const [gx, gy] of [[0, -1], [1, 0], [-1, 0], [0, 1], [2, -3]]) { const L = landAt(1000 + s * 7, gx, gy, 'middling'); if (L.makers) continue; const P = placesOf(L, L.homes || []), T = F.trickOf(L);
  if (T.liar === T.secret) bad.push('liar is secret ' + L.id);
  for (const i of [-1, 0, 1, 2, 3, 4]) { const who = i < 0 ? { i, name: 'R', trade: 'ruler' } : { i, name: L.folkNames[i].name, trade: L.folkNames[i].trade }; let mem = {};
    const lieP = P.find(p => p.key === T.lieKey), secP = P.find(p => p.key === T.secretKey);
    for (const q0 of ASK) { const W = (q0.includes('{W}') && i === T.liar) ? lieP : (q0.includes('{W}') && i === T.secret) ? secP : P.find(p => p.kind === 'wild');
      const q = q0.replace('{W}', W.name).replace('{N}', L.folkNames[(i + 2 + 5) % 5].name.split(' ')[0]).replace('{D}', L.dungeon.name).replace('{T}', L.town);
      const r = F.farReply(L, who, q, { mem, tk: {}, P }); n++; if (!r) { bad.push('null ' + q); continue; } kinds[r.kind] = (kinds[r.kind] || 0) + 1;
      let lines = r.lines || [];
      if (r.kind === 'press') { const p = P.find(x => x.key === r.key); const out = F.press(L, p, who, r.press, mem, true, {}); lines = out.lines; if (out.caught) caught++; if (out.told) told++; }
      if (r.kind === 'way') lines = ['(way)'];
      if (r.key) mem = { key: r.key, q: r.q, lie: r.lie, refuse: r.refuse }; if (r.lie) lies++; if (r.refuse) refuses++;
      if (r.kind === 'person' && F.WARN.some(w => lines.join(' ').includes(w.split('{N}')[1]?.slice(0, 15) || '###'))) warns++;
      const t = lines.join(' '); distinct.add(t);
      if (!t || /\{|undefined|null|NaN|\[object/.test(t)) bad.push(`${L.id} ${i} "${q}" -> ${t}`); } } }
console.log(JSON.stringify({ n, distinct: distinct.size, kinds, lies, refuses, caught, told, warns, bad: bad.slice(0, 8), nbad: bad.length, counts: F.SAY_COUNTS }));
