// Gives each beast in the MMO its own model. The game draws every creature of one kind with one shared model
// (a mastiff and a stag were both "wolf"), so this registers a kind per creature in artkit/models/beasts.js and
// points each matching creature at it, by its name. Nothing else in the game reads a creature's kind.
// Switching the art off, or Graphics: Low, puts every creature back on its original kind.
import { BEASTS, beastFor, FALLBACK } from './models/beasts.js';
import './models/far.js';                 // adds the level 36 to 50 creatures to BEASTS
import './models/elements.js';            // adds the elementals to BEASTS
import './models/foes.js';                // adds the human-shaped enemies to BEASTS
import { PROPS, STYLES, styleOf } from './models/props.js';
import { THREE } from './models/people.js';
import { MOUNTS } from './models/steeds.js';
import { PETS } from './models/pets.js';
import { setStyle, bake } from './models/people.js';
export function initBeasts(G) {
  if (G.game !== 'mmo' || !G.MOBS || !G.rigAdopt) return { setOn() { } };
  const { R, S, MOBS } = G, AMP = { wolf: [[.75, 0, 0, .55], .07, .035], bear: [[.55, 0, 0, .5], .08, .04], boar: [[.8, 0, 0, .4], .06, .035], boarbig: [[.8, 0, 0, .4], .06, .04],
    wasp: [[0, 0, 0, .3], 0, .025], spider: [[.9, 0, 0, 0], .03, .03], crab: [[.9, 0, 1.2, 0], .03, .03], crabbig: [[.9, 0, 1.2, 0], .03, .035], shark: [[0, 0, 0, .3], 0, .03],
    harpy: [[.5, 1.2, 1.2, .3], 0, .03], leviathan: [[0, 0, 0, .2], 0, .05], treant: [[.45, .35, 1.4, .2], .05, .04], golempet: [[.45, .4, 1.6, .15], .05, .04],
    person: [[.6, .4, 1.6, .15], .05, .03], wraithlike: [[0, .5, 1.6, 0], 0, .03],
    firepet: [[.5, .45, 1.4, .2], .05, .03], waterpet: [[.5, .45, 1.2, .2], .05, .03], stormpet: [[0, .5, 1.4, .2], .02, .03],
    choir: [[0, .3, 1.3, .15], .08, .05], unlit14: [[.5, .5, 1.6, .25], .03, .03], angler14: [[0, 0, 0, .3], .1, .04],
    construct14: [[.5, .4, 1.6, .1], .04, .035], automaton14: [[0, .35, 1.4, .05], .03, .03], diver14: [[.6, .4, 1.6, .15], .05, .03], mothfolk16: [[.6, .4, 1.6, .15], .05, .03],
    eel14: [[0, 0, 0, .25], .1, .03], drone14: [[0, .3, 1.2, .1], .12, .03], remnant14: [[0, .3, 1.2, .1], .04, .05], eater14: [[.9, 0, 1, .2], .05, .04], sleeper15: [[0, .3, 1, .08], .05, .05],
    beacon14: [[0, 0, 0, .04], 0, .03], lampwalk: [[.5, 0, 0, .1], .03, .03], antibody15: [[.3, .5, 1.4, .15], .1, .035], hillbeast16: [[.4, 0, 0, .1], .02, .012], giant16: [[.3, .25, 1, .06], .02, .012], salamander16: [[.8, 0, 0, .3], .03, .03] };
  // mounts and pets are not creatures with names: the game draws them as an entity of a kind (horse_<coat>, firepet), so they go in by kind.
  // Every wild creature of a pet's kind has a model of its own by name, so the kind itself is only ever a pet
  G.rigPlans.unshift((old, name) => { const f = MOUNTS[name] || PETS[name]; if (!f) return null; setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .4 }); return bake(f(), 1); });
  const key = n => 'art:' + n;
  // an ordinary kind comes in b[2] variants; each creature keeps the one its id gives it
  const vOf = (name, e) => { const n = BEASTS[name][2]; return n ? (e.id >>> 0) % n : -1; };
  function make(name, v) {
    const b = BEASTS[name], k = key(name) + (v < 0 ? '' : '#' + v); if (R.kinds[k]) return k;
    setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: b[1] === 'person' ? .34 : .4 });
    const a = AMP[b[1]] || AMP.wolf; R.addKinds({ [k]: [bake(b[0](v), 1), a[0], a[1], a[2]] }); G.rigAdopt(R.kinds[k]); return k;
  }
  const back = e => { if (String(e.kind).slice(0, 4) === 'art:') e.kind = e.artK0; e.artK = undefined; };
  // props. A prop takes the style of the area it stands in and one of its variants; furniture also takes the hero's people,
  // and comes rich in a guild hall or on a private plot and plain in a town house. Each is fitted to the game model's height.
  const bb = new THREE.Box3(), b0 = new THREE.Box3(), sz = new THREE.Vector3();
  function prop(e) {
    const P = PROPS[e.kind], zone = S.zone === 'house' ? (S.ext.home && S.ext.home.at) || 'vale' : S.zone, st = styleOf(zone), furn = e.kind.startsWith('furn_'), sub = P[3] ? P[3](e) : '';
    const o = { sub, name: e.name }; if (furn) { o.people = (S.hero && S.hero.race) || 'human'; o.rich = S.zone === 'ghall' || S.zone === 'plot' ? 1 : 0; }
    const n = typeof P[1] === 'object' ? P[1][sub] || 1 : P[1], v = n > 1 ? (e.id >>> 0) % n : 0;
    const k = 'art:' + e.kind + '@' + st + (furn ? ':' + o.people + (o.rich ? 'R' : 'P') : '') + (sub ? '~' + sub : '') + '#' + v; if (R.kinds[k]) return k;
    setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .4 });
    const fig = P[0](STYLES[st], v, o), fit = P[2] === undefined ? 'h' : P[2], w = new THREE.Group(); let sc = 1; fig.updateMatrixWorld(true); bb.setFromObject(fig);
    const K0 = R.kinds[e.kind], g0 = K0 && (K0.artRig ? K0.artRig.old : K0.mesh.geometry);
    if (fit && g0) { g0.computeBoundingBox(); b0.copy(g0.boundingBox); if (fit === 'w') { b0.getSize(sz); const w0 = Math.max(sz.x, sz.z); bb.getSize(sz); sc = w0 / (Math.max(sz.x, sz.z) || 1); } else sc = (b0.max.y || 1) / (bb.max.y || 1); }
    fig.scale.multiplyScalar(sc); w.add(fig); const a = P[4] || [[0, 0, 0, 0], 0, .03];
    R.addKinds({ [k]: [bake(w, 1), a[0], a[1], a[2]] }); G.rigAdopt(R.kinds[k]); return k;
  }
  let on = false, raf = 0;
  function tick() {
    raf = requestAnimationFrame(tick); const live = G.quality() !== 'low'; let budget = 2;
    for (const e of S.ents) {
      if (!e.mob) {
        if (e.artK === 1 && e.kind.slice(0, 4) !== 'art:') e.artK = undefined;          // the game changed what this thing is (a shrine was lit, an egg broken)
        const thing = !PROPS[e.kind] && e.q17 && FALLBACK[e.kind];                        // a quest thing drawn with a creature's kind
        if (!PROPS[e.kind] && !thing && !e.artK) continue; if (!live) { if (e.artK) back(e); continue; } if (e.artK !== undefined) continue;
        if (budget-- <= 0) continue; try { const k0 = e.kind; e.kind = thing ? make(beastFor(null, k0), vOf(beastFor(null, k0), e)) : prop(e); e.artK0 = k0; e.artK = 1; } catch (err) { console.warn('art: prop', e.kind, err); e.artK = 0; } continue; }
      if (!live) { if (e.artK) back(e); continue; }
      if (e.artK !== undefined) continue;
      const m = MOBS[e.mob], name = BEASTS[e.name] ? e.name : (m ? beastFor(m.name, m.kind) : null);
      if (!name) { e.artK = 0; continue; }
      const v = vOf(name, e);
      if (!R.kinds[key(name) + (v < 0 ? '' : '#' + v)] && budget-- <= 0) continue;          // build at most two new models a frame
      try { e.artK0 = e.kind; e.kind = make(name, v); e.artK = 1; } catch (err) { console.warn('art: beast', name, err); e.kind = e.artK0; e.artK = 0; }
    }
  }
  function setOn(v) { v = !!v; if (v === on) return; on = v; cancelAnimationFrame(raf); if (v) tick(); else for (const e of S.ents) if (e.artK) back(e); }
  return { setOn };
}
