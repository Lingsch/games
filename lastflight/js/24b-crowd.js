'use strict';
// ---------- the crowd: thousands of the dead, each one cheap to draw. same bodies and clothes as the ones up close,
// with fewer corners, and with every walk, fall and stumble worked out once at the start ----------
const NPV = 12;                       // colour sets per outfit
// eight ways to be dead on your feet: how it limps, how the head hangs, which arm is no good
const VR = [[.4, .2, .1, .3, -.2, 0], [1.7, .75, -.3, -.5, .6, 0], [2.9, .45, .28, .8, .1, 2], [4.1, .1, -.12, -.9, -.6, 0], [5.6, .9, .36, .2, .9, 1], [6.8, .3, -.38, .6, .4, 0], [8.1, .6, .2, -.2, -.8, 0], [9.3, .15, -.05, .9, .8, 0]].map(q => ({ sd: q[0], limp: q[1], tilt: q[2], armA: q[3], armB: q[4], oneArm: q[5], at: q[0] * 1.3 + 1 }));
// days on the street: colours go grey, then brown
const grime = (c, k) => { for (let i = 1; i < 9; i++) if (i !== 3 && i !== 6 && c[i]) { const l = c[i][0] * .3 + c[i][1] * .59 + c[i][2] * .11, g = mixc(c[i], [l, l * .97, l * .92], k * .75); c[i] = mixc(g, [.20, .17, .13], k * .62); } return c; };
const Crowd = { looks: [], pals: null, clip: {}, rows: 0, ready: false, n: 0, tri: 0, head: null };
const CSTR = 12;                      // numbers per body: x z yaw size, pose colour height kind, blood flash fade blotch
// ---- who there is: every outfit the dead can wear, plus the big ones
const Cast = { L: [], brute: [], bloat: 0, soldier: 0 };
Cast.init = function () {
  const add = L => { this.L.push({ L, p: L.p, f: L.f, cop: L.cop, mil: L.mil, cr: L.cr, look: null, pals: null }); return this.L.length - 1; };
  for (const L of ZL) add(L);
  for (const h of ['hat_football', 'hat_beanie']) this.brute.push(add({ p: ['brute_body', 'head_z2', h], c: () => pal(0, pick([0x26282c, 0x7a2f26, 0x2f3f5a]), pick([0x7a1f1c, 0xc8a040, 0x2a2c30]), 0, 0x1d1a18, 0x2b2c30) }));
  this.bloat = add({ p: ['bloat_body', 'head_z2'], c: () => pal(0, 0x6a705a, 0x55584a, 0, 0x3a2f28, pick(JN)) });
  this.soldier = add({ p: ['head_z2', 'hat_helmet', 'shirt_m', 'carrier', 'gloves', 'cargo'], mil: 1, c: () => pal(0, 0x7d7a5a, 0x68664a, 0, 0x3f3524, 0x7a7656) });
  this.L.forEach((q, i) => { q.i = i; q.pals = Array.from({ length: NPV }, (_, v) => grime(zPal(q.L), .16 + .50 * ((v * 5 + i * 3) % 12) / 11)); });
};
Cast.full = function (i) { const q = this.L[i]; return q.look || (q.look = Chars.look(q.p)); };
// which outfits turn up here: worked out once per kind of place
Cast.mix = {}; Cast.at = function (x, z) {
  const M = Map_, zn = M.zoneAt(x, z), dd = Story.S ? '' : district(x, z), fd = dd === 'dt' || dd === 'hist'; let near = ''; for (const l of M.lm) if (Math.abs(l.x - x) < 150 && Math.abs(l.z - z) < 150 && dist2(l.x, l.z, x, z) < 22500) { near = l.key; break; }
  const k = zn + (fd ? 'f' : '') + near; let m = this.mix[k]; if (m) return m; const W = ZL.map(q => q.z !== undefined && q.z === zn || q.lm && near && near === q.lm ? q.zw : q.fd && fd ? q.fd : q.w); let s = 0; m = { fd, c: W.map(w => s += w), s: 0 }; m.s = s; return this.mix[k] = m;
};
Cast.pick = m => { const v = RND() * m.s, c = m.c; let i = 0; while (i < c.length - 1 && c[i] < v) i++; return i; };
// ---- lighter bodies
Crowd.light = function (parts, lod) {
  if (parts.some(k => k === 'hat_cap' || k === 'hat_cowboy' || k === 'hat_hard' || k === 'hat_chef') && !parts.some(k => k.startsWith('hair_'))) parts = [...parts, 'hair_buzz'];
  const L = parts.map(k => [Chars.parts[k], this.lod[k][lod]]); let nv = 0, ni = 0; for (const [p, f] of L) { nv += new Set(f).size; ni += f.length; }
  const B = new ArrayBuffer(nv * 20), F = new Float32Array(B), I8 = new Int8Array(B), U8 = new Uint8Array(B), I = new Uint16Array(ni); let v = 0, i = 0;
  for (const [p, f] of L) { const at = new Map(); for (const k of f) { let n = at.get(k); if (n === undefined) { n = v++; at.set(k, n); for (let q = 0; q < 3; q++) F[n * 5 + q] = p.v[k * 3 + q] / 12000; for (let q = 0; q < 4; q++) { I8[n * 20 + 12 + q] = p.n[k * 4 + q]; U8[n * 20 + 16 + q] = p.w[k * 4 + q]; } } I[i++] = n; } } return { B, I, nv };
};
Crowd.vao = function (g, inst) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.B, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 20, 16);
  gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(3 + k); gl.vertexAttribPointer(3 + k, 4, gl.FLOAT, false, CSTR * 4, k * 16); gl.vertexAttribDivisor(3 + k, 1); }
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.I, gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, n: g.I.length };
};
const CROWD_IN = `layout(location=0) in vec3 aPos;layout(location=1) in vec4 aNrm;layout(location=2) in uvec4 aBW;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;layout(location=5) in vec4 iX;uniform sampler2D uK;
mat3x4 bk(int b,int r){return mat3x4(texelFetch(uK,ivec2(b*3,r),0),texelFetch(uK,ivec2(b*3+1,r),0),texelFetch(uK,ivec2(b*3+2,r),0));}
vec3 stand(out vec3 n){int r=int(iB.x+.5);float w=float(aBW.z)/255.;mat3x4 m=bk(int(aBW.x),r)*w+bk(int(aBW.y),r)*(1.-w);vec3 q=vec4(aPos,1.)*m,k=vec4(aNrm.xyz,0.)*m;float s=sin(iA.z),c=cos(iA.z);n=vec3(c*k.x+s*k.z,k.y,c*k.z-s*k.x);return vec3((c*q.x+s*q.z)*iA.w+iA.x,q.y*iA.w+iB.z,(c*q.z-s*q.x)*iA.w+iA.y);}`;
Crowd.init = function () {
  const hd = LIGHT_GLSL.split('float shadowAt')[0]; R.P.crowd = program('crowd', hd + LIFT_GLSL + CROWD_IN + `uniform sampler2D uPal;
out vec3 vP;out vec3 vN;out vec3 vO;out vec3 vC;out float vAO;out float vW;flat out vec4 vX;flat out float vS;
void main(){vec3 n;vec3 p=stand(n);p.y-=liftAt(p.xz);vP=p;vN=n;vO=aPos;vAO=aNrm.w;int s=int(aBW.w);vec3 c=texelFetch(uPal,ivec2(s,int(iB.y+.5)),0).rgb;vC=c*c;vS=float(s);vX=iX;gl_Position=uVP*vec4(p,1.);vW=gl_Position.w;}`, SKIN_FS);
  R.P.dCrowd = program('dCrowd', 'uniform mat4 uSM;' + LIFT_GLSL + CROWD_IN + 'flat out float vF;void main(){vec3 n;vec3 p=stand(n);vF=iX.z;p.y-=liftAt(p.xz);gl_Position=uSM*vec4(p,1.);}', DEPTH_SKIN_FS);
  // ---- light bodies
  { const s = atob(LOD_B64), raw = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) raw[i] = s.charCodeAt(i); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(buf => this.build(buf)); }
};
Crowd.build = function (buf) {
  const hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), D = new Uint16Array(buf, 4 + hl); let o = 0; this.lod = {}; for (const [k, a, b] of H) { this.lod[k] = [D.subarray(o, o + a), D.subarray(o + a, o + a + b)]; o += a + b; }
  Cast.init(); for (const q of Cast.L) { const inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, 48, gl.DYNAMIC_DRAW); this.looks.push({ inst, a: this.vao(this.light(q.p, 0), inst), b: this.vao(this.light(q.p, 1), inst), d: new Float32Array(CSTR * 32), n: 0, cap: 32 }); }
  // ---- colours: one line per person
  { const n = Cast.L.length * NPV, d = new Uint8Array(16 * n * 4); Cast.L.forEach((q, i) => q.pals.forEach((p, v) => { for (let k = 0; k < 10; k++) { const c = p[k] || p[1], w = ((i * NPV + v) * 16 + k) * 4; for (let j = 0; j < 3; j++) d[w + j] = Math.round(clamp(c[j], 0, 1) * 255); d[w + 3] = 255; } })); this.pals = Tex.make(gl.TEXTURE_2D, 16, n, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d, { min: gl.NEAREST, mag: gl.NEAREST }); }
  this.bake(); this.ready = true;
};
// ---- every pose they can be in, put through the same animation the close ones use
Crowd.bake = function () {
  const rows = [], heads = [], S = Scene.S, save = S.nch, dl = { d: new Float32Array(4), n: 0, mesh: null }, pal0 = Array.from({ length: 10 }, () => [0, 0, 0]);
  const shot = C => { S.nch = 0; dl.n = 0; C.look = dl; C.pal = pal0; C.x = R.ro[0]; C.z = R.ro[1]; C.yaw = 0; C.y = 0; C.s = 1; C.swing = C.toss = -1; Chars.draw(C); rows.push(R.boneD.slice(0, 180)); const r = Rig.r, P = Rig.P; heads.push([r[18], r[19], r[20], r[21], r[22], r[23], r[24], r[25], r[26], P[6], P[7], P[8]]); return C; };
  const clip = (k, n, V, f, o = {}) => { const c = this.clip[k] = { o: rows.length, n, V: V.length, stride: 1, ...o }; for (const v of V) for (let i = 0; i < n; i++) { const C = shot({ ...VR[v], ag: 0, atk: -1, ph: 0, vx: 0, vz: 0, zk: 'walk', ...f(i / n, i, v) }); if (C.stride) c.stride = C.stride; } return c; }, all = [0, 1, 2, 3, 4, 5, 6, 7], wob = (v, u) => VR[v].at + .3 * Math.sin(u * TAU);
  clip('walk', 32, all, (u, i, v) => ({ ph: u, vz: .95, at: wob(v, u) })); clip('hunt', 32, all, (u, i, v) => ({ ph: u, vz: 1.3, ag: 1, at: wob(v, u) })); clip('idle', 20, all, (u, i, v) => ({ at: VR[v].at + u * 4.4 }), { pong: 1 });
  clip('run', 20, [0, 3, 5], (u, i, v) => ({ ph: u, vz: 3.6, ag: 1, zk: 'run', limp: .1, at: wob(v, u) })); clip('crawl', 24, [1, 4], (u, i, v) => ({ ph: u, vz: .8, crawl: true, at: wob(v, u) })); clip('eat', 12, [2, 6], (u, i, v) => ({ eat: 1, at: VR[v].at + u * .8976 })); clip('hit', 16, [0, 5], (u, i, v) => ({ atk: u, ag: 1 }));
  clip('brute', 24, [0], u => ({ ph: u, vz: 1.4, ag: .6, zk: 'brute' })); clip('bloat', 24, [3], u => ({ ph: u, vz: .9, ag: .4, zk: 'bloat' })); for (const f of [1, -1]) clip(f > 0 ? 'fallF' : 'fallB', 14, all, (u, i) => ({ dead: i / 13 * 1.3, fall: f }), { once: 1 });
  S.nch = save; this.rows = rows.length; const d = new Float32Array(48 * 4 * rows.length); rows.forEach((r, i) => d.set(r, i * 192)); this.tex = Tex.make(gl.TEXTURE_2D, 48, rows.length, gl.RGBA32F, gl.RGBA, gl.FLOAT, d, { min: gl.NEAREST, mag: gl.NEAREST }); this.head = Float32Array.from(heads.flat());
};
Crowd.row = (c, v, u) => { const n = c.n; let f; if (c.once) f = Math.min(n - 1, Math.floor(u * n)); else { u -= Math.floor(u); if (c.pong) { u = u < .5 ? u * 2 : 2 - u * 2; f = Math.min(n - 1, Math.floor(u * n)); } else f = Math.floor(u * n) % n; } return c.o + (v % c.V) * n + f; };
// ---- one frame
Crowd.begin = function () { for (const l of this.looks) l.n = 0; this.n = 0; };
Crowd.put = function (look, row, pal, x, z, y, yaw, s, blood, flash, fade, blotch) {
  const l = this.looks[look]; if (l.n >= l.cap) { l.cap *= 2; const d = new Float32Array(CSTR * l.cap); d.set(l.d); l.d = d; } const d = l.d, o = l.n++ * CSTR; d[o] = x - R.ro[0]; d[o + 1] = z - R.ro[1]; d[o + 2] = yaw; d[o + 3] = s; d[o + 4] = row; d[o + 5] = pal; d[o + 6] = y; d[o + 7] = 0; d[o + 8] = blood; d[o + 9] = flash; d[o + 10] = fade; d[o + 11] = blotch; this.n++;
};
// flowers and hats from Fiesta, set on a head in the crowd
Crowd.crown = function (m, row, x, z, y, yaw, s) {
  const H = this.head, i = row * 12, cy = Math.cos(yaw), sy = Math.sin(yaw), q = (a, b, c) => { const X = H[i] * a + H[i + 1] * b + H[i + 2] * c, Y = H[i + 3] * a + H[i + 4] * b + H[i + 5] * c, Zz = H[i + 6] * a + H[i + 7] * b + H[i + 8] * c; return [cy * X + sy * Zz, Y, cy * Zz - sy * X]; }, A = q(1, 0, 0), B = q(0, 1, 0), C = q(0, 0, 1), o = q(0, .04, .01), hx = H[i + 9], hy = H[i + 10], hz = H[i + 11];
  Scene.addB(m, s * (cy * hx + sy * hz + o[0]) + x, s * (hy + o[1]) + y, s * (cy * hz - sy * hx + o[2]) + z, A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2], s);
};
Crowd.shadow = function () {
  if (!this.n) return; for (const l of this.looks) if (l.n) { gl.bindBuffer(gl.ARRAY_BUFFER, l.inst); gl.bufferData(gl.ARRAY_BUFFER, l.d.subarray(0, l.n * CSTR), gl.DYNAMIC_DRAW); }
  const p = R.P.dCrowd; gl.useProgram(p.p); liftU(p.u); gl.uniformMatrix4fv(p.u.uSM, false, R.sm); Tex.bind(p, 'uK', gl.TEXTURE_2D, this.tex); for (const l of this.looks) if (l.n) { gl.bindVertexArray(l.b.vao); gl.drawElementsInstanced(gl.TRIANGLES, l.b.n, gl.UNSIGNED_SHORT, 0, l.n); R.stats.dc++; R.stats.tri += l.b.n / 3 * l.n; }
};
Crowd.draw = function () {
  if (!this.n) return; const p = R.P.crowd; gl.useProgram(p.p); setLightU(p); Tex.bind(p, 'uK', gl.TEXTURE_2D, this.tex); Tex.bind(p, 'uPal', gl.TEXTURE_2D, this.pals); gl.enable(gl.CULL_FACE); for (const l of this.looks) if (l.n) { gl.bindVertexArray(l.a.vao); gl.drawElementsInstanced(gl.TRIANGLES, l.a.n, gl.UNSIGNED_SHORT, 0, l.n); R.stats.dc++; R.stats.tri += l.a.n / 3 * l.n; } gl.disable(gl.CULL_FACE);
};
{ const b0 = Chars.begin; Chars.begin = function () { b0.call(this); Crowd.begin(); }; }
