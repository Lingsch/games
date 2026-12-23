// Stars Beneath: the sky. A gradient with the sun in it, stars, clouds of gas, up to three worlds hanging there (banded, rocky, ringed or
// burnt out), and weather clouds where there is air to hold them. All of it is one drawing; setSky() says what is up there.
import * as THREE from '../js/three.js';
import { U } from './toon.js';
const C = h => new THREE.Color(h), V4 = () => new THREE.Vector4();
export const SKY = { uTop: { value: C('#101830') }, uMid: { value: C('#5a6a9a') }, uBot: { value: C('#d8c8b0') }, uSunC: { value: C('#fff0d0') }, uSunS: { value: .035 }, uSun2: { value: V4() }, uStars: { value: .3 },
  uNeb1: { value: C('#000000') }, uNeb2: { value: C('#000000') }, uNebK: { value: 0 }, uCloud: { value: C('#ffffff') }, uCloudK: { value: new THREE.Vector4(0, .5, 1, 0) },
  uB: { value: [V4(), V4(), V4()] }, uB1: { value: [C(0), C(0), C(0)] }, uB2: { value: [C(0), C(0), C(0)] }, uBk: { value: [V4(), V4(), V4()] }, uBt: { value: [V4(), V4(), V4()] }, uSpin: { value: 0 } };
