// The picture: scene, camera, and every model drawn as instances (one draw for all foes of a kind).
// Models come from the MMO's art kit (artkit/models): people, creatures and scenery built in code there.
// This file only borrows them; nothing in artkit/ is changed.
import * as THREE from '../../vendor/three.module.min.js';
import { setStyle, bake, folk, A, mat, sph, cyl, cone, box, tor, J, tag } from '../../artkit/models/people.js';
import { BEASTS } from '../../artkit/models/beasts.js';
import '../../artkit/models/far.js';
import '../../artkit/models/foes.js';
import { RACE, raceDress } from '../../artkit/classes.js';
import { STYLES } from '../../artkit/models/propkit.js';
if (!STYLES.storm) STYLES.storm = { ...STYLES.marsh }; if (!STYLES.ruin) STYLES.ruin = { ...STYLES.marsh }; if (!STYLES.vault) STYLES.vault = { ...STYLES.marsh };   // Vhalkenn: its own land (crypt.js)
import * as CR from './crypt.js';
import { treeOf } from '../../artkit/models/scenery.js';
import { rock as bigRock, PIECE } from '../../artkit/models/landmarks.js';
import { headstone } from '../../artkit/models/props.js';
import { flame as elFlame, wisp as elWisp, wave as elWave, cloud as elCloud } from '../../artkit/models/elements.js';
import { sapling as petSapling, guardian as petGuardian } from '../../artkit/models/pets.js';

export { THREE };
export const R = { scene: null, cam: null, gl: null, kinds: {}, time: { value: 0 } };
const uTime = R.time;

// ---- the pose shader (the MMO art kit's rig, so its models move the way they were built to)
const HEAD = `
attribute float part; attribute vec3 pivot; attribute vec3 pivot2; attribute float glow; attribute vec4 aAnim;
uniform float uTime; uniform vec4 uAmp; uniform float uBob; uniform float uOutline;
varying float vGlow; varying float vFlash; varying float vMy; varying vec3 vOP; varying float vSeed;
mat3 animR; mat3 animP; vec3 animT;
mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void calcAnim(){
  float ph=aAnim.x, mv=clamp(aAnim.y,0.,1.), at=clamp(aAnim.z,0.,1.), atk=sin(at*3.14159), sit=0.;
  float idle=(1.-mv), br=sin(uTime*1.7+ph*.37), s=sin(ph), c=cos(ph);
  int p=int(part+.5); animR=mat3(1.); animP=mat3(1.); animT=vec3(0.);
  if(p==1) animR=rX(s*uAmp.x*mv);
  else if(p==2) animR=rX(-s*uAmp.x*mv);
  else if(p==11){ animP=rX(s*uAmp.x*mv); animR=animP*rX(max(0.,-c)*uAmp.x*1.6*mv + .03); }
  else if(p==12){ animP=rX(-s*uAmp.x*mv); animR=animP*rX(max(0.,c)*uAmp.x*1.6*mv + .03); }
  else if(p==3) animR=rX(-s*uAmp.y*mv - atk*uAmp.z*.25 + br*.04*idle);
  else if(p==4) animR=rX(s*uAmp.y*mv - atk*uAmp.z - br*.04*idle);
  else if(p==13){ animP=rX(-s*uAmp.y*mv - atk*uAmp.z*.25 + br*.04*idle); animR=animP*rX(-.22 - max(0.,-s)*uAmp.y*mv - atk*.25); }
  else if(p==14){ animP=rX(s*uAmp.y*mv - atk*uAmp.z - br*.04*idle); animR=animP*rX(-.22 - max(0.,s)*uAmp.y*mv - atk*.35); }
  else if(p==5) animR=rX(atk*uAmp.w + sin(ph*2.)*.06*mv)*rY(sin(uTime*.55+ph)*.14*idle);
  else if(p==6) animR=rY(sin(uTime*9.+ph)*.45);
  else if(p==8) animR=rZ(sin(uTime*26.+ph)*.7);
  else if(p==9) animR=rZ(-sin(uTime*26.+ph)*.7);
  else if(p==15) animR=rX(.05+mv*.42+sin(uTime*3.1+ph)*.06);
  else if(p>=21&&p<=24){ float o=(p==21||p==24)?0.:3.14159; animR=rX(sin(ph+o)*uAmp.x*mv); }
  else if(p>=31&&p<=34){ float o=(p==31||p==34)?0.:3.14159; animP=rX(sin(ph+o)*uAmp.x*mv); animR=animP*rX(max(0.,-cos(ph+o))*uAmp.x*1.4*mv*(p<33?1.:-1.)); }
  else if(p==25) animR=rY(sin(uTime*2.6+ph)*.3)*rX(-mv*.35+br*.05);
  else if(p==27){ animP=rX(atk*uAmp.w + sin(ph*2.)*.06*mv)*rY(sin(uTime*.55+ph)*.14*idle); animR=animP*rX(atk*.55+max(0.,br)*.08*idle); }
  else if(p==28) animR=rZ(sin(uTime*7.+ph)*.5+.12);
  else if(p==29) animR=rZ(-sin(uTime*7.+ph)*.5-.12);
  else if(p>=41&&p<=48){ float a=mod(float(p-41),2.)*3.14159, sd=p<45?1.:-1.; animR=rY(sin(ph+a)*.42*mv*sd)*rZ(-sd*max(0.,cos(ph+a))*.32*mv); }
  else if(p>=50&&p<=59){ float w=uTime*2.4+ph-float(p-50)*.85; animT.x=sin(w)*.1*(.35+mv); animR=rY(cos(w)*.28*(.35+mv)); }
  else if(p==60){ animT.y=sin(uTime*1.4+ph)*.07; }
  else if(p==61){ animT.y=sin(uTime*1.4+ph)*.07; animR=rX(sin(uTime*2.2+ph+pivot2.x*9.)*.2+mv*.3); }
}`;
const BODY = `
calcAnim();
vec3 transformed = animR*(position-pivot2)+animP*(pivot2-pivot)+pivot+animT;
if(int(part+.5)==7){ transformed.y = pivot.y + (transformed.y-pivot.y)*(1.+.4*sin(uTime*15.+aAnim.x*3.+position.x*25.)); }
transformed.y += abs(sin(aAnim.x))*uBob*min(aAnim.y,1.);
transformed += normalize(animR*normal)*uOutline;
vGlow=glow; vFlash=aAnim.w; vMy=transformed.y; vOP=transformed; vSeed=aAnim.x;`;
const ramp = new THREE.DataTexture(new Uint8Array([80, 80, 80, 255, 160, 160, 160, 255, 220, 220, 220, 255, 255, 255, 255, 255]), 4, 1);
const uHQ = { value: 1 };
// ---- surface detail (high only), painted in the shader so every model gets it without textures:
// stone gets mottling, cracks and per-rock tint; wood gets grain; cloth gets soft folds; everything gets a fine grain.
// The same pattern also bumps the surface a little, so light catches it. Fine detail fades out at a distance so it never shimmers.
const DETAIL_FN = `
float gH; float gBump;
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 bumpN(vec3 sp, vec3 n, float h, float k){ vec3 sx=dFdx(sp), sy=dFdy(sp), r1=cross(sy,n), r2=cross(n,sx); float det=dot(sx,r1);
  vec2 dh=vec2(dFdx(h),dFdy(h))*k; vec3 g=sign(det)*(dh.x*r1+dh.y*r2); return normalize(abs(det)*n-g); }`;
