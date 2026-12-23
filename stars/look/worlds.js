// Stars Beneath: what each world looks like. For the sky, three times of day, each: [overhead, half way up, at the horizon, sunlight,
// shade, haze]; then how far one can see, what hangs up there, and what the ground is made of (ground.js, SLOT):
// picture, metres it covers, tint, how much of the land's own colour it takes, how much its bright parts shine.
export const WORLDS = {
  // Dustfall: a dry amber moon under a ringed giant
  moon: { day: ['#26506e', '#b98c6c', '#f4d4a6', [1.10, 1.00, .84], [.62, .55, .62], '#e4c096'], dusk: ['#1c2450', '#c8603e', '#ffb468', [1.12, .74, .48], [.52, .40, .54], '#d8926a'], night: ['#070a20', '#1a2248', '#4a4468', [.58, .62, .92], [.25, .26, .42], '#2e2c4c'],
    see: [70, 330], stars: [.18, .6, 1], bodies: [{ az: -2.6, el: .40, r: .30, a: '#e2b884', b: '#a86844', kind: 'gas', ring: [1.35, 2.15, .24], tilt: .42 }, { az: .9, el: .72, r: .045, a: '#b8b4c4', b: '#7a7688', kind: 'rock' }], cloud: ['#f0d8b8', .25, .62], mist: [.10, 2, 8, .012],
    ground: { base: ['regolith', 7], patch: ['redearth', 6, '#e0b088', .55], track: ['dirt', 5, '#c8a888', .45], floor: ['slabs', 5, '#d8c4a8', .30], rock: ['rock', 7, '#e6c6a4', .55] }, air: 'dust' },
  // Sunder: salt, glass and two suns
  sunder: { day: ['#2f86c8', '#a8dcee', '#fff0cc', [1.14, 1.08, .92], [.62, .64, .76], '#f0e6c8'], dusk: ['#3a3a86', '#ee8a64', '#ffd08a', [1.14, .80, .56], [.54, .44, .60], '#eab890'], night: ['#0a1840', '#1e3a70', '#4a6a94', [.54, .66, .96], [.24, .30, .48], '#2c4a72'],
    see: [80, 360], stars: [0, .4, 1], sun2: [.24, .012], bodies: [{ az: 2.2, el: .34, r: .10, a: '#f2d8c0', b: '#c89a90', kind: 'rock' }], cloud: ['#ffffff', .35, .60], mist: [.08, 2, 8, .012],
    ground: { base: ['sand', 5], patch: ['salt', 7, '#fff8ea', .35, .2], track: ['dirt', 5, '#d8c0a0', .5], floor: ['slabs', 5, '#d8d0c0', .25], rock: ['rock', 8, '#e2b48c', .5] }, air: 'glitter' },
  // Cairn: the cold border
  fort: { day: ['#3a7cc0', '#a8cee8', '#eaf6ff', [1.04, 1.04, 1.02], [.56, .64, .84], '#d6e8f6'], dusk: ['#2c3474', '#b87aa8', '#ffc4a8', [1.06, .80, .72], [.48, .46, .68], '#c8b0c8'], night: ['#050e2c', '#123058', '#2c5a7c', [.52, .68, .98], [.22, .30, .50], '#1e3e60'],
    see: [60, 270], stars: [0, .4, 1], neb: ['#1a8a6a', '#4a3ac0', [0, .25, .85]], bodies: [{ az: 1.1, el: .46, r: .085, a: '#dce8f4', b: '#9ab0c8', kind: 'rock' }], cloud: ['#f6faff', .75, .50], mist: [.28, 1, 9, .016],
    ground: { base: ['snow', 9, '#ffffff', .85], patch: ['ice', 8, '#d8f0ff', .30, .55], track: ['dirt', 5, '#c8d0d8', .45], floor: ['slabs', 5, '#aab4c0', .2], rock: ['rock', 8, '#a8b8c8', .35] }, air: 'snow' },
  // Aurelis: the bright heart of the Republic
  city: { day: ['#1f78dc', '#7ec6f6', '#e2f4ff', [1.09, 1.04, .94], [.58, .62, .80], '#cfe6fa'], dusk: ['#383c90', '#f08a6a', '#ffd08a', [1.12, .80, .58], [.52, .44, .64], '#eab49a'], night: ['#081640', '#1a3672', '#3a5a9a', [.52, .64, .96], [.24, .29, .50], '#283f7a'],
    see: [110, 430], stars: [0, .3, .9], bodies: [{ az: -1.2, el: .62, r: .075, a: '#eef0f8', b: '#b0b8d0', kind: 'rock' }, { az: -.7, el: .42, r: .035, a: '#f4dcc8', b: '#d0a890', kind: 'rock' }], cloud: ['#ffffff', .8, .54], mist: [0, 0, 5, .01],
    ground: { base: ['marble', 5, '#ffffff', .75], patch: ['grass', 4, '#e8ffd8', .85], track: ['plaza', 6, '#f0ead8', .25], floor: ['tomb', 6, '#f4eedd', .25], rock: ['rock', 7, '#d8d4c8', .4] }, air: 'pollen' },
  // Cinder: the Empire's furnace
  cinder: { day: ['#2c1420', '#8e3426', '#ff9a4c', [1.12, .80, .60], [.52, .36, .44], '#b85c40'], dusk: ['#1c0c1c', '#7c2420', '#ff7a34', [1.12, .62, .42], [.44, .28, .40], '#9c4430'], night: ['#0c0612', '#34101c', '#94301e', [.74, .46, .54], [.30, .20, .32], '#4c1c22'],
    see: [55, 260], stars: [.05, .1, .35], bodies: [{ az: .5, el: .36, r: .15, a: '#1c0c0c', b: '#ff5a24', kind: 'burnt', halo: 5 }], cloud: ['#5a2c2c', .9, .44], mist: [.30, 2, 7, .018], glow: 1.15,
    ground: { base: ['slag', 8, '#ffffff', .70, .95], patch: ['molten', 9, '#ff8a3a', 0, 1.5], track: ['hexes', 5, '#b8a8a8', .35], floor: ['tomb', 6, '#a89ca0', .3], rock: ['rock', 7, '#8c7476', .45] }, air: 'ember' },
  // Hollow: dug out, and poisoned for it
  hollow: { day: ['#5a6a38', '#a8a660', '#ece29a', [1.06, 1.02, .78], [.56, .58, .54], '#c2bc78'], dusk: ['#3a3a34', '#a8743a', '#ecb45c', [1.08, .82, .50], [.48, .44, .46], '#ac8c54'], night: ['#0c140e', '#26361e', '#566434', [.56, .70, .62], [.24, .30, .30], '#303e26'],
    see: [50, 240], stars: [0, .15, .5], bodies: [{ az: 2.4, el: .30, r: .13, a: '#c8b870', b: '#8a7a40', kind: 'gas' }], cloud: ['#c8c080', .85, .46], mist: [.34, 1, 8, .018],
    ground: { base: ['redearth', 6, '#ffffff', .8], patch: ['molten', 8, '#8cff5a', 0, .9], track: ['works', 5, '#8c887c', .3], floor: ['deck', 5, '#a89c80', .35, .2], rock: ['rock', 6, '#b0a486', .5] }, air: 'spore' },
  // the Becalmed: a fleet's graveyard, and what has started to grow on it
  grave: { day: ['#04040c', '#120e28', '#2c3a54', [.86, .92, 1.06], [.38, .36, .56], '#1c2036'], dusk: ['#04040c', '#160e2c', '#34304e', [.84, .80, 1.0], [.34, .32, .54], '#1e1a36'], night: ['#020208', '#0e0a22', '#22304a', [.60, .72, .96], [.28, .28, .48], '#161a2e'],
    see: [70, 330], stars: [1, 1, 1], neb: ['#2a6a9a', '#8a3ab0', [.75, .85, 1]], bodies: [{ az: -.6, el: .5, r: .20, a: '#0a0a14', b: '#8a6aff', kind: 'burnt', halo: 4 }, { az: 1.9, el: .22, r: .06, a: '#5a6a8a', b: '#2e3a54', kind: 'rock' }], mist: [.26, 2, 6, .018], glow: 1.2,
    ground: { base: ['hull', 9, '#ffffff', .85, .8], patch: ['moss', 5, '#b8f0e8', .25, 1.1], track: ['deck', 6, '#8c8a9c', .3, .6], floor: ['deck', 6, '#9c98b0', .25, .8], rock: ['hull', 7, '#8a84a4', .5, .6] }, air: 'mote' },
  // Lanthorn: the war world. Its four fronts each have a sky and a ground (front6.js, FRONTS)
  front: { day: ['#4a5868', '#a09488', '#d8c0a0', [1.04, .96, .86], [.54, .52, .60], '#b4a898'], dusk: ['#2c2c44', '#a8583c', '#ec9c5c', [1.10, .74, .50], [.48, .40, .52], '#a87858'], night: ['#080c1c', '#1e2438', '#46424e', [.54, .60, .82], [.25, .26, .38], '#2a2a3a'],
    see: [55, 260], stars: [0, .2, .7], bodies: [{ az: 0, el: .55, r: .16, a: '#141018', b: '#c8a0ff', kind: 'burnt', halo: 6 }], cloud: ['#8c8078', .85, .46], mist: [.22, 2, 8, .016],
    ground: { base: ['ash', 6, '#ffffff', .85], patch: ['litter', 6, '#a8a090', .6], track: ['dirt', 5, '#a89c90', .5], floor: ['slabs', 5, '#b0aaa0', .30], rock: ['rock', 7, '#a89e94', .5] }, air: 'ash' },
  // inside: ships, stations, holds and vaults
  ship: { inside: 1, day: ['#05070f', '#05070f', '#05070f', [1.02, 1.02, 1.04], [.62, .66, .80], '#0c1222'], see: [40, 170], stars: [1, 1, 1], neb: ['#1c4a8a', '#6a3a9a', [.7, .7, .7]], lit: .52, ground: { base: ['deck', 5, '#7c848e', .4, .8], patch: ['circuit', 5, '#a8c8d8', .4, .7], track: ['deck', 5, '#7c848e', .4, .8], floor: ['deck', 5, '#7c848e', .3, .8], rock: ['hull', 5, '#ffffff', .6, .5] } },
  cave: { inside: 1, day: ['#0a0a12', '#0a0a12', '#0a0a12', [.92, .90, .96], [.46, .46, .62], '#12121c'], see: [10, 78], stars: [0, 0, 0], lit: .40, ground: { base: ['works', 5, '#ffffff', .8, .5], patch: ['circuit', 5, '#8ad8ff', .3, .8], track: ['works', 5, '#ffffff', .6], floor: ['slabs', 5, '#ffffff', .6], rock: ['rock', 6, '#ffffff', .8] } },
  space: { day: ['#02030a', '#070c1e', '#0e1630', [1.12, 1.04, .92], [.40, .44, .62], '#05070f'], see: [700, 2600], stars: [1, 1, 1], neb: ['#1c4a8a', '#6a3a9a', [.8, .8, .8]] },
};
export const SPACE_NEB = { moon: ['#8a4a2a', '#4a2a6a'], sunder: ['#2a6a8a', '#8a6a3a'], fort: ['#1c5a9a', '#2a8a8a'], city: ['#2a4aa8', '#7a4a9a'], cinder: ['#9a2a1c', '#5a1c4a'], hollow: ['#5a6a1c', '#2a4a3a'], front: ['#6a4a8a', '#8a3a3a'], grave: ['#2a7a8a', '#6a2ab0'] };
// what drifts in the air: colour, how many a second, size, which way, how long, whether it shines, how high it starts
export const AIR = { dust: { col: [.92, .74, .52], rate: 9, size: .13, vel: [1.8, .05, .5], life: 5 }, glitter: { col: [1, 1, .92], rate: 6, size: .10, vel: [1, .1, .3], life: 5, glow: 1, low: 3 }, snow: { col: [1, 1, 1], rate: 46, size: .11, vel: [1.5, -1.7, .5], life: 6 }, pollen: { col: [1, .96, .72], rate: 5, size: .10, vel: [.4, .15, .2], life: 6, glow: 1, low: 4 }, ember: { col: [1, .46, .14], rate: 14, size: .15, vel: [.3, 1.1, .1], life: 4, glow: 1, low: 5 },
  spore: { col: [.72, .95, .36], rate: 9, size: .14, vel: [.4, .12, .2], life: 6, glow: 1, low: 5 }, mote: { col: [.36, .98, .90], rate: 9, size: .17, vel: [0, .16, 0], life: 6, glow: 1, low: 6 }, ash: { col: [.52, .49, .46], rate: 15, size: .14, vel: [.9, -.5, .2], life: 6 }, petal: { col: [1, .62, .86], rate: 9, size: .15, vel: [.7, -.35, .3], life: 7 }, sun: { col: [1, .92, .62], rate: 12, size: .13, vel: [0, .35, 0], life: 5, glow: 1, low: 8 }, night: { col: [.62, .50, 1], rate: 9, size: .16, vel: [0, .2, 0], life: 6, glow: 1, low: 7 } };
