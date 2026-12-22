// Fourfold: the last pick. Each finished build takes one of these endings; the words name the build's own signature ability.
// $K is the build's kind of damage. A branch can add endings of its own.
export const CAPS = {
  // more of what you do
  echo: 'sig +echo45 +dmg20', might: '+dmg45 +crit10', swift: '+atk45; on nth5: cool1.5', reap: 'on kill 30%: reset; sig +dmg25', blast: 'on kill: burst1.6 $K r1.5', slay: '+v.boss60 +v.elite60; on boss: buff self t20 +dmg40', exec: '+v.low80; sig hit: execute12', open: 'flag surecrit; +critx60', many: 'sig +n2; base +n1', wide: 'sig +r50 +dmg25; +area25',
  leap: 'sig +chain3; base +chain1', splat: 'base +splash60; sig +splash50', free: 'sig +free35 +dmg20', quick: 'sig -cd45', glass: '+dmg90 -hp35', blood: '+dmg60 +atk20; on attack: hurt1.2', still: 'flag stillness; +critx40 +dmg20', twin: 'flag twin55', grow: 'on kill: grow x80 +dmg1; +dmg15', years: 'per wave x40: +dmg3; +hp15', lone: 'if alone: +dmg80 +hp40', pack: 'per ally x6: +dmg12 +atk4',
  prey: '+v.any55; sig hit: mark15 t5', pure: 'flag noresist; +dmg20', prism: 'flag kindall; +dmg30', fuse: 'flag twocombo; on combo: gain15, cool1', far: '+rng45; per far x8: +dmg8', sight: 'flag allmap; +dmg5', dawn: 'if first15: +dmg80 +atk40; flag firstfree', dusk: 'if late: +dmg70 +hp40', brink: 'if last: +dmg110 +atk30', crit: '+crit25 +critx50; on crit cd1: gain8', storming: 'per cast x15: +dmg5 +cdr2',
  // staying up
  undy: 'flag undying; +hp35 +dr10', regen: '+regen3 +hp40', thorn: '+thorns120; flag thornsaoe', wall: '+arm80 +ward60 +block2', leech: '+leech18 +dmg20', vital: 'flag hpdmg4; +hp45', plate: 'flag armdmg3; +arm60', aegis: 'sig add: shield4 t8 self; if shield: +dmg35', twice: 'flag nodie; if hp<40: +dmg60 +dr20', ghost: 'flag ghost; on down: nova4 $K r2.5', dodge: '+dodge30; on dodge: hit1.6 $K',
  // for the others
  war: 'aura3.5: +dmg22 +crit5', haste: 'aura3.5: +atk22 +cdr12', guard: 'aura3.5: +dr14 +arm25 +ward25', mend: 'sig add: heal2.5 all', ward: 'sig add: shield2.5 t6 all', flag: 'sig add: banner t8 r3 +dmg25 +atk15', raise: 'on allydown cd20: revive60; +hp25', keep: 'on end: mend2; +dmg30', gold: '+gold60; on kill 10%: gold4', rally: 'on sig: rally25 all; +cdr15', mimic: 'flag copycat25; aura3: +cdr15', bind: 'flag soulbind40; +arm40 +ward40', bless: 'sig add: buff all t6 +dmg30 +crit10', cleanse: 'sig add: cleanse all, hot.8 t5 all',
  // against them
  stun: 'sig hit: stun1.1; +v.stun40', mire: 'wither3: +slow30 +weak20', frail: 'wither3: +frail25', fear: 'sig hit: fear1.2; +v.fear50', knock: 'sig hit: knock1.5; sig +dmg30', hush: 'base add: dispel; sig hit: silence4, sunder25 t6', root: 'sig hit: root2; +v.root45', hex: 'sig hit: hex6; on kill: spread hex r2.5', doom: 'sig hit: doom3 t4', mark: 'base add: mark12 t3; aura3: +v.mark20', blind: 'sig hit: blind50 t4; +v.blind40', brittle: 'sig hit: brittle5, sunder20 t5', oil: 'sig hit: oil5; on kill: zone.5 fire r1.3 t4', soak: 'sig hit: soak5; on nth3: hit1 storm',
  pull: 'sig hit: pull1, root1; sig +dmg25', rain: 'sig add: rain.7 $K n8 r2', bomb: 'sig add: trap2.4 $K r1.3',
  // another kind of harm
  fire: 'sig kind:fire +dmg15; sig hit: burn.6 t4', frost: 'sig kind:frost +dmg15; sig hit: chill2', storm: 'sig kind:storm +chain2; sig hit: shock4', venom: 'sig kind:poison +dmg10; sig hit: poison.25 n3', holy: 'sig kind:holy +dmg15; on sig: heal1.5 low', dark: 'sig kind:shadow +dmg15; sig hit: blight.5 t6', arc: 'sig kind:arcane +dmg20; +pen25', bleed: 'sig hit: bleed.6 t5; +v.bleed35',
  // company
  champ: 'every22: sum1.4 $C t20; +sum30', horde: 'on wave: sum $M n4; +sum20', breed: 'on kill 20%: sum $M t12; +sum25', host: 'flag permasum; +sum45',
};
export const CHAMP = { fighter: ['knight', 'soldier'], rogue: ['clone', 'shade'], mage: ['golem', 'mote'], healer: ['angel', 'spirit'] };