const DETAIL = `
gH=0.; gBump=0.;
if(uHQ>.5 && vGlow<.5){
  vec3 col=diffuseColor.rgb; float mx=max(col.r,max(col.g,col.b)), mn=min(col.r,min(col.g,col.b)), sat=(mx-mn)/(mx+.001), lum=dot(col,vec3(.3,.59,.11));
  float fw=length(fwidth(vOP)); float near=1.-smoothstep(.02,.07,fw);
  float stone=(1.-smoothstep(.1,.28,sat));
  float wood=step(col.b,col.g)*step(col.g,col.r)*smoothstep(.2,.4,sat)*(1.-smoothstep(.6,.75,sat))*(1.-smoothstep(.12,.3,lum))*step(col.r*.35,col.g);
  float skin=step(col.b,col.g)*step(col.g,col.r)*smoothstep(.15,.3,sat)*(1.-smoothstep(.6,.75,sat))*smoothstep(.3,.45,lum);
  float cloth=smoothstep(.3,.55,sat)*(1.-wood)*(1.-skin);
  vec3 p=vOP;
  float big=n3(p*2.2), mid=n3(p*6.+3.1), fine=n3(p*13.+7.7);
  float tint=fract(sin(vSeed*12.9898)*43758.5)-.5;
  col*=1.+stone*((big-.5)*.36+tint*.16);
  float crack=1.-smoothstep(.0,.045,abs(n3(p*3.1+1.7)-.5)); col*=1.-stone*crack*.4*near;
  float grain=n3(vec3(p.x*30.,p.y*2.5,p.z*30.)); col*=1.-wood*(grain-.5)*.5*near;
  float fold=n3(vec3(p.x*9.,p.y*2.2,p.z*9.)); col*=1.+cloth*(fold-.5)*.3;
  col*=1.+((mid-.5)*.1+(fine-.5)*.04*near)*(1.-skin*.85);
  diffuseColor.rgb=mix(diffuseColor.rgb,col,uDet);
  gH=stone*(big*.6+mid*.3)+wood*grain*.3*near+cloth*fold*.3; gBump=0.;   // no bump: with cel shading it breaks bands into blocks
}`;
// ---- art directions on trial: three complete looks (bodies, colour, light, outline, camera, ground, effects, finish).
// Picked with ?art=gothic|storybook|inkwork in the address, or the Art button in settings (kept in localStorage 'll-art').
export const ARTS = {
  // THE GAME'S LOOK (Rod's pick, 2026-12-05): the Crypt. Its own models (crypt.js), lit like real stone and cloth, no outlines, firelight in the dark.
  crypt: { name: 'Crypt', std: 1, body: {}, sat: 1, col: [1, 1, 0], ramp: [18, 80, 170, 255], smooth: 1, outline: 0, ink: '#000000', rim: .5, det: .8, hemi: ['#44557c', '#100d0a', .85], sun: ['#8aa2e0', 1.7], torch: ['#ffa858', 11, 13],
    cam: [11, 12.6], fog: ['#05070c', .78], fogD: [5, 32], menuBg: '#040406', ground: ['#000000', .3], grain: 1,
    post: { sat: 1.08, con: 1.06, vig: 1.5, tint: [1, 1, 1], glow: .5, tilt: .45, levels: 0, ink: 0, noise: .025, aces: 1, exp: 1.2 }, fx: 1, hard: 0 },
  // the earlier trial presets (old models, kept for comparison with ?art=)
  gothic: { name: 'Gothic', body: { head: .165, torso: .5, leg: .74, sw: .245, limb: .07, hand: .95, foot: 1.0, pauld: 1.1, eye: .75, weap: 1.1 }, sat: .9, col: [.82, .8, .02],
    ramp: [18, 80, 170, 255], smooth: 1, outline: 0, ink: '#000000', rim: .15, det: 1.5, hemi: ['#6a7aa0', '#14100c', .8], sun: ['#9ab0e0', 1.15], torch: ['#ffa858', 20, 14],
    cam: [14.5, 15.5], fog: ['#04050a', .88], fogD: [2, 20], menuBg: '#07060a', ground: ['#000000', .22], grain: 1,
    post: { sat: .74, con: 1.18, vig: 1.35, tint: [1.02, .98, .93], glow: 1.0, tilt: .6, levels: 0, ink: 0, noise: .05 }, fx: .85, hard: 0 },
  // bright and chunky, after Torchlight: big hands, big weapons, bold outlines, candy colour, big soft glowing magic
  storybook: { name: 'Storybook', body: { head: .275, torso: .5, leg: .5, sw: .35, limb: .115, hand: 1.6, foot: 1.8, pauld: 1.5, eye: 1.55, weap: 1.55 }, sat: 1.4, col: [1.2, .8, .08],
    ramp: [165, 165, 232, 255], smooth: 0, outline: 1.4, ink: '#2a1638', rim: 1.6, det: .35, hemi: ['#ffe8c8', '#7a5ac0', 1.5], sun: ['#ffe2a8', 2.5], torch: null,
    cam: [11.5, 12.5], fog: ['#3a3a78', .5], fogD: [4, 30], menuBg: '#2a1e48', ground: ['#fff2c8', .14], grain: 0,
    post: { sat: 1.3, con: 1.02, vig: .35, tint: [1.04, 1, .96], glow: .5, tilt: 1, levels: 0, ink: 0, noise: 0 }, fx: 1.15, hard: 0 },
  // a drawn page, after Solomon's Keep: tiny big-headed figures seen from above, flat colour, heavy ink lines, parchment, hard-edged magic
  inkwork: { name: 'Inkwork', body: { head: .35, torso: .4, leg: .4, sw: .2, limb: .075, hand: 1.35, foot: 1.55, pauld: .9, eye: 2.3, weap: 1.25 }, sat: .95, col: [.9, .9, .08],
    ramp: [118, 118, 255, 255], smooth: 0, outline: 2.7, ink: '#1a120c', rim: 0, det: 0, hemi: ['#fff4dc', '#b8a888', 1.7], sun: ['#fff6e0', 1.7], torch: null,
    cam: [8.5, 19], fog: ['#4a3a26', .92], fogD: [3, 22], menuBg: '#3a2e20', ground: ['#d8c49a', .42], grain: 0, hatch: 1,
    post: { sat: .85, con: 1.08, vig: .9, tint: [1.06, 1, .88], glow: 0, tilt: 0, levels: 0, ink: 1, noise: .05 }, fx: .9, hard: 1 },
};
// ---- each trial has its own face, drawn here from scratch, and its own headgear for the wizard
const ball = (r) => new THREE.SphereGeometry(r, 14, 10);
const shadeC = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
let lastHead = null;
const F = (p, geo, m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => A(p, geo, m, x, y, z, rx, ry, rz, sx, sy, sz, false);   // a feature with no ink line of its own
const FACES = {
  // Gothic: a long gaunt skull, sunken sockets, small hard eyes, a narrow nose, a thin mouth, hollow cheeks
  gothic(p, R, o) { lastHead = p; const skin = mat(shadeC(o.skin, .92)), dark = mat(shadeC(o.skin, .5)), dk = mat('#120c0a');
    A(p, ball(1), skin, 0, R * .05, 0, 0, 0, 0, R * .84, R * 1.1, R * .92); A(p, ball(1), skin, 0, -R * .55, R * .12, 0, 0, 0, R * .6, R * .55, R * .68);   // skull and long jaw
    F(p, ball(1), skin, 0, R * .42, R * .7, 0, 0, 0, R * .7, R * .16, R * .28);                                   // brow ridge
    for (const s of [-1, 1]) { F(p, ball(1), dark, s * R * .3, R * .22, R * .74, 0, 0, 0, R * .2, R * .14, R * .14);  // socket
      F(p, ball(1), dk, s * R * .3, R * .2, R * .84, 0, 0, 0, R * .09, R * .055, R * .05); F(p, ball(R * .022), mat('#fff0d0', 1), s * R * .28, R * .22, R * .89);
      F(p, ball(1), dark, s * R * .5, -R * .22, R * .6, 0, 0, 0, R * .16, R * .3, R * .14);                         // hollow cheek
      F(p, box(R * .3, R * .05, R * .08), mat(shadeC(o.hair, .8)), s * R * .3, R * .44, R * .86, 0, 0, s * .22); }
    F(p, cone(R * .11, R * .5, 4), skin, 0, R * .02, R * .92, -.28, .785, 0); F(p, box(R * .34, R * .035, R * .05), dk, 0, -R * .5, R * .78);
    A(p, ball(1), mat(shadeC(o.hair, .7)), 0, -R * .7, R * .28, 0, 0, 0, R * .5, R * .4, R * .5); },                 // short dark beard
  // Storybook: a big round head, huge shining eyes, arched brows, rosy cheeks, a round nose and a wide grin
  storybook(p, R, o) { lastHead = p; const skin = mat(o.skin), wh = mat('#ffffff'), dk = mat('#1a1020'), hair = mat(o.hair);
    A(p, ball(1), skin, 0, 0, 0, 0, 0, 0, R * 1.1, R * 1.02, R * 1.02);
    for (const s of [-1, 1]) { F(p, ball(1), wh, s * R * .4, R * .2, R * .82, 0, s * .2, 0, R * .3, R * .36, R * .16);
      F(p, ball(1), mat(o.iris), s * R * .38, R * .17, R * .95, 0, 0, 0, R * .19, R * .23, R * .08); F(p, ball(1), dk, s * R * .37, R * .16, R * 1.0, 0, 0, 0, R * .11, R * .14, R * .05);
      F(p, ball(R * .06), mat('#ffffff', 1), s * R * .37 - R * .07, R * .27, R * 1.04); F(p, ball(R * .03), mat('#ffffff', 1), s * R * .37 + R * .06, R * .1, R * 1.04);
      F(p, box(R * .46, R * .11, R * .12), hair, s * R * .42, R * .68, R * .84, 0, s * .2, s * .3);                  // arched brow
      F(p, ball(1), mat('#ff9a9a'), s * R * .66, -R * .22, R * .72, 0, 0, 0, R * .2, R * .13, R * .08);              // rosy cheek
      F(p, ball(1), skin, s * R * 1.08, R * .02, -R * .05, 0, 0, 0, R * .16, R * .3, R * .22); }
    F(p, ball(R * .17), mat(shadeC(o.skin, .9)), 0, -R * .1, R * 1.08);
    F(p, new THREE.TorusGeometry(R * .36, R * .05, 6, 14, Math.PI), dk, 0, -R * .34, R * .88, .25, 0, Math.PI); F(p, box(R * .4, R * .1, R * .04), wh, 0, -R * .42, R * .93, .25); },
  // Inkwork: almost nothing: a round head, two tall ink-dot eyes and a small line of a mouth
  inkwork(p, R, o) { lastHead = p; const skin = mat(o.skin), dk = mat('#14100c');
    A(p, ball(1), skin, 0, 0, 0, 0, 0, 0, R * 1.05, R * .98, R * 1.0);
    for (const s of [-1, 1]) F(p, ball(1), dk, s * R * .3, R * .08, R * .92, 0, 0, 0, R * .1, R * .19, R * .06);
    F(p, box(R * .22, R * .04, R * .04), dk, 0, -R * .38, R * .92); },
};
// headgear for the wizard, set on the head the face was drawn on
function wizardHead(p, R, robe, trim) {
  if (!p) return; const rb = mat(robe), tr = mat(trim, 0), art = artName;
  if (art === 'gothic') {   // a deep cowl: the face sits back in its shadow
    const hood = new THREE.SphereGeometry(1, 18, 12, Math.PI * .5 + .62, Math.PI * 2 - 1.24); const hm = mat(shadeC(robe, .55));
    A(p, hood, hm, 0, R * .12, -R * .12, 0, 0, 0, R * 1.32, R * 1.42, R * 1.4); A(p, cone(R * .5, R * 1.1, 8), hm, 0, R * 1.1, -R * 1.0, -1.9, 0, 0);
    A(p, tor(R * 1.1, R * .16), hm, 0, -R * .95, 0, Math.PI / 2); }
  else if (art === 'storybook') {   // a tall bent hat with a wide brim, a buckle and a star
    A(p, cyl(R * 1.75, R * 1.75, R * .1, 20), rb, 0, R * .72, 0, -.1); A(p, cone(R * .98, R * 1.5, 14), rb, 0, R * 1.42, -R * .08, -.16);
    A(p, cone(R * .5, R * 1.1, 10), rb, 0, R * 2.3, -R * .55, -.95); A(p, tor(R * .93, R * .1), tr, 0, R * .86, -R * .02, Math.PI / 2 - .1);
    tag(7, A(p, new THREE.OctahedronGeometry(R * .2), mat('#ffe27a', 1), 0, R * 2.62, -R * 1.08)); A(p, box(R * .3, R * .26, R * .08), mat('#ffe27a', 1), 0, R * .9, R * .92, -.1); }
  else if (art === 'inkwork') {   // an enormous floppy hat down to the eyes, and a beard like a cloud
    A(p, cyl(R * 1.5, R * 2.1, R * .3, 18), rb, 0, R * .5, 0, -.08); A(p, cone(R * 1.12, R * 2.0, 12), rb, 0, R * 1.35, -R * .1, -.2); A(p, cone(R * .45, R * 1.2, 8), rb, R * .5, R * 2.35, -R * .5, -.7, 0, -.9);
    A(p, tor(R * 1.08, R * .11), tr, 0, R * .55, -R * .02, Math.PI / 2 - .08);
    const wh = mat('#f6f0e2'); for (const [x, y, z, k] of [[0, -.75, .7, .62], [-.5, -.6, .55, .5], [.5, -.6, .55, .5], [0, -1.25, .6, .48], [-.3, -1.0, .66, .44], [.3, -1.0, .66, .44]]) A(p, ball(R * k), wh, R * x, R * y, R * z); }
}
// Inkwork is the game's look (Rod's pick, 2026-12-05). ?art=gothic|storybook|classic still shows the others for comparison.
let artKey = null; try { artKey = new URLSearchParams(location.search).get('art'); } catch (e) {}
if (artKey !== 'classic' && !ARTS[artKey]) artKey = 'crypt';
export const ART = ARTS[artKey] || null; export const artName = ART ? artKey : 'classic';
const uRim = { value: 1 }, uDet = { value: 1 }, uHard = { value: ART ? ART.hard : 0 };
export const CRYPT = !!(ART && ART.std);
const camDH = () => { const c = ART ? ART.cam : [13.5, 14.5]; return R.portrait ? [c[0] * 1.26, c[1] * 1.38] : c; };
const RAMP_LOW = [80, 160, 220, 255], RAMP_HIGH = [150, 205, 250, 255];
function setRamp(hq) { const d = ramp.image.data, v = hq ? (ART ? ART.ramp : RAMP_HIGH) : RAMP_LOW; ramp.minFilter = ramp.magFilter = hq && ART && ART.smooth ? THREE.LinearFilter : THREE.NearestFilter; for (let i = 0; i < 4; i++) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v[i]; ramp.needsUpdate = true; }
// high quality: a cool rim of light around every body, a bright cel highlight where the sun glances, and feet that sit darker
const LOOKS = `
#ifdef USE_INST_LOOK
{ float rim=pow(1.-clamp(dot(geometryNormal,geometryViewDir),0.,1.),2.6);
  float hi=0.; 
  #if NUM_DIR_LIGHTS > 0
  hi=smoothstep(.9,.93,dot(geometryNormal,normalize(directionalLights[0].direction+geometryViewDir)));
  #endif
  float ao=mix(.78,1.,smoothstep(.0,.5,vMy));
  reflectedLight.directDiffuse*=mix(1.,ao,uHQ); reflectedLight.indirectDiffuse*=mix(1.,ao,uHQ);
  reflectedLight.directDiffuse+=uRim*(uHQ*(diffuseColor.rgb*.6+vec3(.12,.16,.24))*rim*.28 + uHQ*diffuseColor.rgb*hi*.22); }
#endif`;
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
function animMat(base, amp, bob, outline) {
  base.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime, uAmp: { value: new THREE.Vector4(...amp) }, uBob: { value: bob }, uOutline: { value: outline } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <beginnormal_vertex>', 'calcAnim();\nvec3 objectNormal = animR*vec3(normal);')
      .replace('#include <begin_vertex>', BODY);
    s.uniforms.uHQ = uHQ; s.uniforms.uRim = uRim; s.uniforms.uDet = uDet;
    if (!outline && !base.isMeshDepthMaterial) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define USE_INST_LOOK\nuniform float uHQ; uniform float uRim; uniform float uDet; varying float vGlow; varying float vFlash; varying float vMy; varying vec3 vOP; varying float vSeed;\n' + DETAIL_FN)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gBump>0.) normal=bumpN(-vViewPosition,normal,gH,gBump);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LOOKS)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + DETAIL + '\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.85),vFlash*.85);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGlow*.9;');
  };
  base.customProgramCacheKey = () => outline ? 'llO' : base.isMeshDepthMaterial ? 'llD' : base.isMeshStandardMaterial ? 'llS' : 'llA';
  return base;
}
const OUT = ART ? ART.ink : '#120d0a';
// a kind: one instanced mesh (and its outline) for every copy of one model
function makeKind(key, geo, amp, bob, thick, max = 64) {
  geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage));
  const mesh = new THREE.InstancedMesh(geo, animMat(CRYPT ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .06, side: THREE.DoubleSide }) : new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), amp, bob, 0), max);
  const ol = new THREE.InstancedMesh(geo, animMat(new THREE.MeshBasicMaterial({ color: OUT, side: THREE.BackSide }), amp, bob, thick * (ART ? ART.outline : 1)), max); if (ART && !ART.outline) ol.visible = false;
  ol.instanceMatrix = mesh.instanceMatrix; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (const m of [mesh, ol]) { m.frustumCulled = false; m.count = 0; R.scene.add(m); }
  mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = animMat(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), amp, bob, 0);
  return R.kinds[key] = { mesh, ol, anim: geo.attributes.aAnim, n: 0, max, geo };
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
export function draw(key, x, y, z, ry, s, ph = 0, mv = 0, at = 0, fl = 0) {
  const k = R.kinds[key]; if (!k || k.n >= k.max) return;
  Q.setFromAxisAngle(UPV, ry); M4.compose(V.set(x, y, z), Q, SC.set(s, s, s)); k.mesh.setMatrixAt(k.n, M4);
  k.anim.setXYZW(k.n, ph, mv, at, fl); k.n++;
}
function beginKinds() { for (const k in R.kinds) R.kinds[k].n = 0; }
function endKinds() { for (const key in R.kinds) { const k = R.kinds[key]; if (k.static) continue; k.mesh.count = k.ol.count = k.n; if (k.n) { upd(k.mesh.instanceMatrix, k.n, 16); upd(k.anim, k.n, 4); } } }

