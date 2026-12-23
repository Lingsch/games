// Fourfold: upgrades for the main ability that any class can be offered.
export default `
* 4
D More Force | sig +dmg55 | foe
D Twice Over | sig +echo40 | foe
D Keen Aim | sig +crit30 +dmg15 | foe
D Spill Over | sig +splash60 | foe
D Wider Still | sig +r45 +dmg10 | foe
D Extra Target | sig +n1 +dmg15 | foe sum
D Leaping On | sig +chain2 +dmg10 | foe
D Bloodletting Edge | sig hit: bleed.5 t4 | foe sum
D Kindled | sig hit: burn.4 t4 | foe sum
D Envenomed | sig hit: poison.2 n2 | foe sum
D Blackened | sig hit: blight.35 t5 | foe sum
D And Again | on sig: hit1.4
D Better Company | sig +dmg60 | sum
D Fighting Spirit | sig add: buff self t6 +dmg35
D Counterblow | sig add: nova1.2 r2
D Killing Rhythm | on sig: buff self t5 +atk30
H Soothing | sig add: heal1.2 low
H Shielding | sig add: shield1.8 t6 self
H Slow Mending | sig add: hot.4 t6 low
H Thirsty | sig +leech30 | foe
H Bracing | sig add: buff self t6 +dr18
H Second Breath | +hp25; on sig: heal.8 self
H Stronger Medicine | sig +dmg30; +heal20 | heal
H Share the Care | sig +n1 +dmg10 | heal
H Longer Lasting | sig +t60 | heal
H Guard Up | sig add: shield1.2 t6 all
H Toughened | +hp30 +arm30; sig +dmg15
X Dragging | sig hit: slow35 t4
X Stunning | sig hit: stun.7
X Weakening | sig hit: weak22 t5
X Sundering | sig hit: sunder18 t6
X Marking | sig hit: mark15 t5
X Chilling | sig hit: chill2
X Dazzling | sig hit: blind35 t4
X Muffling | sig hit: silence3
X Hexing | sig hit: hex5
X Entangling | sig hit: root1.3
X Shocking | sig hit: shock4
X Drenching | sig hit: soak4
X Oily | sig hit: oil4
X Battering | sig hit: knock.8; sig +dmg15
X Frightening | sig hit: fear.9
X Mire Wave | sig add: nova0 r2.6, slow40 t4 | own
X Flash of Light | sig add: nova0 r2.6, blind40 t4 | own
X Thunderclap Finish | sig add: nova.5 r2.2, stun.6 | own
X Withering Word | sig add: nova0 r2.8, weak22 t5 | own
X Cold Snap | sig add: nova.4 frost r2.4, chill2 | own
`;
