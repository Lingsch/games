// Build 16: models for the wider world (levels 41-45): the moth-winged Lanternfolk of the Night Market, the steppe
// giants and the beasts they herd, salamanders out of the Ember Isles' fire, and the scenery of all five lands:
// Corrandel's streetlamps, eternal flames, market stalls, giants' stones and the great lenses of the Observatory.
import { addKinds } from './render.js';
import { build, P, T, Box, Cyl, Sph, Cone, Cap, Tor, Oct, Ico, Dod } from './models.js';
import { GEO } from './kit9.js';
const O = [0, 0, 0], STILL = [0, 0, 0, 0], PI = Math.PI;
const WALK = [.6, .4, 1.6, .15], CRAWL = [.9, 0, 0, .3];

// a Lanternfolk: a moth-winged person, tall and thin, with a lantern of kept light at the belt
const mothfolk = (wing = '#6a5a7a', body = '#3a3044', glow = '#ffd27a') => build([
  P(T(Cap(.2, .8, 3, 7), 0, 1.45, 0), 0, O, body), P(T(Sph(.24, 8, 6), 0, 2.1, 0, 0, 0, 0, .9, 1.1, .9), 5, [0, 1.9, 0], body),
  ...[1, -1].map(s => P(T(Sph(.09, 6, 5), .11 * s, 2.14, .17), 5, [0, 1.9, 0], glow, 2)),
  ...[1, -1].map(s => P(T(Cyl(.015, .01, .5, 3), .1 * s, 2.45, .1, -.5, 0, .5 * s), 5, [0, 1.9, 0], '#8a7a6a')),          // feathery feelers
  ...[1, -1].map(s => P(T(Box(1.1, 1.3, .03), .62 * s, 1.75, -.22, .1, .35 * s, -.2 * s), 0, O, wing)),
  ...[1, -1].map(s => P(T(Sph(.16, 5, 4), .7 * s, 1.95, -.2, 0, .35 * s, 0, 1, 1, .2), 0, O, glow, 1.2)),                  // eye-spots on the wings
  ...[1, -1].map((s, i) => P(T(Cyl(.06, .05, .9, 5), .27 * s, 1.35, 0), 3 + i, [.27 * s, 1.8, 0], body)),
  ...[1, -1].map((s, i) => P(T(Cyl(.07, .05, .95, 5), .11 * s, .5), 1 + i, [.11 * s, .95, 0], body)),
  P(T(Cyl(.09, .09, .2, 6), .2, 1.0, .18), 0, O, glow, 2.4),
]);
// a steppe giant: four times the height of a person, broad, with a herder's crook
const giant = (skin = '#a8846a', coat = '#5a4a32', hair = '#d8cca8') => build([
  P(T(Cap(1.1, 2.6, 3, 9), 0, 5.4, 0), 0, O, coat), P(T(Cyl(1.25, 1.35, 1.4, 9), 0, 3.6), 0, O, '#4a3a26'),
  P(T(Sph(.95, 10, 8), 0, 8.1, .1), 5, [0, 7.4, 0], skin), P(T(Sph(1, 9, 6), 0, 8.4, -.25, 0, 0, 0, 1.05, .9, 1), 5, [0, 7.4, 0], hair),
  P(T(Cone(.5, 1.6, 6), 0, 7.2, .7, -2.7), 5, [0, 7.4, 0], hair),                                                             // a long beard
  ...[1, -1].map(s => P(T(Sph(.12, 5, 4), .35 * s, 8.25, .85), 5, [0, 7.4, 0], '#2a2018')),
  ...[1, -1].map((s, i) => P(T(Cyl(.38, .3, 3.6, 7), 1.55 * s, 5.3, 0, 0, 0, .1 * s), 3 + i, [1.5 * s, 7, 0], coat)),
  ...[1, -1].map((s, i) => P(T(Sph(.42, 6, 5), 1.7 * s, 3.4, 0), 3 + i, [1.5 * s, 7, 0], skin)),
  ...[1, -1].map((s, i) => P(T(Cyl(.48, .4, 3.4, 7), .58 * s, 1.7), 1 + i, [.58 * s, 3.4, 0], '#3a2e20')),
  P(T(Cyl(.12, .12, 9, 5), -1.8, 4.6, .4), 4, [-1.5, 7, 0], '#6a5232'), P(T(Tor(.6, .12, 4, 10, PI), -1.8, 9.1, .4, 0, 0, PI / 2), 4, [-1.5, 7, 0], '#6a5232'),
]);
// a hill-beast: a woolly thing the size of a barn, with grass and stones on its back
const hillbeast = (wool = '#7a6a4a', grass = '#6a8a3a') => build([
  P(T(Sph(3, 12, 9), 0, 4.2, 0, 0, 0, 0, 1, .8, 1.4), 0, O, wool), P(T(Sph(2.6, 10, 6), 0, 6, -.2, 0, 0, 0, 1, .4, 1.3), 0, O, grass),
  ...[[1, 1.4], [-1.2, -.8], [.4, -2]].map(([x, z]) => P(T(Dod(.5), x, 6.9, z), 0, O, '#8a8a7a')),
  P(T(Sph(1.3, 10, 8), 0, 4, 4, 0, 0, 0, 1, .9, 1.1), 5, [0, 4.2, 3], '#5a4a32'),
  ...[1, -1].map(s => P(T(Tor(.7, .2, 5, 10, PI * 1.2), 1.2 * s, 4.9, 4, 0, PI / 2, 0), 5, [0, 4.2, 3], '#d8ccb0')),            // horns
  ...[1, -1].map(s => P(T(Sph(.14, 5, 4), .55 * s, 4.4, 5.05), 5, [0, 4.2, 3], '#1a1410')),
  ...[[1.6, 2.4], [-1.6, 2.4], [1.6, -2.4], [-1.6, -2.4]].map(([x, z], i) => P(T(Cyl(.6, .5, 2.6, 7), x, 1.3, z), i < 2 ? 1 + i : 2 - i + 1, [x, 2.6, z], '#4a3a26')),
]);
// a salamander: a fire-lizard as long as a cart, glowing in the cracks of its skin
const salamander = (skin = '#3a1e14', glow = '#ff7a2a') => build([
  ...[0, 1, 2, 3].map(k => P(T(Sph(.55 - k * .08, 8, 6), 0, .55, -k * .8, 0, 0, 0, 1, .7, 1.3), k < 2 ? 0 : 1 + (k % 2), [0, .55, -k * .8], skin)),
  ...[0, 1, 2].map(k => P(T(Box(.06, .05, .6), 0, .92 - k * .06, -k * .8), 0, O, glow, 2)),
  P(T(Sph(.45, 8, 6), 0, .6, .75, 0, 0, 0, 1, .7, 1.4), 5, [0, .6, .5], skin), P(T(Box(.5, .05, .4), 0, .48, 1.2), 7, [0, .55, .9], glow, 2.2),
  ...[1, -1].map(s => P(T(Sph(.08, 5, 4), .22 * s, .78, 1.05), 5, [0, .6, .5], '#ffd04a', 2.4)),
  ...[[.5, .4], [-.5, .4], [.5, -1.4], [-.5, -1.4]].map(([x, z], i) => P(T(Cyl(.1, .08, .55, 5), x, .28, z, 0, 0, .6 * Math.sign(x)), i < 2 ? 1 + i : 2 - i + 1, [x * .6, .5, z], skin)),
  P(T(Cone(.18, 1.6, 5), 0, .5, -3.6, -PI / 2), 0, O, glow, 1.4),
]);
// a streetlamp of Corrandel: lit, and put out by the Dimmed
const streetlamp = lit => build([
  P(T(Cyl(.12, .16, 4.2, 6), 0, 2.1), 0, O, '#2a2a30'), P(T(Cyl(.3, .4, .3, 6), 0, .15), 0, O, '#2a2a30'), P(T(Box(.7, .08, .08), .3, 4.1, 0), 0, O, '#2a2a30'),
  P(T(Cyl(.24, .32, .6, 6), .6, 3.75), 0, O, lit ? '#ffd27a' : '#3a3a40', lit ? 2.6 : 0), P(T(Cone(.36, .3, 6), .6, 4.2), 0, O, '#2a2a30'),
]);
// an eternal flame of the Ember Isles, in its stone bowl: burning, or smothered
const flame = lit => build([
  P(T(Cyl(1.1, .7, .8, 9), 0, 1.1), 0, O, '#3a2a26'), P(T(Cyl(.4, .6, .8, 7), 0, .4), 0, O, '#2a1e1a'),
  ...(lit ? [P(T(Cone(.7, 1.8, 7), 0, 2.4), 0, O, '#ff8a2a', 2.6), P(T(Cone(.4, 1.3, 6), .2, 2.6, .1), 0, O, '#ffd04a', 3)] : [P(T(Cyl(.9, .9, .1, 9), 0, 1.52), 0, O, '#1a1414')]),
]);
// a great lens of the Observatory, on its brass stand: pointed at the moon, or turned away
const lens = turned => build([
  P(T(Cyl(1, 1.4, .8, 8), 0, .4), 0, O, '#6a5a3a'), P(T(Cyl(.2, .2, 4, 6), 0, 2.6), 0, O, '#a8844a'),
  P(T(Tor(1.5, .18, 6, 18), 0, 5.2, 0, turned ? PI / 2 : .5), 0, O, '#c8a04a'), P(T(Cyl(1.4, 1.4, .12, 16), 0, 5.2, 0, turned ? PI / 2 : .5 + PI / 2), 0, O, turned ? '#4a5a6a' : '#e8f0ff', turned ? .2 : 1.8),
]);
addKinds({
  mothfolk16: [mothfolk(), WALK, .05, .03], mothfolkpale16: [mothfolk('#c8c0a8', '#6a6050', '#c8e0ff'), WALK, .05, .03], mothfolkdark16: [mothfolk('#2a2236', '#1a1420', '#b07aff'), WALK, .05, .03],
  giant16: [giant(), [.3, .25, 1, .06], .02, .012], giantgrey16: [giant('#8a8a8a', '#3a3a44', '#e8e8e8'), [.3, .25, 1, .06], .02, .012],
  hillbeast16: [hillbeast(), [.4, 0, 0, .08], .02, .01], hillbeastwhite16: [hillbeast('#d8d0c0', '#8aa86a'), [.4, 0, 0, .08], .02, .01],
  salamander16: [salamander(), CRAWL, .06, .035], salamanderwhite16: [salamander('#e8dcc8', '#ffd04a'), CRAWL, .06, .035],
  streetlamp16: [streetlamp(true), STILL, 0, .03], streetlampout16: [streetlamp(false), STILL, 0, .03],
  flame16: [flame(true), STILL, 0, .03], flameout16: [flame(false), STILL, 0, .03],
  lens16: [lens(false), STILL, 0, .03], lensturned16: [lens(true), STILL, 0, .03],
});
Object.assign(GEO, {
  cityblock: () => build([P(T(Box(6, 7, 5), 0, 3.5), 0, O, '#5a5048'), P(T(Cone(4.6, 2.6, 4), 0, 8.3, 0, 0, PI / 4), 0, O, '#3a2a2a'), ...[0, 1, 2].map(k => P(T(Box(.6, .9, .1), -1.8 + k * 1.8, 4.6, 2.52), 0, O, k === 1 ? '#ffd27a' : '#1a1a22', k === 1 ? 1.6 : 0)), P(T(Box(.7, 2, .6), 1.6, 8.4, 0), 0, O, '#4a4040')]),
  belltower: () => build([P(T(Box(4, 16, 4), 0, 8), 0, O, '#6a6058'), P(T(Cone(3.2, 5, 4), 0, 18.5, 0, 0, PI / 4), 0, O, '#3a2a2a'), P(T(Cyl(.8, 1.1, 1.2, 8), 0, 14), 0, O, '#a88a4a')]),
  lavarock: () => build([P(T(Dod(1.2), 0, .5, 0, 0, 0, 0, 1.3, .7, 1), 0, O, '#2a1e1a'), P(T(Box(1.4, .04, .12), 0, .95, 0, 0, .6), 0, O, '#ff6a1a', 2.2)]),
  basalt: () => build([...[0, 1, 2, 3, 4].map(k => P(T(Cyl(.5, .5, 2 + (k * 1.7) % 3, 6), Math.cos(k * 1.3) * .8, (2 + (k * 1.7) % 3) / 2, Math.sin(k * 1.3) * .8), 0, O, '#2e2a2a'))]),
  ashpalm: () => build([P(T(Cyl(.15, .25, 5, 6), 0, 2.5, 0, .1), 0, O, '#4a3a2a'), ...[0, 1, 2, 3, 4].map(k => P(T(Box(2.2, .05, .4), Math.cos(k * 1.26) * 1.1, 5, Math.sin(k * 1.26) * 1.1, 0, -k * 1.26, -.3), 0, O, '#3a4a2a'))]),
  stall: () => build([P(T(Box(3, .9, 1.6), 0, .45), 0, O, '#5a3a2a'), ...[[-1.4, -.7], [1.4, -.7], [-1.4, .7], [1.4, .7]].map(([x, z]) => P(T(Cyl(.06, .06, 2.6, 4), x, 1.3, z), 0, O, '#3a2a20')), P(T(Box(3.4, .06, 2), 0, 2.6, 0, .12), 0, O, '#6a3a6a'), ...[-1, 0, 1].map(k => P(T(Sph(.18, 6, 5), k, 2.3, .9), 0, O, '#ffd27a', 2.4))]),
  lanternstring: () => build([P(T(Cyl(.08, .08, 5, 4), -3, 2.5), 0, O, '#3a2a20'), P(T(Cyl(.08, .08, 5, 4), 3, 2.5), 0, O, '#3a2a20'), ...[0, 1, 2, 3, 4].map(k => P(T(Sph(.2, 6, 5), -2 + k, 4.6 - Math.sin(k / 4 * PI) * .6, 0), 0, O, k % 2 ? '#ffb05a' : '#c8e0ff', 2.4))]),
  steppestone: () => build([P(T(Box(1.2, 5, .8), 0, 2.5, 0, 0, 0, .05), 0, O, '#8a8478'), ...[0, 1, 2].map(k => P(T(Tor(.3, .05, 3, 10), 0, 1.5 + k * 1.1, .41), 0, O, '#c8b88a', .6))]),
  giantbones: () => build([P(T(Cyl(.5, .4, 7, 6), 0, .5, 0, 0, 0, PI / 2), 0, O, '#d8d0b8'), ...[0, 1, 2, 3].map(k => P(T(Tor(1.6, .2, 4, 10, PI), -2.4 + k * 1.6, .5, 0, 0, PI / 2, 0), 0, O, '#c8c0a8'))]),
  giantyurt: () => build([P(T(Cyl(7, 7.4, 6, 12), 0, 3), 0, O, '#a89878'), P(T(Cone(7.6, 4, 12), 0, 8), 0, O, '#7a6a4a'), P(T(Box(2.4, 4, .2), 0, 2, 7.2), 0, O, '#4a3a2a')]),
  orrery: () => build([P(T(Cyl(1.4, 1.8, 1, 8), 0, .5), 0, O, '#6a5a3a'), P(T(Sph(.8, 10, 8), 0, 3), 0, O, '#ffd27a', 1.6), ...[0, 1, 2].map(k => P(T(Tor(1.6 + k, .06, 3, 24), 0, 3, 0, PI / 2 + k * .2), 0, O, '#c8a04a')), ...[0, 1, 2].map(k => P(T(Sph(.25 + k * .1, 6, 5), 1.6 + k, 3, 0), 0, O, ['#6a8aff', '#3a6a3a', '#d8dce8'][k], k === 2 ? 1.2 : .4))]),
  telescope: () => build([P(T(Cyl(1, 1.3, 1.2, 8), 0, .6), 0, O, '#4a4a54'), P(T(Cyl(.5, .8, 7, 10), 0, 4, 1.4, .7), 0, O, '#a8844a'), P(T(Cyl(.82, .82, .1, 12), 0, 6.5, 3.8, .7), 0, O, '#c8e0ff', 1.4)]),
  starshard: () => build([P(T(Oct(.6), 0, .7, 0, .3, 0, .2, 1, 1.8, 1), 0, O, '#d8e8ff', 1.6), P(T(Oct(.3), .5, .3, .2), 0, O, '#b8d0ff', 1.2)]),
});
