// Run from the integration checkout, passing its root and this delivery folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const [root, delivery] = process.argv.slice(2);
const read = name => fs.readFileSync(path.join(root, 'wayfarer/js', name), 'utf8');
const combat = read('combat.js');
const chars = read('chars.js');
const code = combat.slice(combat.indexOf('const MV ='), combat.indexOf('const moveKey ='));
const pose = chars.slice(chars.indexOf('function clipPose('), chars.indexOf('\n}', chars.indexOf('function clipPose(')) + 2);
const ctx = vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
const run = source => vm.runInContext(source, ctx);
const bones = 'pelvis spine head armL foreL handL armR foreR handR legL shinL footL legR shinR footR'.split(' ');
ctx.BONES = bones;
run(code.replaceAll('export const ', 'const ') + '\n' + pose);
run(read('heavy-clips.js').replace('export const ', 'const '));
const moves = JSON.parse(fs.readFileSync(path.join(delivery, 'moves.json')));
assert.equal(moves.length, 14);
let frames = 0;
for (const row of moves) {
  assert.match(row.slot, /^(MOVES\.(axe|hammer|mace)\[\d\]|(DASHES|CHARGED)\.(axe|hammer|mace))$/);
  const key = run('clipOf(' + row.slot + ', "' + row.clip.split('.')[0] + '")');
  assert.equal(key, row.clip);
  const C = run('HEAVY_CLIPS[' + JSON.stringify(key) + ']');
  const hit = run('HITU[' + row.slot + '.n]');
  assert.equal(C.a[0], row.accent - row.first);
  assert.equal(C.n, row.last - row.first + 1);
  assert.equal(C.n * 49, C.f.length);
  ctx.C = C;
  ctx.hit = hit;
  for (let f = 0; f < C.n; ++f) {
    const a = C.a[0];
    ctx.u = f <= a ? hit * f/a : hit + (1-hit)*(f-a)/(C.n-1-a);
    const values = run('(()=>{const t={}; const rise=clipPose(t,C,u,[hit],true); return [...BONES.flatMap(b=>t[b]),rise,...t.wR]})()');
    values.forEach((v,j)=>assert.ok(Math.abs(v*100-C.f[f*49+j]) < 1e-6));
    frames++;
  }
}
assert.equal(run('clipOf(MOVES.great[0],"great")'), 'great.slash');
console.log(moves.length + ' bindings, ' + frames + ' pose frames, contact and recovery passed.');
