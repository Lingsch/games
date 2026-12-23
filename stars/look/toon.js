// Stars Beneath: the shader and everything drawn with it (from Wayfarer's toon.js). A lit tone and a shade tone per surface, tinted
// shadows, a light rim, distance haze. What light there is, and what stands in its way, is worked out by lume.js and shared by every
// material here. What shines of itself is written into the picture's fourth channel, and post.js makes it bloom.
import * as THREE from '../js/three.js';
import { LUME, GROUND } from './glsl.js';

export const NL = 8, dmap = n => { const t = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const NOSH = dmap(1), ONE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); ONE.needsUpdate = true;
const one3 = v => { const t = new THREE.DataArrayTexture(new Uint8Array(v), 1, 1, 1); t.format = THREE.RGBAFormat; t.needsUpdate = true; return t; };
const v4 = () => new THREE.Vector4(0, -999, 0, 0);
export const U = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(.45, .8, .35).normalize() }, uSunCol: { value: new THREE.Color(1.06, 1.02, .94) },
  uShade: { value: new THREE.Color(.6, .63, .82) }, uFogCol: { value: new THREE.Color(.72, .86, 1) }, uFogNear: { value: 60 }, uFogFar: { value: 260 }, uFogMax: { value: .9 },
  uCharDir: { value: new THREE.Vector3(.5, .64, .58).normalize() }, uCharShade: { value: new THREE.Color(.76, .65, .71) },
  uCamPos: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(.11, 0, .08) }, uGlow: { value: 0 }, uSee: { value: new THREE.Vector4() },
  uPL: { value: Array.from({ length: NL }, v4) }, uPLc: { value: Array.from({ length: NL }, () => new THREE.Vector4()) }, uNL: { value: 0 }, uPolar: { value: ONE },
  uSh0: { value: NOSH }, uSh1: { value: NOSH }, uShD: { value: NOSH }, uShM0: { value: new THREE.Matrix4() }, uShM1: { value: new THREE.Matrix4() }, uShMD: { value: new THREE.Matrix4() }, uShP: { value: new THREE.Vector4(0, .001, .001, .001) }, uShOff: { value: .05 },
  uBounce: { value: new THREE.Color(.94, .95, .9) }, uWet: { value: 0 }, uNz: { value: ONE }, uCl: { value: new THREE.Vector4(0, 0, 0, .0042) }, uTop: { value: ONE }, uTopP: { value: new THREE.Vector4(0, 0, 0, 0) }, uTopY: { value: 0 }, uMist: { value: new THREE.Vector4(0, 0, 5, .016) },
  uG: { value: one3([128, 128, 128, 128]) }, uGn: { value: one3([128, 128, 0, 255]) }, uGq: { value: new THREE.Vector4(0, 0, 0, 0) },
  uGs: { value: Array.from({ length: 5 }, () => new THREE.Vector4(.25, 1, 0, 0)) }, uGt: { value: Array.from({ length: 5 }, () => new THREE.Color(1, 1, 1)) },
};
// the older models (render.js, kinds): legs, arms, heads and wings turned in the shader, many to one drawing
const KINDS = /* glsl */`
attribute float part; attribute vec3 pivot; attribute vec4 aAnim; uniform vec4 uAmp; uniform float uBob; varying float vFlash; mat3 animR;
mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);} mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void calcAnim(){ float ph=aAnim.x, mv=clamp(aAnim.y,0.,1.), atk=sin(clamp(aAnim.z,0.,1.)*3.14159), sit=step(1.5,aAnim.y); int p=int(part+.5); animR=mat3(1.);
  if(p==1) animR=rX(sin(ph)*uAmp.x*mv - sit*1.4); else if(p==2) animR=rX(-sin(ph)*uAmp.x*mv - sit*1.4); else if(p==3) animR=rX(-sin(ph)*uAmp.y*mv - atk*uAmp.z*.25); else if(p==4) animR=rX(sin(ph)*uAmp.y*mv - atk*uAmp.z);
  else if(p==5) animR=rX(atk*uAmp.w + sin(ph*2.)*.06*mv); else if(p==6) animR=rY(sin(uTime*9.+ph)*.45); else if(p==8) animR=rZ(sin(uTime*26.+ph)*.7); else if(p==9) animR=rZ(-sin(uTime*26.+ph)*.7); }`;
