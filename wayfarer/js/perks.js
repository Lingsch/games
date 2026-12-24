// Wayfarer: perk trees (Build 13.5), Skyrim style, starting with the eleven schools of magic. Rank in a school still
// comes from the skill (a Journeyman spell needs 50); perks are chosen. You have two perk points to start and one more
// for every level. Each school's tree: five "rank" perks in a chain (spells of that rank cost half), and four others,
// each needing a skill level and the perk before it.
import { G, S, X, dayOf, esc } from './core.js';
import { SKILLS, SPELLS, EFFECTS } from './data.js';
import * as R from './rules.js';
import { V } from './vfx.js';

const RN = ['Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'];
// [id, name, need, req, words]
const SPECIAL = {
  blast: [['bl_fire', 'Kindled', 30, 'blast_1', 'Fire you throw does a third more harm.'], ['bl_frost', 'Rimed', 30, 'blast_1', 'Frost you throw does a third more harm.'], ['bl_storm', 'Charged', 30, 'blast_1', 'Storm you throw does a third more harm.'], ['bl_over', 'Overcharge', 70, 'blast_3', 'Any spell charges fully in half the time.']],
  touch: [['to_power', 'Heavy Hands', 30, 'touch_1', 'Touch spells do a third more harm.'], ['to_stag', 'Jolting Touch', 50, 'to_power', 'Every touch spell staggers.'], ['to_grip', 'Deep Cold', 50, 'touch_2', 'Frost grips count once more toward freezing.'], ['to_burn', 'Searing Hands', 60, 'to_power', 'Burning and poison from your touch are twice as strong.']],
  shaping: [['sa_wide', 'Wide Shaping', 30, 'shaping_1', 'Spells that work around you reach a third further.'], ['sa_bulwark', 'Bulwark', 40, 'shaping_1', 'Your wards, resistances and stone skin are half again as strong.'], ['sa_after', 'Aftershock', 60, 'sa_wide', 'Spells around you do a third more harm.'], ['sa_quake', 'Faultline', 70, 'sa_after', 'Shaken ground knocks foes down longer.']],
  druid: [['dr_green', 'Green Hands', 25, 'druid_0', 'Your healing and regrowth are half again as strong.'], ['dr_roots', 'Deep Roots', 40, 'druid_1', 'Slows and holds last half again as long.'], ['dr_wrath', 'Nature\'s Wrath', 50, 'druid_2', 'Thorn, sting and spore do a third more harm.'], ['dr_wild', 'Wild Bond', 60, 'dr_roots', 'Beasts half again as strong still answer your calming and commands.']],
  necro: [['ne_chill', 'Grave Chill', 30, 'necro_1', 'Shadow you cast does a third more harm.'], ['ne_bone', 'Ossuary Skin', 40, 'necro_1', 'Your bone armour and shadow wards are half again as strong.'], ['ne_curse', 'Lingering Curse', 50, 'necro_2', 'Weakness, sundering and drained strength from your spells are half again as strong.'], ['ne_reap', 'Reaper', 70, 'ne_chill', 'Spells that take life cost a quarter less.']],
  lamp: [['la_sun', 'Sun\'s Wrath', 30, 'lamp_1', 'Holy light does two fifths more harm.'], ['la_mend', 'Mender', 30, 'lamp_0', 'Your healing is half again as strong.'], ['la_ward', 'Strong Wards', 50, 'lamp_2', 'Your wards hold half again as much.'], ['la_avoid', 'The Four Remember', 75, 'la_mend', 'Once a day, when you would fall, the Four mend you.']],
  illusion: [['il_gaze', 'Hypnotic Gaze', 30, 'illusion_1', 'Calm and charm work on people and beasts half again as strong.'], ['il_terror', 'Aspect of Terror', 40, 'illusion_1', 'Fear works on stronger foes and lasts longer.'], ['il_rage', 'Rage', 50, 'illusion_2', 'Frenzy works on stronger foes and lasts longer.'], ['il_master', 'Master of the Mind', 80, 'il_gaze', 'Your illusions work on almost anyone.']],
  binding: [['bi_long', 'Lasting Binding', 30, 'binding_1', 'Bound weapons last twice as long.'], ['bi_lock', 'Key of Light', 40, 'binding_1', 'Open spells work on locks two grades harder.'], ['bi_hold', 'Long Hold', 50, 'binding_2', 'Holds last half again as long.'], ['bi_fight', 'Bound in Battle', 70, 'bi_long', 'Bound weapons never fade while you fight.']],
  alter: [['al_mage', 'Mage Armour', 30, 'alter_1', 'With no armour on, your flesh spells are twice as strong.'], ['al_stab', 'Stability', 50, 'alter_2', 'Alteration lasts half again as long.'], ['al_resist', 'Magic Resistance', 40, 'alter_1', 'You resist a sixth of all magic, always.'], ['al_atro', 'Atronach', 80, 'al_resist', 'A sixth of any spell that strikes you becomes your mana.']],
  conj: [['co_summon', 'Summoner', 25, 'conj_0', 'Things you call stay twice as long.'], ['co_bond', 'Strong Bond', 40, 'co_summon', 'Things you call are a quarter stronger.'], ['co_ban', 'Banisher', 50, 'conj_2', 'Banishing and commanding are half again as strong.'], ['co_host', 'Lord of the Host', 80, 'co_bond', 'Raise the Host raises two more.']],
  reck: [['re_long', 'Long Division', 50, 'reck_2', 'Halve takes three parts in five.'], ['re_memory', 'Good Memory', 75, 'reck_3', 'Correction goes back twelve seconds.'], ['re_interest', 'No Interest', 30, 'reck_1', 'Only half of what you have carried over is wanted back.'], ['re_page', 'A Clean Page', 90, 're_memory', 'Strike Out works on anything that has half of its health left, or less.']],
  myst: [['my_detect', 'Far Sight', 25, 'myst_0', 'Detection reaches twice as far.'], ['my_way', 'Wayfinder', 30, 'myst_1', 'Mark, Return and Intervention cost half.'], ['my_turn', 'Spell Turning', 50, 'myst_2', 'A tenth of any spell that strikes you goes back to its caster, always.'], ['my_absorb', 'Spell Eater', 50, 'myst_2', 'A tenth of any spell that strikes you becomes your mana, always.']],
};
export const TREES = {};
for (const k of Object.keys(SPECIAL)) { const nm = SKILLS[k]?.n || k; TREES[k] = [];
  for (let t = 0; t < 5; t++) TREES[k].push({ id: `${k}_${t}`, n: `${RN[t]} ${nm}`, need: t * 25, req: t ? `${k}_${t - 1}` : null, d: `${RN[t]} ${nm} spells cost half the mana.` });
  for (const [id, n, need, req, d] of SPECIAL[k]) TREES[k].push({ id, n, need, req, d }); }
