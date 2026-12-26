// Card elements. Pictures are painted once per size and copied from then on.
import { h, Spr, set, now, tap, zoom } from './core.js';
import { render } from '../art/cards.js';
import { canvas } from '../art/kit.js';

export const DPR = Math.min(2.5, window.devicePixelRatio || 1);
const bank = new Map(); let bytes = 0;
// Leave room for the board and particles on phones. The last cache entry
// must survive eviction so picture() can copy it onto the table.
const maxBytes = matchMedia('(pointer:coarse)').matches ? 48 * 1024 * 1024 : 9e7;
function master(kind, o, w, cached = false) {
  const key = kind + '|' + w + '|' + (kind === 'face' ? [o.game || '', o.rank, o.suit, o.up || '', o.seal || '', o.mark || '', o.markFit || '', set.four ? 4 : 2] : [o.game || '', o.id || o.combo, o.r || '', o.pose || '']).join(',');
  let c = bank.get(key); if (c) { bank.delete(key); bank.set(key, c); return c; }
  if (cached) return null;
  c = render(kind, kind === 'face' ? { ...o, four: set.four } : o, w); bank.set(key, c); bytes += c.width * c.height * 4;
  while (bytes > maxBytes && bank.size > 1) { const [k, v] = bank.entries().next().value; bank.delete(k); bytes -= v.width * v.height * 4; v.width = 0; }
  return c;
}
export function picture(kind, o, css, big = true) { // a fresh canvas showing that card, css pixels wide
  const w = Math.round(css * Math.min(3, DPR * (big ? zoom : 1)) / 4) * 4, m = master(kind, o, w), c = canvas(m.width, m.height); c.getContext('2d').drawImage(m, 0, 0); c.className = 'pic'; return c;
}
export const warm = (kind, o, css) => master(kind, o, Math.round(css * DPR / 4) * 4);

// Paint faces ahead of time, a few per frame, so nothing hitches when it first turns over
let warming;
export function warmFaces(cards, css, game) {
  warming?.cancel();
  const list = [];
  for (const suit of 'SHDC') for (let rank = 1; rank < 14; rank++) list.push({ rank, suit });
  for (const c of cards || []) if (c.up || c.seal || c.mark || !c.rank) list.push(c);
  const job = warming = {
    cancel() {
      clearTimeout(job.timer);
      document.removeEventListener('visibilitychange', resume);
      if (warming === job) warming = null;
    }
  };
  function resume() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', resume);
    job.timer = setTimeout(go, 260);
  }
  function go() {
    if (document.hidden) return document.addEventListener('visibilitychange', resume);
    const t = now();
    while (list.length && now() - t < 7) warm('face', { ...list.shift(), game }, css);
    if (list.length) job.timer = setTimeout(go, 34);
    else job.cancel();
  }
  job.timer = setTimeout(go, 260);
  return job.cancel;
}

// These are display copies, never the LRU masters. Dropping the backing
// stores explicitly avoids waiting for a phone to collect detached screens.
export function releaseCanvases(root) {
  for (const canvas of root.querySelectorAll('canvas')) {
    canvas.stopPortrait?.();
    canvas.width = canvas.height = 0;
  }
}

// A thing in the shop, a jar or your row: joker, god, spell, curse, amulet, jar, card
export function goodPicture(game, g, css) {
  const k = g.kind, name = game[k + 's']?.[g.id]?.name; if (k === 'card') return picture('face', { ...g.card, game: game.id }, css); if (k === 'god') return picture('god', { name, game: game.id, combo: game.gods[g.id].combo, id: g.id }, css);
  if (k === 'joker') return picture('joker', { name, game: game.id, id: g.id, r: game.jokers[g.id]?.rarity || game.jokers[g.id]?.r || 'C' }, css);
  return picture(k, { name, id: g.id, game: game.id }, css);
}

// Frames are painted individually between interactions. The score and drag
// handlers only blit existing artwork. Poses share the ordinary LRU budget.
const jobs = [];
let scheduled = false, quietUntil = 0;
export function pausePortraitPainting() { quietUntil = now() + 550; }
function requestFrameJob(job) {
  jobs.push(job);
  if (!scheduled) schedule();
}
function schedule() {
  scheduled = true;
  const paintOne = () => {
    scheduled = false;
    if (set.calm || document.hidden) jobs.length = 0;
    else if (now() < quietUntil || document.querySelector('.sj.dragging')) {
      scheduled = true; setTimeout(schedule, Math.max(140, quietUntil - now())); return;
    } else jobs.shift()?.();
    if (jobs.length && !scheduled) { scheduled = true; setTimeout(schedule, 40); }
  };
  if (window.requestIdleCallback) requestIdleCallback(paintOne, { timeout: 350 });
  else setTimeout(paintOne, 58);
}

