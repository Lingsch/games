import { earned } from '../core/scoring.js';
import { canApplyLive } from '../core/live-cards.js';
import { useUpgrade } from './live-upgrade.js';
import { TableOrder } from './table-order.js';
import { decorateScore } from './score-effects.js';
import { scoreReceived } from './play-feedback.js';
import { exact, rememberScore } from './recap-data.js';
import { scoreTap } from './recap.js';
import { farmPortrait } from '../art/farm-portraits.js';
import { openGuide } from './guide.js';
import { MARKS } from '../core/marks.js';
// What both games' tables have in common: header, rivals, your jokers and items, the count, pop-up words.
import { h, tap, rich, num, mul, set, sfx, wait, now, clamp, rand, roll, pop, loop, Spr, pick, lerp, safe, onSize, onSetting, tallK } from './core.js';
import { releaseCanvases, livingPortrait, CardEl, picture, goodPicture, DPR } from './cards.js';
import { Fx } from './fx.js';
import { portrait, handArt, LOOKS } from '../art/looks.js';
import { drawBoard, BOARD } from '../art/boards.js';
import { icon } from './icons.js';
import { detail, ruleLine, toast } from './sheets.js';

let boardCache = {};
export function boardCanvas(id, W, H) { const k = [id, W, H].join(); if (boardCache.k !== k) { if (boardCache.c) boardCache.c.width = 0; boardCache = { k, c: drawBoard(id, W, H, Math.min(2, DPR)) }; } const c = document.createElement('canvas'); c.width = boardCache.c.width; c.height = boardCache.c.height; c.getContext('2d').drawImage(boardCache.c, 0, 0); c.className = 'board'; return c; }

export class Rival {
  constructor(scr, s, cast) {
    this.scr = scr; this.seat = s.seat; this.id = s.id; this.name = s.name; this.mood = {}; this.cv = h('canvas'); this.cnt = h('b.cnt', num(s.cards)); this.ring = h('i.turnring'); this.race = h('div.race', h('i')); this.say = h('div.say');
    this.nm = h('div.nm', s.name); this.face = h('div.face', this.cv, h('i.frost'), h('i.crackle')); this.el = h('div.rival', { 'aria-label': s.name }, this.ring, this.face, this.cnt, this.race, this.nm, this.say); tap(this.el, () => scr.showRival(this));
    this.blinkAt = now() + rand(1500, 5000); this.plain = cast === 'none'; this.el.classList.toggle('anon', cast === 'none');
  }
  size(w, hgt) { this.w = w; this.hh = hgt; this.el.style.width = w + 'px'; this.el.style.height = hgt + 'px'; this.cv.width = Math.round(w * DPR); this.cv.height = Math.round(hgt * DPR); this.draw(); const n = this.nm, out = o => n.style.left = n.style.right = -o + 'px', most = this.oh ?? 12; n.classList.remove('long'); out(most); if (n.scrollWidth > n.clientWidth + 1) { n.classList.add('long'); out(Math.min(6, most)); } /* a long name goes on two small lines, and never off the screen */ }
  draw() { if (!this.w) return; const x = this.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height); (this.scr.game.id === 'lie' ? farmPortrait : portrait)(x, this.cv.width, this.cv.height, this.plain ? 'shades' : this.id, this.plain ? {} : this.mood, { name: this.name, flip: this.flip, lw: this.w < 74 ? 2.3 : 1.9 }); }
  set(m, ms) { this.mood = { ...m }; this.draw(); clearTimeout(this.tm); if (ms) this.tm = setTimeout(() => { if (this.el.isConnected) { this.mood = this.rest || {}; this.draw(); } }, ms); }
  tick(t) { if (t > this.blinkAt && !this.still && !this.out) { this.blinkAt = t + rand(1800, 6000); const m = this.mood; if (!Object.keys(m).length || m === this.rest) { this.mood = { ...m, eye: .08 }; this.draw(); this.blinkTimer = setTimeout(() => { if (this.el.isConnected && this.mood.eye === .08) { this.mood = m; this.draw(); } }, 110); } } }
  count(n) { if (this.n === n) return; this.n = n; this.cnt.textContent = num(n); this.cnt.classList.toggle('low', n <= 3); }
  at() { return { x: this.cx, y: this.cy }; }
  nudge(dy = 8, r = 0) { this.sp.kick(0, r * 30, dy * 24); }
  words(t, ms = 1500, cls = '') { this.say.className = 'say on ' + cls; this.el.classList.add('talks'); this.say.replaceChildren(rich(t)); clearTimeout(this.st); this.st = setTimeout(() => { this.say.classList.remove('on'); this.el.classList.remove('talks'); }, ms); }
}