const PERK = {}; for (const [k, l] of Object.entries(TREES)) for (const q of l) PERK[q.id] = { ...q, sk: k };
X.perkTrees = TREES; X.perkDef = PERK;

const taken = () => S.perks || (S.perks = []);
export const hasTree = id => !!S.perks?.includes(id);
export const perkPts = () => Math.max(0, 1 + (S.lvl || 1) + (S.perkBonus || 0) - taken().length);
X.hasTree = hasTree; X.perkPts = perkPts;
export const canTake = id => { const q = PERK[id]; return !!q && !hasTree(id) && perkPts() > 0 && R.sk(q.sk) >= q.need && (!q.str || R.at('str') >= q.str) && (!q.req || hasTree(q.req)); };
export function takePerk(id) { if (!canTake(id)) return false; taken().push(id); X.toast?.(`Perk: ${PERK[id].n}`, 'perk'); X.sfx?.('quest'); return true; }
X.takePerk = takePerk;

// ---------- what they do ----------
X.costK = sp => { let k = 1; if (sp.tier >= 0 && sp.tier <= 4 && hasTree(`${sp.sch}_${sp.tier}`)) k *= .5; if (hasTree('ne_reap') && sp.leech) k *= .75; if (hasTree('my_way') && ['mark', 'return', 'intervene'].includes(sp.kind)) k *= .5; return k; };
const DMG_EL = { fire: 'bl_fire', frost: 'bl_frost', storm: 'bl_storm' };
const GOODSELF = ['armor', 'ward', 'resFire', 'resFrost', 'resStorm', 'resShadow', 'resMagic'];
X.modSpell = (sp0, o) => {
  let sp = o.k && o.k !== 1 ? X.chargedSpell?.(sp0, o) || sp0 : sp0; const s = sp.sch; if (!S.perks?.length) return sp;
  sp = { ...sp, fx: sp.fx ? sp.fx.map(f => f.slice()) : sp.fx }; let dk = 1;
  if (s === 'blast' && DMG_EL[sp.el] && hasTree(DMG_EL[sp.el])) dk *= 1.33;
  if (s === 'touch' && hasTree('to_power')) dk *= 1.33; if (s === 'touch' && hasTree('to_stag') && !sp.stag) sp.stag = .6; if (s === 'touch' && hasTree('to_grip') && sp.grip) sp.grip += 1;
  if (s === 'touch' && hasTree('to_burn') && sp.fx) for (const f of sp.fx) if (f[0] === 'burn' || f[0] === 'poison') f[1] *= 2;
  if (s === 'shaping' && sp.kind === 'area') { if (hasTree('sa_wide')) sp.area *= 1.33; if (hasTree('sa_after')) dk *= 1.33; if (hasTree('sa_quake') && sp.quake) sp.quake += .8; }
  if (s === 'shaping' && hasTree('sa_wide') && sp.kind === 'mass') sp.area *= 1.33;
  if (s === 'druid' && hasTree('dr_wrath') && sp.el === 'nature') dk *= 1.33; if (s === 'necro' && hasTree('ne_chill') && sp.el === 'shadow') dk *= 1.33; if (s === 'lamp' && hasTree('la_sun') && sp.el === 'holy') dk *= 1.4;
  if (s === 'conj' && hasTree('co_ban') && (sp.only === 'conjured' || sp.kind === 'command' || sp.kind === 'dispel')) { dk *= 1.5; sp.capK = (sp.capK || 1) * 1.5; }
  if (sp.dmg) sp.dmg *= dk;
  const noArmour = () => { const a = R.armorKinds(); return !a.heavy && !a.light; };
  if (sp.fx) for (const f of sp.fx) {
    if ((f[0] === 'heal' || f[0] === 'regen') && ((s === 'druid' && hasTree('dr_green')) || (s === 'lamp' && hasTree('la_mend')))) f[1] *= 1.5;
    if (f[0] === 'ward' && s === 'lamp' && hasTree('la_ward')) f[1] *= 1.5;
    if (GOODSELF.includes(f[0]) && f[1] > 0 && ((s === 'shaping' && hasTree('sa_bulwark')) || (s === 'necro' && hasTree('ne_bone')))) f[1] *= 1.5;
    if (f[0] === 'armor' && f[1] > 0 && s === 'alter' && hasTree('al_mage') && noArmour()) f[1] *= 2;
    if ((f[0] === 'slow' || f[0] === 'hold') && s === 'druid' && hasTree('dr_roots')) f[2] *= 1.5; if (f[0] === 'hold' && s === 'binding' && hasTree('bi_hold')) f[2] *= 1.5;
    if ((f[0] === 'weak' || f[0] === 'sunder' || f[0] === 'drainSt' || (f[0] === 'armor' && f[1] < 0)) && s === 'necro' && hasTree('ne_curse')) f[1] *= 1.5;
    if (f[0] === 'fear' && hasTree('il_terror')) f[2] *= 1.3; if (f[0] === 'frenzy' && hasTree('il_rage')) f[2] *= 1.3;
    if (f[0].startsWith('det') && hasTree('my_detect')) f[1] *= 2;
    if (s === 'alter' && hasTree('al_stab') && f[2]) f[2] *= 1.5; }
  if (s === 'illusion' || s === 'druid') { const ids = (sp.fx || []).map(f => f[0]); let ck = 1; if (hasTree('il_gaze') && s === 'illusion' && (ids.includes('calm') || ids.includes('charm'))) ck *= 1.5; if (hasTree('il_terror') && ids.includes('fear')) ck *= 1.5; if (hasTree('il_rage') && ids.includes('frenzy')) ck *= 1.5; if (hasTree('il_master') && s === 'illusion') ck *= 3; if (hasTree('dr_wild') && s === 'druid' && sp.only === 'beast') ck *= 1.5; sp.capK = (sp.capK || 1) * ck; }
  if (s === 'conj' && (hasTree('co_bond') || hasTree('co_summon') || hasTree('co_host'))) { if (sp.dur && hasTree('co_summon')) sp.dur *= 2; if (hasTree('co_bond')) sp.lvlK = (sp.lvlK || 1) * 1.25; if (sp.kind === 'host' && hasTree('co_host')) sp.count = (sp.count || 3) + 2; }
  if (s === 'binding' && sp.bound && hasTree('bi_long')) sp.dur *= 2; if (s === 'binding' && sp.kind === 'unlock' && hasTree('bi_lock')) sp.lvl += 2;
  return sp;
};
X.chTime = () => hasTree('bl_over') ? .7 : 1.4;
X.perkFx = id => id === 'resMagic' ? (hasTree('al_resist') ? 16 : 0) : id === 'absorb' ? (hasTree('al_atro') ? 16 : 0) + (hasTree('my_absorb') ? 10 : 0) : id === 'reflect' ? (hasTree('my_turn') ? 10 : 0) : 0;
// the Four remember: once a day, at the edge of falling
const hudWas = X.hud;
X.hud = dt => { hudWas?.(dt); const p = G.player; if (!p || p.dead || G.paused || !hasTree('la_avoid')) return; if (p.hp > 0 && p.hp < R.maxHp() * .1 && S.avoidDay !== dayOf()) { S.avoidDay = dayOf(); p.hp = Math.min(R.maxHp(), p.hp + 250); V.heal(p.x, p.y, p.z, [1, 1, .75]); X.toast?.('The Four remember you.', 'perk'); X.sfx?.('heal'); } };

