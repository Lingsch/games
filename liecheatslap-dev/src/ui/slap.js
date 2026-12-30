import { allowanceTag } from './limits.js';
import { slapResult } from './play-feedback.js';
import { isHigh } from '../core/cards.js';
// The Slap table: cards fly to one pile, everybody reaches for it.
import { h, tap, num, set, sfx, beat, buzz, wait, now, clamp, rand, pop } from './core.js';
import { CardEl, DPR, warmFaces } from './cards.js';
import { TableScreen, LOOKS, handArt } from './table.js';
import { icon } from './icons.js';

const WHY = { nothing: 'Nothing to slap', color: 'Same color', red: 'Finish on red', black: 'Finish on black', odd: 'Not an odd card', even: 'Not an even card', cursed: 'Cursed card', patience: 'Too soon. Five cards first', blocked: 'You can’t slap right now', slaps: 'No slaps left' };
const FACES = { 1: 'Ace', 11: 'Jack', 12: 'Queen', 13: 'King' }, WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

export class SlapTable extends TableScreen {
  build() {
    super.build(); const v = this.t.view(); this.pile = []; this.savedBurns = v.burned;
    this.mine = new CardEl({ rank: 1, suit: 'S' }, 90, { up: false, back: this.back }); this.mine.el.classList.add('mine'); this.mineN = h('b.minecnt', num(v.seats[0].cards)); this.mineRing = h('i.dial'); this.mine.el.append(this.mineRing); this.under = [0, 1].map(() => h('i.under')); this.mine.el.prepend(...this.under); this.myTurn = h('div.myturn', 'Tap to play');
    this.dock = h('div.dock', this.bluffB = h('button.fake', { 'aria-label': 'Fake a slap', tap: () => this.bluff() }, icon('fake'), h('span', 'Fake'))); this.el.insertBefore(this.dock, this.layer);
    this.pileC = h('div.pilec'); this.first = h('div.first', h('span', 'First')); this.field.append(this.first, this.pileC); this.zone = h('div.zone', { 'aria-label': 'Slap the pile' }); this.layer.before(this.mine.el, this.mineN, this.myTurn); this.field.append(this.zone);
    this.zone.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); this.slap(e.timeStamp, e.clientX, e.clientY); });
    this.mine.el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); this.flip(e.timeStamp); });
    v.pile.forEach((p, i) => { const c = this.make(p.card, !p.dead && !p.dark, p.dead); this.pile.push(c); }); this.hands = {};
  }
  pump() {
    // The engine has finished the turn. Save before starting any burn effects.
    if (this.t.s.burned !== this.savedBurns) {
      this.savedBurns = this.t.s.burned;
      this.app.saveRun(true);
    }
    super.pump();
  }
  destroy() {
    // The player's stack owns a spring and an input listener outside this.cards.
    this.mine.remove();
    for (const c of Object.values(this.hands)) c.width = c.height = 0;
    super.destroy();
  }
  restore(v) { super.restore(v); if (v.challenge) { this.ch = v.challenge; this.drawPlaque(); } this.turn = v.turn; if (v.phase === 'deal') this.on_turn({ seat: v.turn, wait: v.wait, ms: Math.max(v.due || 0, v.rules?.flipTime || this.t.s?.rules?.flipTime || 2600) }); }
  key(e) { if (this.paused || e.repeat) return; const k = e.key.toLowerCase(); if (k === ' ' || k === 's') { e.preventDefault(); this.slap(e.timeStamp); } else if (k === 'f' || k === 'enter' || k === 'd') { e.preventDefault(); this.flip(e.timeStamp); } else if (k === 'b') this.bluff(); else if (k === 'escape' || k === 'p') this.pause(); else if (k >= '1' && k <= '9') { const o = this.jk[+k - 1]; if (o?.j.active) this.useJoker(+k - 1); } }
  arrange(full) {
    const L = this.L, W = this.W, f = L.field; const up = L.roomy && !L.wide; L.cw = Math.round(clamp(Math.min((f.h - (L.wide ? 30 : up ? 150 * L.k : 74)) / 1.4 * .92, W * (L.wide ? .17 : up ? .31 : .37)), 70, 230 * (L.k || 1))); L.px = f.x + f.w / 2; L.py = f.y + f.h * (L.wide ? .53 : up ? .6 : .58); L.dx = Math.min(L.cw * .27, (f.w - L.cw - 40) / 5.2); L.short = L.wide && this.H < 460; if (L.short) { const half = L.cw / 2 + 2 * L.dx; L.px = Math.min(Math.max(L.px, f.x + 164 + half), f.x + f.w - half - 4); }
    const mw = L.mw = Math.round(Math.min((L.dock.h - (up ? 40 * L.k : 30)) / 1.4, L.wide ? 118 * (L.k || 1) : up ? 130 * L.k : 90)); L.mx = W / 2; L.my = L.dock.y + (L.dock.h - (up ? 34 * L.k : 26)) / 2;
    if (this.mine.w !== mw || full) { this.mine.w = mw; this.mine.el.style.width = mw + 'px'; this.mine.el.style.height = mw * 1.4 + 'px'; this.mine.el.style.marginLeft = -mw / 2 + 'px'; this.mine.el.style.marginTop = -mw * .7 + 'px'; this.mine.paint(); }
    this.mine.sp.jump(L.mx, L.my, 0, 1); this.mineN.style.left = L.mx + mw / 2 - 8 + 'px'; this.mineN.style.top = L.my - mw * .7 - 6 + 'px'; this.myTurn.style.left = L.mx + 'px'; this.myTurn.style.top = L.my + mw * .7 + 4 + 'px'; this.dock.style.top = L.dock.y + 'px'; this.dock.style.height = L.dock.h + 'px'; this.dock.style.left = (L.wide ? L.mx + mw * .5 + 26 : 10) + 'px';
    Object.assign(this.zone.style, { left: f.x + (L.wide ? 0 : 0) + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px' }); this.el.style.setProperty('--coachb', this.H - (L.py - L.cw * .7) + 8 + 'px'); this.pileC.style.left = L.px + 'px'; this.pileC.style.top = L.py + L.cw * .7 + 13 * (L.k || 1) + 'px'; this.first.style.left = f.x + (L.wide ? 16 : 10) + 'px'; this.first.style.top = L.py + L.cw * .7 - 58 + 'px';
    if (full) {
      for (const c of Object.values(this.hands)) c.width = c.height = 0;
      this.hands = {};
      const old = this.pile; this.pile = old.map(c => { const n = this.make(c.card, c.up, c.dead); c.remove(); return n; }); } this.settle(true); this.showFirst(true); if (full) this.cancelWarm = warmFaces(this.run.s.cards, L.cw);
  }
  make(card, up, dead = false) { const c = new CardEl(card, this.L?.cw || 130, { up, dead, back: card.owner ? this.backOf(card.owner) : this.back, k: 420, d: 30 }); c.sp.rr = rand(-4.5, 4.5); c.sp.yy = rand(-4, 4); this.field.insertBefore(c.el, this.zone || null); this.cards.set(card.id, c); return c; }
  backOf(seat) { const B = ['reeds', 'sun', 'cobra', 'waves', 'pyramids', 'ankh']; return B[(seat - 1) % 6]; }
  seatAt(s) { return s ? { x: this.rivals[s].cx, y: this.rivals[s].cy + this.L.ph * .2 } : { x: this.L.mx, y: this.L.my }; }
  slot(j, count = this.pile.filter(c => !c.dead).length) { const L = this.L, n = Math.min(count, 5), shift = (n - 1) * L.dx / 2, k = Math.min(j, 4); return { x: L.px + shift - k * L.dx, y: L.py }; }
  settle(jump) { // top card on the right, the ones before it peeking out to the left
    const live = this.pile.filter(c => !c.dead); let z = 1; for (const c of this.pile) { c.z(z++); } live.slice().reverse().forEach((c, j) => { const p = this.slot(j, live.length); c.sp.to(p.x, p.y + c.sp.yy, c.sp.rr, 1); if (jump) c.sp.jump(); c.el.style.display = j > 7 ? 'none' : ''; });
    const bottom = this.slot(Math.min(live.length, 4), live.length);
    this.pile.filter(c => c.dead).forEach((c, i) => {
      c.showBurn(i < 3);
      c.sp.to(bottom.x - this.L.dx * .3 + (i % 3) * 5, bottom.y + 12, c.sp.rr * 2 - 6, .96);
      if (jump || i >= 3) c.sp.jump();
    });
  }
  showFirst(redo) { const f = this.pile.find(c => !c.dead), live = this.pile.filter(c => !c.dead).length, on = f && live > 5 && f.up; if (!on) { this.first.classList.remove('on'); this.firstId = null; return; } if (this.firstId !== f.card.id || redo) { this.firstId = f.card.id; this.first.querySelector('.pic')?.remove(); const c = new CardEl(f.card, 40); c.sp.gone(); this.first.append(c.in.firstChild); this.first.classList.add('on'); } }
  // --- what you do
  flip(at) { if (this.paused || this.over) return; if (this.busy) { this.skipCount = true; return; } this.sync(at); if (this.t.flip()) { this.myTurn.classList.remove('on'); this.mine.sp.kick(-2); } else if (this.t.view().wait === 'auto') { /* cards deal themselves */ } this.pump(); }
  slap(at, x, y) {
    if (this.paused || this.over) return; if (this.busy) { this.skipCount = true; return; } this.sync(at); const e = this.el.getBoundingClientRect(); this.at = x == null ? null : { x: x - e.x, y: y - e.y }; const r = this.t.slap(); if (r === 'no') return; if (r === 'early') { this.hand(0, 1); }
    this.pump();
  }
  bluff() { if (this.busy || this.paused || this.over) return; this.sync(); if (this.t.bluff()) { this.pump(); } else sfx('no'); }
  hand(seat, soft) { // a hand comes down on the pile
    if (set.calm) return this.slot(0);
    const L = this.L, w = L.cw * 1.02, me = seat === 0, look = me ? null : LOOKS[this.rivals[seat].id], from = this.seatAt(seat), key = seat + '|' + w; let c = this.hands[key]; if (!c) c = this.hands[key] = handArt(Math.round(w * DPR), me ? '#a4552f' : look.hand || '#a4552f', me ? false : seat % 2 === 0); const el = h('div.hand', { style: { width: w + 'px', height: w * 1.1 + 'px' } }); const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); el.append(cv);
    const top = this.slot(0), tx = me && this.at ? clamp(this.at.x, top.x - L.cw * .5, top.x + L.cw * .5) : top.x + rand(-10, 10), ty = me && this.at ? clamp(this.at.y, top.y - L.cw * .5, top.y + L.cw * .5) + 10 : top.y + rand(-10, 10), a = Math.atan2(ty - from.y, tx - from.x) * 180 / Math.PI + 90, T = (x, y, s) => `translate(${x - w / 2}px,${y - w * .55}px) rotate(${a}deg) scale(${s})`; this.layer.append(el);
    const mx = tx + (from.x - tx) * .45, my = ty + (from.y - ty) * .45; el.animate([{ transform: T(mx, my, 1.5), opacity: .2 }, { transform: T(tx, ty, 1), opacity: 1, offset: soft ? .3 : .22, easing: 'ease-out' }, { transform: T(tx, ty, 1), opacity: 1, offset: .62 }, { transform: T(mx, my, 1.12), opacity: 0 }], { duration: soft ? 420 : 460, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = () => { cv.width = cv.height = 0; el.remove(); }; return { x: tx, y: ty };
  }
  top() { return this.pile[this.pile.length - 1]; }
  // --- what happens
  classicBar(v) { const all = v.seats.reduce((a, s) => a + s.cards, 0) + v.pile.length + (v.air ? 1 : 0), me = v.seats[0].cards; if (this._cb === me + '/' + all) return; this._cb = me + '/' + all; this.score.textContent = num(me); this.goal.textContent = num(all) + ' cards'; this.setBar(me, all); }
  on_start(e) { if (!e.bet) { this.shout('Take every card', 'gold', 1500); return; } for (const s of e.seats) if (s.seat) this.rivals[s.seat]?.count(s.cards); this.shout('Bet ' + num(e.bet), 'gold', 1300); }
  on_rule(e) { this.showRule(e); if (e.id !== 'all' && e.id !== 'standard') this.shout(e.hidden ? 'Hidden rule' : e.name || '', 'blue', 1700, e.hidden ? 'Work out what can be slapped' : e.text); }
  on_turn(e) { this.turn = e.seat; for (const r of Object.values(this.rivals)) r.el.classList.toggle('turn', r.seat === e.seat); const me = e.seat === 0 && e.wait !== 'auto'; this.myTurn.classList.toggle('on', me); this.mine.el.classList.toggle('ready', me); this.dialMs = me && e.wait === 'timer' ? e.ms : 0; if (me && e.wait === 'tap') this.mine.sp.kick(1.2); }
  on_play(e) {
    const from = this.seatAt(e.seat), c = this.make(e.card, false); c.sp.jump(from.x, from.y, e.seat ? rand(-20, 20) : 0, e.seat ? .5 : this.L.mw / this.L.cw); this.air = c; this.pile.push(c); c.z(this.pile.length); const p = this.slot(0); c.sp.toss(p.x, p.y + c.sp.yy, c.sp.rr, 1, e.ms || 130, 26); this.settleOthers(); const r = this.rivals[e.seat]; if (r) { r.count(Math.max(0, r.n - 1)); r.nudge(5); } sfx('deal'); setTimeout(() => { if (this.air === c) c.face(true, 60); }, Math.max(0, (e.ms || 130) - 55) / this.scale);
  }
  settleOthers() { const live = this.pile.filter(c => !c.dead), n = live.length; live.forEach((c, i) => { const j = n - 1 - i; if (j) { const p = this.slot(j, live.length); c.sp.to(p.x, p.y + c.sp.yy, c.sp.rr, 1); c.el.style.display = j > 7 ? 'none' : ''; } }); }
  on_land(e) {
    let c = this.cards.get(e.card.id); if (!c || !this.pile.includes(c)) { c = this.make(e.card, true); this.pile.push(c); this.settle(true); } this.air = null; if (!c.up) c.face(true); if (this.had?.length && set.hints && this.run.s.heart <= 2) this.label('Missed: {' + this.had.map(x => x.name).join(', ') + '}', this.L.px, this.L.py + this.L.cw * .62, 'miss', 900); this.had = e.combos; sfx('land', { face: e.card.rank > 10 || e.card.rank === 1 }); beat({ n: e.pile }); this.showFirst(); if (e.card.rank > 10 || e.card.rank === 1) c.sp.kick(2.2);
  }
  on_challenge(e) { this.ch = e; this.drawPlaque(); sfx('challenge', { rank: e.rank }); const r = this.rivals[e.by]; r?.nudge(10); r?.set({ mouth: 'smile' }, 700); }
  on_chance(e) { this.ch = { ...this.ch, ...e }; this.drawPlaque(); sfx('chance', { left: e.left }); }
  on_unanswered(e) { const me = e.by === 0; this.plaque.className = 'plaque on ' + (me ? 'mine' : 'theirs'); this.plaque.replaceChildren(h('b', me ? 'Unanswered. Yours unless slapped' : this.nameOf(e.by) + ' wins unless slapped'), h('i.fuse', { style: { animationDuration: e.ms / this.scale + 'ms' } })); }
  nameOf(s) { return s === 0 ? 'You' : this.rivals[s]?.name || 'A rival'; }
  drawPlaque() { const e = this.ch; if (!e) { this.plaque.classList.remove('on'); return; } const me = e.seat === 0; this.plaque.className = 'plaque on ' + (me ? 'theirs' : e.by === 0 ? 'mine' : ''); this.plaque.replaceChildren(h('b', (me ? 'Answer the ' : this.nameOf(e.seat) + ' must answer the ') + (FACES[e.rank] || 'card')), me ? h('small', `Any face card or ace. ${e.left === 1 ? 'Last try' : e.left + ' tries'}`) : null, h('span.pips', Array.from({ length: e.of }, (_, i) => h('i' + (i < e.left ? '.on' : ''))))); }
  clearPlaque() { this.ch = null; this.plaque.classList.remove('on'); }
  async on_slap(e) {
    this.had = null; const me = e.seat === 0, p = this.hand(e.seat), r = this.rivals[e.seat]; sfx(me ? 'slap' : 'slapped', { big: this.pile.length }); this.fx.ring(p.x, p.y, { R: this.L.cw * 1.4, c: me ? '#f7dc8c' : '#d9674a' }); this.fx.burst(p.x, p.y, { n: me ? 20 : 10, c: ['#e9d9b0', '#cdbb8c', '#8f7e5f'], v: 420 }); this.shake(me ? 9 : 5); if (me) buzz(18); for (const q of e.combos || []) for (const id of q.cards) { const c = this.cards.get(id); if (c) { c.glow(me ? '#f7dc8c' : '#d9674a'); c.sp.kick(3); } }
    if (me) { slapResult(this, e); await wait(90); }
    else { r.nudge(16); r.set({ mouth: 'smile', eye: 1.15 }, 900); this.label(`${r.name}: {${(e.combos || []).map(x => x.name).join(' and ') || 'slap'}}`, this.L.px, this.L.py - this.L.cw * .86, 'bad', 1100); await wait(230 / Math.max(1, this.scale)); }
  }
  async on_score(e) { if (e.seat !== 0) return; this.clearPlaque(); if (e.how !== 'slap') { this.shout('Challenge won', 'gold', 800); sfx('won'); } await this.count(e, id => this.cards.get(id)); }
  async on_win(e) {
    this.clearPlaque(); const to = this.seatAt(e.seat), me = e.seat === 0, r = this.rivals[e.seat], P = this.pile; this.pile = []; this._pn = 0; this.pileC.textContent = ''; this.first.classList.remove('on'); this.firstId = null; this.had = null; sfx(me ? 'sweep' : 'lose'); const show = P.filter(c => !c.dead || c.in.firstChild).slice(-9); for (const c of P) if (!show.includes(c)) { this.cards.delete(c.card.id); c.remove(); } show.forEach((c, i) => { c.glow(null); c.el.style.display = ''; setTimeout(() => c.face(false, 100), 40 + i * 8); setTimeout(() => c.sp.toss(to.x, to.y, rand(-30, 30), me ? this.L.mw / this.L.cw : .4, 230, 30).then(() => { if (this.cards.get(c.card.id) === c) this.cards.delete(c.card.id); c.remove(); }), i * 12); }); await wait(me ? 250 : 270); if (me) { this.mine.sp.kick(3); this.mineN.textContent = num(e.stack); pop(this.mineN, 1.4); } else r?.count(e.stack); if (!me && r) r.nudge(8); this.saveSoon();
  }
  saveSoon() { this.app.saveRun(); }
  async on_wrong(e) { const p = this.hand(e.seat, 1), r = this.rivals[e.seat]; sfx('wrong'); if (e.seat === 0) { buzz([12, 40, 24]); this.shake(6); this.flash('rgba(178,58,36,.34)', 260); this.label(WHY[e.why] || 'Wrong slap', p.x, p.y - this.L.cw * .3, 'bad', 1500); await wait(150); } else { r.set({ mouth: 'gape', brow: -1 }, 900); if (now() - (this.fooledAt || -1e9) > 700) this.label('{' + r.name + '} slapped wrong', this.L.px, this.L.py - this.L.cw * .86, 'jt', 1100); } }
  on_late(e) { this.hand(0, 1); sfx('late'); const s = (e.ms / 1000).toFixed(2); this.label(e.by ? `${this.nameOf(e.by)} was ${s} s quicker` : `Too late by ${s} s`, this.L.px, this.L.py + this.L.cw * .62, 'miss', 1200); }
  async on_burn(e) { const from = this.seatAt(e.seat), r = this.rivals[e.seat]; e.cards.forEach((card, i) => { const c = this.make(card, false, true); this.pile.unshift(c); c.sp.jump(from.x, from.y, 0, .5); }); this.settle(); if (r) r.count(e.left); else { this.mineN.textContent = num(e.left); pop(this.mineN, .7); } if (e.why !== 'toll') { this.label('Burned {' + (e.cards.length === 1 ? 'a card' : e.cards.length + ' cards') + '}', from.x, from.y + (e.seat ? this.L.ph * .5 : -this.L.mw), 'bad', 1000); this.fx.burst(from.x, from.y, { n: 8, c: ['#c94f2c', '#e3b04b'], v: 160 }); } sfx('burn'); }
  on_bluff(e) { if (e.seat === 0) { this.hand(0, 1); sfx('fake'); const n = e.fooled?.length || 0; if (n) this.fooledAt = now(); this.label(n ? `Fooled {${n === 1 ? this.nameOf(e.fooled[0]) : WORD[n] || n}}` : 'Nobody fell for it', this.L.px, this.L.py + this.L.cw * .62, n ? 'gr' : 'miss', 1000); } else { const r = this.rivals[e.seat], p = this.hand(e.seat, 1); r?.nudge(14); sfx('fake'); r?.words('Fake', 700); } }
  on_slow(e) { this.el.style.setProperty('--slow', '1'); this.el.classList.add('slow'); sfx('slow'); clearTimeout(this.slowT); this.slowT = setTimeout(() => this.el.classList.remove('slow'), e.ms); }
  async on_rewind(e) { const c = this.cards.get(e.card.id), to = this.seatAt(e.seat); if (!c) return; this.pile = this.pile.filter(x => x !== c); c.face(false, 80); sfx('rewind'); this.had = null; await c.sp.toss(to.x, to.y, 0, .5, 220, 20); this.cards.delete(e.card.id); c.remove(); this.settle(); this.rivals[e.seat]?.count(this.rivals[e.seat].n + 1); }
  on_peek(e) { this.peekBox?.remove(); const b = this.peekBox = h('div.peek', h('span', 'Next')); for (const p of e.cards) { const c = new CardEl(p.card, 38); c.sp.gone(); const w = h('div', c.in.firstChild, h('small', p.seat ? this.nameOf(p.seat).slice(0, 7) : 'You')); w.dataset.id = p.card.id; b.append(w); } this.el.append(b); b.style.top = this.L.field.y + this.L.field.h - 76 + 'px'; if (e.ms) setTimeout(() => b.remove(), e.ms); else this.peekLeft = e.cards.length; sfx('power'); }
  async on_steal(e) { const from = this.seatAt(e.from), to = this.seatAt(0), c = this.make(e.card, true); c.sp.jump(from.x, from.y, 0, .5); c.z(400); this.rivals[e.from]?.count(Math.max(0, this.rivals[e.from].n - 1)); sfx('steal'); c.sp.toss(to.x, to.y, rand(-20, 20), .6, 330, 40).then(() => { this.cards.delete(e.card.id); c.remove(); this.mine.sp.kick(2); this.mineN.textContent = num(this.t.view().seats[0].cards); }); await wait(90); }
  on_extra(e) { this.fly(e.cards, { x: this.W / 2, y: -80 }); this.label('+' + e.cards.length + ' cards', this.L.mx, this.L.my - this.L.mw, 'gt', 1200); }
  on_return(e) { this.label('Natron brings back {' + e.cards.length + '}', this.L.mx, this.L.my - this.L.mw, 'jt', 1100); this.mine.sp.kick(2); }
  fly(cards, from) { cards.slice(0, 12).forEach((card, i) => setTimeout(() => { if (this.dead) return; const c = this.make(card, true); c.sp.jump(from.x, from.y, 0, .8); c.z(400); c.sp.toss(this.L.mx, this.L.my, rand(-20, 20), .6, 300, 40).then(() => { this.cards.delete(card.id); c.remove(); this.mine.sp.kick(1.4); }); sfx('deal'); }, i * 50)); setTimeout(() => { if (!this.dead) this.mineN.textContent = num(this.t.view().seats[0].cards); }, 420); }
  on_shatter(e) { const c = this.cards.get(e.card.id); const p = c ? c.sp : { x: this.L.px, y: this.L.py }; this.fx.burst(p.x, p.y, { n: 30, c: ['#fff', '#e8e4da', '#cfe6e4'], v: 460 }); this.label('Shattered', p.x, p.y - 40, 'bad', 1000); sfx('shatter'); }
  async on_knockout(e) { const r = this.rivals[e.seat]; if (!r) return; r.out = true; r.count(0); r.el.classList.add('out'); r.set({ eye: .1, mouth: 'grim' }); this.lastOut = r; if (e.by === 0) { this.shout(r.name + ' is out', 'gold', 1000); this.fx.burst(r.cx, r.cy, { n: 30, c: ['#e3b04b', '#f7dc8c', '#c94f2c'], v: 380 }); this.shake(8); } sfx('knockout'); await wait(e.by === 0 ? 620 : 160); }
  on_lurk(e) { const r = this.rivals[e.seat]; r?.el.classList.add('lurk'); r?.words('Not done yet', 1200, 'bad'); }
  on_returned(e) { const r = this.rivals[e.seat]; r?.el.classList.remove('lurk', 'out'); if (r) r.out = false; this.shout(this.nameOf(e.seat) + ' is back in', 'red', 1000); sfx('challenge'); }
  on_refill(e) { const r = this.rivals[e.seat]; if (r) { r.el.classList.remove('out', 'lurk'); r.out = false; r.set({}); r.count(e.cards.length); this.shout(r.name + ' rises', 'red', 1500, 'with a full stack'); this.shake(14); sfx('boss'); } }
  on_turnover(e) { const m = new Map(this.pile.map(c => [c.card.id, c])); this.pile = e.pile.map(id => m.get(id)).filter(Boolean); this.settle(); this.showFirst(true); this.had = e.combos; this.label('Bottom card now on top', this.L.px, this.L.py - this.L.cw * .86, 'bad', 1100); sfx('shuffle'); }
  async on_eat(e) { for (const card of e.cards) { const c = this.cards.get(card.id); if (c) { c.sp.to(null, null, 40, 0); this.fx.burst(c.sp.x, c.sp.y, { n: 5, c: ['#b23a24', '#74301d'] }); this.pile = this.pile.filter(x => x !== c); setTimeout(() => { this.cards.delete(card.id); c.remove(); }, 240); } } this.label('Eaten: {' + e.cards.length + '}', this.L.px, this.L.py - this.L.cw * .86, 'bad', 1000); sfx('eat'); await wait(260); this.settle(); }
  on_shuffle(e) { if (e.seat === 0) { this.label('Your stack is shuffled', this.L.mx, this.L.my - this.L.mw, 'bad', 1300); this.mine.sp.kick(2, 260); sfx('shuffle'); } }
  on_poison(e) { this.shout({ H: 'Hearts', D: 'Diamonds', S: 'Spades', C: 'Clubs' }[e.suit] + ' are poisoned', 'red', 1700, 'They score nothing'); }
  on_edge(e) { this.el.classList.add('edge'); this.shout('Out of cards', 'red', 1500, 'Slap a combo to get back in'); sfx('edge'); this.edge = e; }
  on_comeback(e) { this.el.classList.remove('edge'); if (e.ok) { this.shout('Back in', 'gold', 1000); sfx('saved'); } }
  on_strike(e) { this.label(e.left + ' strikes left', this.L.px, this.L.py + this.L.cw * .62, 'bad', 1000); }
  on_dawn(e) { this.shout(e.left + ' cards till dawn', 'red', 1600, 'The table closes when the sun is up'); sfx('edge'); } on_lap() {} on_slaps(e) { this.slapsLeft = e.left; } on_piles(e) { if (e.left <= 3) this.label(e.left + (e.left === 1 ? ' pile left' : ' piles left'), this.W / 2, this.L.field.y + 60, 'bad', 1100); }
  on_speed(e) { this.label('Faster', this.W / 2, this.L.field.y + 60, 'bad', 1000); sfx('faster'); beat({ pace: e.pace }); }
  async on_toll(e) { this.label('Everyone pays a card', this.W / 2, this.L.field.y + 60, 'bad', 1200); for (const p of e.cards) { const from = this.seatAt(p.seat), c = this.make(p.card, false, true); this.pile.unshift(c); c.sp.jump(from.x, from.y, 0, .5); const r = this.rivals[p.seat]; if (r) r.count(Math.max(0, r.n - 1)); } this.settle(); sfx('burn'); this.mineN.textContent = num(this.t.view().seats[0].cards); }
  async on_end(e) { this.over = true; this.clearPlaque(); this.myTurn.classList.remove('on'); music_end(e.won); const W = { burns: 'Burn limit exceeded', short: 'Short of the bet', bet: 'Bet met', sweep: 'Clean sweep', cards: 'Out of cards', race: 'Beaten to the bet', slaps: 'Out of slaps', piles: 'Out of piles', time: 'Out of time', dawn: 'Dawn' }; this.shout(W[e.why] || (e.won ? 'Won' : 'Lost'), e.won ? 'gold' : 'red', 1900, e.killMult ? num(e.score/e.killMult) + ' × ' + e.killMult + ' = ' + num(e.score) + ' of ' + num(e.bet) : e.won ? (e.why === 'sweep' ? 'Every card at the table is yours' : num(e.score) + ' of ' + num(e.bet)) : 'The run ends here'); if (e.won) { this.fx.burst(this.W / 2, this.H * .45, { n: 90, c: ['#e3b04b', '#f7dc8c', '#3ba99c', '#c94f2c'], v: 640, up: 160 }); this.shake(12); } else { this.el.classList.add('lost'); for (const r of Object.values(this.rivals)) if (!r.out) r.set({ mouth: 'smile' }); } await wait(1700); if (!this.dead) this.app.settle(); }
  // --- every frame
  draw(v) {
    if (!v.bet) this.classicBar(v); this.syncJokers(v); if (this._n !== v.seats[0].cards && !this.going) { this._n = v.seats[0].cards; this.mineN.textContent = num(this._n); } this.mine.el.classList.toggle('empty', v.seats[0].cards === 0); const depth = String(Math.min(2, v.seats[0].cards / 14 | 0));
    if (this.mine.el.dataset.d !== depth) this.mine.el.dataset.d = depth;
    for (const s of v.seats) if (s.seat) { const r = this.rivals[s.seat]; if (!r) continue; r.el.classList.toggle('frozen', s.frozen > 0 || s.barred); r.still = s.frozen > 0; }
    const pn = this.going ? this._pn : v.pile.length; if (pn !== this._pn) { this._pn = pn; this.pileC.textContent = pn > 2 && this.L.wide && !this.L.short ? pn + ' cards' : ''; }
    if (this.dialMs) { this.mineRing.style.setProperty('--p', v.due != null && this.turn === 0 ? clamp(v.due / this.dialMs, 0, 1) : 0); }
    this.mineRing.classList.toggle('on', !!this.dialMs);
    for (let i = 0; i < v.pile.length && i < this.pile.length; i++) { const p = v.pile[i], c = this.pile[i]; if (p.dark && c.up && c !== this.air && c.card.id === p.card.id) { c.up = false; c.el.classList.add('dark'); } }
    const T = v.mistakes ? [allowanceTag(v.mistakes)] : [];
    const mult = this.t.s.rules.killMult;
    if (mult && v.bet) {
      const target = Math.ceil(v.bet / mult);
      const label = this.game.id==='slap' ? 'Sweep' : 'Go out';
      T.push([label + ' ×' + mult, v.score>=target ? 'Ready' : num(target),false,
        'Finish with at least '+num(target)+' points after the last play scores. Your score then multiplies by '+mult+'. If you fall short of '+num(v.bet)+', the run ends.']);
    }
    if (v.jokers.some(j => j.id==='royal_census' && !j.off)) {
      const n = v.pile.filter(p => !p.dead && isHigh(p.card)).length;
      T.push(['Faces + aces',n+' · +'+Math.min(6,2*n),false,this.game.jokers.royal_census.name + ' counts live face cards and aces, even after they go dark. The number after + is added to your Boost if you win this pile.']);
    } if (this._pn > 2 && (!this.L.wide || this.L.short)) T.push(['Pile', this._pn]); if (v.slaps != null) T.push(['Slaps', v.slaps, v.slaps < 3, 'Slaps you have left this round.']); if (v.piles != null) T.push(['Piles', v.piles, v.piles < 4, 'Piles left before the table closes. Meet the bet before then.']); if (v.speed > 1.01) T.push(['Speed', '×' + v.speed.toFixed(1), false, 'How fast the cards come. It rises every 40 cards.']); if (v.streak > 2) T.push(['Streak', v.streak, false, 'Piles you have won in a row.']); if (v.dawn != null && v.dawn <= 100) T.push(['Till dawn', v.dawn, v.dawn <= 50, 'Cards left before the night is over. Meet the bet before then.']); if (v.edge) T.push(['Cards to get back in', v.edge.cards, true, 'Slap a combo before this many cards have gone by, or the round is lost.']); else if (v.comebacks != null && v.comebacks >= 0 && v.seats[0].cards < 14) T.push(['Ways back in', v.comebacks, v.comebacks === 0, 'How many more times you can slap your way back after running out of cards.']); if (this.scale !== 1) T.push(['Clock', '×' + this.scale]); const k = JSON.stringify(T); if (k !== this._t) { this._t = k; this.tags.replaceChildren(...this.tagRow(T)); }
    if (v.next && !this.nextUp) { this.nextUp = true; } if (v.next) { if (this.nextId !== v.next.id) { this.nextId = v.next.id; this.mine.card = v.next; this.mine.up = true; this.mine.paint(); this.mine.in.classList.add('seen'); } } else if (this.nextId) { this.nextId = null; this.mine.up = false; this.mine.paint(); this.mine.in.classList.remove('seen'); }
    this.bluffB.classList.toggle('off', !v.bluff.ready); if (this.peekBox && !v.peek.length && this.peekLeft) { this.peekBox.remove(); this.peekBox = null; }
  }
}
import { music } from './core.js';
const music_end = won => sfx(won ? 'victory' : 'defeat');
