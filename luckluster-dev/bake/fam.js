// Familiars: small, and lit from inside.
import { R, beast, big, coats, glowAt, tone, ramp, near, rgb, lum, sat, noise, l3, S3, cl, made, node, mul } from './kit.js';
R.fam_sprite = async () => ({ m: big(await beast('spirit'), .42), o: { speed: 2, noStride: 1, walk: 1 }, tris: [1600], paint: (r, g, b) => lum(r, g, b) < .2 ? [r, g, b, 0] : [r, g, b, .8] });
R.fam_wisp = async () => ({ m: big(await beast('fz_fen_a'), .62), o: { speed: 2, noStride: 1, walk: 1.2 }, tris: [1400], paint: (r, g, b) => [.62 + r * .35, 1, .55 + b * .35, .8] });
R.fam_storm = async () => ({ m: big(await beast('fz_storm_a'), .48), o: { speed: 2, noStride: 1, walk: 1.2 }, tris: [1600], paint: (r, g, b, x, y) => { const l = lum(r, g, b); if (r > .9 && g > .85 && b < .75) return [1, .95, .55, 1]; return l < .2 ? [1, 1, .8, 1] : [...l3([.26, .34, .56], [.72, .86, 1], l), .3]; } });
R.fam_tide = async () => ({ m: big(await beast('fz_bright_a'), .46), o: { speed: 2, noStride: 1, walk: 1.2 }, tris: [1600], paint: (r, g, b) => lum(r, g, b) < .2 ? null : [...l3([.06, .38, .52], [.62, .96, 1], lum(r, g, b)), .35] });
R.fam_sapling = async () => ({ m: big(await beast('sapling'), .42), o: { speed: 2 }, tris: [1500], paint: null });
R.fam_pebble = async () => ({ m: big(await beast('fz_peaks_b'), .36), o: { speed: 2 }, tris: [1500], paint: coats(glowAt(0xe1ab2e, 0xffd060, .14)) });
R.fam_crow = async () => ({ m: big(await beast('crow'), .85), o: { speed: 4, st: { air: 1 }, air: 1, flap: .42 }, tris: [1300], paint: (r, g, b) => r > .75 ? [.75, .92, 1, 1] : [r * .8, g * .9, b * 1.3] });
R.fam_cat = async () => ({ m: big(await beast('cat'), 1.0), o: { speed: 3 }, tris: [1600], paint: (r, g, b, x, y, z) => sat(r, g, b) > .4 && lum(r, g, b) > .35 ? [.62, .42, 1, 1] : [r * .55, g * .5, b * .8] });
R.fam_mimic = async () => { const { R: Q } = await import('./recipes.js'); await import('./rg3.js'); const q = await Q.coinling(); big(q.m, .62); return { ...q, tris: [1300] }; };
R.fam_tome = async () => { const { R: Q } = await import('./recipes.js'); await import('./rg3.js'); const q = await Q.tome(); big(q.m, .55); return { ...q, tris: [1100] }; };