// how each kind of body moves (the art kit's beast settings)
const AMP = { person: [[.6, .4, 1.6, .15], .05, .03], boar: [[.8, 0, 0, .4], .06, .035], boarbig: [[.8, 0, 0, .4], .06, .04], wraithlike: [[0, .5, 1.6, 0], 0, .03], wolf: [[.75, 0, 0, .55], .07, .035],
  wasp: [[0, 0, 0, .3], 0, .025], spider: [[.9, 0, 0, 0], .03, .03], harpy: [[.5, 1.2, 1.2, .3], 0, .03], treant: [[.45, .35, 1.4, .2], .05, .04], golempet: [[.45, .4, 1.6, .15], .05, .04],
  giant16: [[.3, .25, 1, .06], .02, .012], salamander16: [[.8, 0, 0, .3], .03, .03], prop: [[0, 0, 0, 0], 0, .03], pet: [[0, .4, 1, .1], .02, .025] };
const plain = { learn: null, race: null, skinTo: null, skinFrom: null, hue: 0, pal: null, ghost: 0, ink: false };
// high quality builds every model smooth and at full detail, with richer colour; low keeps the art kit's faceted low-poly cut
const TOON = { head: .255, torso: .46, leg: .64, sw: .215, limb: .064, hand: 1.08, foot: 1.2, pauld: .9, eye: 1.7, weap: 1.0 };
const BASE = { head: .19, torso: .52, leg: .62, sw: .29, limb: .1, hand: 1.6, foot: 1.7, pauld: 1.25, eye: 1.15, weap: 1.15 };
// people in high quality are smooth, not faceted, with the art kit's opt-in cartoon face (toon)
const sty = (det, o = {}, person = 0) => ({ ...plain, ...BASE, ...(R.hq && person ? (ART ? ART.body : TOON) : {}), toon: R.hq && person ? 1 : 0, faceFn: R.hq && person && ART ? FACES[artName] : null, det: R.hq ? Math.min(1, det * 1.9) : det, facet: R.hq && (person || (ART && ART.smooth)) ? 0 : 1,
  sat: R.hq ? (ART ? ART.sat * (person ? 1 : .85) : person ? 1.5 : person === 0 ? 1.15 : 1.35) : 1.05, ...o });
// cartoon colour: lift dark and muddy colours toward clean, bright ones (high only)
const HSL = {};
function cartoon(geo) { if (!R.hq) return geo; const c = geo.attributes.color; if (!c) return geo; const q = new THREE.Color();
  for (let i = 0; i < c.count; i++) { q.setRGB(c.getX(i), c.getY(i), c.getZ(i)); q.getHSL(HSL); const warm = HSL.h > .015 && HSL.h < .15;   // skin, hair and leather: keep them natural, not orange
    if (ART) { const [ks, kl, add] = ART.col; q.setHSL(HSL.h, Math.min(1, HSL.s * (warm ? Math.min(ks, .8) : ks)), Math.min(.93, HSL.l * kl + add)); }
    else q.setHSL(HSL.h, warm ? Math.min(HSL.s * .72, .52) : Math.min(1, HSL.s * 1.12 + .05), warm ? Math.min(.88, HSL.l * .9 + .06) : Math.min(.92, HSL.l * .82 + .1)); c.setXYZ(i, q.r, q.g, q.b); }
  return geo; }

// ---- the hero, from the character creator
export const LOOK = {
  races: ['human', 'varr', 'grael', 'sallow'], raceName: { human: 'Human', varr: 'Varr', grael: 'Grael', sallow: 'Sallow' },
  skins: { human: ['#f0c8a4', '#e6b48c', '#c8946a', '#8a5a3a', '#5a3a24'], varr: ['#8a6a4a', '#a07a52', '#6a4a32', '#b08a62', '#5a3e2a'], grael: ['#8a8478', '#9a9084', '#6e6a62', '#a89c88', '#5e5a54'], sallow: ['#a8b8bc', '#b8c8c8', '#90a4ac', '#c8d4d0', '#7a8e98'] },
  hair: ['#1a1210', '#3a2a1c', '#6a4424', '#a8482a', '#c9a25a', '#d8d4cc', '#2a3a5a', '#5a2a4a'],
  hairStyles: ['short', 'long', 'bun', 'bald'],
  faces: [{ jaw: 1, brow: -.06, mouth: 'stern' }, { jaw: .9, brow: .04, mouth: 'grin' }, { jaw: 1.15, brow: -.22, mouth: 'stern', beard: .6 }, { jaw: .95, brow: -.12, mouth: 'smirk', scar: 1 }, { jaw: 1.05, brow: -.02, mouth: 'stern', beard: 1.2 }, { jaw: .88, brow: .02, mouth: 'smirk' }],
  robes: [['#3d57c4', '#27398c', '#e8bd4c'], ['#8a1c2a', '#4a0e16', '#e8bd4c'], ['#2f6a3a', '#1c4024', '#c9d2de'], ['#4a3a5a', '#2a2036', '#b9a6ff'], ['#6a5a3a', '#3a3020', '#e6dcc2'], ['#1f6f8a', '#12404f', '#ffb347'], ['#2a2a2e', '#141416', '#c0392b'], ['#b8b0a0', '#7a7266', '#2f5fb0']],
};
export function heroGeo(look) {
  const L = look, race = L.race || 'human', face = LOOK.faces[L.face || 0], rb = LOOK.robes[L.robe || 0], skin = (LOOK.skins[race] || LOOK.skins.human)[L.skin || 0];
  if (CRYPT) return CR.bake(CR.wizard(rb[0], rb[1], rb[2], skin, L), 1);
  setStyle(sty(.4, { race: race === 'human' ? null : race }, 1));
  const hs = LOOK.hairStyles[L.hairStyle || 0];
  const fig = folk({ robe: 1, c1: rb[0], c2: rb[1], c3: rb[2], skin, hair: LOOK.hair[L.hair || 0], hairStyle: hs === 'short' ? undefined : hs, beard: face.beard, beardC: LOOK.hair[L.hair || 0], jaw: face.jaw, brow: face.brow, mouth: face.mouth, scar: face.scar, iris: '#3a5a8a', right: 'staff', mantle: rb[1], hat: L.hood ? 'hood' : undefined, hatC: rb[1] });
  if (race !== 'human') raceDress(fig, race);
  if (R.hq) wizardKit(fig, rb);
  if (R.hq && ART) wizardHead(lastHead, ART.body.head, rb[0], rb[1]);
  const geo = cartoon(bake(fig, 1.1)); setStyle(plain);
  if (race !== 'human') { const r = RACE[race]; for (const n of ['position', 'pivot', 'pivot2']) { const at = geo.attributes[n]; for (let i = 0; i < at.count; i++) at.setXYZ(i, at.getX(i) * r.sx, at.getY(i) * r.sy, at.getZ(i) * r.sx); } geo.computeBoundingSphere(); }
  return geo;
}
// the Luckluster wizard's own kit, added to the art kit's figure: a glowing rune crystal held in a forked staff head,
// a belt with pouches, a ledger book and a guild coin, and rune sigils stitched on the robe's hem
function wizardKit(fig, rb) {
  fig.updateMatrixWorld(true); let staff = null;
  fig.traverse(o => { if (!staff && o.isGroup && Math.abs(o.rotation.x - .95) < .001 && Math.abs(o.rotation.z + .55) < .001) staff = o; });
  const glowC = rb[2], wood = mat('#4a3020'), brass = mat('#c9a04a'), lea = mat('#5c3b22'), lea2 = mat('#3e2716');
  if (staff) { const top = 1.5 * .62; const last = staff.children[staff.children.length - 1]; if (last && last.isMesh) staff.remove(last);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; A(staff, cone(.018, .2, 5), wood, Math.cos(a) * .05, top + .08, Math.sin(a) * .05, Math.sin(a) * .5, 0, -Math.cos(a) * .5); }
    A(staff, tor(.04, .012), brass, 0, top + .01, 0, Math.PI / 2);
    tag(7, A(staff, new THREE.OctahedronGeometry(.075), mat(glowC, 1), 0, top + .14, 0, 0, 0, 0, 1, 1.5, 1));
    A(staff, tor(.03, .008), brass, 0, top - .25, 0, Math.PI / 2); }
  // belt, pouches, a book and the guild's coin, at the waist
  const box3 = new THREE.Box3().setFromObject(fig), hgt = box3.max.y - box3.min.y, wy = box3.min.y + hgt * .47, wk = ART ? ART.body.sw / .215 : 1, wr = .225 * wk;
  A(fig, tor(wr, .03), lea2, 0, wy, 0, Math.PI / 2, 0, 0, 1, 1.15, 1);
  A(fig, box(.07, .06, .03), brass, 0, wy, wr * 1.12);
  A(fig, box(.1, .12, .07), lea, wr * .82, wy - .07, wr * .55, 0, -.6, 0); A(fig, box(.1, .03, .075), lea2, wr * .82, wy - .01, wr * .55, 0, -.6, 0);
  A(fig, box(.08, .1, .06), lea, -wr * .9, wy - .06, wr * .35, 0, .8, 0);
  A(fig, box(.13, .16, .05), mat('#6a1c24'), -wr * .95, wy - .1, -wr * .2, 0, 1.5, .1); A(fig, box(.12, .15, .055), mat('#efe6cf'), -wr * .97, wy - .1, -wr * .2, 0, 1.5, .1);
  tag(0, A(fig, cyl(.04, .04, .012, 10), mat('#ffcf3a', 1), wr * .2, wy - .09, wr * 1.05, Math.PI / 2, 0, 0));
  for (let i = 0; i < 6; i++) { const a = -1.1 + i * .44; A(fig, box(.05, .05, .01), mat(glowC, 1), Math.sin(a) * .33 * wk, box3.min.y + .1, Math.cos(a) * .33 * wk, 0, a, Math.PI / 4); }
}
let heroLook = '', lastLook = null;
export function allyKind(look) { const j = JSON.stringify(look); if (R.kinds.ally && R.kinds.ally.look === j) return; const old = R.kinds.ally; if (old) { R.scene.remove(old.mesh, old.ol); old.geo.dispose(); delete R.kinds.ally; } const a = AMP.person; makeKind('ally', heroGeo(look), a[0], a[1], a[2], 2); R.kinds.ally.look = j; }
export function setHero(look) {
  const j = JSON.stringify(look); if (j === heroLook && R.kinds.hero) return; heroLook = j; lastLook = look;
  const old = R.kinds.hero; if (old) { R.scene.remove(old.mesh, old.ol); old.geo.dispose(); delete R.kinds.hero; }
  const a = AMP.person; makeKind('hero', heroGeo(look), a[0], a[1], a[2], 2);
}
// a foe's model, by its MMO name. Variant v for kinds that come in several looks.
export function foeKind(model, anim, v = 0) {
  if (CRYPT) { const k = 'f:' + model + '#' + (v % 3); if (R.kinds[k]) return k; const m = CR.foeModel(model, v % 3); if (m) { const w = new THREE.Group(); w.add(m); const a = AMP[anim] || AMP.person; makeKind(k, CR.bake(w, 1), a[0], a[1], a[2], 96); return k; } }
  const b = BEASTS[model]; const nv = b && b[2] ? b[2] : 0, vv = nv ? v % nv : -1, key = 'f:' + model + (vv < 0 ? '' : '#' + vv);
  if (R.kinds[key]) return key;
  setStyle(sty(anim === 'person' ? .34 : .4, {}, anim === 'person' || anim === 'wraithlike' ? 1 : false));
  let geo; try { geo = cartoon(bake(b[0](vv), 1)); } catch (e) { console.warn('model', model, e); setStyle(sty(.34, {}, 1)); geo = bake(folk({ bones: 1, c1: '#e6dcc2', skin: '#e6dcc2', right: 'sword' }), 1.1); }
  setStyle(plain); const a = AMP[anim] || AMP.person; makeKind(key, geo, a[0], a[1], a[2], 96); return key;
}
// familiars: the MMO's wisp and flame elementals, small
export function familiarKind(id) {
  const key = 'fam:' + id; if (R.kinds[key]) return key;
  if (CRYPT) { makeKind(key, CR.bake(CR.familiarModel(id), 1), ...AMP.pet, 2); return key; }
  setStyle(sty(.4)); let g;
  let k = .38;
  try { if (id === 'sprite') g = elFlame(); else if (id === 'tide') g = elWave(); else if (id === 'storm') g = elCloud(); else if (id === 'sapling') { g = petSapling(); k = .32; } else if (id === 'pebble') { g = petGuardian(); k = .3; } else g = elWisp(); }
  catch (e) { g = new THREE.Group(); A(g, sph(.3), mat('#c8ffb0', 1), 0, .6, 0); }
  const w = new THREE.Group(); w.add(g); g.scale.setScalar(k); const geo = bake(w, 1); setStyle(plain);
  makeKind(key, geo, ...AMP.pet, 2); return key;
}

