// The parts of the shader that say how light falls (LUME, worked out in lume.js; from Wayfarer) and what the ground is made of (GROUND).
export const LUME = /* glsl */`
#define NL 8
uniform highp sampler2DShadow uSh0, uSh1, uShD; uniform vec4 uShP; uniform sampler2D uPolar; uniform int uNL; uniform vec4 uPL[NL]; uniform vec4 uPLc[NL]; uniform vec3 uBounce; uniform float uWet;
varying vec3 vS0, vS1, vSD; uniform vec4 uCl; uniform highp sampler2D uTop; uniform vec4 uTopP; uniform float uTopY;
float shTap(highp sampler2DShadow m, vec3 p, float t){ p.z = clamp(p.z, 0., .9999); return (texture(m, p + vec3(-t, -t * .4, 0.)) + texture(m, p + vec3(t * .4, -t, 0.)) + texture(m, p + vec3(t, t * .4, 0.)) + texture(m, p + vec3(-t * .4, t, 0.))) * .25; }
// how much of the sun (or moon) gets here: from the sharp map close by, the wide one further off, and the one of whatever moves
float sunFar(){ vec2 e = abs(vS1.xy - .5); float k = max(e.x, e.y); if (k >= .495 || vS1.z > 1.) return 1.; return mix(shTap(uSh1, vS1, uShP.z), 1., smoothstep(.42, .495, k)); }
float sunlit(float want){
  if (uShP.x <= 0. || want <= 0.) return 1.;
  float s; vec2 e = abs(vS0.xy - .5); float k = max(e.x, e.y);
  if (k < .49) { s = shTap(uSh0, vS0, uShP.y); if (k > .43) s = mix(s, sunFar(), smoothstep(.43, .49, k)); } else s = sunFar();
  #ifndef CHAR
    e = abs(vSD.xy - .5); if (max(e.x, e.y) < .49 && s > 0.) s = min(s, shTap(uShD, vSD, uShP.w));
  #endif
  if (uCl.z > 0.) s *= 1. - uCl.z * smoothstep(.50, .68, texture(uNz, vW.xz * uCl.w + uCl.xy).a);      // and the clouds go over
  return mix(1., s, uShP.x);
}
// how much of the open sky stands over a place: under eaves, trees and arches and at the foot of walls there is less of it, and so less light
float openSky(vec3 p){
  vec2 q = (p.xz - uTopP.xy) * uTopP.z, e = abs(q); float k = max(e.x, e.y); if (uTopP.w <= 0. || k > .5) return 1.;
  vec2 m = texture(uTop, vec2(.5 + q.x, .5 - q.y)).xy; float d = m.x - (p.y - uTopY) - .22; if (d <= 0.) return 1.; float v = max(m.y - m.x * m.x, .03);
  return mix(1., v / (v + d * d), uTopP.w * smoothstep(.5, .42, k));
}
float gGloss = 0.; vec3 gV = vec3(0.);
// fires, lamps, spells: each fades with distance, and is stopped by walls, pillars and people that stand in its way
vec3 lamps(vec3 n){
  vec3 o = vec3(0.);
  for (int i = 0; i < NL; i++) { if (i >= uNL) break;
    vec3 d = uPL[i].xyz - vW; float l = length(d), R = max(uPL[i].w, .001), a = 1. - l / R; if (a <= 0.) continue;
    float s = 1.;
    if (uPLc[i].w > 0.) { vec2 h = -d.xz; float r = length(h); if (r > .05) { vec4 q = texture(uPolar, vec2(atan(h.y, h.x) * .15915494 + .5, (float(i) + .5) / float(NL)));
        s = 1. - smoothstep(q.r * R + .10, q.r * R + .55, r);
        float g = q.g * R; if (r > g + .05) { float at = mix(uPL[i].y, vW.y, clamp(g / r, 0., 1.)), top = uPL[i].y - 4. + q.b * 8.; s *= 1. - smoothstep(-.06, .12, top - at) * smoothstep(g + .05, g + .22, r); } } }
    float nl = max(dot(n, d / max(l, .001)), 0.) * .72 + .28;
    o += uPLc[i].rgb * (a * a * 1.15 + a * .12) * nl * s;
    if (gGloss > 0.) o += uPLc[i].rgb * a * s * gGloss * pow(max(dot(n, normalize(d / max(l, .001) + gV)), 0.), 46.) * 2.2;      // a wet floor shows you the torch
  }
  return o;
}`;