// Living portraits belong only to the equipped row and the large inspect
// view. The collection, guide, market listings and results use stills.
export function livingPortrait(game, id, css, context='table') {
  const def = game.jokers[id];
  const art = { name:def.name, game:game.id, id, r:def.r };
  const card = picture('joker', art, css);
  card.dataset.actor = id;
  const w = card.width, ctx = card.getContext('2d');
  const hash = [...id].reduce((n,c) => (n*31+c.charCodeAt(0))>>>0,0);
  const shelf = context === 'shelf';
  let reset, start, nextBlink, reacting = false;
  card.stopPortrait = () => {
    clearTimeout(start);
    clearTimeout(reset);
    clearTimeout(nextBlink);
  };
  const frame = (pose, cached) => master('joker', { ...art, pose }, w, cached);
  const warm = pose => requestFrameJob(() => {
    if (card.isConnected && !card.closest('.out')) frame(pose, false);
  });
  function paint(pose, duration) {
    if (set.calm || !card.isConnected || document.hidden || card.closest('.dragging,.out,.spent,.off')) return;
    if (shelf && now() < quietUntil) return;
    const rest = frame('',true), face = frame(pose,true);
    if (!rest || !face) {
      if (!rest) warm('');
      if (!face) warm(pose);
      return;
    }
    clearTimeout(reset);
    reacting = pose === 'react';
    card.dataset.pose = pose;
    ctx.clearRect(0,0,w,card.height);
    ctx.drawImage(face,0,0);
    reset = setTimeout(() => {
      reacting = false;
      delete card.dataset.pose;
      if (!card.isConnected) return;
      if (!rest.width) {
        requestFrameJob(() => { if (card.isConnected && !card.dataset.pose) {
          ctx.clearRect(0,0,w,card.height); ctx.drawImage(frame('',false),0,0);
        }});
        return;
      }
      ctx.clearRect(0,0,w,card.height);
      ctx.drawImage(rest,0,0);
    }, duration);
  }
  function blink() {
    if (!card.isConnected) return;
    if (!reacting && !document.hidden && (!card.closest('.table') || !document.querySelector('.over:not(.out)')) && (!shelf || !document.querySelector('.over'))) paint('idle',145 + hash%58);
    nextBlink = setTimeout(blink, 3550 + hash%2100);
  }
  card.respond = () => paint('react', 365);
  if (!set.calm) {
    start = setTimeout(() => {
      if (!card.isConnected) return;
      if (!shelf) warm('react');
      warm('idle');
    }, shelf ? 1800 + hash%750 : 40);
    nextBlink = setTimeout(blink, (shelf ? 3050 : 1150) + hash%1300);
  }
  return card;
}

// A playing card on the table
export class CardEl {
  constructor(card, w, o = {}) {
    this.card = card; this.game = o.game; this.w = w; this.up = o.up ?? true; this.back = o.back || 'lotus';
    this.in = h('div.in'); this.el = h('div.card', { style: { width: w + 'px', height: w * 1.4 + 'px', marginLeft: -w / 2 + 'px', marginTop: -w * .7 + 'px' } }, h('div.sh'), this.in);
    this.dead = !!o.dead;
    if (!this.dead) this.paint();
    this.sp = new Spr(this.el, o);
  }
  releasePicture() {
    const old = this.in.firstElementChild;
    if (old?.tagName === 'CANVAS') old.width = old.height = 0;
    this.in.replaceChildren();
  }
  paint() {
    if (this.removed) return;
    this.releasePicture();
    this.in.append(this.up ? picture('face', { ...this.card, game: this.game, markFit: this.markFit }, this.w, false)
      : picture('back', { id: this.back }, this.dead ? Math.min(this.w, 64) : this.w, false));
    this.el.classList.toggle('isback', !this.up);
  }
  // All burns keep their place in the pile. Only exposed backs need pixels.
  showBurn(visible) {
    this.el.style.display = visible ? '' : 'none';
    if (!visible && this.in.firstChild) this.releasePicture();
    if (visible && !this.in.firstChild) this.paint();
  }
  face(up, ms = 0) { if (this.up === up) return; this.up = up; if (!ms || set.calm) { this.paint(); return; } const a = [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.04)' }], b = [a[1], a[0]], sh = this.el.firstChild; sh.animate(a, { duration: ms / 2, easing: 'ease-in' }).onfinish = () => sh.animate(b, { duration: ms / 2, easing: 'ease-out' }); this.in.animate(a, { duration: ms / 2, easing: 'ease-in' }).onfinish = () => { this.paint(); this.in.animate(b, { duration: ms / 2, easing: 'ease-out' }); }; }
  change(card) { this.card = card; this.paint(); }
  z(n) { this.el.style.zIndex = n; return this; }
  glow(c) { this.el.classList.toggle('glow', !!c); if (c) this.el.style.setProperty('--gl', c); return this; }
  remove() { this.removed = true; this.sp.gone(); this.releasePicture(); this.el.remove(); }
}