// ---- simple shapes for effects (glowing, no outline)
const glowMat = (add = true) => new THREE.MeshBasicMaterial({ vertexColors: false, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
function fxPool(geo, max, add = true, opacity = 1) {
  const m = glowMat(add); m.opacity = opacity; const mesh = new THREE.InstancedMesh(geo, m, max);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); mesh.frustumCulled = false; mesh.count = 0; R.scene.add(mesh);
  return { mesh, n: 0, max };
}
const COL = new THREE.Color();
// colours are parsed once and kept: effects ask for the same few colours thousands of times a second
const CC = new Map();
export function cc(col) { if (typeof col !== 'string') return col; let c = CC.get(col); if (!c) { c = new THREE.Color(col); CC.set(col, c); } return c; }
const EU = new THREE.Euler();
function put(P, x, y, z, sx, sy, sz, col, rx = 0, ry = 0) {
  if (P.n >= P.max) return; Q.setFromEuler(EU.set(rx, ry, 0)); M4.compose(V.set(x, y, z), Q, SC.set(sx, sy, sz));
  P.mesh.setMatrixAt(P.n, M4); P.mesh.setColorAt(P.n, COL.copy(cc(col))); P.n++;
}
// only send the part of a buffer that was used this frame
function upd(attr, n, size) { attr.clearUpdateRanges(); attr.addUpdateRange(0, Math.max(1, n) * size); attr.needsUpdate = true; }
let FX;
export const fx = {
  orb: (x, y, z, r, col) => put(FX.orb, x, y, z, r, r, r, col),
  halo: (x, y, z, r, col) => put(FX.halo, x, y, z, r, r, r, col, -Math.PI / 2),
  ringA: (x, z, r, col, a, y = .1) => { COL.copy(cc(col)).multiplyScalar(a); put(FX.ring, x, y, z, r, r, r, COL, -Math.PI / 2); },
  ring: (x, z, r, col, y = .1) => put(FX.ring, x, y, z, r, r, r, col, -Math.PI / 2),
  disc: (x, z, r, col, y = .09) => put(FX.disc, x, y, z, r, r, r, col, -Math.PI / 2),
  crescent: (x, y, z, r, col, ry) => put(FX.cres, x, y, z, r, r, r, col, 0, ry),
  gem: (x, y, z, s, col, ry) => put(FX.gem, x, y, z, s, s * 1.4, s, col, 0, ry),
  coin: (x, y, z, s, ry) => put(FX.coin, x, y, z, s, s * .35, s, '#ffcf3a', Math.PI / 2, ry),
  beam: (x, z, h, col, w = .35) => put(FX.beam, x, h / 2, z, w, h, w, col),
  wall: (x, z, w, h, ry, col) => put(FX.wall, x, h / 2, z, w, h, 1, col, 0, ry),
  flame: (x, z, s, col, y0 = 0) => { if (SPR) { const sd = (x * 1.37 + z * 2.11) % 1; sprite(3, x, y0 + s * .55, z, s * .62, col, 1, 0, .35, sd); sprite(3, x + .1, y0 + s * .4, z, s * .42, col, .9, 0, .25, sd + .5); sprite(0, x, y0 + s * .35, z, s * 1.1, col, .25); light(x, y0 + s * .7, z, col, 3 * s); } else put(FX.flame, x, y0 + s * .5, z, s * .5, s, s * .5, col); },
  glow: (x, y, z, s, col, a = 1) => sprite(0, x, y, z, s, col, a),
  spark: (x, y, z, s, col, a = 1, rot = 0, st = 0) => sprite(1, x, y, z, s, col, a, rot, st),
  smoke: (x, y, z, s, col, a = .5, seed = 0) => sprite(2, x, y, z, s, col, a, 0, 0, seed),
  fire: (x, y, z, s, col, a = 1, seed = 0) => sprite(3, x, y, z, s, col, a, 0, .35, seed),
  shock: (x, y, z, s, col, a = 1) => sprite(4, x, y, z, s, col, a),
  light,
  chunk: (x, y, z, s, col, rx, ry) => put(FX.chunk, x, y, z, s, s * .7, s, col, rx, ry),
  stain: (x, z, r, col, k) => put(FX.stain, x, .07, z, r * (.6 + .4 * k), r * (.6 + .4 * k), r * (.6 + .4 * k), col, -Math.PI / 2),
};

// ---- soft sprites: camera-facing quads for glow, sparks, smoke, dust and flame, each shaped in the shader
const SPR_VS = `attribute vec4 iPos; attribute vec4 iCol; attribute vec4 iExt; uniform float uTime; varying vec2 vUv; varying vec4 vCol; varying vec3 vExt;
void main(){ vec4 mv=viewMatrix*vec4(iPos.xyz,1.); vec2 c=position.xy; c.y*=1.+iExt.w; float cs=cos(iExt.y),sn=sin(iExt.y); c=vec2(c.x*cs-c.y*sn,c.x*sn+c.y*cs);
  mv.xy+=c*iPos.w; gl_Position=projectionMatrix*mv; vUv=position.xy; vCol=iCol; vExt=iExt.xyz; }`;
const SPR_FS = `uniform float uTime; uniform float uHard; varying vec2 vUv; varying vec4 vCol; varying vec3 vExt;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.62+vn(p*2.3+3.7)*.38; }
void main(){ int k=int(vExt.x+.5); float d=length(vUv), sd=vExt.z; vec3 c=vCol.rgb; float a=0.;
  if(k==0){ a=exp(-d*d*3.2)*(1.-smoothstep(.7,1.,d)); c=mix(c,vec3(1.),exp(-d*d*28.)*.8); }                       // glow: soft, white-hot middle
  else if(k==1){ a=pow(max(0.,1.-d),3.); c=mix(c,vec3(1.),pow(max(0.,1.-d*2.),2.)); }  // spark: small and sharp
  else if(k==2){ float n=fbm(vUv*1.6+sd*7.+vec2(0.,-uTime*.25)); a=(1.-smoothstep(.15,1.,d+(n-.5)*.7))*(.55+.45*n); }  // smoke and dust
  else if(k==3){ vec2 u=vUv; float y=u.y*.5+.5; float n=fbm(vec2(u.x*1.7+sd*9.,u.y*1.3-uTime*2.6+sd*5.));          // a flame tongue
    float w=(1.-y)*.95*(.75+.5*n)+.04; float e=abs(u.x+(n-.5)*.5*y)/w; float body=(1.-smoothstep(.25,1.,e))*(1.-smoothstep(.55+.35*n,1.,y))*smoothstep(-.02,.15,y);
    vec3 hot=mix(vec3(1.,.97,.8),c,smoothstep(.0,.55,e+y*.6)); c=mix(hot,c*.45,smoothstep(.5,1.,y)); a=body; }
  else if(k==4){ a=(1.-smoothstep(.86,1.,d))*smoothstep(.62,.84,d); }                          // a thin bright ring
  if(uHard>.5){ a=step(k==0?.55:.28,a)*.6; c=mix(vCol.rgb,vec3(1.),step(.75,a)*0.); }   // inked effects: flat shapes with hard edges
  gl_FragColor=vec4(c*vCol.a*a, vCol.a*a); }`;
function spritePool(max, add) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const P = { pos: at('iPos'), col: at('iCol'), ext: at('iExt'), n: 0, max, g };
  const m = new THREE.ShaderMaterial({ uniforms: { uTime, uHard }, vertexShader: SPR_VS, fragmentShader: SPR_FS, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor });
  P.mesh = new THREE.Mesh(g, m); P.mesh.frustumCulled = false; P.mesh.renderOrder = add ? 4 : 3; g.instanceCount = 0; R.scene.add(P.mesh); return P;
}
let SPR;
function sprite(kind, x, y, z, size, col, alpha = 1, rot = 0, stretch = 0, seed = 0) {
  const P = kind === 2 ? SPR.smoke : SPR.glow; if (P.n >= P.max) return; const i = P.n++; const C = cc(col);
  P.pos.setXYZW(i, x, y, z, ART ? size * ART.fx : size); P.col.setXYZW(i, C.r, C.g, C.b, alpha); P.ext.setXYZW(i, kind, rot, seed, stretch);
}
// a motion's direction on screen, for streaks: the angle to turn a sprite so it points along (vx, vy, vz)
export function screenAngle(vx, vy, vz) { const [d, h] = camDH(), L = Math.hypot(d, h); return Math.atan2(-vx, (vy * d - vz * h) / L); }
// lights that spells carry: the strongest few near the player each frame (high only)
const LIGHTS = []; let lightWant = [];
function light(x, y, z, col, power) { if (R.hq) lightWant.push({ x, y, z, col, power }); }
function placeLights(fx, fz) {
  lightWant.sort((a, b) => b.power / (1 + Math.hypot(b.x - fx, b.z - fz) ** 2 * .02) - a.power / (1 + Math.hypot(a.x - fx, a.z - fz) ** 2 * .02));
  for (let i = 0; i < LIGHTS.length; i++) { const L = LIGHTS[i], w = lightWant[i]; if (w) { L.position.set(w.x, w.y, w.z); L.color.set(w.col); L.intensity = w.power; } else L.intensity = 0; }
  lightWant = [];
}