// The ground: up to five pictures to a world (ground.js), each laid at its true size and fitted into its neighbours by height:
// 0 the open country, 1 what lies over it in patches, 2 tracks, 3 floors that were laid, 4 cliffs.
export const GROUND = /* glsl */`
uniform highp sampler2DArray uG, uGn; uniform vec4 uGq; uniform vec4 uGs[5]; uniform vec3 uGt[5];
varying vec4 vW0;
struct Gd { vec3 c; vec3 n; float h; vec3 e; };
vec2 dA, dB;
Gd lay(int i, vec2 p, vec3 tint, float k){ float L = float(i); vec2 uv = p * uGs[i].x, x = dA * uGs[i].x, y = dB * uGs[i].x; vec4 a = textureGrad(uG, vec3(uv, L), x, y); vec3 q = vec3(0.); vec4 t = textureGrad(uGn, vec3(uv, L), x, y); if (uGq.x > .5) q = vec3(t.r * 2. - 1., 0., -(t.g * 2. - 1.)) * k; return Gd(a.rgb * 2. * tint, q, a.a, t.b * uGt[i] * uGs[i].z); }
void over(inout Gd g, float w, Gd t, float s){ float m = smoothstep(.5 - s, .5 + s, w + (t.h - g.h) * .42 * (1. - abs(w * 2. - 1.))); if (w >= .99) m = 1.; g.c = mix(g.c, t.c, m); g.n = mix(g.n, t.n, m); g.h = mix(g.h, t.h, m); g.e = mix(g.e, t.e, m); }
// what nature lays down is laid twice, the second time turned and at another size, so that no eye finds where it repeats
Gd wild(int i, vec2 P, vec3 tint, float k, float mb){ Gd g = lay(i, P, tint, k); if (uGq.y > .5) { mat2 r = mat2(.8, -.6, .6, .8); vec2 kA = dA, kB = dB; dA = r * dA * .73; dB = r * dB * .73; Gd b = lay(i, r * P * .73 + 1.3, tint, k * .9); dA = kA; dB = kB; b.n.xz = b.n.xz * r; float t = smoothstep(.40, .60, mb + (b.h - g.h) * .3); g.c = mix(g.c, b.c, t); g.n = mix(g.n, b.n, t); g.h = mix(g.h, b.h, t); g.e = mix(g.e, b.e, t); } return g; }
Gd groundHere(vec3 tint, vec3 nn){
  vec2 P = vW.xz; dA = dFdx(P); dB = dFdy(P); vec3 wx = dFdx(vW), wy = dFdy(vW); vec4 na = texture(uNz, P * .0131), nb = texture(uNz, P * .057 + .2); float mb = nb.r;
  float pv = vW0.z, tr = vW0.y * (1. - pv), pa = vW0.x; float rk = max(vW0.w, smoothstep(.78, .60, nn.y)) * (1. - pv); vec3 mt = tint * (.86 + .28 * na.b);
  Gd g = wild(0, P, mt, 1., mb);
  if (pa > .015) over(g, pa, wild(1, P, mix(vec3(1.), tint, uGs[1].y) * uGt[1] * (.86 + .28 * na.g), 1., mb), .24);
  if (tr > .015) over(g, tr, wild(2, P, mix(vec3(1.), tint, uGs[2].y) * uGt[2] * (.88 + .24 * na.g), .9, mb), .18);
  if (rk > .015) { vec3 an = abs(nn); bool zx = an.x > an.z; float sg = zx ? sign(nn.x) : sign(nn.z); vec2 uv = vec2(zx ? -vW.z * sg : vW.x * sg, -vW.y) * uGs[4].x, x = vec2(zx ? -wx.z * sg : wx.x * sg, -wx.y) * uGs[4].x, y = vec2(zx ? -wy.z * sg : wy.x * sg, -wy.y) * uGs[4].x;
    vec4 a = textureGrad(uG, vec3(uv, 4.), x, y), b = textureGrad(uG, vec3(uv * .27 + .4, 4.), x * .27, y * .27), t = textureGrad(uGn, vec3(uv, 4.), x, y); a = vec4(a.rgb * (.66 + .68 * b.a), a.a * .7 + b.a * .3); vec3 q = vec3(0.);
    if (uGq.x > .5) { vec2 m = t.rg * 2. - 1.; q = zx ? vec3(0., -m.y, -m.x * sg) : vec3(m.x * sg, -m.y, 0.); } over(g, rk, Gd(a.rgb * 2. * mix(vec3(1.), tint, uGs[4].y) * uGt[4], q * .9, a.a, t.b * uGt[4] * uGs[4].z), .2); }
  if (pv > .015) over(g, pv, lay(3, P, mix(vec3(1.), tint, uGs[3].y) * uGt[3] * (.92 + .16 * na.r), 1.), .10);
  return g; }`;
