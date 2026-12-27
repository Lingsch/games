// Node scene smoke. Requires ImageMagick's identify and convert, and the
// repository's art/people assets. No browser rendering or external saves.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import './scene-fixture.mjs';

// For the linked run, choose the same calling and seed as the opening test.
const linked=process.argv.includes('--export');
const calling=linked?'sellsword':'longwatch', seed=linked?100042:357142;
const art = new URL('../wayfarer/art/people/',import.meta.url);
const image = fileURLToPath(new URL('folk-paint.webp',art));
const [width,height] = execFileSync('identify',['-format','%w %h',image]).toString().split(' ').map(Number);
const pixels = execFileSync('convert',[image,'-depth','8','rgba:-'],{maxBuffer:width*height*4+1});
assert.equal(pixels.length,width*height*4);
const offline = globalThis.fetch;
globalThis.fetch = async url => {
  if (!String(url).startsWith(art.href)) return offline(url);
  const file = new URL(url);
  return new Response(await readFile(fileURLToPath(file)));
};
globalThis.Image = class {
  set src(url) {
    if (!String(url).startsWith(art.href+'folk-paint.webp?')) return;
    Object.assign(this,{width,height,pixels});
    this.onload();
  }
};

// Supply only the DOM surfaces the title, maker and tutorial use. Dispatch
// events for controls actually present in each panel's generated markup.
const create = document.createElement;
function panel(el) {
  const body = create('div');
  el.contains = () => true;
  el.querySelector = q => q === '.body' ? body : null;
  el.append = (...children) => { for (const child of children) el.innerHTML += child.innerHTML; };
  el.addEventListener = (event,fn) => { if (event === 'click') el.press = fn; };
  el.markup = () => el.innerHTML + (body.innerHTML || '');
  return el;
}
document.head.append = () => {};
document.createElement = tag => {
  const el = create(tag);
  if (tag === 'template') {
    const child = panel(el.content.firstChild);
    Object.defineProperty(el,'innerHTML',{set(html){child.innerHTML=html;}});
  }
  if (tag === 'canvas') {
    const ctx = el.getContext('2d');
    const get = ctx.getImageData;
    let data;
    ctx.drawImage = im => {data=im.pixels;};
    ctx.getImageData = (...args) => data ? {data} : get(...args);
    el.getContext = () => ctx;
  }
  return el;
};
const byId = id => document.getElementById(id);
const title = panel(byId('title')), modal = byId('modal');
let current = title;
modal.appendChild = node => {current=node;};
byId('crName').focus = () => {};
function click(action,id) {
  const controls = current.markup().match(/<[^>]*data-a="[^>]*>/g) || [];
  const tag = controls.find(t=>t.includes('data-a="'+action+'"') && (id == null || t.includes('data-id="'+id+'"')));
  assert.ok(tag && !tag.includes('disabled'),action + ' ' + (id ?? ''));
  const dataset = Object.fromEntries([...tag.matchAll(/data-(\w+)="([^"]*)"/g)].map(m=>m.slice(1)));
  current.press({target:{closest:()=>({dataset})}});
}

const { G, S, X } = await import('../wayfarer/js/core.js');
const Gm = await import('../wayfarer/js/game.js');
const R = await import('../wayfarer/js/rules.js');
const screens = await import('../wayfarer/js/screens.js');
const { loadFolk, folkReady } = await import('../wayfarer/js/folk.js');
for (const module of ['quests','delve','tut','guide','far','farmap','character','again']) {
  await import('../wayfarer/js/'+module+'.js');
}
X.toast = X.hud = () => {};
delete X.sfx;
Gm.initWorld(create('canvas'));
G.touch = true;
await loadFolk();
assert.ok(folkReady(),String(window.wfArtErrors));
screens.title();
click('neu');
assert.ok(G.creator && G.player.model.folk);
click('kin','varr');
click('people','human');
click('next');
click('sex',linked?'1':'0');
click('ready','3');
click('next');
click('set',calling);
click('next');
assert.match(current.markup(),/>Begin<\/button>/);
assert.match(current.markup(),/id="crSeed"/);
byId('crName').value = '  Rowan ';
byId('crSeed').value = String(seed);
assert.ok(!R.hasSave());
click('next');
assert.equal(G.creator,false);
assert.equal(G.menu,'tut');
const born = JSON.parse(localStorage.getItem(R.KEY));
assert.deepEqual([born.name,born.seed,born.people,born.look.folk.kin,born.calling],['Rowan',seed,'human','varr',calling]);
assert.equal(born.look.female,linked);
assert.equal(born.world.flags.tutPending,1);
click('go');
assert.equal(G.cell.dvOf,'toll');
assert.equal(S.world.flags.tutOn,1);
const inside = JSON.parse(localStorage.getItem(R.KEY));
assert.equal(inside.cell,G.cell.id);
assert.equal(inside.world.flags.tutPending,undefined);
assert.equal(R.slotInfo(1),null);
assert.equal(R.slotInfo(2),null);
if(linked){
  process.stdout.write('CREATOR_SAVE '+JSON.stringify(inside)+'\n',()=>process.exit(0));
}else{
  console.log(JSON.stringify({name:born.name,calling:born.calling,creator:true,tutorial:inside.cell}));
  process.exit(0);
}