// ---------- the tree, in the Skills panel ----------
X.perkHtml = k => { const l = TREES[k]; if (!l) return null; const pts = perkPts();
  return `<p style="margin:6px 0 4px"><b>Perks</b> <span class="dim">· ${pts} ${pts === 1 ? 'point' : 'points'} to spend · one more each level</span></p>` + l.map(q => { const has = hasTree(q.id), ok = canTake(q.id), why = has ? '' : R.sk(k) < q.need ? `needs ${q.need}` : q.str && R.at('str') < q.str ? `needs Strength ${q.str}` : q.req && !hasTree(q.req) ? `needs ${PERK[q.req].n}` : !pts ? 'no points' : '';
    return `<p style="margin:3px 0;${has || ok ? '' : 'opacity:.55'}">${has ? '<b style="color:var(--acc)">✓</b> ' : ''}<b>${esc(q.n)}</b> <span class="dim">(${q.str ? `Strength ${q.str}` : q.need})</span> · ${esc(q.d)} ${ok ? `<button data-a="perk" data-id="${q.id}" style="font-size:12px;padding:2px 10px;min-height:0;margin-left:4px">Take</button>` : why ? `<span class="dim" style="font-size:12px">${why}</span>` : ''}</p>`; }).join(''); };

// ---------- Build 14.1: a tree for every skill ----------
// Outside magic, each skill's four old perks (at 25, 50, 75 and 100) become a chain you choose to take, and two more
// perks branch off it. Effects of the new ones: dmg (that weapon hits harder), pdmg (power attacks with it), ar (armour
// of a kind, or the shield), xp (the skill rises faster), price (buying and selling), st / hp / mp (more of it),
// carry, speed, and fx (a standing effect such as resisting poison or seeing in the dark).
const MORE = {
  blade: [['bl2_hand', 'Bladesman', 15, null, 'Swords and knives hit a fifth harder.', { dmg: .2 }], ['bl2_cut', 'Cutthroat', 60, 'blade_p2', 'Power attacks with a blade hit a third harder.', { pdmg: .33 }]],
  axe: [['ax_hand', 'Axeman', 15, null, 'Axes hit a fifth harder.', { dmg: .2 }], ['ax_split', 'Limb-splitter', 60, 'axe_p2', 'Power attacks with an axe hit a third harder.', { pdmg: .33 }]],
  mace: [['ma_hand', 'Maceman', 15, null, 'Maces and hammers hit a fifth harder.', { dmg: .2 }], ['ma_skull', 'Skullcracker', 60, 'mace_p2', 'Power attacks with a mace hit a third harder.', { pdmg: .33 }]],
  spear: [['sp_hand', 'Spearman', 15, null, 'Spears and staves hit a fifth harder.', { dmg: .2 }], ['sp_long', 'Long Thrust', 60, 'spear_p2', 'Power thrusts hit a third harder.', { pdmg: .33 }]],
  archery: [['ar_hand', 'Bowman', 15, null, 'Arrows hit a fifth harder.', { dmg: .2 }], ['ar_eye', 'Deadeye', 60, 'archery_p2', 'A full draw hits a third harder.', { pdmg: .33 }]],
  block: [['bk_wall', 'Shield Wall', 20, null, 'Your shield turns a quarter more.', { ar: 'shield', k: .25 }], ['bk_stance', 'Steady Stance', 60, 'block_p2', 'A fifth more stamina.', { st: 20 }]],
  heavy: [['hv_jug', 'Juggernaut', 20, null, 'Heavy armour turns a fifth more.', { ar: 'heavy', k: .2 }], ['hv_fit', 'Well Fitted', 60, 'heavy_p2', 'Heavy armour turns a quarter more again.', { ar: 'heavy', k: .25 }]],
  light: [['lt_agile', 'Agile Defender', 20, null, 'Light armour turns a fifth more.', { ar: 'light', k: .2 }], ['lt_wind', 'Wind Walker', 60, 'light_p2', 'You move a twentieth faster.', { speed: .05 }]],
  smith: [['sm_quick', 'Forge Hand', 10, null, 'Smithing rises a quarter faster.', { xp: .25 }], ['sm_trade', 'Smith\'s Eye', 40, 'smith_p1', 'Better prices with anyone.', { price: .04 }]],
  leather: [['lw_quick', 'Tanner\'s Hand', 10, null, 'Leatherwork rises a quarter faster.', { xp: .25 }], ['lw_tough', 'Tough Hide', 40, 'leather_p1', 'Light armour turns a tenth more.', { ar: 'light', k: .1 }]],
  alchemy: [['al2_quick', 'Herbalist', 10, null, 'Alchemy rises a quarter faster.', { xp: .25 }], ['al2_res', 'Strong Stomach', 40, 'alchemy_p1', 'You resist poison by a quarter.', { fx: ['resPoison', 25] }]],
  cooking: [['co2_quick', 'Camp Cook', 10, null, 'Cooking rises a quarter faster.', { xp: .25 }], ['co2_hearty', 'Hearty', 40, 'cooking_p1', 'A tenth more health.', { hp: 10 }]],
  rune: [['ru_quick', 'Rune Reader', 10, null, 'Runecraft rises a quarter faster.', { xp: .25 }], ['ru_mana', 'Deep Well', 40, 'rune_p1', 'Ten more mana.', { mp: 10 }]],
  sneak: [['sn_quick', 'Shadow\'s Pupil', 10, null, 'Sneak rises a quarter faster.', { xp: .25 }], ['sn_eye', 'Night Sight', 40, 'sneak_p1', 'You see in the dark.', { fx: ['nightEye', 1] }]],
  lock: [['lk_quick', 'Tinker', 10, null, 'Lockpicking rises a quarter faster.', { xp: .25 }], ['lk_fence', 'Fence', 40, 'lock_p1', 'Better prices with anyone.', { price: .04 }]],
  pick: [['pp_quick', 'Light Fingers', 10, null, 'Pickpocket rises a quarter faster.', { xp: .25 }], ['pp_fence', 'Knows a Buyer', 40, 'pick_p1', 'Better prices with anyone.', { price: .04 }]],
  speech: [['sp2_hag', 'Haggler', 15, null, 'Better prices with anyone.', { price: .08 }], ['sp2_quick', 'Silver Tongue', 40, 'speech_p1', 'Speech rises a quarter faster.', { xp: .25 }]],
  athletics: [['at_wind', 'Long Wind', 15, null, 'A quarter more stamina.', { st: 25 }], ['at_mule', 'Pack Mule', 40, 'athletics_p1', 'Carry forty more.', { carry: 40 }]],
  acrobatics: [['ac_quick', 'Tumbler', 10, null, 'Acrobatics rises a quarter faster.', { xp: .25 }], ['ac_fleet', 'Fleet', 40, 'acrobatics_p1', 'You move a twentieth faster.', { speed: .05 }]],
  forage: [['fo_quick', 'Green Thumb', 10, null, 'Foraging rises a quarter faster.', { xp: .25 }], ['fo_stomach', 'Forager\'s Gut', 40, 'forage_p1', 'You resist poison by a quarter.', { fx: ['resPoison', 25] }]],
};
const EFF = {};
export function addSkillTree(k) { const s = SKILLS[k]; if (!s || TREES[k] || s.g === 'Magic') return; TREES[k] = [];
  (s.perks || []).forEach((t, i) => TREES[k].push({ id: `${k}_p${i + 1}`, n: `${RN[i + 1]} ${s.n}`, need: (i + 1) * 25, req: i ? `${k}_p${i}` : null, d: t }));
  for (const [id, n, need, req, d, e] of MORE[k] || []) { TREES[k].push({ id, n, need, req, d }); EFF[id] = { ...e, sk: k }; }
  for (const q of TREES[k]) PERK[q.id] = { ...q, sk: k }; }