// Stars Beneath's creatures and machines: every corner knows which limb it is on, where that hangs and how far along it sits (art/beast,
// beasts.js), and the limb is turned here. aAnim: how far it has walked, how fast, a blow (1 to 0), a flash. uLive: worm, lunge, hover, stride
const LIVEV = /* glsl */`
attribute vec4 aAnim; attribute vec4 lg; attribute vec3 pivot; uniform vec4 uLive; varying float vFlash;
mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);} mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 rU(vec3 u, float a){ float c=cos(a), s=sin(a), k=1.-c; return mat3(c+u.x*u.x*k, u.y*u.x*k+u.z*s, u.z*u.x*k-u.y*s, u.x*u.y*k-u.z*s, c+u.y*u.y*k, u.z*u.y*k+u.x*s, u.x*u.z*k+u.y*s, u.y*u.z*k-u.x*s, c+u.z*u.z*k); }
void live(inout vec3 p, inout vec3 n){
  int k=int(lg.x+.5); float ph=aAnim.x, mv=clamp(aAnim.y,0.,1.), at=clamp(aAnim.z,0.,1.), f=lg.y*6.28318, w=lg.z, a=lg.w, t=uTime+ph*.21, sd=pivot.x<0.?-1.:1.;
  float g=at>.001?1.-at:0., up=smoothstep(0.,.3,g)*(1.-smoothstep(.3,.5,g)), hit=smoothstep(.3,.5,g)*(1.-smoothstep(.55,1.,g)), y0=p.y; mat3 m=mat3(1.); vec3 o=vec3(0.); float sc=1.;
  if(k==1){ m=rX(-sin(ph+f)*a*mv); o.y=max(0.,cos(ph+f))*.16*uLive.w*mv*w; }                                                       // a leg
  else if(k==2) m=rX(sin(ph+f)*a*.5*mv-(up*1.9+hit*.7)*a);                                                                          // an arm
  else if(k==3) m=rY(sin(t*.7+f)*.24*a*(1.-mv*.6))*rX(sin(t*1.1+f)*.07*a-up*.4*a+hit*.55*a);                                        // a head
  else if(k==4) m=rY((sin(t*2.1-w*2.2+f)*.55+sin(ph-w*2.)*.5*mv)*a*w)*rX(sin(t*1.3-w*1.7+f)*.24*a*w);                               // a tail
  else if(k==5) m=rX(sin(t*1.7-w*2.6+f)*.45*a*w+mv*.55*w-(up*.4+hit*1.5)*a*w)*rZ(sin(t*1.3-w*2.+f*1.7)*.4*a*w);                     // what hangs
  else if(k==6) m=rZ(sd*sin(t*30.+f)*a);                                                                                            // quick wings
  else if(k==7) m=rU(vec3(-cos(f),sin(f),0.),a*(.18+.20*sin(t*1.6+f*2.)+up*1.1-hit*.25));                                           // petals and jaws: f is which way they open
  else if(k==8) m=rY(t*11.*a+f);                                                                                                    // what spins
  else if(k==9) { sc=1.+.05*sin(t*2.2+f)*a+hit*.12*a; o.y=sin(t*1.1+f)*.03; }                                                       // what swells
  else if(k==10) { m=rY(t*.9*a); o.y=sin(t*1.5+f)*.06; }                                                                            // what circles
  else if(k==12) m=rZ(sd*(sin(t*3.2-w*1.1+f)*a*(.3+.7*w)-hit*.3*a));                                                                // slow wings
  else if(k==13) m=rX(ph*2.2+f);                                                                                                    // wheels
  else if(k==14) m=rX(sin(t*1.3+f)*.22*a)*rZ(sin(t*1.1+f*1.7)*.18*a);                                                               // stalks
  else if(k==15) m=rX(sin(t*1.5+f)*.10*a-up*1.1*a+hit*.75*a);                                                                       // claws and blades
  n=m*n; p=m*((p-pivot)*sc)+pivot+o;
  if(uLive.x>0.){ float q=ph+t*1.5-p.z*4.5; p.x+=sin(q)*uLive.x*mix(.4,1.,mv); p.y+=max(0.,sin(q+1.))*uLive.x*.5*mv*step(.02,y0); }
  p.y+=sin(t*2.)*uLive.z+abs(sin(ph))*.035*uLive.w*mv+sin(t*1.9)*.007*y0*step(.5,uLive.y); p.x+=sin(ph)*.02*uLive.w*mv; p.z+=(hit*.38-up*.18)*uLive.y; { mat3 b=rX((hit*.13-up*.09)*uLive.y); p=b*p; n=b*n; } vFlash=aAnim.w;
}`;
const VERT = /* glsl */`
uniform float uTime; uniform vec3 uWind; uniform mat4 uShM0, uShM1, uShMD; uniform float uShOff;
varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying float vD; varying float vG; varying vec3 vS0, vS1, vSD;
attribute float glow; attribute float sway;
#include <skinning_pars_vertex>
#ifdef USE_SKINNING
uniform vec4 uCloth;
#endif
#ifdef KIND
${KINDS}
#endif
#ifdef LIVE
${LIVEV}
#endif
#ifdef TERRAIN
attribute vec4 aG; varying vec4 vW0;
#endif
#ifdef USE_MAP2
varying vec2 vUv2;
#endif
void main(){
  vec4 wp = vec4(position, 1.); vec3 n = normal; vG = glow;
  #ifdef USE_SKINNING
    mat4 bm = bindMatrixInverse * getBoneMatrix(skinIndex.x) * bindMatrix; vec4 wq = bm * wp; vec3 nq = mat3(bm) * n;      // every corner belongs to one bone
    if (skinWeight.z > 0.) { mat4 b2 = bindMatrixInverse * getBoneMatrix(skinIndex.y) * bindMatrix; wq = mix(wq, b2 * wp, skinWeight.z); nq = mix(nq, mat3(b2) * n, skinWeight.z); }      // and leans a little on a second
    wp = wq; n = nq; vG = skinWeight.w * 3.;
  #endif
  #ifdef KIND
    calcAnim(); n = animR * n; wp.xyz = animR * (position - pivot) + pivot; if (int(part + .5) == 7) wp.y = pivot.y + (position.y - pivot.y) * (1. + .45 * sin(uTime * 15. + aAnim.x * 3. + position.x * 25.)); wp.y += abs(sin(aAnim.x)) * uBob * min(aAnim.y, 1.); wp.y -= step(1.5, aAnim.y) * .42; vFlash = aAnim.w;
  #endif
  #ifdef LIVE
    live(wp.xyz, n);
  #endif
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp; n = mat3(instanceMatrix) * n;
  #endif
  wp = modelMatrix * wp; vN = normalize(mat3(modelMatrix) * n);
  #ifdef USE_SKINNING
    { float cw = skinWeight.y; if (cw > 0.) { float ph = uTime * 5.2 + wp.y * 7. + wp.x * 2.3 + wp.z * 1.7; wp.xyz -= uCloth.xyz * cw; wp.x += sin(ph) * cw * uCloth.w; wp.z += cos(ph * 1.3) * cw * uCloth.w; } }      // skirts, cloaks and hair trail behind and stir
  #endif
  if (sway > 0.) { float ph = uTime * 1.6 + wp.x * .31 + wp.z * .23; wp.x += sin(ph) * sway * uWind.x; wp.z += cos(ph * .83) * sway * uWind.z; wp.y += sin(ph * 1.3) * sway * .02; }
  vW = wp.xyz; vCol = vec3(1.);
  #ifdef USE_MAP2
    vUv2 = uv;
  #endif
  #ifdef USE_COLOR
    vCol = color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vCol *= instanceColor;
  #endif
  #ifdef TERRAIN
    vW0 = aG;
  #endif
  { vec4 so = vec4(vW + vN * uShOff, 1.); vS0 = (uShM0 * so).xyz; vSD = (uShMD * so).xyz; vS1 = (uShM1 * vec4(vW + vN * uShOff * 5., 1.)).xyz; }
  vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */`