// ---- scene
export function init(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1c2420'); scene.fog = new THREE.Fog('#1c2420', 22, 48);
  const cam = new THREE.PerspectiveCamera(48, 1, .5, 120);
  const hemi = new THREE.HemisphereLight('#c8d8c0', '#2a2418', 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d8', 1.6); sun.position.set(-8, 14, 6); scene.add(sun, sun.target);
  gl.shadowMap.type = THREE.PCFSoftShadowMap; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  const torch = new THREE.PointLight('#ffa858', 0, 13, 1.3); scene.add(torch);
  Object.assign(R, { gl, scene, cam, hemi, sun, torch });
  FX = {
    orb: fxPool(new THREE.IcosahedronGeometry(1, 1), 400), halo: fxPool(new THREE.CircleGeometry(1, 16), 300, true, .35),
    ring: fxPool(new THREE.RingGeometry(.86, 1, 40), 120, true, .85), disc: fxPool(new THREE.CircleGeometry(1, 32), 80, false, .32),
    cres: fxPool(crescentGeo(), 80), gem: fxPool(new THREE.OctahedronGeometry(.5), 300), coin: fxPool(new THREE.CylinderGeometry(.5, .5, .5, 10), 200, false),
    beam: fxPool(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), 80, true, .4), wall: fxPool(new THREE.PlaneGeometry(1, 1), 40, true, .5),
    flame: fxPool(new THREE.ConeGeometry(1, 1, 6), 260, true, .8),
    chunk: fxPool(new THREE.DodecahedronGeometry(.6, 0), 300, false), stain: fxPool(new THREE.CircleGeometry(1, 12), 60, false, .45),
  };
  FX.chunk.mesh.material = new THREE.MeshToonMaterial({ gradientMap: ramp }); FX.chunk.mesh.material.transparent = false;
  FX.chunk.mesh.castShadow = true;
  SPR = { glow: spritePool(1600, true), smoke: spritePool(500, false) };
  for (let i = 0; i < (CRYPT ? 5 : 3); i++) { const L = new THREE.PointLight('#ffffff', 0, CRYPT ? 12 : 9, 1.6); LIGHTS.push(L); scene.add(L); }
  FX.wall.mesh.material.side = THREE.DoubleSide; FX.beam.mesh.material.side = THREE.DoubleSide; FX.cres.mesh.material.side = THREE.DoubleSide;
  setQuality(R.quality || 'high'); addEventListener('resize', resize);
}
// ---- graphics setting. High: real shadows, stronger sun, sharper picture, glow, and a soft blur at the far edge of view.
// Low: the original look (no shadows, no after-effects).
// brightness: 0 is the darkest look, 1 the brightest. Lifts the shadows, adds fill light, thins the fog at the edges.
export function setBright(v) { R.lift = v; if (PP) PP.comp.uniforms.uLift.value = v; applyLight(); }
function applyLight() { if (!ART || !R.hemi) return; const v = R.lift || 0, tw = TW.on ? 1.8 : 1; R.hemi.intensity = ART.hemi[2] * (1 + v * 1.6) * tw; R.sun.intensity = ART.sun[1] * (1 + v * .5) * (TW.on ? 1.5 : 1); if (ART.torch) R.torch.intensity = ART.torch[1] * (1 + v * .6); }
export function setQuality(q) {
  if (ART) q = 'high';   // the trial looks are built on the high setting
  const was = R.hq; R.quality = q; R.hq = q !== 'low'; const gl = R.gl; uHQ.value = R.hq ? 1 : 0;
  if (was !== undefined && was !== R.hq) { R.stale = 1;   // models are rebuilt in the new cut: the hero and guild stage now, everything else on the next floor
    if (R.kinds.hero && lastLook) { heroLook = ''; setHero(lastLook); }
    if (R.kinds.stage) { R.scene.remove(R.kinds.stage.mesh, R.kinds.stage.ol); delete R.kinds.stage; stageG = null; if (R.menu) menu(true); } }
  gl.shadowMap.enabled = R.hq; R.sun.castShadow = R.hq; for (const L of LIGHTS) L.visible = R.hq;
  R.hemi.intensity = R.hq ? 1.25 : 1.5; R.sun.intensity = R.hq ? 2.3 : 1.6; R.sun.color.set(R.hq ? '#fff0dc' : '#fff0d8');
  R.hemi.color.set(R.hq ? '#d8e4ff' : '#c8d8c0'); R.hemi.groundColor.set(R.hq ? '#4a4070' : '#2a2418'); setRamp(R.hq);
  if (ART) { R.hemi.color.set(ART.hemi[0]); R.hemi.groundColor.set(ART.hemi[1]); R.hemi.intensity = ART.hemi[2]; R.sun.color.set(ART.sun[0]); R.sun.intensity = ART.sun[1]; uRim.value = ART.rim; uDet.value = ART.det;
    if (ART.torch) { R.torch.color.set(ART.torch[0]); R.torch.intensity = ART.torch[1]; R.torch.distance = ART.torch[2]; } applyLight(); }
  R.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; if (o.customDepthMaterial) o.customDepthMaterial.needsUpdate = true; });
  if (R.hq && !PP) makePP(); resize();
}
// after-effects: draw the scene into a texture, then blur and brighten copies of it, then put it all on screen
let PP = null;
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
function makePP() {
  const half = R.gl.extensions.has('EXT_color_buffer_float') || R.gl.extensions.has('EXT_color_buffer_half_float');
  const mk = (samples = 0) => new THREE.WebGLRenderTarget(4, 4, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples, depthBuffer: !!samples });
  const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  PP = { main: mk(4), half: mk(), q1: mk(), q2: mk(), e1: mk(), e2: mk(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new THREE.Scene(), hdr: half };
  PP.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); PP.quad.frustumCulled = false; PP.scene.add(PP.quad);
  PP.down = sm(`uniform sampler2D tSrc; uniform vec2 uTex; uniform float uThr; varying vec2 vUv;
    void main(){ vec3 c=(texture2D(tSrc,vUv+uTex*vec2(-.5,-.5)).rgb+texture2D(tSrc,vUv+uTex*vec2(.5,-.5)).rgb+texture2D(tSrc,vUv+uTex*vec2(-.5,.5)).rgb+texture2D(tSrc,vUv+uTex*vec2(.5,.5)).rgb)*.25;
      if(uThr>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uThr,uThr+.35,l); } gl_FragColor=vec4(c,1.); }`, { tSrc: { value: null }, uTex: { value: new THREE.Vector2() }, uThr: { value: 0 } });
  PP.blur = sm(`uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tSrc,vUv).rgb*.227; c+=(texture2D(tSrc,vUv+uDir*1.385).rgb+texture2D(tSrc,vUv-uDir*1.385).rgb)*.316; c+=(texture2D(tSrc,vUv+uDir*3.231).rgb+texture2D(tSrc,vUv-uDir*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
  const A_ = ART ? ART.post : { sat: 1.16, con: 1.05, vig: .75, tint: [1, 1, 1], glow: .9, tilt: 1, levels: 0, ink: 0, noise: 0 };
  PP.comp = sm(`uniform sampler2D tMain, tBlur, tGlow; uniform float uGlow, uTilt, uSat, uCon, uVig, uLev, uInk, uNoise, uAces, uExp, uLift; uniform vec3 uTint; uniform vec2 uPx; varying vec2 vUv;
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
    float lum(vec2 o){ return dot(texture2D(tMain,vUv+o*uPx).rgb,vec3(.3,.59,.11)); }
    float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 c=texture2D(tMain,vUv).rgb, b=texture2D(tBlur,vUv).rgb;
      float t=smoothstep(.6,1.,vUv.y)+(1.-smoothstep(0.,.16,vUv.y))*.55; c=mix(c,b,clamp(t*uTilt,0.,1.));
      c+=texture2D(tGlow,vUv).rgb*uGlow;
      vec2 d=vUv-.5; c*=max(0.,1.-dot(d,d)*uVig*(1.-uLift*.6));
      c*=uExp; if(uAces>.5) c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);   // film-like response: bright fire rolls off, darks stay rich
      c=srgb(max(c,0.)); c=pow(c,vec3(1./(1.+uLift*1.1)));   // brightness setting: opens up the shadows far more than the highlights
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,uSat); c=(c-.5)*uCon+.5; c*=uTint;
      if(uLev>0.){ c=floor(c*uLev+.5)/uLev; }                                  // flat steps of colour, like printed ink
      if(uInk>0.){ float gx=lum(vec2(1.5,0.))-lum(vec2(-1.5,0.)), gy=lum(vec2(0.,1.5))-lum(vec2(0.,-1.5)); float e=smoothstep(.14,.34,length(vec2(gx,gy)));
        c=mix(c,vec3(.1,.07,.05),e*.75);                                       // drawn lines where shapes meet
        float pap=vn(gl_FragCoord.xy*.02)*.6+vn(gl_FragCoord.xy*.11)*.4; c*=.86+pap*.2; }   // paper
      c+=(h2(gl_FragCoord.xy)-.5)*uNoise;
      gl_FragColor=vec4(c,1.); }`, { tMain: { value: null }, tBlur: { value: null }, tGlow: { value: null }, uGlow: { value: A_.glow }, uTilt: { value: 1 }, uSat: { value: A_.sat }, uCon: { value: A_.con }, uVig: { value: A_.vig },
        uAces: { value: A_.aces || 0 }, uLift: { value: R.lift || 0 }, uExp: { value: A_.exp || 1 }, uLev: { value: A_.levels }, uInk: { value: A_.ink }, uNoise: { value: A_.noise }, uTint: { value: new THREE.Vector3(...A_.tint) }, uPx: { value: new THREE.Vector2() } });
  PP.tiltK = A_.tilt;
}
function pass(mat, src, dst) { PP.quad.material = mat; if (src) mat.uniforms.tSrc.value = src.texture; R.gl.setRenderTarget(dst); R.gl.render(PP.scene, PP.cam); }
function out(cam, tilt = 1) {
  const gl = R.gl; if (!R.hq || !PP) { gl.setRenderTarget(null); gl.render(R.scene, cam); return; }
  gl.setRenderTarget(PP.main); gl.render(R.scene, cam);
  const D = PP.down.uniforms, B = PP.blur.uniforms;
  D.uThr.value = 0; D.uTex.value.set(1 / PP.main.width, 1 / PP.main.height); pass(PP.down, PP.main, PP.half);
  D.uTex.value.set(1 / PP.half.width, 1 / PP.half.height); pass(PP.down, PP.half, PP.q1);
  B.uDir.value.set(1 / PP.q1.width, 0); pass(PP.blur, PP.q1, PP.q2); B.uDir.value.set(0, 1 / PP.q1.height); pass(PP.blur, PP.q2, PP.q1);
  D.uThr.value = PP.hdr ? .85 : .72; pass(PP.down, PP.half, PP.e1); D.uThr.value = 0;
  for (const k of [1, 2.2]) { B.uDir.value.set(k / PP.e1.width, 0); pass(PP.blur, PP.e1, PP.e2); B.uDir.value.set(0, k / PP.e1.height); pass(PP.blur, PP.e2, PP.e1); }
  const C = PP.comp.uniforms; C.tMain.value = PP.main.texture; C.tBlur.value = PP.q1.texture; C.tGlow.value = PP.e1.texture; C.uTilt.value = tilt * PP.tiltK; C.uPx.value.set(1 / PP.main.width, 1 / PP.main.height);
  PP.quad.material = PP.comp; gl.setRenderTarget(null); gl.render(PP.scene, PP.cam);
}
function crescentGeo() { const s = new THREE.Shape(); s.absarc(0, 0, 1, -1.2, 1.2, false); s.absarc(-.35, 0, .82, 1.05, -1.05, true); const g = new THREE.ShapeGeometry(s, 16); g.rotateX(-Math.PI / 2); return g; }
export function resize() {
  const w = innerWidth, h = innerHeight;
  // high: as sharp as the screen allows, up to about 3.2 million pixels; low: as before
  R.gl.setPixelRatio((R.hq ? Math.min(devicePixelRatio || 1, 3, Math.sqrt(2.6e6 / (w * h))) : Math.min(devicePixelRatio || 1, 2)) * (R.dyn || 1)); R.gl.setSize(w, h, false);
  if (PP) { const v = R.gl.getDrawingBufferSize(new THREE.Vector2()), X = v.x, Y = v.y; PP.main.setSize(X, Y); PP.half.setSize(X >> 1, Y >> 1); for (const t of [PP.q1, PP.q2, PP.e1, PP.e2]) t.setSize(Math.max(1, X >> 2), Math.max(1, Y >> 2)); } R.cam.aspect = w / h; R.cam.updateProjectionMatrix(); R.portrait = h > w;
}
// keeps the game smooth: if frames run slow, draw at a slightly lower resolution; when there is room again, go back up
const PERF = { t: 0, n: 0, sum: 0, last: 0 };
function watchPerf() { const now = performance.now(), dt = now - (PERF.last || now); PERF.last = now; if (dt > 200) return; PERF.sum += dt; PERF.n++;
  if (PERF.n >= 90) { const avg = PERF.sum / PERF.n; PERF.n = PERF.sum = 0; const d = R.dyn || 1;
    if (avg > 23 && d > .6) { R.dyn = Math.max(.6, d - .1); resize(); } else if (avg < 15 && d < 1) { R.dyn = Math.min(1, d + .05); resize(); } } }
export function frame(t, focus, shake = 0) {
  watchPerf();
  uTime.value = t; const c = R.cam, [dist, hgt] = camDH(), cd = Math.hypot(dist, hgt), fd = ART ? ART.fogD : [2, 26];
  R.scene.fog.near = cd + fd[0]; R.scene.fog.far = cd + fd[1]; R.torch.position.set(focus.x, 2.4, focus.z + .3);
  c.position.set(focus.x + (Math.random() - .5) * shake, hgt, focus.z + dist + (Math.random() - .5) * shake); c.lookAt(focus.x, 0, focus.z + (R.portrait ? .5 : 0));
  sunAt(focus.x, focus.z - (R.portrait ? 4 : 2));
  if (level && level.braz) for (const b of level.braz) if (Math.abs(b.x - focus.x) < 17 && Math.abs(b.z - focus.z) < 14) { fx.flame(b.x, b.z, .85 + .1 * Math.sin(t * 9 + b.x), '#ff8a3c', 1.42); light(b.x, 2.1, b.z, '#ff8a3c', 9 * (.8 + .2 * Math.sin(t * 11 + b.x) * Math.sin(t * 6.1 + b.z))); }
  endKinds(); for (const k in FX) { const P = FX[k]; P.mesh.count = P.n; if (P.n) { upd(P.mesh.instanceMatrix, P.n, 16); upd(P.mesh.instanceColor, P.n, 3); } }
  endSprites(); placeLights(focus.x, focus.z);
  out(c); beginKinds(); for (const k in FX) FX[k].n = 0; for (const k in SPR) SPR[k].n = 0;
}

// the sun's shadow box follows the player, snapped to whole shadow texels so edges don't shimmer
function endSprites() { for (const k in SPR) { const P = SPR[k]; P.g.instanceCount = P.n; if (P.n) { upd(P.pos, P.n, 4); upd(P.col, P.n, 4); upd(P.ext, P.n, 4); } } }
function sunAt(x, z) { const st = 48 / 2048, sx = Math.round(x / st) * st, sz = Math.round(z / st) * st; R.sun.position.set(sx - 16, 28, sz + 12); R.sun.target.position.set(sx, 0, sz); R.sun.target.updateMatrixWorld(); }
// ---- the floor: ground, scenery and water for one generated map
let level = null;
export function clearLevel() {
  if (R.stale) { R.stale = 0; for (const k of Object.keys(SCEN)) delete SCEN[k];
    for (const k of Object.keys(R.kinds)) if (k.startsWith('f:') || k.startsWith('fam:')) { R.scene.remove(R.kinds[k].mesh, R.kinds[k].ol); R.kinds[k].geo.dispose(); delete R.kinds[k]; } }
  if (!level) return; for (const o of level.objs) { R.scene.remove(o); o.geometry && o.geometry.dispose(); }
  for (const k of level.kinds) { const K = R.kinds[k]; if (K) { R.scene.remove(K.mesh, K.ol); delete R.kinds[k]; } } level = null;
}
const SCEN = {};
function scenGeo(name, S) {
  const ck = name + '|' + (Object.keys(STYLES).find(k => STYLES[k] === S) || 'x');   // per region style: a Brannoch tree is not a Duhrmarrow tree
  if (SCEN[ck]) return SCEN[ck];
  if (CRYPT) { const reg = S === STYLES.vault ? 'vault' : S === STYLES.ruin ? 'ruin' : S === STYLES.storm ? 'storm' : S === STYLES.ember ? 'ember' : S === STYLES.steppe ? 'steppe' : 'marsh', w = new THREE.Group(); w.add(CR.scenery(name, reg)); return SCEN[ck] = CR.bake(w, 1); }
  setStyle(sty(.4)); let g;
  if (name.startsWith('tree')) g = treeOf(S, +name[4] || 0, +name[5] || 0);
  else if (name.startsWith('rock')) g = bigRock(S, S.stone, S.stone2, +name[4] || 0);
  else if (name.startsWith('grave')) g = headstone(S, +name[5] || 0);
  else if (name === 'mound') g = barrowMound(S);
  else if (name === 'stair') g = stairRing(S);
  else if (name === 'chest') g = chest(S, 0);
  else if (name === 'chestOpen') g = chest(S, 1);
  else if (name === 'tablet') g = tablet();
  else if (name === 'egg') g = egg();
  else if (name === 'spawner') g = spawner(S);
  else if (name === 'crystal') g = crystal(S);
  else if (name === 'wyrmhead') g = wyrmPart(1);
  else if (name === 'wyrmseg') g = wyrmPart(0);
  else g = (PIECE[name] ? PIECE[name](S, 0) : new THREE.Group());
  const w = new THREE.Group(); w.add(g); SCEN[ck] = bake(w, 1); setStyle(plain); return SCEN[ck];
}
// A burial mound: earth over stone, a dark doorway, a ring of standing stones. In the art kit's way of building.
function barrowMound(S) {
  const g = new THREE.Group(), earth = mat('#4a5a3a'), turf = mat('#5a7a44'), st = mat(S.stone), st2 = mat(S.stone2), dk = mat('#0c0a08');
  A(g, sph(2.6), earth, 0, -.4, 0, 0, 0, 0, 1, .62, 1); A(g, sph(2.5), turf, 0, -.25, 0, 0, 0, 0, 1, .6, 1);
  A(g, box(1.3, 1.5, .5), st, 0, .55, 2.1); A(g, box(.9, 1.1, .3), dk, 0, .5, 2.33, 0, 0, 0, 1, 1, 1, false); A(g, box(1.7, .3, .6), st2, 0, 1.35, 2.15);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .4; A(g, box(.35, 1.1 + (i % 3) * .25, .25), i % 2 ? st : st2, Math.cos(a) * 3.1, .5, Math.sin(a) * 3.1, 0, -a, (i % 2 - .5) * .15); }
  for (let i = 0; i < 6; i++) A(g, cone(.05, .5, 4), mat('#8a9a5a'), Math.cos(i) * 1.6, 1.25 + Math.sin(i * 3) * .1, Math.sin(i * 2) * 1.2);
  return g;
}
function stairRing(S) {
  const g = new THREE.Group(), st = mat(S.stone), st2 = mat(S.stone2), dk = mat('#05080a'), gl = mat('#8affe0', 1);
  A(g, cyl(1.7, 1.9, .3, 16), st, 0, .15, 0); A(g, cyl(1.3, 1.3, .32, 16), dk, 0, .17, 0, 0, 0, 0, 1, 1, 1, false);
  for (let i = 0; i < 4; i++) A(g, box(1.0 - i * .15, .1, .3), st2, 0, .3 - i * .12, -.6 + i * .3);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; A(g, box(.3, 1.6, .3), i % 2 ? st : st2, Math.cos(a) * 2.2, .8, Math.sin(a) * 2.2, 0, -a, 0); tag(7, A(g, sph(.1), gl, Math.cos(a) * 2.2, 1.75, Math.sin(a) * 2.2)); }
  return g;
}
function chest(S, open) {
  const g = new THREE.Group(), wd = mat(S.wood), wd2 = mat(S.wood2), mt = mat('#c9a04a'), gl = mat('#ffd27a', 1);
  A(g, box(1.0, .55, .65), wd, 0, .28, 0); for (const x of [-.42, 0, .42]) A(g, box(.07, .58, .68), mt, x, .29, 0);
  const lid = J(g, 0, .55, -.32, open ? -1.9 : 0, 0, 0); A(lid, cyl(.33, .33, 1.0, 10, ), wd2, 0, 0, .32, 0, 0, Math.PI / 2, 1, 1, 1); A(lid, box(.14, .16, .06), mt, 0, -.02, .66);
  if (open) A(g, box(.85, .1, .5), gl, 0, .55, 0); return g;
}
// A restless grave: a cracked headstone over a mound of turned earth, with a cold light leaking from it.
function spawner(S) { const g = new THREE.Group(), w = new THREE.Group(); g.add(w); const hs = headstone(S, 2); hs.scale.setScalar(1.3); w.add(hs);
  A(g, sph(.9), mat('#3a3024'), 0, -.25, 0, 0, 0, 0, 1, .45, 1.2); for (let i = 0; i < 4; i++) tag(7, A(g, sph(.09), mat('#c8a8ff', 1), Math.cos(i * 1.7) * .5, .15, Math.sin(i * 1.7) * .6));
  tag(60, A(g, new THREE.OctahedronGeometry(.16), mat('#b48cff', 1), 0, 1.9, 0)); return g; }
// Glass that grew out of the sand: a cluster of long crystals, glowing at the tips.
function crystal(S) { const g = new THREE.Group(), cols = ['#8ad8e8', '#b8f0ff', '#6ab8d0', '#e0f8ff'];
  for (let i = 0; i < 6; i++) { const a = i * 1.9, rr = i ? .35 + (i % 3) * .2 : 0, h = 1.6 - i * .18;
    const c = A(g, cone(.22 - i * .015, h, 5), mat(cols[i % 4]), Math.cos(a) * rr, h / 2, Math.sin(a) * rr, (i ? .35 : 0) * Math.sin(a), 0, (i ? .35 : 0) * Math.cos(a));
    if (i < 3) tag(7, A(g, new THREE.OctahedronGeometry(.08), mat('#ffffff', 1), Math.cos(a) * rr + Math.sin(a) * .2 * (i ? 1 : 0), h + .02, Math.sin(a) * rr)); }
  A(g, cyl(.6, .8, .15, 7), mat('#c2a472'), 0, .05, 0); return g; }
// The Prism Wyrm, in pieces: a faceted glass head with mandibles, and ringed glass segments for the body.
function wyrmPart(head) { const g = new THREE.Group(), glass = mat('#8ad8e8'), dark = mat('#2a6a7a'), glow = mat('#e8fcff', 1);
  if (head) { A(g, new THREE.OctahedronGeometry(.9), glass, 0, 0, 0, 0, 0, 0, 1, .8, 1.3); A(g, cone(.18, .9, 5), dark, .45, -.1, .9, Math.PI / 2 - .3, 0, -.4); A(g, cone(.18, .9, 5), dark, -.45, -.1, .9, Math.PI / 2 - .3, 0, .4);
    tag(7, A(g, sph(.12), glow, .32, .3, .7)); tag(7, A(g, sph(.12), glow, -.32, .3, .7)); for (let i = 0; i < 4; i++) A(g, cone(.1, .6, 4), mat('#c8f4ff'), Math.cos(i * 1.57) * .5, .5, -.3 + Math.sin(i * 1.57) * .2, -.6, 0, 0); }
  else { A(g, new THREE.OctahedronGeometry(.75), glass, 0, 0, 0, 0, Math.PI / 4, 0, 1, .75, 1); A(g, tor(.62, .08), dark, 0, 0, 0, Math.PI / 2); tag(7, A(g, sph(.1), glow, 0, .55, 0)); for (const s of [-1, 1]) A(g, cone(.08, .5, 4), mat('#c8f4ff'), s * .6, .1, 0, 0, 0, s * 1.2); }
  return g; }
export function wyrmKinds() { const S = STYLES.steppe; for (const k of ['wyrmhead', 'wyrmseg']) { const key = scenKind(k, S, k === 'wyrmseg' ? 12 : 2); R.kinds[key].static = 0; } }
function tablet() { const g = new THREE.Group(); A(g, box(.5, .7, .14), mat('#8a8496'), 0, .45, 0, 0, 0, .1); A(g, box(.32, .08, .16), mat('#ffd27a', 1), 0, .55, 0, 0, 0, .1); A(g, box(.08, .32, .16), mat('#ffd27a', 1), 0, .45, 0, 0, 0, .1); return g; }
function egg() { const g = new THREE.Group(); A(g, sph(.35), mat('#d8ccb0'), 0, .4, 0, 0, 0, 0, 1, 1.3, 1); for (let i = 0; i < 5; i++) A(g, sph(.07), mat('#6a8a5a'), Math.cos(i * 1.3) * .3, .3 + i * .08, Math.sin(i * 1.3) * .3); return g; }
export function spawnerKind(style) { const k = scenKind('spawner', STYLES[style] || STYLES.marsh, 24); R.kinds[k].static = 0; return k; }
export function scenKind(name, S, max) {
  const key = 's:' + name; if (R.kinds[key]) return key;
  const geo = scenGeo(name, S).clone(); makeKind(key, geo, ...AMP.prop, max); if (level) level.kinds.push(key); return key;
}
// static placements are drawn every frame through draw(); dynamic things (chests, tablets) also use draw()
const MARSH = { walk: ['#44503a', '#4a5640'], bog: '#14201c', specks: ['#2e3a28', '#5a6a44', '#3a3428', '#6a7a4a'], water: '#1e3a3a', fog: '#1c2420' };
export function buildLevel(map, styleName, groundCol = MARSH) {
  clearLevel(); const S = STYLES[styleName] || STYLES.marsh, Gc = groundCol; level = { objs: [], kinds: [], S };
  const { W, H, cells } = map, hq = R.hq, cv = document.createElement('canvas'), px = hq ? 16 : 8; cv.width = W * px; cv.height = H * px; const g = cv.getContext('2d');
  g.fillStyle = Gc.bog; g.fillRect(0, 0, cv.width, cv.height);
  // bog water around everything, darker; walkable ground in mud and moss
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cells[y * W + x] === 1) { g.fillStyle = (x * 7 + y * 13) % 5 ? Gc.walk[0] : Gc.walk[1]; g.fillRect(x * px - 2, y * px - 2, px + 4, px + 4); }
  const k = px / 8;
  g.globalAlpha = .35; for (let i = 0; i < 4000 * k * k; i++) { const x = Math.random() * cv.width, y = Math.random() * cv.height; g.fillStyle = Gc.specks[i % 4]; g.beginPath(); g.arc(x, y, (1 + Math.random() * 3) * (hq ? 1.3 : 1), 0, 7); g.fill(); }
  g.globalAlpha = .5; g.filter = `blur(${3 * k}px)`; g.drawImage(cv, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  if (hq && (!ART || ART.grain)) groundDetail(g, cv, Gc);
  if (hq && ART) { g.globalAlpha = ART.ground[1]; g.fillStyle = ART.ground[0]; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1;
    if (ART.hatch) { g.strokeStyle = '#1a120c'; g.lineCap = 'round';   // pen strokes: short hatches and a few stones drawn as outlines
      for (let i = 0; i < cv.width * cv.height / 2600; i++) { const x = Math.random() * cv.width, y = Math.random() * cv.height, a = -.6 + Math.random() * .3, l = 5 + Math.random() * 9; g.globalAlpha = .28; g.lineWidth = 1.3; g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(x + k * 4, y + k * 1.5); g.lineTo(x + k * 4 + Math.cos(a) * l, y + k * 1.5 + Math.sin(a) * l); } g.stroke(); }
      for (let i = 0; i < cv.width * cv.height / 9000; i++) { g.globalAlpha = .5; g.lineWidth = 1.6; g.beginPath(); g.ellipse(Math.random() * cv.width, Math.random() * cv.height, 3 + Math.random() * 5, 2 + Math.random() * 3, Math.random(), 0, 7); g.stroke(); } g.globalAlpha = 1; } }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = R.gl.capabilities.getMaxAnisotropy();
  // high: the ground has shape. Paths stay nearly flat with small bumps; off the path it sinks into pools (bog, glass)
  // or rises into banks (Brannoch's ash), so the walkable ground reads as a path through something.
  const hAt = hq ? heightField(map, Gc) : () => 0; level.hAt = hAt;
  const pg = new THREE.PlaneGeometry(W, H, hq ? W * 2 : 1, hq ? H * 2 : 1);
  if (hq) { const P = pg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, hAt(P.getX(i) + W / 2, H / 2 - P.getY(i))); pg.computeVertexNormals(); }
  let gmat = new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp });
  if (CRYPT) { // the same picture, in grey, tells the light where the ground is rough; fire in the ash and glints in the glass glow by themselves
    const ev = document.createElement('canvas'); ev.width = cv.width; ev.height = cv.height; const e = ev.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, ev.width, ev.height);
    if (Gc.fires) for (let i = 0; i < W * H / 70; i++) { let x = Math.random() * ev.width, y = Math.random() * ev.height; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { x += (Math.random() - .5) * 34; y += (Math.random() - .5) * 34; pts.push([x, y]); } for (const [w, c] of [[3.5, 'rgba(255,70,10,.25)'], [1.1, '#e04a0c']]) { e.strokeStyle = c; e.lineWidth = w; e.lineJoin = 'round'; e.beginPath(); pts.forEach((p, i) => i ? e.lineTo(p[0], p[1]) : e.moveTo(p[0], p[1])); e.stroke(); } }
    if (Gc.veins) { for (let i = 0; i < W * H / 60; i++) { let x = Math.random() * ev.width, y = Math.random() * ev.height; e.strokeStyle = '#a8842a'; e.lineWidth = 1; e.beginPath(); e.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - .5) * 40; y += (Math.random() - .5) * 40; e.lineTo(x, y); } e.stroke(); } for (let i = 0; i < W * H / 220; i++) { e.strokeStyle = '#1e8a78'; e.lineWidth = 1.6; e.beginPath(); e.arc(Math.random() * ev.width, Math.random() * ev.height, 8 + Math.random() * 10, 0, 6.283); e.stroke(); } }
    if (Gc.runes) for (let i = 0; i < W * H / 26; i++) { const x = Math.random() * ev.width, y = Math.random() * ev.height, s = 5 + Math.random() * 6; e.strokeStyle = i % 4 ? '#6a48c8' : '#c89a3a'; e.lineWidth = 1.3; e.beginPath(); if (i % 3 === 0) e.arc(x, y, s, 0, 6.283); else { e.moveTo(x - s, y); e.lineTo(x + s, y); e.moveTo(x, y - s); e.lineTo(x, y + s * (i % 2)); e.moveTo(x - s * .6, y + s * .6); e.lineTo(x + s * .6, y - s * .6); } e.stroke(); }
    if (Gc.glass) for (let i = 0; i < W * H * .35; i++) { e.fillStyle = i % 3 ? '#3a98b0' : '#9adcec'; e.fillRect(Math.random() * ev.width, Math.random() * ev.height, 1.2, 1.2); }
    const et = new THREE.CanvasTexture(ev); et.colorSpace = THREE.SRGBColorSpace; const bt = new THREE.CanvasTexture(cv);
    gmat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: bt, bumpScale: 3, roughness: .9, emissive: '#ffffff', emissiveMap: et, emissiveIntensity: Gc.fires ? .6 : Gc.glass ? .9 : Gc.runes ? .55 : Gc.veins ? .6 : 0 }); }
  const ground = new THREE.Mesh(pg, gmat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, H / 2); ground.receiveShadow = true; R.scene.add(ground); level.objs.push(ground);
  // water pools in the bog, a little above the ground so they catch the light
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W + 60, H + 60), CRYPT ? new THREE.MeshStandardMaterial({ color: Gc.veins ? '#04100e' : Gc.runes ? '#0a0814' : Gc.snow ? '#10141e' : Gc.fires ? '#3a0c04' : Gc.glass ? '#0e4450' : '#0c1c22', roughness: Gc.snow ? 1 : Gc.runes ? .25 : .06, metalness: Gc.snow ? 0 : .6, emissive: Gc.fires ? '#5a1404' : Gc.glass ? '#06262e' : '#000000' }) : new THREE.MeshToonMaterial({ color: ART && ART.hatch ? '#5a4a34' : Gc.water, gradientMap: ramp, transparent: true, opacity: hq ? .7 : .55, emissive: Gc.fires ? '#3a0a00' : Gc.glass && hq ? '#0a3a44' : '#000000' }));
  water.rotation.x = -Math.PI / 2; water.position.set(W / 2, hq && !Gc.fires ? -.2 : -.05, H / 2); water.receiveShadow = true; R.scene.add(water); level.objs.push(water);
  // scenery kinds, sized to the counts the map wants
  // the Crypt look lights its rooms with braziers
  level.braz = []; let scen = map.scenery;
  if (CRYPT) { const ok = (x, z) => cells[Math.floor(z) * W + Math.floor(x)] === 1; for (const rm of map.rooms) for (const [dx, dz] of [[-3.2, -2.6], [3.2, 2.4]]) { const x = rm.cx + dx, z = rm.cz + dz; if (ok(x, z) && ok(x + .6, z) && ok(x - .6, z) && !map.scenery.some(p => Math.hypot(p.x - x, p.z - z) < 1.2)) level.braz.push({ k: 'brazier', x, z, s: 1, ry: 0 }); }
    scen = map.scenery.concat(level.braz); }
  const count = {}; for (const p of scen) count[p.k] = (count[p.k] || 0) + 1;
  for (const k in count) { const key = scenKind(k, S, count[k]); const K = R.kinds[key]; K.static = 1; K.n = 0; }
  for (const p of scen) { const K = R.kinds['s:' + p.k]; Q.setFromAxisAngle(UPV, p.ry); M4.compose(V.set(p.x, hAt(p.x, p.z) - .04, p.z), Q, SC.set(p.s, p.s, p.s)); K.mesh.setMatrixAt(K.n, M4); K.anim.setXYZW(K.n, p.x, 0, 0, 0); K.n++; }
  for (const k in count) { const K = R.kinds['s:' + k]; K.mesh.count = K.ol.count = K.n; K.mesh.instanceMatrix.needsUpdate = true; K.anim.needsUpdate = true; }
  for (const k of ['chest', 'chestOpen', 'tablet', 'egg', 'stair']) scenKind(k, S, 12);
  for (const k of ['chest', 'chestOpen', 'tablet', 'egg', 'stair']) R.kinds['s:' + k].static = 0;
  scene().fog.color.set(Gc.fog); if (ART) scene().fog.color.lerp(cc(ART.fog[0]), ART.fog[1]); scene().background.copy(scene().fog.color);
  // a burning forest: some of the edge trees carry flames (drawn each frame near the player)
  map.fires = Gc.fires ? map.scenery.filter((p, i) => p.k.startsWith('tree') && i % 3 === 0).map(p => ({ x: p.x, z: p.z, y: hAt(p.x, p.z), s: 1 + p.s * 1.2 })) : null;
}
// smooth value noise, for the ground's shape
function vnoise(x, z) { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, h = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz), a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz; }
function heightField(map, Gc) {
  const { W, H, cells } = map, D = new Float32Array(W * H).fill(99), q = [];
  for (let i = 0; i < W * H; i++) if (cells[i]) { D[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, z = (i / W) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const j = Z * W + X; if (D[j] > D[i] + 1) { D[j] = D[i] + 1; q.push(j); } } }
  const dAt = (x, z) => { x -= .5; z -= .5; const xi = Math.max(0, Math.min(W - 2, Math.floor(x))), zi = Math.max(0, Math.min(H - 2, Math.floor(z))), fx = Math.max(0, Math.min(1, x - xi)), fz = Math.max(0, Math.min(1, z - zi));
    const a = D[zi * W + xi], b = D[zi * W + xi + 1], c = D[(zi + 1) * W + xi], d = D[(zi + 1) * W + xi + 1]; return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz; };
  const rise = !!Gc.fires || !!Gc.snow;
  return (x, z) => { const d = dAt(x, z), n = vnoise(x * .45, z * .45), n2 = vnoise(x * 1.7 + 40, z * 1.7);
    const bump = (n - .5) * .07 + (n2 - .5) * .03; if (d <= .5) return bump;
    const s = Math.min(1, (d - .5) / 2.6), e = s * s * (3 - 2 * s), edge = Math.min(1, Math.min(x, z, W - x, H - z) / 3);
    return rise ? bump + e * (.55 + .7 * n) * edge - (1 - edge) * .3 : bump - e * (.45 + .25 * n); };
}
// fine detail painted on the ground: grain, pebbles with a lit edge, and cracks (glass glints in Glasmuir)
function groundDetail(g, cv, Gc) {
  const W = cv.width, H = cv.height, img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < W * H / 900; i++) { const x = Math.random() * W, y = Math.random() * H, r = 1.5 + Math.random() * 3.5;
    g.globalAlpha = .55; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 1, y + 1.5, r, r * .7, 0, 0, 7); g.fill();
    g.globalAlpha = .7; g.fillStyle = Gc.specks[i % 3]; g.beginPath(); g.ellipse(x, y, r, r * .7, 0, 0, 7); g.fill();
    g.globalAlpha = .35; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * .3, y - r * .3, r * .4, r * .25, 0, 0, 7); g.fill(); }
  g.globalAlpha = .22; g.strokeStyle = '#000'; g.lineWidth = 1.2;
  for (let i = 0; i < W * H / 9000; i++) { let x = Math.random() * W, y = Math.random() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - .5) * 26; y += (Math.random() - .5) * 26; g.lineTo(x, y); } g.stroke(); }
  if (Gc.glass) { g.globalAlpha = .8; for (let i = 0; i < W * H / 1400; i++) { g.fillStyle = i % 3 ? '#e8fcff' : '#8ad8e8'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); } }
  g.globalAlpha = 1;
}
export const groundAt = (x, z) => level && level.hAt ? level.hAt(x, z) : 0;
const scene = () => R.scene;

// ---- a stage for the character creator and the guild: the hero alone on a guild floor, turning slowly
let stageG = null;
export function menu(on) {
  R.menu = on; if (TW.on) townOff();
  if (on && CRYPT) { clearLevel(); if (!stageG) { stageG = new THREE.Group(); const w = new THREE.Group(); w.add(CR.scenery('stage', 'marsh')); makeKind('stage', CR.bake(w, 1), ...AMP.prop, 1); }
    R.scene.background.set(ART.menuBg); R.scene.fog.color.copy(R.scene.background); R.scene.fog.near = 8; R.scene.fog.far = 30; return; }
  if (on) { clearLevel(); if (!stageG) { stageG = new THREE.Group(); setStyle(sty(.45));
      const g = new THREE.Group(), S = STYLES.crown; A(g, cyl(2.2, 2.4, .25, 24), mat('#3a3028'), 0, -.12, 0); A(g, cyl(1.7, 1.7, .27, 24), mat('#6a2a2a'), 0, -.1, 0); A(g, tor(1.7, .05), mat('#e8bd4c'), 0, .03, 0, Math.PI / 2);
      for (let i = 0; i < 5; i++) { const a = -1.1 + i * .55; A(g, cyl(.06, .07, .5, 6), mat('#f4ecd8'), Math.sin(a) * 2.6 - .4, .25, -Math.cos(a) * 2.6 - .6); tag(7, A(g, cone(.06, .18, 5), mat('#ffb347', 1), Math.sin(a) * 2.6 - .4, .58, -Math.cos(a) * 2.6 - .6)); }
      const w = new THREE.Group(); w.add(g); const geo = bake(w, 1); setStyle(plain); makeKind('stage', geo, ...AMP.prop, 1); }
    R.scene.background.set(ART ? ART.menuBg : '#16120e'); R.scene.fog.color.copy(R.scene.background); R.scene.fog.near = 8; R.scene.fog.far = 30; }
}
export function frameMenu(t) {
  if (TW.on) return frameTown(t);
  uTime.value = t; const c = R.cam, w = innerWidth, h = innerHeight, por = h > w;
  if (por) c.setViewOffset(w, h, 0, h * .26, w, h); else c.setViewOffset(w, h, w * (w > 900 ? .2 : .24), 0, w, h);
  c.position.set(0, 1.9, por ? 6.6 : 5.8); c.lookAt(0, .9, 0);
  R.torch.position.set(.8, 2.6, 2.2); draw('stage', 0, 0, 0, 0, 1); if (R.kinds.hero) draw('hero', 0, 0, 0, Math.sin(t * .4) * .6, 1, t * .8, 0, 0, 0);
  sunAt(0, 0); endKinds(); for (const k in FX) FX[k].mesh.count = 0; for (const k in SPR) SPR[k].g.instanceCount = 0; placeLights(0, 0); out(c, 0); beginKinds(); c.clearViewOffset();
}

// ======================================================================================================
// THE GUILD STREET: the guild as a row of buildings at night. Swipe along it; tap a building and the camera glides to its door.
const TF = [];   // the people walking the street
const TW = { hx: 1.2, hrest: 1.2, hsp: 7, hph: 0, create: false, on: false, built: false, objs: [], camX: 0, tgtX: 0, place: null, zoom: 0, lights: [], flames: [], locked: {} };
export const PLACES = CR.GUILD_PLACES;
const NPC_AT = { rewind: [-2.5, 1.3], board: [-.1, 1.4], records: [-1.6, 1.9], vault: [-1.7, 1.3], apoth: [-.2, 1.4], count: [1.0, 1.4], archive: [-1.0, 1.3], merchant: [-.6, .6], gate: [-2.1, 1.3], hire: [-.2, 1.5] };
function townBuild() {
  const find = (g, ox, pk) => { g.updateMatrixWorld(true); const v = new THREE.Vector3(); g.traverse(o => { if (!o.isMesh || !o.material.isMeshBasicMaterial) return; const c = '#' + o.material.color.getHexString();
    if (c === '#ffc070') { o.getWorldPosition(v); TW.lights.push({ x: v.x + ox, y: v.y, z: v.z, col: '#ffa850', p: 7, lantern: 1, k: pk }); }
    else if (c === '#2a9a88' && o.geometry.type === 'CylinderGeometry') { o.getWorldPosition(v); TW.lights.push({ x: v.x + ox, y: v.y, z: v.z + 1.5, col: '#5affd8', p: 14, k: pk }); } }); };
  const mk = (key, g, anim = AMP.prop, max = 2) => { const w = new THREE.Group(); w.add(g); makeKind(key, CR.bake(w, 1), anim[0], anim[1], anim[2], max); R.kinds[key].static = 0; };
  for (const P of PLACES) { const g = CR.building(P.k, 0); find(g, P.x, P.k); mk('b:' + P.k, g); if (P.k !== 'rewind' && P.k !== 'gate') mk('b:' + P.k + '#L', CR.building(P.k, 1)); mk('npc:' + P.k, CR.guildfolk(P.k), AMP.person); }
  TW.x1 = PLACES[PLACES.length - 1].x + 6; for (let i = 0; i < CR.TOWNSFOLK; i++) { mk('tf:' + i, CR.townsfolk(i), AMP.person); TF.push({ id: 'tf' + i, k: 'tf:' + i, x: -5 + Math.random() * (TW.x1 + 5), z: 3.6 + (i % 4) * .42, dir: i % 2 ? 1 : -1, spd: i === 4 ? .7 : 1 + (i % 3) * .25, wait: 0, ph: i * 1.7, look: 0 }); }
  TW.crow = foeKind('Stormcrow', 'wasp', 0);
  mk('t:sky', CR.skyline(), AMP.prop, 1); const bz = new THREE.Group(); bz.add(CR.scenery('brazier', 'marsh')); mk('t:braz', bz, AMP.prop, 16);
  for (let i = 0; i < PLACES.length - 1; i++) TW.flames.push({ x: PLACES[i].x + 4.75, y: 1.42, z: 3.2 });
  // the street: cobbles in the light, a gutter, the kerb under the buildings
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#1a1816'; g.fillRect(0, 0, 2048, 512);
  for (let y = 0; y < 512; y += 22) for (let x = (y / 22 % 2) * 14; x < 2048; x += 28) { const l = 18 + Math.random() * 12; g.fillStyle = `hsl(30,6%,${l}%)`; g.beginPath(); g.ellipse(x + Math.random() * 3, y + 11, 12, 9, Math.random(), 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,220,.06)'; g.beginPath(); g.ellipse(x - 3, y + 8, 6, 4, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 300, 2048, 16); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(20,30,20,.35)'; g.beginPath(); g.ellipse(Math.random() * 2048, Math.random() * 512, 40, 14, 0, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 1); tex.anisotropy = 8;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(PLACES.length * 9.5 + 80, 26), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2, roughness: .85 }));
  street.rotation.x = -Math.PI / 2; street.position.set(PLACES[PLACES.length - 1].x / 2, 0, 3); street.receiveShadow = true; TW.objs.push(street);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(PLACES.length * 9.5 + 120, 60), new THREE.MeshBasicMaterial({ color: '#05060a' })); back.position.set(PLACES[PLACES.length - 1].x / 2, 20, -34); TW.objs.push(back);
  for (const o of TW.objs) { o.visible = false; R.scene.add(o); }
  TW.built = true; }
export function town(on, locked = {}) {
  if (!on) return townOff(); clearLevel(); R.menu = true; TW.locked = locked; if (!TW.built) townBuild(); TW.on = true; for (const o of TW.objs) o.visible = true;
  if (R.kinds.stage) R.kinds.stage.mesh.count = R.kinds.stage.ol.count = 0;
  R.scene.background.set('#070812'); R.scene.fog.color.set('#0b0d18'); applyLight(); }
function townOff() { TW.on = false; TW.create = false; applyLight(); for (const o of TW.objs) o.visible = false; for (const k in R.kinds) if (/^(b:|npc:|t:|tf:|f:Stormcrow)/.test(k)) R.kinds[k].mesh.count = R.kinds[k].ol.count = 0; }
const heroSpot = P => P.x + (P.k === 'merchant' ? 1.6 : .9);
export function townGo(place, snap) { TW.place = place; const P = PLACES.find(p => p.k === place); if (P) { TW.tgtX = P.x; TW.hsp = Math.max(7, Math.abs(heroSpot(P) - TW.hx) / .9); if (snap) TW.hx = TW.hrest = heroSpot(P); } if (snap) TW.camX = TW.tgtX; }
export function townMood(k) { TW.mood = k === 'chair' ? '#ffe08a' : k === 'broken' ? '#bfe0ff' : null; TW.dark = k === 'broken'; }
export function townCreate(on) { TW.create = on; if (on) { TW.place = null; TW.hx = TW.hrest = PLACES[0].x + 1.2; TW.tgtX = TW.camX = TW.hx; } }
export function townPoint(x, y, z) { const v = new THREE.Vector3(x, y, z).project(R.cam); return v.z > 1 ? null : [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }
// who is near enough to the middle of the picture to be heard
export function townSpeakers() { const out = [], x = TW.camX; for (const P of PLACES) { const n = NPC_AT[P.k]; if (n && !TW.locked[P.k] && Math.abs(P.x + n[0] - x) < 9) out.push({ id: P.k, x: P.x + n[0], y: 2.25, z: n[1] }); }
  for (const f of TF) if (Math.abs(f.x - x) < 9) out.push({ id: f.id, x: f.x, y: 2.2, z: f.z }); return out; }
export function townScroll(dx) { const max = PLACES[PLACES.length - 1].x; TW.tgtX = Math.max(-2, Math.min(max + 2, TW.tgtX + dx)); }
export const townCam = () => TW.camX;
export function townPick(sx, sy) { const ndc = new THREE.Vector2(sx / innerWidth * 2 - 1, -sy / innerHeight * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, R.cam); const hit = new THREE.Vector3();
  if (!rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit)) return null; if (hit.y < -1 || hit.y > 12) return null; return PLACES.find(p => Math.abs(hit.x - p.x) < 4.2) || null; }
export function townLabel(P) { const v = new THREE.Vector3(P.x, -.2, 3.4).project(R.cam); return v.z > 1 ? null : [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }
function frameTown(t) {
  uTime.value = t; const c = R.cam, w = innerWidth, h = innerHeight, por = h > w, inRoom = !!TW.place;
  const dt = Math.min(.05, t - (TW.lt || t)); TW.lt = t; TW.camX += (TW.tgtX - TW.camX) * Math.min(1, dt * 4); TW.zoom += ((inRoom ? 1 : 0) - TW.zoom) * Math.min(1, dt * 3.5); const z = TW.zoom, x = TW.camX;
  c.clearViewOffset();
  if (inRoom || TW.create) { if (por) c.setViewOffset(w, h, 0, h * .3, w, h); else c.setViewOffset(w, h, w * (w > 900 ? .19 : .23), 0, w, h); }
  const far = por ? 23 : 16.5, near = por ? 14 : 13.5, dist = far + (near - far) * z;
  const cy = por ? 2.6 : 5.5, ly = por ? 2.3 : 3.6;
  if (TW.create) { c.position.set(TW.hx + .4, 2.6, por ? 9.8 : 9.2); c.lookAt(TW.hx, 1.5, 2.5); } else { c.position.set(x, 4.8 + (cy - 4.8) * z, dist); c.lookAt(x, 3.4 + (ly - 3.4) * z, 0); }
  R.torch.position.set(TW.create ? TW.hx : x, 3, 4); R.torch.intensity = TW.create ? 9 : 6;
  sunAt(x, 0);
  draw('t:sky', x * .55 - 10, 0, -26, 0, 1.15);
  // the wizard walks to wherever you tapped
  const P = PLACES.find(p => p.k === TW.place), tgt = P ? heroSpot(P) : TW.hrest, dh = tgt - TW.hx, walking = Math.abs(dh) > .05;
  if (walking) { TW.hx += Math.sign(dh) * Math.min(Math.abs(dh), TW.hsp * dt); TW.hph += dt * 13; } else TW.hrest = TW.hx;
  for (const P of PLACES) { if (Math.abs(P.x - x) > 30) continue; const L = TW.locked[P.k] && R.kinds['b:' + P.k + '#L']; draw('b:' + P.k + (L ? '#L' : ''), P.x, 0, 0, 0, 1);
    const n = NPC_AT[P.k]; if (n && !L) { const nx = P.x + n[0], near = Math.abs(TW.hx - nx) < 4.5, here = TW.place === P.k;   // clerks watch you pass, and talk with their hands
      const ry = near ? Math.atan2(TW.hx - nx, 2.5 - n[1]) : Math.sin(t * .3 + P.x) * .5, at = here ? .35 + .35 * Math.sin(t * 2.2) : Math.pow(Math.max(0, Math.sin(t * .45 + P.x * 1.3)), 8) * .8;
      draw('npc:' + P.k, nx, 0, n[1], ry, 1, t * .7 + P.x, 0, at, 0); }
    if (!L) for (let j = 0; j < 3; j++) { const ph = (t * .12 + j / 3 + P.x * .37) % 1; fx.smoke(P.x + 2.6 + ph * 1.2, 6.6 + ph * 3.2, -2.4, 1 + ph * 1.6, '#4a4a56', .32 * (1 - ph) * Math.min(1, ph * 6), j + P.x); } }
  if (!TW.create) for (const f of TF) { if (f.wait > 0) f.wait -= dt; else { f.x += f.dir * f.spd * dt; f.ph += dt * f.spd * 5.5; if (f.x < -6) f.dir = 1; if (f.x > TW.x1) f.dir = -1; if (Math.random() < dt * .07) { f.wait = 2 + Math.random() * 4; f.look = Math.random() < .6 ? Math.PI : 0; } }
    if (Math.abs(f.x - x) < 24) draw(f.k, f.x, 0, f.z, f.wait > 0 ? f.look : f.dir * 1.5708, 1, f.ph, f.wait > 0 ? 0 : 1, 0, 0); }
  if (TW.crow) for (let i = 0; i < 3; i++) { const cx = x - 26 + ((t * (2.4 + i * .5) + i * 23) % 52); draw(TW.crow, cx, 8.5 + i * 1.1 + Math.sin(t * 1.3 + i) * .5, -4 - i * 2, 1.5708, 1, t * 9 + i, 1, 0, 0); }
  for (const f of TW.flames) if (Math.abs(f.x - x) < 26) { draw('t:braz', f.x, 0, f.z, 0, 1); fx.flame(f.x, f.z, .85 + .1 * Math.sin(t * 9 + f.x), '#ff8a3c', 1.42); light(f.x, 2.1, f.z, '#ff8a3c', 9 * (.8 + .2 * Math.sin(t * 11 + f.x)));
    for (let j = 0; j < 3; j++) { const ph = (t * .5 + j / 3 + f.x) % 1; fx.glow(f.x + Math.sin(ph * 9 + j) * .25, 1.6 + ph * 2.2, f.z, .05, '#ffb060', 1 - ph); } }
  for (const L of TW.lights) if (Math.abs(L.x - x) < 20 && !TW.locked[L.k] && !(TW.dark && !L.lantern)) { light(L.x, L.y, L.z + .4, TW.mood && L.lantern ? TW.mood : L.col, L.p * (L.lantern ? .85 + .15 * Math.sin(t * 13 + L.x) : 1));
    if (L.lantern) fx.glow(L.x + Math.sin(t * 2.3 + L.x) * .3, L.y + Math.cos(t * 3.1 + L.x) * .2, L.z + .3, .035, '#ffe6b0', .9); }   // a moth at every lamp
  if (R.kinds.hero) draw('hero', TW.hx, 0, walking ? 2.7 : 2.5, walking ? Math.sign(dh) * 1.5708 : TW.create ? Math.sin(t * .5) * .8 : P ? -.35 : -.2, 1, walking ? TW.hph : t * .8, walking ? 1 : 0, 0, 0);
  endKinds(); for (const k in FX) { const Q = FX[k]; Q.mesh.count = Q.n; if (Q.n) { upd(Q.mesh.instanceMatrix, Q.n, 16); upd(Q.mesh.instanceColor, Q.n, 3); } }
  endSprites(); placeLights(x, 2); out(c, 0); beginKinds(); for (const k in FX) FX[k].n = 0; for (const k in SPR) SPR[k].n = 0; c.clearViewOffset();
}
