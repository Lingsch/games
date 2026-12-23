// Stars Beneath: the glow. The world is drawn into a picture whose fourth channel says what shines of itself; that is thinned out, blurred
// at two sizes, and laid back over the rest. Low graphics leave it out and draw straight to the screen.
import * as THREE from '../js/three.js';
import { G, X } from './core.js';
const note = r => { const i = r.info.render; X.info = { calls: i.calls, tris: i.triangles }; };
let rt = null, a1 = null, b1 = null, a2 = null, b2 = null, w = 0, h = 0, bad = false; export const POST = { on: true, k: .95, vig: .22, sat: 1.06, tint: new THREE.Color(1, 1, 1), lift: 0 };
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), quad = new THREE.Mesh(tri); quad.frustumCulled = false; sc.add(quad); sc.matrixWorldAutoUpdate = false;
const mk = (frag, u) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float; varying vec2 v; ' + frag });
const pick = mk('uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec4 q = texture2D(t, v + d * vec2(i < 2 ? -1. : 1., (i == 0 || i == 2) ? -1. : 1.)); s += q.rgb * q.rgb * smoothstep(.02, .9, q.a); } gl_FragColor = vec4(s * .25, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
const blur = mk('uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = texture2D(t, v).rgb * .227; s += (texture2D(t, v + d * 1.385).rgb + texture2D(t, v - d * 1.385).rgb) * .316; s += (texture2D(t, v + d * 3.231).rgb + texture2D(t, v - d * 3.231).rgb) * .0703; gl_FragColor = vec4(s, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
const last = mk('uniform sampler2D t, g1, g2; uniform float k, vig, sat, lift; uniform vec3 tint; void main(){ vec3 c = texture2D(t, v).rgb; vec3 g = texture2D(g1, v).rgb * .85 + texture2D(g2, v).rgb * 1.05; c = 1. - (1. - c) * (1. - min(g * k, 1.)); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, sat) * tint; vec2 q = v - .5; c *= 1. - vig * smoothstep(.16, .62, dot(q, q) * 1.35); gl_FragColor = vec4(c + lift, 1.); }', { t: { value: null }, g1: { value: null }, g2: { value: null }, k: { value: 1 }, vig: { value: .2 }, sat: { value: 1 }, lift: { value: 0 }, tint: { value: POST.tint } });
function size(r) { const s = r.getDrawingBufferSize(new THREE.Vector2()), W = s.x, H = s.y; if (rt && W === w && H === h) return; w = W; h = H; for (const t of [rt, a1, b1, a2, b2]) t?.dispose(); const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false };
  rt = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: G.touch ? 2 : 4 }); const q = (n) => new THREE.WebGLRenderTarget(Math.max(1, W >> n), Math.max(1, H >> n), o); a1 = q(2); b1 = q(2); a2 = q(4); b2 = q(4); }
const pass = (r, m, to) => { quad.material = m; r.setRenderTarget(to); r.render(sc, cam); };
export function present(r, scene, camera, low) {
  if (low || bad || !POST.on) { r.setRenderTarget(null); r.render(scene, camera); note(r); return; }
  size(r); r.setRenderTarget(rt); r.clear(); r.render(scene, camera); note(r);
  if (!rt.ok) { const gl = r.getContext(); rt.ok = 1; if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { bad = true; r.setRenderTarget(null); r.render(scene, camera); return; } }
  pick.uniforms.t.value = rt.texture; pick.uniforms.d.value.set(1 / w, 1 / h); pass(r, pick, a1); blur.uniforms.t.value = a1.texture; blur.uniforms.d.value.set(1 / a1.width, 0); pass(r, blur, b1); blur.uniforms.t.value = b1.texture; blur.uniforms.d.value.set(0, 1 / a1.height); pass(r, blur, a1);
  blur.uniforms.t.value = a1.texture; blur.uniforms.d.value.set(1.4 / a2.width, 0); pass(r, blur, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.d.value.set(0, 1.4 / a2.height); pass(r, blur, a2); blur.uniforms.t.value = a2.texture; blur.uniforms.d.value.set(2.2 / a2.width, 0); pass(r, blur, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.d.value.set(0, 2.2 / a2.height); pass(r, blur, a2);
  const u = last.uniforms; u.t.value = rt.texture; u.g1.value = a1.texture; u.g2.value = a2.texture; u.k.value = POST.k; u.vig.value = POST.vig; u.sat.value = POST.sat; u.lift.value = POST.lift; pass(r, last, null);
}