precision highp float; precision mediump sampler2DArray;
uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos, uTint, uCharDir, uCharShade; uniform float uTime, uFogNear, uFogFar, uFogMax, uBand, uSoft, uRim, uFlash, uAlpha, uGlow, uLit; uniform vec4 uSee, uMist; uniform sampler2D uNz;
#ifdef GLOWS
uniform float uGlows;
#endif
#ifdef USE_MAP2
uniform sampler2D uMap; varying vec2 vUv2;
#endif
varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying float vD; varying float vG;
${LUME.replace('varying vec3 vS0, vS1, vSD;', 'varying vec3 vS0, vS1, vSD;')}
#if defined(KIND) || defined(LIVE)
varying float vFlash;
#endif
#ifdef TERRAIN
${GROUND}
#endif
void main(){
  #if !defined(TERRAIN) && !defined(CHAR)
    { float cd = distance(vW, uCamPos); if (cd < 2.0 && abs(vN.y) < .75 && (cd - .8) / 1.2 < fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard;      // whatever is right against the lens thins out
      if (uSee.w > 0.) { vec3 ld = uSee.xyz - uCamPos; float ll = length(ld); ld /= ll; vec3 lr = vW - uCamPos; float lt = dot(lr, ld); if (lt > 0. && lt < ll - .7 && length(lr - ld * lt) / (uSee.w * (.35 + .65 * lt / ll)) < .72 + .5 * fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard; } }      // and what stands between you and the lens opens
  #endif
  vec3 base = vCol * uTint; vec3 n = normalize(vN); float gl = vG;
  #ifdef USE_MAP2
    vec4 t = texture2D(uMap, vUv2); if (t.a < .45) discard; base *= t.rgb;
  #endif
  #ifdef TERRAIN
    Gd gd = groundHere(vCol, n); base = gd.c;
  #endif
  #ifndef SOFTN
    if (!gl_FrontFacing) n = -n;
  #endif
  float sky = openSky(vW + vN * mix(.75, .05, abs(vN.y)));
  #ifdef CHAR
    float lit = max(smoothstep(uBand - uSoft, uBand + uSoft, dot(n, uCharDir)) * (.25 + .75 * sunlit(1.)), uLit);
    vec3 c = base * mix(uCharShade * mix(.74, 1., sky), uSunCol, lit);
  #else
    #ifdef TERRAIN
      n = normalize(n + gd.n); float lit = smoothstep(-.12, .98, dot(n, uSunDir)) * sunlit(1.);
    #else
      float lit = smoothstep(uBand - uSoft, uBand + uSoft, dot(n, uSunDir)); if (uLit < .01) lit *= sunlit(lit); lit = max(lit, uLit);
    #endif
    vec3 c = base * mix(uShade * mix(uBounce, vec3(1.), .5 + .5 * n.y) * mix(.56, 1., sky), uSunCol * mix(.86, 1., sky), lit);
  #endif
  c += base * lamps(n);
  #ifdef RIM
    { vec3 v = normalize(uCamPos - vW); float rim = smoothstep(.6, .68, 1. - max(dot(n, v), 0.)); c += uRim * rim * lit * uSunCol * (base * .5 + .12); }
  #endif
  #ifdef GLOWS
    gl = max(gl, uGlows);
  #endif
  if (gl < 0.) gl = -gl * uGlow;      // lamps that are lit by night
  float shine = clamp(gl * .42, 0., 1.);
  c = mix(c, base * 1.16 + .10, smoothstep(.02, .8, gl));
  #ifdef TERRAIN
    c += gd.e; shine = max(shine, clamp(max(gd.e.r, max(gd.e.g, gd.e.b)) * .8, 0., .8));
  #endif
  c = min(c, .82) + .18 * (1. - exp(-max(c - .82, 0.) * 4.2));      // bright light settles into the colour instead of burning it white
  float fl = uFlash;
  #if defined(KIND) || defined(LIVE)
    fl = max(fl, vFlash * vFlash * .62);
  #endif
  c = mix(c, vec3(1., .97, .9), fl * .85);
  { vec3 vd = vW - uCamPos; float vl = max(length(vd), .001), hz = smoothstep(uFogNear, uFogFar, vD) * uFogMax; if (uMist.x > 0.) hz = max(hz, uMist.x * (1. - exp(-vl * uMist.w)) * smoothstep(uMist.y + uMist.z, uMist.y, vW.y));
    c = mix(c, mix(uFogCol, uSunCol, uShP.x * .32 * pow(max(dot(vd / vl, uSunDir), 0.), 5.)), hz); shine *= 1. - hz * .8; }
  #ifdef SEETHRU
    gl_FragColor = vec4(c, uAlpha);
  #else
    gl_FragColor = vec4(c, shine);
  #endif
}`;
export const DEPTH = live => new THREE.ShaderMaterial({ defines: live ? { LIVE: 1 } : {}, uniforms: { ...U, uCloth: { value: new THREE.Vector4() }, uLive: { value: new THREE.Vector4() } }, vertexShader: VERT, fragmentShader: 'precision mediump float; void main(){ gl_FragColor = vec4(1.); }', side: THREE.DoubleSide, vertexColors: false });
export const isToon = m => m.isShaderMaterial && m.userData.toon;
// o: { rim, map, band, soft, tint, side, transparent, vc, lit, char, kind:[amp, bob], terrain, softn }
export function toonMat(o = {}) {
  const defines = {}; if (o.terrain) defines.TERRAIN = 1; if (o.rim) defines.RIM = 1; if (o.map) defines.USE_MAP2 = 1; if (o.char) defines.CHAR = 1; if (o.kind) defines.KIND = 1; if (o.transparent) defines.SEETHRU = 1; if (o.softn) defines.SOFTN = 1; if (o.live) defines.LIVE = 1;
  const uniforms = { ...U, uBand: { value: o.band ?? .1 }, uSoft: { value: o.soft ?? .025 }, uRim: { value: o.rim ?? 0 }, uTint: { value: new THREE.Color(o.tint ?? 0xffffff) }, uFlash: { value: 0 }, uAlpha: { value: o.alpha ?? 1 }, uLit: { value: o.lit ?? 0 }, uMap: { value: o.map || null } };
  if (o.nofog) uniforms.uFogMax = { value: 0 }; if (o.glows) { uniforms.uGlows = { value: o.glows }; defines.GLOWS = 1; }
  if (o.char) uniforms.uCloth = { value: new THREE.Vector4(0, 0, 0, .008) };
  if (o.kind) { uniforms.uAmp = { value: new THREE.Vector4(...o.kind[0]) }; uniforms.uBob = { value: o.kind[1] }; }
  if (o.live) uniforms.uLive = { value: new THREE.Vector4(...o.live) };
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, defines, vertexColors: o.vc !== false, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent }); m.userData.toon = 1;
  if (o.transparent) { m.depthWrite = o.depthWrite ?? true; seeThrough(m); }
  return m;
}
// things you see through leave the glow channel behind them as it was; things that add light add to it
export function seeThrough(m, add) { m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = add ? THREE.OneFactor : THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; return m; }
// people and creatures are lit from over the camera's right shoulder, whatever the hour
const _f = new THREE.Vector3(), _warm = new THREE.Color(.86, .72, .76);
export function charLight(cam) { _f.set(0, 0, -1).applyQuaternion(cam.quaternion); _f.y = 0; if (_f.lengthSq() < 1e-6) _f.set(0, 0, -1); _f.normalize();
  U.uCharDir.value.set(-_f.x * .5 - _f.z * .52, .62, -_f.z * .5 + _f.x * .52).normalize(); U.uCharShade.value.copy(U.uSunCol.value).multiply(_warm).lerp(U.uShade.value, .42); }
export const M = { world: toonMat({ band: .12, soft: .03, side: THREE.DoubleSide }), char: toonMat({ char: 1, rim: .55, band: .08, soft: .02 }), terrain: toonMat({ terrain: 1 }), leaf: toonMat({ band: -.3, soft: .5, side: THREE.DoubleSide, softn: 1 }) };
export const charMat = (o = {}) => toonMat({ char: 1, rim: o.rim ?? .55, band: .08, soft: .02, tint: o.tint, transparent: o.transparent, alpha: o.alpha, lit: o.lit });
// small lights: call clearLights() each frame, then addLight for the nearest few
let nPL = 0;
export function clearLights() { nPL = 0; U.uNL.value = 0; }
export function addLight(x, y, z, r, cr, cg, cb) { if (nPL >= NL) return; U.uPL.value[nPL].set(x, y, z, r); U.uPLc.value[nPL].set(cr, cg, cb, 0); U.uNL.value = ++nPL; }
