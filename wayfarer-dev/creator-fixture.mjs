// Node scene smoke. Requires ImageMagick's identify and convert, and the
// repository's art/people assets. No browser rendering or external saves.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import './scene-fixture.mjs';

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

export {create, byId, click, current};
export function focusTitle(){current=title;}
