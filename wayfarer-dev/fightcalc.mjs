// Rough fight maths: a melee player of level L against each mob, with typical gear for that level.
const dir = process.argv[2]; const D = await import(dir + '/data.js'); const { ITEMS, MOBS, PEOPLES } = D;
const human = PEOPLES.human || Object.values(PEOPLES)[0];
const weapon = L => L < 4 ? 'w_sword_iron' : L < 9 ? 'w_sword_steel' : 'w_sword_silver';
const armor = L => L < 4 ? 14 : L < 9 ? 26 : L < 13 ? 36 : 44;   // total armour rating guess
function player(L) { const end = 40 + (L - 1) * 1.6, str = 40 + (L - 1) * 1.6; let hp = human.hp; for (let i = 1; i < L; i++) hp += 4 + Math.floor(end / 10); hp += end - 40;
  const sv = Math.min(100, 25 + (L - 1) * 5), w = ITEMS[weapon(L)]; const hit = (w?.dmg || 8) * (.55 + sv * .009) * (1 + (str - 40) * .006); return { hp, hit, dps: hit * 1.1, ar: armor(L), w: weapon(L) }; }
const rows = process.argv.slice(3);
for (const arg of rows) { const [mk, Ls] = arg.split('@'); const m = MOBS[mk]; if (!m) { console.log('no mob', mk); continue; } for (const L of Ls.split(',').map(Number)) { const p = player(L);
  const red = 1 - Math.min(.75, (m.lvl || 1) * .8 * .012); const ttk = m.hp / (p.dps * red);
  const mdps = (m.dmg / 1.95) * (1 - Math.min(.8, p.ar * .012)); const ttd = p.hp / mdps;
  console.log(`${mk.padEnd(14)} L${String(L).padEnd(3)} mob lvl ${String(m.lvl).padEnd(3)} hp ${String(m.hp).padEnd(5)} dmg ${String(m.dmg).padEnd(4)} | you hp ${p.hp | 0} hit ${p.hit.toFixed(1)} | kill in ${ttk.toFixed(1)}s, it kills you in ${ttd.toFixed(1)}s  ratio ${(ttd / ttk).toFixed(1)}`); } }