const mat = new THREE.ShaderMaterial({ uniforms: { ...SKY, uSunDir: U.uSunDir, uTime: U.uTime, uNz: U.uNz, uFogCol: U.uFogCol }, side: THREE.BackSide, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth,
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); gl_Position = p.xyww; }',
  fragmentShader: /* glsl */`precision highp float; uniform vec3 uTop, uMid, uBot, uSunC, uSunDir, uNeb1, uNeb2, uCloud, uFogCol; uniform float uSunS, uStars, uNebK, uTime, uSpin; uniform vec4 uSun2, uCloudK; uniform vec4 uB[3], uBk[3], uBt[3]; uniform vec3 uB1[3], uB2[3]; uniform sampler2D uNz; varying vec3 vDir;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    vec2 oct(vec3 d){ d /= abs(d.x) + abs(d.y) + abs(d.z); return d.y >= 0. ? d.xz : (1. - abs(d.zx)) * vec2(d.x >= 0. ? 1. : -1., d.z >= 0. ? 1. : -1.); }
    vec4 nz(vec2 p){ return texture2D(uNz, p); }
    float stars(vec3 d, float sc, float th){ vec2 g = oct(d) * sc, id = floor(g), f = fract(g) - .5; float s = h21(id); vec2 o = (vec2(h21(id + 3.1), h21(id + 7.7)) - .5) * .6; float r = mix(.05, .13, h21(id + 1.7)); return step(th, s) * smoothstep(r, r * .3, length(f - o)) * (.55 + .45 * sin(uTime * (1. + 2. * h21(id + 5.)) + s * 90.)); }
    void main(){ vec3 d = normalize(vDir); float h = d.y, gl = 0.;
      vec3 c = mix(uMid, uTop, smoothstep(.03, .62, h)); c = mix(uBot, c, smoothstep(-.08, .20, h));
      float open = smoothstep(-.02, .28, h);
      if (uNebK > .01) { vec2 q = oct(d); vec4 a = nz(q * .55 + .1), b = nz(q * 1.7 + a.rg * .12), e = nz(q * 5.1 + b.ba * .05); float m = smoothstep(.44, .72, a.r * .55 + b.g * .33 + e.b * .16), k = smoothstep(.40, .70, a.b * .6 + b.a * .4); c += mix(uNeb1, uNeb2, k) * m * uNebK * open * (.6 + .6 * e.r); }
      float st = 0.; if (uStars > .01) { st = stars(d, 70., .86) * .9 + stars(d.yzx, 130., .90) * .55; }
      float sd = dot(d, uSunDir), sa = acos(clamp(sd, -1., 1.)); vec3 sg = uSunC * (pow(max(sd, 0.), 22.) * .26 + pow(max(sd, 0.), 180.) * .30); float disc = smoothstep(uSunS, uSunS * .90, sa); float cover = 1.;
      for (int i = 0; i < 3; i++) { if (uB[i].w <= 0.) continue; vec3 z = uB[i].xyz; float R = uB[i].w; vec3 x = normalize(cross(vec3(0., 1., 0.), z)), y = cross(z, x); float cz = dot(d, z); if (cz < .2) continue; vec2 p = vec2(dot(d, x), dot(d, y)) / cz / R; float ct = cos(uBk[i].w), sn = sin(uBk[i].w); vec2 q = vec2(p.x * ct + p.y * sn, -p.x * sn + p.y * ct); float r = length(p); vec3 L = normalize(vec3(dot(uSunDir, x), dot(uSunDir, y), -dot(uSunDir, z) + .35)); float haze = smoothstep(.0, .34, h);
        float ring = 0.; if (uBk[i].z > 0.) { vec2 e = vec2(q.x, q.y / uBk[i].y); float er = length(e); ring = smoothstep(uBk[i].z, uBk[i].z + .04, er) * smoothstep(uBt[i].x, uBt[i].x - .04, er) * (.55 + .45 * step(.35, fract(er * 6.))) * (r < 1. && q.y > 0. ? 0. : 1.); }
        if (r < 1.) { vec3 s = vec3(q, sqrt(1. - r * r)); float kd = uBk[i].x; vec3 b; 
          if (kd < 1.5) { float w = nz(vec2(s.x * .10 + uTime * .0008, s.y * .9)).r * .22; float bd = nz(vec2(.37, s.y * 1.25 + w)).g; b = mix(uB1[i], uB2[i], smoothstep(.38, .62, bd + (nz(vec2(s.x * .25, s.y * 2.2)).b - .5) * .25)); }
          else if (kd < 2.5) { float m = nz(s.xy * .42 + .3).r * .6 + nz(s.xy * 1.5).g * .4; b = mix(uB1[i], uB2[i], smoothstep(.44, .60, m)); b *= .88 + .24 * step(.52, nz(s.xy * 2.6 + .6).b); }
          else { b = uB1[i] * .6; }
          float nl = dot(normalize(vec3(p, s.z)), L), lt = smoothstep(-.06, .10, nl); b *= mix(.16, 1.06, lt); if (kd > 2.5) { b = mix(uB1[i], uB2[i], pow(r, 9.)); gl = max(gl, pow(r, 14.) * .8); }
          b += uB2[i] * pow(1. - s.z, 4.) * .35 * lt; c = mix(mix(c, b, .35 + .65 * haze), b, haze); st = 0.; cover = 0.; }
        else if (uBk[i].x > 2.5) { float hal = exp(-(r - 1.) * uBt[i].y); c += uB2[i] * hal * 1.1; gl = max(gl, hal * .7); }
        c = mix(c, mix(uB2[i], uB1[i], .25) * 1.05, ring * .85 * (.3 + .7 * haze)); }
      c += vec3(st) * uStars * open; gl = max(gl, st * uStars * open * .5);
      c += sg * cover; c = mix(c, min(uSunC * 1.05, vec3(1.)), disc * cover); gl = max(gl, disc * cover);
      if (uSun2.w > 0.) { float a2 = acos(clamp(dot(d, normalize(uSun2.xyz)), -1., 1.)); float d2 = smoothstep(uSun2.w, uSun2.w * .85, a2) * cover; c += uSunC * exp(-a2 * 9.) * .25; c = mix(c, vec3(1., .82, .66), d2); gl = max(gl, d2); }
      if (uCloudK.x > .01 && h > -.02) { vec2 q = d.xz / (h + .16); vec2 w = vec2(uTime * .0011, uTime * .0006) * uCloudK.z; float a = nz(q * .030 + w).r * .60 + nz(q * .083 + w * 1.7).g * .30 + nz(q * .23 + w * 2.4).b * .10; float m = smoothstep(uCloudK.y, uCloudK.y + .035, a), m2 = smoothstep(uCloudK.y + .05, uCloudK.y + .10, a + .03 * uSunDir.y); float f = smoothstep(.02, .16, h); vec3 cl = mix(uCloud * mix(vec3(.72, .74, .84), vec3(1.), .25), uCloud, m2); c = mix(c, mix(cl, c, .18), m * f * uCloudK.x); gl *= 1. - m * f * uCloudK.x; }
      c = mix(c, uFogCol, smoothstep(.05, -.03, h)); gl_FragColor = vec4(min(c, vec3(1.)), clamp(gl, 0., 1.)); }` });
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), mat); sky.frustumCulled = false; sky.renderOrder = 50; sky.matrixAutoUpdate = false;
const dir = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
// spec.bodies: [{ az, el, r, a, b, kind: 'gas'|'rock'|'burnt', ring: [inner, outer, flat], tilt }]
export function setBodies(list = []) { const KD = { gas: 1, rock: 2, burnt: 3 }; for (let i = 0; i < 3; i++) { const b = list[i]; if (!b) { SKY.uB.value[i].w = 0; continue; } const v = dir(b.az, b.el); SKY.uB.value[i].set(v.x, v.y, v.z, b.r); SKY.uB1.value[i].set(b.a); SKY.uB2.value[i].set(b.b); SKY.uBk.value[i].set(KD[b.kind] || 1, b.ring?.[2] ?? .3, b.ring?.[0] || 0, b.tilt || 0); SKY.uBt.value[i].set(b.ring?.[1] || 0, b.halo ?? 7, 0, 0); } }