X.addSkillTree = addSkillTree;
for (const k of Object.keys(SKILLS)) addSkillTree(k);
X.perkGate = (k, rank) => SKILLS[k]?.g === 'Magic' ? (S.skills[k]?.v || 0) >= rank * 25 : hasTree(`${k}_p${rank}`);
X.perkEff = (id, e) => { EFF[id] = e; };      // later builds add their own
const on = () => (S.perks || []).filter(id => EFF[id]).map(id => EFF[id]);
X.treeDmg = (skill, power) => { let k = 1; for (const e of on()) if (e.sk === skill) { if (e.dmg) k += e.dmg; if (e.pdmg && power) k += e.pdmg; } return k; };
X.treeAr = () => { const a = R.armorKinds(); let k = 1; for (const e of on()) if (e.ar && (e.ar === 'shield' ? !!S.eq.shield : a[e.ar] > 0)) k += e.k * (e.ar === 'shield' ? .35 : 1); return k; };
X.xpK = k => { let m = 1; for (const e of on()) if (e.xp && e.sk === k) m += e.xp; return m; };
{ const p0 = X.priceK; X.priceK = (n, d) => (p0?.(n, d) || 0) + on().reduce((s, e) => s + (e.price || 0), 0); }
const moveWas = X.moveK; X.moveK = p => (moveWas ? moveWas(p) : 1) * (1 + on().reduce((s, e) => s + (e.speed || 0), 0));
const pfxTree = X.perkFx; X.perkFx = id => { let v = pfxTree ? pfxTree(id) : 0; for (const e of on()) { if (e.fx?.[0] === id) v += e.fx[1]; if (id === 'fortSt' && e.st) v += e.st; if (id === 'fortHp' && e.hp) v += e.hp; if (id === 'fortMp' && e.mp) v += e.mp; if (id === 'feather' && e.carry) v += e.carry; } return v; };
