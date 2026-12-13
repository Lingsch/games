// Build 16.3: the art chat's spell effects (wayfarer-art, art/animations/spells), baked into art/fx/.
// Each effect was staged in a duel: the caster stood on the -x side of the origin facing +x, at the size of the art's
// small folk. Here the whole staging is put at the caster, turned to their facing and scaled up to a person's height,
// and played on the game's clock so the art's release frame lands on the game's moment of casting (.6 of the cast).
// A bolt plays only its gathering and release: the game's own bolt carries it from there, so it still flies true.
import * as THREE from './three.js';
import { GLTFLoader } from './gltf/GLTFLoader.js';
import { MeshoptDecoder } from './gltf/meshopt_decoder.module.js';
import { G, S, X } from './core.js';
export const FXMAP = {"Spark": ["duel/Wayfarer-Art-FX-Spark.glb", 10], "Static": ["blasting/02-Static.glb", 10], "Cinder": ["blasting/03-Cinder.glb", 14], "Sling Stone": ["blasting/04-SlingStone.glb", 14], "Naphtha Bolt": ["blasting/05-NaphthaBolt.glb", 14], "Frost Shard": ["duel/Wayfarer-Art-FX-FrostShard.glb", 14], "Firebolt": ["blasting/07-Firebolt.glb", 14], "Scald": ["blasting/08-Scald.glb", 18], "Flash Freeze": ["blasting/09-FlashFreeze.glb", 18], "Ice Spear": ["blasting/10-IceSpear.glb", 18], "Lightning Bolt": ["blasting/11-LightningBolt.glb", 10], "Hail": ["blasting/12-Hail.glb", 18], "Shock Burst": ["blasting/13-ShockBurst.glb", 18], "Fireball": ["duel/Wayfarer-Art-FX-Fireball.glb", 18], "Acid Spray": ["blasting/15-AcidSpray.glb", 14], "Boulder": ["blasting/16-Boulder.glb", 15], "Chain Lightning": ["blasting/17-ChainLightning.glb", 10], "Ice Storm": ["blasting/18-IceStorm.glb", 22], "Great Fireball": ["blasting/19-GreatFireball.glb", 22], "Thunderbolt": ["blasting/20-Thunderbolt.glb", 10], "Glacier Lance": ["blasting/21-GlacierLance.glb", 22], "Sunfire": ["blasting/22-Sunfire.glb", 22], "Meteor": ["blasting/23-Meteor.glb", 15], "Absolute Cold": ["blasting/24-AbsoluteCold.glb", 22], "Incinerate": ["blasting/25-Incinerate.glb", 22], "Storm of the Four Winds": ["blasting/26-StormoftheFourWinds.glb", 22], "The Hum": ["blasting/27-TheHum.glb", 14], "Burning Hand": ["touch/01-BurningHand.glb", 4], "Numbing Touch": ["touch/02-NumbingTouch.glb", 6], "Shock Palm": ["touch/03-ShockPalm.glb", 4], "Stinging Hand": ["touch/04-StingingHand.glb", 4], "Weaken": ["touch/05-Weaken.glb", 7], "Frost Grasp": ["touch/06-FrostGrasp.glb", 6], "Sap Strength": ["touch/07-SapStrength.glb", 7], "Mana Burn": ["touch/08-ManaBurn.glb", 7], "Rime Hand": ["touch/09-RimeHand.glb", 6], "Searing Grip": ["touch/10-SearingGrip.glb", 6], "Storm Grip": ["touch/11-StormGrip.glb", 6], "Thunder Palm": ["touch/12-ThunderPalm.glb", 4], "Stone Fist": ["touch/13-StoneFist.glb", 8], "Heart of Winter": ["touch/14-HeartofWinter.glb", 8], "Molten Grip": ["touch/15-MoltenGrip.glb", 6], "Ember Heart": ["touch/16-EmberHeart.glb", 5], "Thunderclap": ["touch/17-Thunderclap.glb", 8], "Dragon's Hand": ["touch/18-DragonsHand.glb", 5], "Grip of the Deep": ["touch/19-GripoftheDeep.glb", 8], "Storm Heart": ["touch/20-StormHeart.glb", 5], "Hand of Ruin": ["touch/21-HandofRuin.glb", 8], "Sunheart": ["touch/22-Sunheart.glb", 5], "Douse": ["shaping/01-Douse.glb", 12], "Pebble Skin": ["shaping/02-PebbleSkin.glb", 16], "Ember Ward": ["shaping/03-EmberWard.glb", 16], "Gust": ["shaping/04-Gust.glb", 13], "Rime Coat": ["shaping/05-RimeCoat.glb", 16], "Dust Cloud": ["shaping/06-DustCloud.glb", 17], "Wall of Flame": ["shaping/07-WallofFlame.glb", 13], "Storm Ward": ["shaping/08-StormWard.glb", 16], "Stoneskin": ["shaping/09-Stoneskin.glb", 16], "Gale": ["shaping/10-Gale.glb", 14], "Oil Slick": ["shaping/11-OilSlick.glb", 17], "Frost Nova": ["shaping/12-FrostNova.glb", 17], "Mudslide": ["shaping/13-Mudslide.glb", 17], "Ring of Fire": ["shaping/14-RingofFire.glb", 17], "Still Water": ["shaping/15-StillWater.glb", 17], "Shaken Ground": ["shaping/16-ShakenGround.glb", 16], "Steam Burst": ["shaping/17-SteamBurst.glb", 17], "Elemental Ward": ["shaping/18-ElementalWard.glb", 16], "Whirlwind": ["shaping/19-Whirlwind.glb", 18], "Earthquake": ["shaping/20-Earthquake.glb", 16], "Thunderstorm": ["shaping/21-Thunderstorm.glb", 20], "Mountain Skin": ["shaping/22-MountainSkin.glb", 16], "Blizzard": ["shaping/23-Blizzard.glb", 20], "Inferno": ["shaping/24-Inferno.glb", 20], "Cataclysm": ["shaping/25-Cataclysm.glb", 16], "Firestorm": ["shaping/26-Firestorm.glb", 20], "Ward": ["duel/Wayfarer-Art-FX-Ward.glb", 15]};
const PIPX = { blasting: -1.13, duel: -1.13, touch: -.452, shaping: -.766 }, SCALE = 1.6, CASTT = .55 * .6, MAXN = 4;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const BASE = new URL('../art/fx/', import.meta.url).href, cache = {}, live = [];
function prep(gl) {      // the art's colours are linear and lit; the game draws colours as written, so these glow as painted
  gl.scene.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
    o.material = ms.map(m => { const e = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > .02, c = (e ? m.emissive.clone().multiplyScalar(Math.min(1.4, m.emissiveIntensity || 1)) : m.color.clone()).convertLinearToSRGB();
      const b = new THREE.MeshBasicMaterial({ color: c, transparent: m.transparent || m.opacity < 1, opacity: m.opacity, side: m.side, depthWrite: !(m.transparent || m.opacity < 1), vertexColors: !!m.vertexColors, fog: true }); return b; });
    if (o.material.length === 1) o.material = o.material[0]; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; });
  return gl;
}
const get = f => cache[f] || (cache[f] = loader.loadAsync(BASE + f).then(prep).catch(e => { console.warn('fx', f, e?.message); return null; }));
export function spellFx(e, sp) {
  if (S.opts?.newAnim === false || !sp) return; const m = FXMAP[sp.n]; if (!m) return; const [file, rel] = m, sch = file.split('/')[0];
  const born = G.time ?? performance.now() / 1000, y = e.yaw, at = { x: e.x, y: e.y, z: e.z };
  get(file).then(gl => { if (!gl || !G.cell) return; while (live.length >= MAXN) kill(live[0]);
    const g = new THREE.Group(), s = gl.scene.clone(true); s.position.x = -PIPX[sch]; g.add(s); s.scale.setScalar(1); g.scale.setScalar(SCALE);
    g.position.set(at.x, at.y, at.z); g.rotation.y = y - Math.PI / 2; G.cell.group.add(g);
    const mx = new THREE.AnimationMixer(s), clip = gl.animations[0]; if (clip) mx.clipAction(clip).play();
    const late = Math.max(0, (G.time ?? performance.now() / 1000) - born), t0 = Math.max(0, rel / 24 - CASTT) + late;
    const end = sp.kind === 'bolt' ? (rel + 4) / 24 : (clip?.duration || 2); mx.setTime(t0);
    live.push({ g, mx, t: t0, end, cell: G.cell }); });
}
function kill(f) { f.g.parent?.remove(f.g); f.mx.stopAllAction(); live.splice(live.indexOf(f), 1); }
export function fxTick(dt) { for (const f of live.slice()) { if (f.cell !== G.cell) { kill(f); continue; } f.t += dt; if (f.t >= f.end) { kill(f); continue; } f.mx.update(dt); } }
export const fxLive = () => live.length;
X.spellFx = spellFx; X.fxTick = fxTick; X.fxTest = { FXMAP, live, get, fxLive };