export class TableScreen {
  constructor(app, run, t) {
    this.app = app; this.run = run; this.t = t; this.game = run.game; this.busy = 0; this.events = []; this.lastT = now(); this.scale = 1; this.over = false; this.cards = new Map(); this.offs = []; this.back = (this.game.id === 'lie' ? 'farm-' : '') + app.profile.s[this.game.id].looks.back;
    // A device preference, separate from the test panel's whole-table time scale.
    t.setPlaySpeed(set.playSpeed);
    this.offs.push(onSetting((key, value) => { if (key === 'playSpeed') t.setPlaySpeed(value); }));
    this.el = h('div.screen.table', { 'data-game': this.game.id }); this.build(); this.layout(true); const v = t.view(); if (v.at > 0) this.restore(v);
    this.paused = false;
    this.offs.push(onSize(() => this.layout(true), 120));
    const key = e => this.key(e); addEventListener('keydown', key); this.offs.push(() => removeEventListener('keydown', key));
  }
  build() {
    const v = this.t.view();
    this.boardAt = h('div.boardbox'); this.light = h('div.light');
    this.score = h('b.now', '0'); this.goal = h('span.goal', num(v.bet)); this.fill = h('i'); this.goldN = h('b', num(v.gold)); this.tags = h('div.tags');
    this.hud = h('header.hud', h('button.ic', { 'aria-label': 'Pause', tap: () => this.pause() }, icon('pause')), h('div.betbox', h('div.nums', this.score, h('em', 'of'), this.goal), h('div.bar', this.fill)), h('div.purse', icon('ring'), this.goldN));
    scoreTap(this);
    this.rivalBox = h('div.rivals'); this.jokerBox = h('div.jokers'); this.tray = h('div.tray', h('span', this.game.cast.group)); this.field = h('div.field'); this.items = h('div.items'); this.layer = h('div.layer'); this.words = h('div.words');
    this.cN = h('b', '0'); this.mN = h('b', '0'); this.cBox = h('div.tab.chips', this.cN, h('span', 'Base')); this.mBox = h('div.tab.mult', this.mN, h('span', 'Boost')); this.what = h('div.what'); this.countBox = h('div.count', this.what, h('div.pair', this.cBox, h('i.by', '×'), this.mBox), this.exBox = h('div.exs2'));
    this.plaque = h('div.plaque'); this.ruleBox = h('div.rulebox');
    this.el.append(this.boardAt, this.light, this.field, this.hud, this.tags, this.ruleBox, this.rivalBox, this.tray, this.jokerBox, this.plaque, this.layer, this.items, this.countBox, this.words); this.fx = new Fx(this.el);
    const b = (this.game.id === 'lie' ? 'farm-' : '') + this.app.profile.s[this.game.id].looks.board; this.boardId = b; this.fx.dust((BOARD[b] || BOARD.limestone).mote);
    this.rivals = {}; for (const s of v.seats) if (s.seat) { const r = new Rival(this, s, this.cast(s)); this.rivals[s.seat] = r; this.rivalBox.append(r.el); r.sp = new Spr(r.el, { k: 300, d: 18 }); r.count(s.cards); }
    this.lineup = new TableOrder(this,this.jokerBox);
    this.buildJokers(v); this.buildItems(v); this.showRule(v.rule); roll(this.score, v.score, 0); if (v.bet) this.setBar(v.score, v.bet); else { this.hud.classList.add('classic'); this.goldN.parentNode.style.display = 'none'; }
  }
  restore(v) { // a saved round opens where it was: who is out, who is racing
    for (const s of v.seats) { const r = this.rivals[s.seat]; if (!r) continue; if (s.out) { r.out = true; r.count(0); r.el.classList.add('out'); r.set({ eye: .1, mouth: 'grim' }); } if (s.lurking) r.el.classList.add('lurk'); if (s.score > 0 && v.bet) { r.el.classList.add('racing'); r.race.firstChild.style.transform = `scaleX(${clamp(s.score / v.bet, 0, 1)})`; } r.el.classList.toggle('turn', v.turn === s.seat); }
  }
  cast(s) { const c = set.cast, boss = !!this.game.gatekeepers[s.id]; return c === 'none' && !boss ? 'none' : c === 'bosses' && !boss ? 'none' : 'named'; }
  areas() { // where everything goes, for any screen shape
    const W = this.W = this.el.clientWidth || innerWidth, H = this.H = this.el.clientHeight || innerHeight, S = this.S = safe(), st = S.t, sb = S.b;
    const n = Object.keys(this.rivals).length, wide = this.wide = W > H * 1.12, slots = Math.max(5, this.run.s.jokers.length), L = { st, sb, n, wide };
    if (!wide) {
      const tall = H - st - sb, big = tallK(W, H), k = L.k = big || 1; L.roomy = !!big; this.el.style.setProperty('--k', k); L.head = { x: 0, y: st + 4, w: W, h: big ? 60 * k : 46 }; const rh = clamp(tall * (big ? .125 : .118), 64, big ? 170 * k : 116), pw = Math.min(rh * .84, (W - 14) / n - 7 * k); L.pw = pw; L.ph = Math.min(rh, pw * 1.22); L.rivals = { x: 0, y: L.head.y + L.head.h + 8 * k, w: W, h: L.ph };
      L.jw = Math.min(big ? 120 * k : 78, (W - 16) / slots - 5, tall * .088); L.jokers = { x: 8, y: L.rivals.y + L.ph + (big ? 34 * k : 26), w: W - 16, h: L.jw * 1.4 }; if (this.run.s.jokers.length === 0) { L.jokers.h = 0; }
      L.dock = { x: 0, h: clamp(tall * .155, 92, big ? 190 * k : 142), w: W }; L.dock.y = H - sb - L.dock.h - 4; const fy = L.jokers.y + L.jokers.h + 6; L.field = { x: 0, y: fy, w: W, h: L.dock.y - fy }; L.items = { x: W - 8, y: L.dock.y, align: 'right' }; L.itemRoom = W / 2 - Math.min((L.dock.h - 30) / 1.4, big ? 130 * k : 90) / 2 - 26;
    } else {
      const small = H < 460, roomy = L.roomy = W >= 1000 && H >= 620, k = L.k = roomy ? clamp(H / 800, 1, 1.5) : 1; this.el.style.setProperty('--k', k); L.head = { x: 0, y: st + 4, w: W, h: small ? 38 : roomy ? 60 * k : 50 }; L.dock = { x: 0, w: W, h: clamp(H * .23, 84, 178 * k) }; L.dock.y = H - sb - L.dock.h - 2; const cw = clamp(W * .15, 96, 200 * k), top = L.head.y + L.head.h + 6, ch = L.dock.y - top - 4, side = Math.ceil(n / 2);
      L.ph = Math.min((ch - side * (roomy ? 32 : small ? 24 : 21)) / side, cw * 1.05, 190 * k); L.pw = Math.min(cw - 14, L.ph * .84); L.colW = cw; L.rivals = { y: top, h: ch }; L.jw = Math.min((L.dock.h - 16) / 1.4, (W * .4 - 10) / slots - 6, 112 * k); L.jokers = { x: 10, y: L.dock.y + (L.dock.h - L.jw * 1.4) / 2, w: slots * (L.jw + 6), h: L.jw * 1.4 }; L.field = { x: cw, y: top, w: W - cw * 2, h: ch }; L.items = { x: W - 12, y: L.dock.y, align: 'right' }; L.itemRoom = W * .3;
    }
    L.cx = wide && H < 460 ? L.field.x + L.field.w - 92 : L.field.x + L.field.w / 2; return this.L = L;
  }
  layout(full) {
    const L = this.areas(), W = this.W, H = this.H; if (full) {
      const width = W + this.S.l + this.S.r;
      const key = [this.boardId, width, H].join();
      if (key !== this.boardKey) {
        releaseCanvases(this.boardAt);
        this.boardAt.replaceChildren(boardCanvas(this.boardId, width, H));
        this.boardKey = key;
      }
      this.fx.size();
    } this.el.classList.toggle('wide', L.wide); this.el.classList.toggle('short', L.wide && H < 460); this.el.classList.toggle('roomy', L.roomy);
    this.hud.style.top = L.head.y + 'px'; this.hud.style.height = L.head.h + 'px'; if (L.wide !== (this.tags.parentNode === this.hud)) L.wide ? this.hud.insertBefore(this.tags, this.goldN.parentNode) : this.el.append(this.tags); this.tags.style.top = L.wide ? '' : L.dock.y - (L.roomy ? 34 * L.k : 26) + 'px'; this.el.style.setProperty('--coach', L.field.y + (L.wide ? 4 : 60) + 'px');
    const R = Object.values(this.rivals); R.forEach((r, i) => { let x, y; if (!L.wide) { const step = L.pw + Math.min(16, (W - 14 - R.length * L.pw) / R.length); x = W / 2 + (i - (R.length - 1) / 2) * step; y = L.rivals.y + L.ph / 2; } else { const left = Math.ceil(R.length / 2), k = i < left ? left - 1 - i : i - left, m = i < left ? left : R.length - left, gap = L.rivals.h / m; x = i < left ? L.colW / 2 + 4 : W - L.colW / 2 - 4; y = L.rivals.y + gap * (k + .5) - 6; r.flip = i >= left; }
      r.cx = x; r.cy = y; r.oh = Math.max(0, Math.min(12, Math.min(x, W - x) - L.pw / 2 - 2)); r.el.style.left = -L.pw / 2 + 'px'; r.el.style.top = -L.ph / 2 + 'px'; r.sp.jump(x, y, 0, 1); if (r.w !== L.pw || full) r.size(L.pw, L.ph); });
    const nj = this.run.s.jokers.length, T = this.tray; T.classList.toggle('on', nj > 0); T.classList.toggle('full', L.wide || nj > 3); T.style.left = L.jokers.x - 4 + 'px'; T.style.top = L.jokers.y - 5 + 'px'; T.style.width = (L.wide ? Math.min(L.jokers.w, nj * (L.jw + 7)) + 6 : L.jokers.w + 8) + 'px'; T.style.height = L.jw * 1.4 + 10 + 'px';
    this.placeJokers(); this.items.style.right = (W - L.items.x) + 'px'; this.items.style.top = L.items.y + 'px'; this.items.style.height = L.dock.h + 'px';
    this.countBox.style.left = L.cx + 'px'; this.countBox.style.top = L.field.y + (L.wide ? 0 : 4) + 'px'; this.plaque.style.left = (L.wide && H < 460 ? L.field.x + 2 : L.field.x + L.field.w / 2) + 'px'; this.plaque.style.top = L.field.y + 6 + 'px'; this.words.style.left = L.field.x + L.field.w / 2 + 'px'; this.words.style.top = L.field.y + L.field.h * .5 + 'px'; this.ruleBox.style.top = L.dock.y - (L.wide ? 30 : L.roomy ? 74 * L.k : 56) + 'px'; this.ruleBox.style.left = L.field.x + 'px'; this.ruleBox.style.width = L.field.w + 'px';
    this.arrange?.(full); if (this.itemKey !== (this.itemKey = [L.dock.h, L.itemH, L.itemRoom, W].join())) this.buildItems(this.t.view());
  }
  // --- jokers and items
  buildJokers(v) {
    this.lineup.cancel();
    releaseCanvases(this.jokerBox);
    this.jokerBox.replaceChildren();
    for (const j of this.jk || []) j.sp.gone();
    this.jk=v.jokers.map(j=>{
      const el=h('div.jk'+(j.active ? '.act' : ''),h('div.sh'));
      const o={j,el,sp:new Spr(el,{k:300,d:16})};
      this.jokerBox.append(el);
      this.lineup.bind(el,j);
      return o;
    });
    this.placeJokers();
    this.syncJokers(v);
  }
  orderChanged(from,to) {
    this.jk.splice(to,0,this.jk.splice(from,1)[0]);
    this.placeJokers();
    for (const o of this.jk) o.sp.jump();
    const v=this.t.view();
    if (this.game.id==='lie') this.mode(v);
    this.draw(v,0);
  }
  placeJokers() {
    const L = this.L; if (!L || !this.jk) return; const n = this.jk.length, jw = L.jw, step = n ? Math.min(jw + 7, (L.jokers.w - jw) / Math.max(1, n - 1)) : 0, x0 = L.wide ? L.jokers.x + jw / 2 : this.W / 2 - step * (n - 1) / 2;
    this.jk.forEach((o, i) => { o.i = i; const d = this.run.s.jokers[i] || o.j; if (o.w !== jw) { releaseCanvases(o.el); o.w = jw; o.el.style.width = jw + 'px'; o.el.style.height = jw * 1.4 + 'px'; o.el.style.marginLeft = -jw / 2 + 'px'; o.el.style.marginTop = -jw * .7 + 'px'; o.el.querySelector('.pic')?.remove(); o.el.querySelector('.fin')?.remove(); o.el.querySelector('.useit')?.remove(); o.el.append(livingPortrait(this.game, o.j.id, jw)); if (d.finish) o.el.append(h('i.fin.' + d.finish)); if (o.j.active) o.el.append(h('i.useit', icon('tap'))); } o.sp.to(x0 + i * step, L.jokers.y + jw * .7, ((i * 37) % 5 - 2) * .7, 1); if (!o.set) { o.sp.jump(); o.set = true; } });
  }
  syncJokers(v) {
    v.jokers.forEach((j,i)=>{
      const o=this.jk[i];
      if (!o) return;
      // A copier can turn into a tap power (or back) without rebuilding art.
      if (j.active!==o.j.active) {
        o.el.classList.toggle('act',j.active);
        o.el.querySelector('.useit')?.remove();
        if (j.active) o.el.append(h('i.useit',icon('tap')));
      }
      o.j=j;
      o.el.classList.toggle('spent',!!j.active && !j.ready);
      o.el.classList.toggle('off',!!j.off);
    });
  }
  jokerPop(i, text, cls = '') {
    const o = this.jk[i];
    if (!o) return;
    o.el.classList.add('activated');
    o.el.querySelector('[data-actor]')?.respond();
    clearTimeout(o.highlight);
    o.highlight = setTimeout(() => o.el.classList.remove('activated'), 420);
    o.sp.kick(4.2, rand(-1, 1) * 160); if (text) this.label(text, o.sp.x, o.sp.y + (this.L.wide ? -o.w * .8 - i % 2 * 19 : o.w * .58 + i % 2 * 17), cls || 'jt'); }
  useJoker(i) { if (this.busy || this.paused || this.over) return;
    const key=this.jk[i]?.j.key;
    this.sync();
    if (!key || this.t.s.jokers[i]?.key!==key) { this.pump(); return; }
    if (!this.t.use(i)) { sfx('no'); this.jk[i].sp.kick(0, 200); return; } sfx('power'); this.jokerPop(i); this.pump(); }
  buildItems(v) { this.items.replaceChildren(); const L = this.L, n = v.items.length, w = L ? Math.floor(clamp(Math.min(L.itemH ? L.itemH / 1.42 : L.dock.h * .5, ((L.itemRoom || 300) - 6 * (n - 1)) / Math.max(1, n)), 36, 74)) : 50; this.items.style.setProperty('--lap', L?.itemRoom ? Math.min(6, (L.itemRoom - w * n) / Math.max(1, n - 1)) + 'px' : '6px'); for (const it of v.items) { const el = h('div.it' + (it.ready || it.kind==='god' || canApplyLive(this.run,it.kind,it.id) ? '' : '.dim'), { 'aria-label':this.run.name(it.kind,it.id), style: { width: w + 'px', height: w * 1.4 + 'px' } }, goodPicture(this.game, it, w)); tap(el, () => this.showItem(it.i)); this.items.append(el); } }
  // --- the words that jump out
  label(text, x, y, cls = '', ms = 760) { const el = h('div.lb.' + (cls || 'plain').replace(/ /g, '.'), rich(text)); el.style.top = clamp(y, 30, this.H - 20) + 'px'; el.style.animationDuration = ms + 'ms'; this.layer.append(el); const w = el.offsetWidth / 2 + 6; el.style.left = clamp(x, Math.min(w, this.W / 2), Math.max(this.W - w, this.W / 2)) + 'px'; setTimeout(() => el.remove(), ms); return el; }
  shout(text, cls = '', ms = 900, sub) { const el = h('div.shout.' + (cls || 'gold'), { style: { animationDuration: ms + 'ms' } }, h('span', text), sub ? h('small', rich(sub)) : null); this.words.replaceChildren(el); setTimeout(() => el.remove(), ms); return el; }
  shake(k = 8) { if (!set.shake || set.calm) return; const f = []; for (let i = 0; i < 7; i++) f.push({ transform: `translate(${rand(-k, k) * (1 - i / 7)}px,${rand(-k, k) * (1 - i / 7)}px) rotate(${rand(-.3, .3) * k / 8}deg)` }); f.push({ transform: 'none' }); this.el.animate(f, { duration: 240, easing: 'linear' }); }
  flash(c = 'rgba(255,240,200,.5)', ms = 180) { if (set.calm) return; const f = h('div.flash', { style: { background: c } }); this.el.append(f); f.animate([{ opacity: 1 }, { opacity: 0 }], ms).onfinish = () => f.remove(); }
  setBar(s, b) { this.fill.style.transform = `scaleX(${clamp(s / b, 0, 1)})`; this.hud.classList.toggle('near', s / b > .8 && s < b); }
  gold(total, amount, x, y, why) { roll(this.goldN, total, 300); pop(this.goldN.parentNode, 1.18); if (amount) { sfx('coin'); this.label((amount > 0 ? '+' : '') + '{' + amount + ' gold}', x ?? this.W - 60, y ?? this.L.head.y + 62, 'gt', 1100); } }
  showRule(r) { this.rule = r; const t = ruleLine(r); this.ruleBox.replaceChildren(t ? h('div.rule', t) : ''); }
  // --- the count
  receive(ev, instant) {
    if (this.dead) return;
    this.cN._t = this.mN._t = null;
    this.cardAward?.remove();
    this.countBox.className = 'count';
    this.mBox.classList.remove('hot');
    this.plaque.classList.remove('hush');
    roll(this.score, ev.score, instant ? 0 : 260);
    pop(this.score, instant ? 1.12 : 1.35);
    this.setBar(ev.score, ev.bet);
    scoreReceived(this, ev, instant);
  }
  async count(ev, find) {
    rememberScore(this.run, ev);
    const q = 1 / (set.speed || 1), S = ev.steps, fast = set.speed >= 4; this.skipCount = false; this.el.querySelector('.coach')?.remove(); const beatIt = ms => this.skipCount || fast ? Promise.resolve() : wait(ms * q); let d = S.length > 26 ? 62 : S.length > 14 ? 88 : S.length > 8 ? 122 : 150, k = 0, lit = false; const before = ev.score - ev.total;
    // Instant counts still get a receipt. Do not queue one DOM animation,
    // particle burst or audio source per step just to discard it in one frame.
    const big = ev.total >= (ev.bet || 300) * .5;
    const finishSound = () => sfx('total', { big, n: Math.log10(Math.max(1, ev.total)) });
    if (fast) { finishSound(); return this.receive(ev, true); }
    this.countBox.className = 'count on'; this.cN.textContent = '0'; this.mN.textContent = '0'; this.what.replaceChildren(); this.exBox.replaceChildren(); this.plaque.classList.add('hush'); const names = [];
    for (const s of S) {
      if (this.dead) return;
      if (this.skipCount) { finishSound(); return this.receive(ev, true); }
      if (s.by === 'combo') { names.push(h('span.cb', this.comboName(s), h('small', 'level ' + s.level))); this.what.replaceChildren(...names.flatMap((n, i) => i ? [h('i', earned(this.run.s) ? '+' : '×'), n] : [n])); pop(this.what, 1.2); sfx('combo', { n: names.length }); }
      const c = s.card && find ? find(s.card) : null; let txt = s.text || ''; if (s.xmult) txt = `{x${mul(s.xmult)} Boost}`; else if (s.xchips) txt = `{x${mul(s.xchips)} Base}`; else if (s.mult && s.by !== 'combo') txt = `{+${mul(s.mult)} Boost}`; else if (s.chips && s.by !== 'combo') txt = `{+${num(s.chips)} Base}`; else if (s.gold) txt = `{+${s.gold} gold}`;
      if (s.mark) txt = MARKS[s.mark].name + ' ' + txt;
      else if (s.up && this.game.materials?.[s.up]) txt = this.game.materials[s.up].name + ' ' + txt;
      if (s.by === 'joker' && s.id && this.game.jokers[s.id] && txt && this.H >= 520) {
        const name = this.game.jokers[s.id].name;
        if (name.length + txt.length < 32) txt = name + '  ' + txt;
      }
      if (s.by === 'card' && c) {
        c.sp.kick(2.4, rand(-60, 60));
        if (!this.L.wide && this.H < 780) {
          // Keep the award below the running totals even when a combo wraps.
          this.cardAward?.remove();
          const label = this.cardAward = h('div.lb.ct.award', rich(txt));
          this.countBox.append(label);
          setTimeout(() => label.remove(), 600);
        } else {
          this.label(txt, c.sp.x + rand(-8, 8), c.sp.y - c.w * (this.chipLift ?? .62) - k % 3 * 15, 'ct');
        }
        sfx(s.xmult ? 'xmult' : 'tick', { n: k });
      } else if (s.by === 'card' && s.held) { this.label(txt, this.W / 2, this.L.dock.y - 8, 'ct'); sfx('xmult', { n: k }); }
      else if (s.by === 'joker') { this.jokerPop(s.i, txt); if (c) c.sp.kick(1.8); sfx(s.xmult ? 'xmult' : s.gold ? 'coin' : 'joker', { n: k }); if (s.xmult) this.shake(4); } else if (s.by === 'gatekeeper') { const g = Object.values(this.rivals).find(r => r.id === s.id) || this.rivals[1]; g?.nudge(); this.label(txt || s.text, c ? c.sp.x : g?.cx || this.W / 2, c ? c.sp.y : (g?.cy || 80) + 50, 'bad'); sfx('no'); } else if (s.by !== 'combo' && s.by !== 'card') { const n = s.grade ? s.grade[0].toUpperCase() + s.grade.slice(1) : { heat: 'Heat', nerve: 'Nerve', crowd: 'Crowd', hand: s.xmult < 1 ? 'Heavy hand' : 'Light hand' }[s.by] || s.text || ''; const x = s.xmult ? '×' + mul(s.xmult) : s.xchips ? '×' + mul(s.xchips) + ' Base' : s.mult ? '+' + mul(s.mult) : s.chips ? '+' + num(s.chips) : s.gold ? '+' + s.gold : ''; if (n || x) { const e = h('span' + (s.xmult < 1 ? '.low' : ''), n + ' ', x ? h('b', x) : null); this.exBox.append(e); pop(e, 1.3, 180); } sfx('grade'); }
      const [a, b] = s.run;
      const sync = (el, box, val, scale, ms) => {
        if (el._t === val) return;
        const str = Math.abs(val) < 1e6 ? exact(val) : num(val);
        el.textContent = str;
        el._t = val;
        box.classList.toggle('long', str.length > 5);
        box.classList.toggle('verylong', str.length > 8);
        pop(box, scale, ms);
      };
      sync(this.cN, this.cBox, a, 1.1, 130);
      sync(this.mN, this.mBox, b, s.xmult ? 1.3 : 1.1, 150);
      if (s.xmult && s.by !== 'grade') this.mBox.classList.add('hot');
      if (!lit && ev.bet && ev.score >= ev.bet && before + a * b >= ev.bet) {
        lit = true;
        this.countBox.classList.add('fire');
        sfx('fire');
        const q = this.countBox.getBoundingClientRect(), o = this.el.getBoundingClientRect();
        for (const u of [.12, .35, .65, .88]) {
          this.fx.burst(q.x-o.x+q.width*u, q.y-o.y+q.height*.5,
            { n:6, c:['#ffe08a','#ffb347','#e4593c'], a:-1.57, v:170, g:-160, fade:.9, size:1.3 });
        }
      }
      k++; await beatIt(Math.max(22, d)); d *= .955;
    }
    await beatIt(220);
    if (this.dead) return;
    finishSound();
    if (this.skipCount) return this.receive(ev, true);
    this.countBox.classList.add('slam');
    if (big) this.shake(12);
    const bx = this.L.cx, by = this.L.field.y + 44, tot = h('div.total' + (big ? '.big' : ''), num(ev.total)); tot.style.left = bx + 'px'; tot.style.top = by + 'px'; decorateScore(this, tot, ev, set);
    this.layer.append(tot); this.fx.burst(bx, by, { n: tot.classList.contains('score-medal') ? (big ? 24 : 10) : big ? 44 : 16, c: [ '#f7dc8c', '#e3b04b', '#fff3cf' ], v: big ? 520 : 300, k: 'star' }); if (big) { this.fx.ring(bx, by, { R: 260 }); this.mBox.classList.remove('hot'); }
    await beatIt(big ? 520 : 330); const r = this.score.getBoundingClientRect(), e = this.el.getBoundingClientRect(); if (!this.skipCount && !set.calm) await tot.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${r.x + r.width / 2 - e.x - bx}px), calc(-50% + ${r.y + r.height / 2 - e.y - by}px)) scale(.3)`, opacity: .7 }], { duration: 230 * q, easing: 'cubic-bezier(.6,0,.9,.5)' }).finished.catch(() => 0); tot.remove();
    this.receive(ev, false);
  }
  comboName(s) { return s.name || this.game.combos[s.id]?.name || s.id; }
  // --- time
  sync(at) { const n = now(), t = at != null && Math.abs(at - n) < 400 ? at : n; /* some phones' event clocks drift after sleep */ const d = Math.max(0, t - this.lastT) * this.scale; if (d > 0) { this.t.tick(d); this.lastT = t; } }
  get paused() { return this._paused; }
  set paused(value) {
    this._paused = value;
    if (value) {
      this.stopFrame?.();
      this.stopFrame = null;
    } else if (!this.dead && !this.stopFrame) {
      this.stopFrame = loop.add((dt, t) => this.frame(dt, t));
    }
  }
  frame(dt, t) {
    if (this.dead || this.paused || document.hidden) return;
    this.fx.step(dt);
    const lg = this.score.textContent.length + this.goal.textContent.length > 14; if (lg !== this._lg) this.hud.classList.toggle('long', this._lg = lg); for (const r of Object.values(this.rivals)) r.tick(t); if (this.busy || this.over) { this.lastT = t; return; } if (t > this.lastT) this.sync(t); this.pump(); if (!this.busy) this.draw(this.t.view(), dt); }
  pump() { const e = this.t.drain(); if (e.length) this.events.push(...e); this.go(); }
  async go() { if (this.going) return; this.going = true; try { while (this.events.length && !this.dead) { const e = this.events.shift(), f = this['on_' + e.type]; let r; try { r = f?.call(this, e); } catch (x) { console.error(e.type, x); } if (r?.then) { this.lineup.cancel(); this.busy++; try { await r; } catch (x) { console.error(e.type, x); } this.busy--; this.lastT = now(); } } } finally { this.going = false; } }
  pause() { if (this.over) return; this.lineup.cancel(); this.paused = true; this.app.pauseMenu(this); }
  resume() { this.paused = false; this.lastT = now(); }
  key() {}
  draw() {}
  // --- details
  hold(p) { const was = this.paused; this.paused = true; p.then(() => { if (!was) this.resume(); }); return p; }
  showJoker(i) { this.lineup.inspect(this.run.s.jokers[i]?.key); }
  showItem(i) {
    const v = this.t.view().items[i];
    if (!v) return;
    if (canApplyLive(this.run,v.kind,v.id)) {
      if (this.busy) return toast('Wait for the cards to settle.');
      return useUpgrade(this,i);
    }
    this.hold(detail({ game: this.game, run: this.run, kind: v.kind, item: i, id: v.id, table: this, use: v.ready || v.kind === 'god' ? () => { const god = v.kind === 'god'; const r = god ? this.run.useItem(i, []) : { ok: this.t.useItem(i) }; if (r.ok) { sfx('power'); if (god) for (const d of r.did || []) if (d.type === 'combo') this.shout(this.game.combos[d.id].name, 'gold', 1100, 'now level ' + d.level); } else sfx('no'); this.buildItems(this.t.view()); this.resume(); this.pump(); } : null })); }
  showRival(r) {
    const guide = this.game.gatekeepers[r.id] ? () => openGuide(this.game.id, 'boss-' + r.id, this.run.s) : null;
    this.hold(detail({ game: this.game, run: this.run, kind: 'rival', id: r.id, plain: r.plain, table: this, guide }));
  }
  on_tell(e) { const r = this.rivals[e.seat]; if (r) this.act(r, e.tell, e.ms); }
  act(r, tell, ms = 600) { // the giveaways
    const t = Math.max(420, ms + 260); if (tell === 'eyes') r.set({ look: -1 }, t); else if (tell === 'touch') r.set({ hand: 'face' }, t); else if (tell === 'smile') r.set({ mouth: 'smile', eye: .8 }, t); else if (tell === 'talk') { r.set({ mouth: 'talk' }, t); r.words(pick(['Lovely evening.', 'Quiet, isn’t it?', 'So I told her no.', 'Did you hear that?']), t); } else if (tell === 'tap') { r.el.classList.add('tapping'); setTimeout(() => r.el.classList.remove('tapping'), t); } else if (tell === 'rush') r.sp.kick(2.4, 0, 260); else if (tell === 'pause') r.set({ eye: .5, brow: 1 }, t); else if (tell === 'stiff') { r.still = true; r.el.classList.add('stiff'); setTimeout(() => { r.still = false; r.el.classList.remove('stiff'); }, t); }
  }
  // --- events both games share
  tagRow(T) { return T.map(([a, b, w, why]) => { const e = h('span' + (w ? '.warn' : ''), a, h('b', String(b))); if (why) { e.classList.add('why'); tap(e, () => toast(why, null, 4200)); } return e; }); }
  on_joker(e) { this.jokerPop(e.i, e.text); sfx('joker'); }
  on_gold(e) { const r = this.lastOut; this.gold(e.total, e.amount, r?.cx, r?.cy); this.lastOut = null; }
  on_level(e) { const c = this.game.combos[e.id]; this.label(`{${c.name}} level ${e.level}`, this.L.field.x + this.L.field.w / 2, this.L.field.y + 96, 'lv', 1500); sfx('level'); }
  on_item(e) { this.buildItems(this.t.view()); const el = this.items.lastChild; if (el) pop(el, 1.6, 400); sfx('item'); }
  on_spell() { this.buildItems(this.t.view()); sfx('power'); }
  on_jokerNew() { this.buildJokers(this.t.view()); this.layout(); }
  on_jokerGone(e) { this.lineup.cancel(); const o = this.jk[e.i]; if (o) { this.fx.burst(o.sp.x, o.sp.y, { n: 22, c: ['#cdbb8c', '#8f7e5f', '#e9d9b0'] }); o.sp.gone(); releaseCanvases(o.el); o.el.remove(); this.jk.splice(e.i, 1); this.placeJokers(); } sfx('crack'); }
  on_saved(e) { this.jokerPop(e.i); this.shout(this.game.jokers[e.id]?.name.split(',')[0] || 'Saved', 'gold', 1500, 'You are still in'); sfx('saved'); this.flash('rgba(120,220,190,.5)', 500); return wait(500); }
  on_race(e) { const r = this.rivals[e.seat]; if (!r) return; r.el.classList.add('racing'); r.race.firstChild.style.transform = `scaleX(${clamp(e.score / e.bet, 0, 1)})`; r.el.classList.toggle('danger', e.score / e.bet > .7); this.label('+' + num(e.gain), r.cx, r.cy + this.L.ph * .5, 'bad', 900); }
  on_freeze(e) { for (const r of e.seat == null ? Object.values(this.rivals) : [this.rivals[e.seat]]) if (r) r.el.classList.add('frozen'); sfx('freeze'); this.flash('rgba(150,210,235,.35)', 300); }
  on_rules() { const v = this.t.view(); if (!this.t.s?.rules?.race) for (const r of Object.values(this.rivals)) r.el.classList.remove('racing', 'danger'); this.setBar(v.score, v.bet); this.goal.textContent = num(v.bet); }
  destroy() {
    this.lineup.destroy();
    this.dead = true;
    this.stopFrame?.();
    this.cancelWarm?.();
    clearTimeout(this.slowT);
    this.glint?.cancel();
    cancelAnimationFrame(this.score?._r);
    cancelAnimationFrame(this.goldN?._r);
    this.offs.forEach(f => f());
    this.fx.gone();
    for (const c of this.cards.values()) c.remove();
    for (const r of Object.values(this.rivals)) {
      clearTimeout(r.tm);
      clearTimeout(r.st);
      clearTimeout(r.blinkTimer);
      r.sp.gone();
    }
    for (const j of this.jk || []) j.sp.gone();
    releaseCanvases(this.el);
    this.el.remove();
  }
}
export { handArt, LOOKS, portrait };
