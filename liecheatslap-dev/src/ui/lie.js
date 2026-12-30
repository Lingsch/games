import { allowanceTag } from './limits.js';
import { verdict } from './play-feedback.js';
import { cardName } from './sheets.js';
import { isTrue } from '../core/lie/claims.js';
// The Lie table: a hand of cards, a face-down pile, and faces to read.
import { h, tap, num, mul, rich, set, sfx, buzz, wait, now, clamp, rand, pop, roll } from './core.js';
import { CardEl, picture, warmFaces } from './cards.js';
import { TableScreen } from './table.js';
import { overlay, btn } from './sheets.js';
import { icon } from './icons.js';

const STEP = ['calm', 'wary', 'suspicious', 'certain'], MOOD = [{}, { brow: .6 }, { eye: .72, brow: 1.3 }, { eye: .5, brow: 2, mouth: 'grim' }];
const LID = ['M2 13Q20 -6 38 13Q20 17 2 13Z', 'M2 13Q20 -6 38 13Q20 8 2 13Z', 'M2 13Q20 -6 38 13Q20 2 2 13Z', ''];
const TILE = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
function eyeBadge() { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 40 26'); s.setAttribute('class', 'eyeb'); s.innerHTML = '<path class="w" d="M2 13Q20 -6 38 13Q20 30 2 13Z"/><circle class="i" cx="20" cy="13" r="6.500"/><circle class="p" cx="20" cy="13" r="3"/><path class="lid" d="M2 13Q20 -6 38 13Q20 6 2 13Z"/><path class="o" d="M2 13Q20 -6 38 13Q20 30 2 13Z"/>'; return h('div.sus.s0', s); }

export class LieTable extends TableScreen {
  build() {
    super.build(); this.chipLift = -.1; const v = this.t.view(); this.hand = []; this.sel = []; this.pile = []; this.standing = []; this.claimPick = null;
    for (const r of Object.values(this.rivals)) { r.sus = eyeBadge(); r.el.append(r.sus); }
    this.says = h('div.says', this.who = h('small'), this.what2 = h('b'), this.hold2 = h('span')); this.pileN = h('div.piletag'); this.act2 = h('div.actbar'); this.choices = h('div.choices'); this.handBox = h('div.handbox'); this.layer.before(this.handBox, this.pileN, this.says, this.choices, this.act2);
    this.playB = h('button.play', { tap: () => this.play() }, this.pl1 = h('b'), this.pl2 = h('small')); this.callB = h('button.callb', this.callW = h('b', set.call + '!'), h('i.cring')); this.callB.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); this.call(e.timeStamp); }); this.callB.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); this.call(e.timeStamp); } }); this.passB = h('button.passb', { tap: () => this.pass() }, 'Let it go'); this.wait2 = h('div.waiting'); this.act2.append(this.playB, this.callB, this.passB, this.wait2);
    this.pileN.classList.add('tap'); tap(this.pileN, () => this.showPile()); this.field.style.pointerEvents = 'none'; this.syncHand(v, true); for (const p of v.pile.cards) this.addPile(p.id, p.seat, p.card, true); if (v.play?.ids) this.standing = v.play.ids.slice();
    else if (v.play) { this.addPile('quiet', v.play.seat, null, true); this.standing = ['quiet']; }
    this.mode(v); for (const s of v.seats) if (s.seat) this.sus(s.seat, s.step ?? 0, true);
  }
  areas() {
    const L = super.areas(), W = this.W, H = this.H, n = this.hand?.length || 12; if (!L.wide) {
      const tall = H - L.st - L.sb, big = L.roomy, k = L.k || 1, hw = L.hw = clamp(Math.min(W * .152, tall * .094), 44, big ? 120 * k : 82), avail = W - 14 - hw, per = L.per = Math.max(7, Math.floor(avail / Math.max(23, hw * .42)) + 1), rows = L.rows = Math.max(1, Math.ceil(n / per)); L.rowStep = rows > 3 ? hw * .5 : rows > 2 ? hw * .62 : hw * .74; const hh = hw * 1.4 + (rows - 1) * L.rowStep + 20; L.handY = H - L.sb - hh - 4; L.hand = { x: 7, w: W - 14 }; L.act = { x: 8, y: L.handY - (big ? 100 * k : 80), w: W - 16, h: big ? 76 * k : 60 }; if (big) { L.act.w = Math.min(W - 16, 560 * k); L.act.x = (W - L.act.w) / 2; } L.dock = { x: 0, y: L.act.y, w: W, h: H - L.sb - L.act.y }; L.field.h = L.act.y - L.field.y - 4; L.itemH = big ? 100 * k : 60; L.items = { x: W - 6, y: L.act.y - L.itemH - 48, align: 'right' }; L.itemRoom = W * .3;
    } else { const slots = Math.max(5, this.run.s.jokers.length); L.jw = Math.min((L.dock.h - 14) / 1.4, Math.max((W * .29) / slots - 5, Math.min(56, W * .075))); L.jokers = { x: 8, y: L.dock.y + (L.dock.h - L.jw * 1.4) / 2, w: W * .3, h: L.jw * 1.4 }; const ni = this.run.s.items.length, iw = Math.min(L.dock.h / 1.42, 40), x = W * .315, w = W * .555 - Math.max(0, ni * (iw + 6) + 14 - W * .13); const hw = L.hw = clamp(Math.min((L.dock.h - 30) / 1.4, w * .13), 40, 104 * (L.k || 1)), per = L.per = Math.max(8, Math.floor((w - hw) / Math.max(20, hw * .3)) + 1), rows = L.rows = Math.max(1, Math.ceil(n / per)); L.rowStep = hw * .55; L.hand = { x, w }; L.handY = H - L.sb - hw * 1.4 - (rows - 1) * L.rowStep - 6; L.act = { x: L.field.x + L.field.w * .5 - Math.min(W >= 1000 && H >= 620 ? 280 * L.k : 230, L.field.w * .42), w: Math.min(W >= 1000 && H >= 620 ? 560 * L.k : 460, L.field.w * .84), h: H < 460 ? 50 : W >= 1000 && H >= 620 ? 76 * L.k : 60 }; L.act.y = L.handY - L.act.h - 26; L.field.h = L.act.y - L.field.y - 2; L.items = { x: W - 10, y: L.dock.y, align: 'right' }; L.itemH = Math.min(L.dock.h, 104); L.itemRoom = Math.max(W * .13 - 14, ni * (iw + 6)); }
    return L;
  }
  arrange(full) {
    const L = this.L, f = L.field; L.px = f.x + f.w / 2; L.cw = clamp(Math.min((f.h - 64) / 1.4 * .7, this.W * (L.wide ? .1 : .23)), 44, 130 * (L.k || 1)); L.py = f.y + f.h * .5 + (L.wide ? 20 : 26); this.items.style.height = (L.wide ? L.dock.h : L.itemH) + 'px'; const st = (el, o) => { for (const k in o) el.style[k] = o[k] + 'px'; };
    st(this.act2, { left: L.act.x, top: L.act.y, width: L.act.w, height: L.act.h }); this.says.style.left = L.px + 'px'; this.says.style.top = f.y + 2 + 'px'; this.pileN.style.left = L.px + L.cw * 1.28 + 'px'; this.pileN.style.top = L.py + 'px'; this.choices.style.left = L.act.x + 'px'; this.choices.style.width = L.act.w + 'px'; this.choices.style.top = L.act.y - 42 + 'px'; this.ruleBox.style.top = f.y + f.h - (L.wide ? 24 : 26) + 'px'; this.tags.style.top = L.wide ? '' : L.py - 22 + 'px'; this.el.style.setProperty('--coachb', this.H - L.act.y + 8 + 'px');
    if (full) { for (const c of this.hand) this.makeHand(c.card, c.hiddenCard); this.hand = this.hand.map(c => { const n = this.cards.get('h' + c.card.id); c.remove(); return n; }); for (const p of this.pile) { p.c.remove(); p.c = this.makePile(p.id, p.c.card, p.c.up); } }
    this.layHand(true); this.layPile(true); if (full) this.cancelWarm = warmFaces(this.run.s.cards, L.hw, 'lie');
  }
  trueCards(claim) { if (!claim) return []; const ok = new Set(this.t.truths(claim)); return this.hand.filter(c => !c.hiddenCard && ok.has(c.card.id)); }
  restore(v) {
    super.restore(v); const c = v.play, who = c && this.rivals[c.seat]; if (v.phase === 'window' && c) { this.windowMs = c.you && v.due != null ? Math.max(v.due, this.t.s?.rules?.callClock || 0) : null; const n = this.trueCards(c.claim).length; this.say(c.seat === 0 ? 'You say' : who?.name + ' says', cap(c.words), c.seat === 0 ? '' : c.open ? 'Face up. It’s true' : `You hold {${n ? NUM[n] || n : 'none'}}`); }
    else if (v.phase === 'turn') { this.standing = []; const claim = v.claims?.[0]; if (v.turn === 0) { this.clockMs = v.due != null ? Math.max(v.due, this.t.s?.rules?.turnClock || 0) : null; this.say('Your turn', cap(this.claimNow(v)?.words), '', 'me'); this.handBox.classList.add('live'); } else if (claim) this.say(this.rivals[v.turn]?.name + ' has to say', cap(claim.words), '', 'dim'); }
    this.layPile(true); this.mode(v);
  }
  // --- your hand
  makeHand(card, hidden) { const L = this.L || { hw: 60 }, c = new CardEl(card, L.hw, { up: !hidden, game: 'lie', back: this.back, k: 380, d: 26 }); c.hiddenCard = hidden; tap(c.el, () => this.toggle(card.id)); c.el.classList.add('hc'); c.el.setAttribute('aria-label', hidden ? 'Hidden card' : cardName(card, 'lie')); this.handBox.append(c.el); this.cards.set('h' + card.id, c); return c; }
  order(a, b) { const r = c => c.hiddenCard ? 99 : c.card.rank || 0; return r(a) - r(b) || 'SHCD'.indexOf(a.card.suit) - 'SHCD'.indexOf(b.card.suit) || (a.card.id < b.card.id ? -1 : 1); }
  syncHand(v, quiet) {
    const want = new Map(v.hand.map(x => [x.card.id, x])), before = this.L?.rows; for (const c of [...this.hand]) if (!want.has(c.card.id)) { this.hand.splice(this.hand.indexOf(c), 1); this.cards.delete('h' + c.card.id); c.remove(); } let added = 0; for (const x of v.hand) { let c = this.cards.get('h' + x.card.id); if (!c) { c = this.makeHand(x.card, x.hidden); this.hand.push(c); if (this.L) c.sp.jump(this.L.px, this.L.py, 0, .7); added++; } else if (c.hiddenCard && !x.hidden) { c.hiddenCard = false; c.card = x.card; c.face(true, 160); } c.fits = x.fits; c.el.classList.toggle('fits', !!x.fits && !x.hidden); c.el.classList.toggle('shown', !!x.shown); }
    this.sel = this.sel.filter(id => want.has(id)); this.hand.sort((a, b) => this.order(a, b)); if (this.L) { if (Math.ceil(this.hand.length / this.L.per) !== this.L.rows) this.layout(false); else this.layHand(); } if (added && !quiet) sfx('shuffle');
  }
  layHand(jump) { const L = this.L; if (!L?.hw) return; const n = this.hand.length, rows = Math.max(1, Math.ceil(n / L.per)), per = Math.ceil(n / rows); this.hand.forEach((c, i) => { const row = Math.floor(i / per), k = i % per, inRow = Math.min(per, n - row * per), step = inRow > 1 ? Math.min(L.hw * .94, (L.hand.w - L.hw) / (inRow - 1)) : 0, t = inRow > 1 ? k / (inRow - 1) - .5 : 0, on = this.sel.includes(c.card.id), x = L.hand.x + L.hand.w / 2 + (k - (inRow - 1) / 2) * step, y = L.handY + L.hw * .7 + row * L.rowStep + Math.abs(t) * (rows > 1 ? 3 : 7) - (on ? 18 : 0);
    if (c.up && !c.hiddenCard && c.card.mark) {
      const fit = row < rows - 1 ? 'stacked' : k < inRow - 1 && step < L.hw * .4 ? 'narrow' : '';
      if ((c.markFit || '') !== fit) { c.markFit = fit; c.paint(); }
    }
    c.z(20 + row * 60 + k); c.sp.to(x, y, on ? 0 : t * (rows > 1 ? 3 : 6), on ? 1.04 : 1); if (jump) c.sp.jump(); c.el.classList.toggle('sel', on); c.el.setAttribute('aria-pressed',String(on)); }); }
  toggle(id) { if (this.paused || this.over) return; if (this.busy) this.skipCount = true; const i = this.sel.indexOf(id), max = this.v?.max || 4; if (i >= 0) this.sel.splice(i, 1); else { if (this.sel.length >= max) this.sel.shift(); this.sel.push(id); } sfx('tick', { n: this.sel.length * 2 }); this.layHand(); this.mode(this.v || this.t.view()); }
  // --- the pile
  makePile(id, card, up) { const L = this.L || { cw: 80 }, c = new CardEl(card || { id, rank: 1, suit: 'S' }, L.cw, { up: !!up, game: 'lie', back: this.back, k: 340, d: 26 }); c.jx = rand(-1, 1); c.jy = rand(-1, 1); c.jr = rand(-38, 38); this.field.append(c.el); this.cards.set(id, c); return c; }
  addPile(id, seat, card, quiet) { const c = this.makePile(id, card, false); this.pile.push({ id, seat, c }); if (!quiet && this.L) { const from = this.from(seat, id); c.sp.jump(from.x, from.y, 0, from.s); } return c; }
  from(seat, id) { if (seat) { const r = this.rivals[seat]; return { x: r.cx, y: r.cy + this.L.ph * .2, s: .5 }; } const c = this.cards.get('h' + id); return c ? { x: c.sp.x, y: c.sp.y, s: this.L.hw / this.L.cw } : { x: this.W / 2, y: this.L.handY, s: .7 }; }
  syncPile() { // make the pile match the engine's, for plays that hid how many cards went down
    const v = this.t.view(), q = this.pile.findIndex(p => p.id === 'quiet'); if (q < 0 || v.pile.n == null) return; const [g] = this.pile.splice(q, 1); this.cards.delete('quiet'); g.c.remove(); for (const p of v.pile.cards) if (!this.pile.some(x => x.id === p.id)) { const c = this.addPile(p.id, p.seat, p.card, true); c.sp.jump(g.c.sp.x, g.c.sp.y, g.c.sp.r, 1); } this.layPile();
  }
  layPile(jump) { const L = this.L; if (!L?.cw) return; const st = this.standing, n = st.length; this.pile.forEach((p, i) => { const c = p.c, k = st.indexOf(p.id); c.z(k >= 0 ? 200 + k : i + 1); if (k >= 0) c.sp.to(L.px + (k - (n - 1) / 2) * L.cw * (n > 4 ? .46 : .62), L.py + L.cw * .1, (k - (n - 1) / 2) * 5, 1.12); else c.sp.to(L.px + c.jx * L.cw * .42, L.py + c.jy * L.cw * .26, c.jr, .92); if (jump) c.sp.jump(); c.el.style.display = i < this.pile.length - 26 ? 'none' : ''; }); }
  showPile() { const v = this.t.view(), known = v.pile.cards.filter(c => c.card); if (!v.pile.n) return; this.hold(overlay('pilev', close => h('div.sheet', h('h2', `${v.pile.n} ${v.pile.n === 1 ? 'card' : 'cards'} on the pile`), h('p.sub', known.length ? 'The ones you know:' : 'You don’t know any of them.'), h('div.wrap', known.map(c => h('div', { style: { width: '54px' } }, picture('face', { ...c.card, game: 'lie' }, 54)))), h('div.acts', btn('Close', () => close(), 'quiet'))))); }
  // --- what you do
  key(e) { if (this.paused || e.repeat) return; const k = e.key.toLowerCase(); if (k === ' ') { e.preventDefault(); this.call(e.timeStamp); } else if (k === 'l') this.pass(); else if (k === 'enter') { e.preventDefault(); this.play(); } else if (k === 'escape' || k === 'p') this.pause(); else if (k >= '1' && k <= '9' && this.jk[+k - 1]?.j.active) this.useJoker(+k - 1); }
  play() { if (this.paused || this.over || this.busy) return; this.sync(); const v = this.t.view(), claim = this.claimNow(v); const r = this.t.play(this.sel, claim); if (!r.ok) { sfx('no'); this.label({ count: `Play ${v.min === v.max ? NUM[v.min] : `${NUM[v.min]} to ${NUM[v.max]}`} cards`, same: 'Not the same number again', claim: 'Pick what to say', turn: 'Not your turn', open: 'This one is face up. It has to be true' }[r.why] || 'Not now', this.W / 2, this.L.act.y - 14, 'bad', 1100); return; } this.pump(); }
  claimNow(v) { const C = v.claims || []; if (C.length < 2) return C[0]; const p = this.claimPick && C.find(c => c.value === this.claimPick.value && c.kind === this.claimPick.kind); return p || this.bestClaim(v, this.sel.length ? this.sel.map(id => this.cards.get('h' + id)).filter(Boolean) : null) || this.bestClaim(v); }
  bestClaim(v, from) { let b = null, m = from ? 0 : -1; for (const c of v.claims) { const ok = this.trueCards(c), n = from ? from.filter(x => ok.includes(x)).length : ok.length; if (n > m) { m = n; b = c; } } return b; }
  call(at) { if (this.paused || this.over || this.busy) return; this.sync(at); if (this.t.call()) { this.callB.classList.remove('on'); this.pump(); } }
  pass() { if (this.paused || this.over || this.busy) return; this.sync(); if (this.t.pass()) { sfx('click'); this.pump(); } }
  // which buttons are out, and what they say
  mode(v) {
    this.v = v; const mine = v.wait === 'play' && v.turn === 0, can = !!v.play?.you && v.phase === 'window', claim = mine ? this.claimNow(v) : null; this.act2.dataset.m = this.over ? 'none' : mine ? 'play' : can ? 'call' : 'wait';
    if (mine) { const n = this.sel.length, r = n ? this.t.read(this.sel, claim) : null; const hid = this.sel.some(id => this.cards.get('h' + id)?.hiddenCard); this.playB.className = 'play ' + (!n ? 'idle' : hid ? 'dunno' : r?.lie ? 'lie' : 'true') + (r && !r.ok ? ' bad' : ''); this.pl1.textContent = n ? `Say “${r?.words || claim?.words}”` : `Pick cards and say “${claim?.words || ''}”`; if (n) { const names = (r?.reads || []).map(x => x.name).join(' and '); this.pl2.replaceChildren(hid ? h('span', 'You can’t be sure it’s true') : h('span', names || (r?.lie ? 'A lie' : 'The truth')), r?.chips != null && !hid ? h('i', ` ${num(r.chips)} × ${mul((r.mult || 1) + (r.heat || 0))}`) : ''); } else this.pl2.textContent = this.tip(v, claim);
      if (v.claims.length > 1) { const k = v.claims.map(c => c.words).join() + claim?.words; if (this._ck !== k) { this._ck = k; const many = v.claims.length > 5; this.choices.classList.toggle('many', many); this.choices.replaceChildren(...v.claims.map(c => h('button.cho' + (c === claim || c.value === claim?.value ? '.on' : ''), { tap: () => { this.claimPick = c; sfx('click'); this._ck = null; this.mode(this.t.view()); } }, many && c.kind === 'rank' ? TILE[c.value] || String(c.value) : cap(c.words)))); } this.choices.classList.add('on'); this.what2.textContent = cap(claim?.words); } else { this.choices.classList.remove('on'); this._ck = null; } } else { this.choices.classList.remove('on'); this._ck = null; }
    this.el.style.setProperty('--coachb', this.H - (this.L?.act.y || 0) + (this.choices.classList.contains('on') ? 50 : 8) + 'px'); this.callW.textContent = set.call + '!'; if (!mine && !can) { const r = this.rivals[v.turn]; this.wait2.textContent = v.phase === 'called' ? '' : now() - (this.goneAt || -1e9) < 1100 ? 'They let it go' : v.seats[0].barred && v.turn !== 0 ? 'You called wrong. No calling until your turn has passed' : v.turn === 0 ? 'They’re thinking about it' : r ? `${r.name} is choosing` : ''; }
  }
  tip(v, claim) { const n = this.trueCards(claim).length; const nx = (v.ahead || []).find(a => a.value !== claim?.value); return (n ? `You hold ${NUM[n] || n}.` : 'You hold none, so it has to be a lie.') + (nx ? ` After this, ${nx.words}.` : ''); }
  say(who, words, sub, cls = '') { this.says.className = 'says on ' + cls; this.who.textContent = who; this.what2.textContent = words; this.hold2.replaceChildren(rich(sub || '')); }
  hush() { this.says.classList.remove('on'); }
  sus(seat, step, quiet) { const r = this.rivals[seat]; if (!r) return; const was = r.step ?? 0; r.step = step; r.sus.className = 'sus s' + (step ?? 'x'); r.sus.querySelector('.lid').setAttribute('d', LID[step] ?? LID[0]); r.rest = MOOD[step] || {}; if (!r.out) r.set(r.rest); if (!quiet) { pop(r.sus, 1.6, 300); if (step > was) { r.words(step === 3 ? 'I don’t believe you' : step === 2 ? 'Hm' : 'Really?', 1100); sfx('wary'); } } }
  // --- what happens
  on_start(e) { this.shout(e.bet ? 'Bet ' + num(e.bet) : 'Get rid of every card', 'gold', 1300); for (const s of e.seats) if (s.seat) this.rivals[s.seat]?.count(s.cards); this.syncHand(this.t.view()); this.hand.forEach((c, i) => { const x = c.sp.tx, y = c.sp.ty, r = c.sp.tr; c.sp.jump(this.L.px, this.L.py - 60, 0, .6); setTimeout(() => { c.sp.to(x, y, r, 1); sfx('deal'); }, 120 + i * 45); }); return wait(700); }
  on_rule(e) { this.showRule(e.id === 'rank' && !e.cursed ? null : e); if (e.id !== 'rank' || e.cursed) this.shout(e.name, 'blue', 1800, e.text); }
  on_turn(e) {
    this.clearReveals(); this.el.querySelector('.coach[data-id=call]')?.remove(); const v = this.t.view(); this.syncPile(); for (const r of Object.values(this.rivals)) r.el.classList.toggle('turn', r.seat === e.seat); this.standing = []; this.layPile(); this.claimPick = null; this.syncHand(v); this.clockMs = e.seat === 0 ? e.ms : null; if (e.seat === 0) { this.say('Your turn', e.claims?.length > 1 ? 'Your choice' : cap(e.claim.words), '', 'me'); sfx('passed'); this.handBox.classList.add('live'); if (v.open) this.hold2.replaceChildren(rich('This play lies {face up}, so it must be true')); } else { this.handBox.classList.remove('live'); this.say(this.rivals[e.seat]?.name + ' has to say', cap(e.claim.words), '', 'dim'); } this.mode(v);
  }
  on_claim(e) {
    const r = this.rivals[e.seat], me = e.seat === 0, v = this.t.view();
    this.standing = (e.ids || []).slice();
    if (me) { for (const id of e.ids) { const c = this.cards.get('h' + id), card = c?.card; this.addPile(id, 0, card); } this.sel = []; this.syncHand(v); }
    else {
      if (!e.ids) { this.addPile('quiet', e.seat, null); this.standing = ['quiet']; } else e.ids.forEach(id => this.addPile(id, e.seat, null));
      if (r) { r.count(v.seats[e.seat].cards); r.nudge(8); if (this.L.wide && r.act !== 'talk') r.words(cap(e.words), 1500); }
    }
    if (e.open) for (const card of e.cards || []) { const c = this.cards.get(card.id); if (c) { c.card = card; c.face(true, 180); } } this.layPile(); sfx('claim'); const mineN = me ? 0 : this.trueCards(e.claim).length; this.say(me ? 'You say' : r.name + ' says', cap(e.words), me ? '' : e.open ? 'Face up. It’s true' : `You hold {${mineN ? NUM[mineN] || mineN : 'none'}}` + (v.unseen != null ? `. {${v.unseen}} not seen yet` : '')); this.mode(v); this.lastClaim = e;
  }
  on_window(e) { this.windowMs = e.you ? e.ms : null; this.mode(this.t.view()); if (e.you && !set.calm) { this.callB.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], 140); } }
  on_called(e) { const me = e.by === 0, r = this.rivals[e.by], t = this.rivals[e.seat]; this.act2.dataset.m = 'wait'; this.wait2.textContent = ''; this.el.querySelector('.coach')?.remove(); sfx('call'); this.shake(8); if (me || e.seat === 0) buzz(16); if (me) { this.shout(set.call + '!', 'red', 1000, e.grade ? (e.grade === 'snap' ? 'Snap call' : 'Quick call') : ''); t?.set({ eye: 1.4, brow: -1.4, mouth: 'gape' }, 1500); } else { r?.nudge(18); r?.set({ mouth: 'gape', brow: 1.6 }, 1300); r?.words(set.call + '!', 1300, 'bad'); this.shout(set.call + '!', 'red', 950, `${r?.name} calls ${e.seat === 0 ? 'you' : t?.name}`); } sfx('suspense', { ms: (e.wait || 1100) - (set.speed >= 4 ? 700 : set.speed > 1 ? 350 : 0) }); for (const id of this.standing) { const c = this.cards.get(id); if (!c) continue; c.sp.to(null, null, null, 1.24); for (const ms of [260, 520, 780]) setTimeout(() => { if (!c.up && this.standing.includes(id)) c.sp.kick(.5, rand(-90, 90)); }, ms); } if (set.speed > 1 && !(e.wait > 1100)) this.t.tick(set.speed >= 4 ? 700 : 350); }
  on_takenback(e) { this.shout('Taken back', 'gold', 1100, `{${e.gold} gold} changes hands`); sfx('coin'); }
  clearReveals() {
    this.field.querySelectorAll('.claim-seal').forEach(el => el.remove());
    this.layer.querySelector('.play-stamp')?.remove();
  }
  async on_reveal(e) {
    const bad = new Set(e.bad || []);
    this.hush();
    const q = this.pile.findIndex(p => p.id === 'quiet');
    if (q >= 0) {
      const [g] = this.pile.splice(q, 1);
      this.cards.delete('quiet'); g.c.remove();
      for (const c of e.cards) this.addPile(c.id, e.seat, c, true).sp.jump(g.c.sp.x, g.c.sp.y, 0, 1);
      this.standing = e.cards.map(c => c.id);
      this.layPile();
    }
    const fast = set.speed >= 4;
    e.cards.forEach((card,i) => {
      const reveal = () => {
        const c = this.cards.get(card.id);
        if (this.dead || !c || c.removed) return;
        c.card = card;
        c.face(true, fast ? 0 : 170);
        c.sp.to(null, null, null, set.calm ? 1.12 : 1.26);
        c.sp.kick(2);
        c.glow(bad.has(card.id) ? e.lie ? '#e4593c' : '#f1c477' : '#7fe0a8');
        if (!fast || !i) sfx('reveal');
      };
      if (fast || !i) reveal();
      else setTimeout(reveal, i * 130);
    });
    await wait(fast ? 100 : 300 + e.cards.length * 130);
    if (this.dead) return;
    sfx(e.lie ? 'liar' : 'honest');
    verdict(this,e);
    await wait(fast ? 380 : 760);
    this.clearReveals();
  }
  on_caught(e) { const r = this.rivals[e.seat]; if (e.seat === 0) { buzz([12, 40, 24]); this.flash('rgba(178,58,36,.4)', 380); this.shake(12); } else { r?.set({ eye: 1.3, brow: -2, mouth: 'grim' }, 1700); r?.el.classList.add('tapping'); setTimeout(() => r?.el.classList.remove('tapping'), 420); if (e.by === 0) this.fx.burst(r.cx, r.cy, { n: 24, c: ['#e3b04b', '#f7dc8c'], v: 340 }); } }
  on_honest(e) { const r = this.rivals[e.by]; if (e.by === 0) { this.flash('rgba(178,58,36,.4)', 380); this.shake(10); } else { r?.set({ eye: 1.3, brow: -2, mouth: 'gape' }, 1500); if (e.seat === 0) this.fx.burst(this.L.px, this.L.py, { n: 34, c: ['#e3b04b', '#f7dc8c', '#7fe0a8'], v: 420 }); } }
  on_passed(e) { if (e.seat === 0) { sfx('passed'); this.goneAt = now(); setTimeout(() => !this.dead && !this.over && this.mode(this.t.view()), 1150); } this.hush(); this.mode(this.t.view()); }
  async on_score(e) { if (e.seat !== 0) return; this.hush(); await this.count(e, id => this.cards.get(id)); }
  async on_took(e) {
    const me = e.seat === 0, r = this.rivals[e.seat], ids = new Set(e.cards.map(c => c.id)), P = e.from === 'pile' || !e.from ? this.pile : this.pile.filter(p => ids.has(p.id)); if (e.from === 'pile') this.pile = []; else this.pile = this.pile.filter(p => !ids.has(p.id)); this.standing = []; const to = me ? { x: this.W / 2, y: this.L.handY + 40 } : { x: r.cx, y: r.cy }; sfx(me ? 'lose' : 'sweep'); P.forEach((p, i) => { p.c.glow(null); p.c.el.style.display = ''; setTimeout(() => p.c.sp.toss(to.x, to.y, rand(-40, 40), me ? .8 : .4, 280, 30).then(() => { if (this.cards.get(p.id) === p.c) this.cards.delete(p.id); p.c.remove(); }), i * 14); }); await wait(330 + Math.min(200, P.length * 10)); if (me) { this.syncHand(this.t.view()); this.label(`You take {${e.n}}`, this.W / 2, this.L.act.y - 10, 'bad', 1200); } else { r.count(e.hand); r.nudge(10); if (!e.eaten) this.label(`{+${e.n}}`, r.cx + this.L.pw * .3, r.cy + this.L.ph * .2, 'gt', 1100); } this.app.saveRun();
  }
  on_suspicion(e) { this.sus(e.seat, e.step); }
  on_drew(e) { const r = this.rivals[e.seat]; if (e.seat === 0) { this.syncHand(this.t.view()); this.label(`+{${e.n}} from the well`, this.W / 2, this.L.act.y - 10, 'bad', 1200); } else if (r) { r.count(e.hand); if (!e.eaten) this.label('+' + e.n, r.cx, r.cy + this.L.ph * .6, 'jt', 900); } sfx('deal'); }
  on_gave(e) { if (e.seat === 0) { this.syncHand(this.t.view()); this.label({ thief: 'They take your worst two', swap: 'Swapped', well: 'Back to the well' }[e.to] || 'Gone', this.W / 2, this.L.act.y - 10, 'gt', 1200); sfx('steal'); } }
  on_vanish(e) {
    if (e.why === 'swallowed' && e.from === 'hand') {
      // The pile itself still needs its pickup animation.
      const r = this.rivals[e.seat];
      if (r && Number.isFinite(r.n)) {
        this.label(`Ate {${e.cards.length}}`, r.cx, r.cy + this.L.ph * .1, 'jt', 1200);
        sfx('eat');
      }
      return;
    }
    for (const card of e.cards) { const i = this.pile.findIndex(p => p.id === card.id); if (i >= 0) { const p = this.pile[i]; this.pile.splice(i, 1); this.fx.burst(p.c.sp.x, p.c.sp.y, { n: 6, c: ['#a5d6c8', '#fff'] }); p.c.sp.to(null, null, 60, 0); setTimeout(() => { this.cards.delete(p.id); p.c.remove(); }, 260); } } if (e.why === 'fire') { this.shout('Burned away', 'red', 1000); this.fx.burst(this.L.px, this.L.py, { n: 50, c: ['#c94f2c', '#e3b04b'], up: 200, v: 380 }); sfx('burn'); } if (e.seat === 0) this.syncHand(this.t.view()); }
  on_lap(e) { if (e.clock && this.lastClock && e.clock < this.lastClock) this.label('Less time to call', this.W / 2, this.L.field.y + 70, 'bad', 1000); this.lastClock = e.clock; }
  on_skip(e) { const r = this.rivals[e.seat]; if (e.seat === 0) { this.shout(e.why === 'pile' ? 'You miss a turn' : 'Skipped', e.why === 'pile' ? 'red' : 'gold', e.why === 'pile' ? 1700 : 900, e.why === 'pile' ? 'That’s the price of a wrong call' : ''); this.mode(this.t.view()); } else if (r && e.why === 'pile') { r.nudge(6); this.label('Misses a turn', r.cx, r.cy + this.L.ph * .66, 'miss', 1000); } }
  on_mute() { this.mode(this.t.view()); }
  on_stays(e) { const r = this.rivals[e.seat]; if (!r) return; r.nudge(12); this.shout(r.name + ' stays', 'red', 1400, 'and draws {up to four cards}'); sfx('shuffle'); }
  on_sealed(e) { this.label(e.played ? 'This play {can’t be called}' : 'Your next play {can’t be called}', this.W / 2, this.L.act.y - 14, 'gr', 1600); sfx('power'); }
  on_learned(e) { this.shout(e.lie ? 'It’s a lie' : 'It’s true', e.lie ? 'red' : 'gold', 1300); sfx('power'); const v = this.t.view(); this.says.classList.toggle('lied', !!e.lie); this.mode(v); }
  on_shown(e) { const by = {}; for (const c of e.cards) (by[c.seat] ||= []).push(c.card); this.seenBox?.remove(); const box = this.seenBox = h('div.seenbox'); for (const s in by) { const r = this.rivals[s]; if (r) box.append(h('div', h('small', r.name), h('div.mini', by[s].slice(0, 12).map(c => h('span', picture('face', { ...c, game: 'lie' }, 30)))))); } if (e.ms) { this.el.append(box); box.style.top = this.L.field.y + 'px'; setTimeout(() => box.remove(), e.ms); sfx('power'); } }
  on_swallowed(e) { this.shout('Swallowed', 'gold', 1100, `${e.cards.length} cards are gone`); sfx('eat'); for (const p of this.pile) { p.c.sp.to(null, null, 90, 0); setTimeout(() => { this.cards.delete(p.id); p.c.remove(); }, 260); } this.pile = []; this.standing = []; }
  on_liesleft(e) { this.label(e.left ? `{${e.left}} ${e.left === 1 ? 'lie' : 'lies'} left` : 'No lies left. They’ll all be called', this.W / 2, this.L.act.y - 14, 'bad', 1500); }
  async on_out(e) { const r = this.rivals[e.seat]; if (r) { r.out = true; r.count(0); r.el.classList.add('out'); this.shout(r.name + ' is out of cards', 'red', 1500, e.left ? '' : ''); sfx('edge'); await wait(500); } }
  on_lastturn() { this.el.classList.add('edge'); this.shout('Last turn', 'red', 1400, 'Make it count'); sfx('edge'); }
  on_shatter(e) { const c = this.cards.get(e.card.id), p = c ? c.sp : { x: this.L.px, y: this.L.py }; this.fx.burst(p.x, p.y, { n: 30, c: ['#fff', '#e8e4da', '#cfe6e4'], v: 460 }); this.label('Shattered', p.x, p.y - 40, 'bad', 1000); sfx('shatter'); }
  on_slow(e) { this.el.classList.add('slow'); sfx('slow'); clearTimeout(this.slowT); this.slowT = setTimeout(() => this.el.classList.remove('slow'), e.ms); }
  on_late(e) { if (e.seat === 0 || e.seat == null) this.label('Too slow. A card goes down for you', this.W / 2, this.L.act.y - 14, 'bad', 1400); sfx('late'); }
  on_exposed(e) { this.syncHand(this.t.view()); const c = this.cards.get('h' + (e.card?.id || e.id)); if (c) { c.sp.kick(3); this.label('Everyone can see this', c.sp.x, c.sp.y - c.w, 'bad', 1500); } }
  on_dawn(e) { this.shout(e.left + ' laps till dawn', 'red', 1600, 'The table closes when the sun is up'); sfx('edge'); }
  async on_end(e) { this.over = true; this.hush(); this.act2.dataset.m = 'none'; this.el.classList.remove('edge'); sfx(e.won ? 'victory' : 'defeat'); const W = { wrongCalls: 'Too many wrong calls', short: 'Short of the bet', bet: 'Bet met', empty: 'Empty handed', out: 'Beaten to the door', race: 'Beaten to the bet', time: 'Dawn' }; this.shout(W[e.why] || (e.won ? 'Won' : 'Lost'), e.won ? 'gold' : 'red', 1900, e.killMult ? num(e.score/e.killMult) + ' × ' + e.killMult + ' = ' + num(e.score) + ' of ' + num(e.bet) : e.won ? (e.why === 'empty' ? 'You got rid of every card' : e.why === 'time' ? 'You hold the fewest cards' : num(e.score) + ' of ' + num(e.bet)) : 'The run ends here'); if (e.won) { this.fx.burst(this.W / 2, this.H * .45, { n: 90, c: ['#e3b04b', '#f7dc8c', '#3ba99c', '#a98cc4'], v: 640, up: 160 }); this.shake(12); } else { this.el.classList.add('lost'); for (const r of Object.values(this.rivals)) r.set({ mouth: 'smile' }); } await wait(1700); if (!this.dead) this.app.settle(); }
  // --- every frame
  draw(v) {
    if (!v.bet) { const n = this.hand.length; if (this._cb !== n) { this._cb = n; this.score.textContent = num(n); this.goal.textContent = 'cards left'; this.hud.querySelector('.nums em').textContent = ''; this.setBar(Math.max(0, 1 - n / 26), 1); } } this.syncJokers(v); const n = v.pile.n; if (this._pn !== n || this._ph !== v.heat) { this._pn = n; this._ph = v.heat; this.pileN.classList.toggle('on', n !== 0); this.pileN.replaceChildren(h('b', n == null ? '?' : String(n)), h('small', n === 1 ? 'card' : 'cards'), v.heat ? h('span.heat', `Heat +${mul(v.heat)}`) : ''); }
    for (const s of v.seats) if (s.seat) { const r = this.rivals[s.seat]; if (!r) continue; r.el.classList.toggle('frozen', !!s.barred);
      // Shared hands, hidden claims and vanished cards can change the count between animations.
      r.count(s.cards);
      if (s.step == null && r.step !== null) this.sus(s.seat, null, true); const sk = (s.seen || []).map(c => c.id).join(); if (r._sk !== sk) { r._sk = sk; r.seenEl?.remove(); if (sk) { r.seenEl = h('div.seen', s.seen.slice(0, 3).map(c => h('span', picture('face', { ...c, game: 'lie' }, 24)))); r.el.append(r.seenEl); } } }
    const ring = this.callB.querySelector('.cring'), calling = v.play?.you && v.phase === 'window' && this.windowMs;
    if (calling) ring.style.setProperty('--p', clamp((v.due ?? 0) / this.windowMs, 0, 1));
    ring.classList.toggle('on', !!calling);
    const my = v.turn === 0 && v.wait === 'play' && this.clockMs; this.playB.style.setProperty('--p', my ? clamp((v.due ?? 0) / this.clockMs, 0, 1) : 1); this.playB.classList.toggle('timed', !!my); if (my && v.due < 3000 && Math.ceil(v.due / 1000) !== this._tick) { this._tick = Math.ceil(v.due / 1000); sfx('clock'); }
    const want = v.wait === 'play' && v.turn === 0 ? 'play' : v.play?.you && v.phase === 'window' ? 'call' : 'wait'; if (this.act2.dataset.m !== want && !this.over) this.mode(v); this.v = v; if (v.last && !this.el.classList.contains('edge')) this.el.classList.add('edge');
    const T = v.mistakes ? [allowanceTag(v.mistakes)] : [];
    const mult = this.t.s.rules.killMult;
    if (mult && v.bet) {
      const target = Math.ceil(v.bet / mult);
      const label = this.game.id==='slap' ? 'Sweep' : 'Go out';
      T.push([label + ' ×' + mult, v.score>=target ? 'Ready' : num(target),false,
        'Finish with at least '+num(target)+' points after the last play scores. Your score then multiplies by '+mult+'. If you fall short of '+num(v.bet)+', the run ends.']);
    }
    if (v.jokers.some(j => j.id==='bean_counter' && !j.off)) {
      const claim = v.play?.claim || (v.claims.length===1 ? v.claims[0] : null);
      if (claim) {
        const mine = v.hand.filter(h => !h.hidden && isTrue(h.card,claim)).length;
        const total = this.run.s.cards.filter(c => isTrue(c,claim)).length;
        T.push([claim.words,mine+'/'+total,false,this.game.jokers.bean_counter.name + ' counts matches in your visible hand and the full deck at the deal. Wild cards count. Special powers can change what a rival can claim. A Catch gives +2 Boost per match you hold, up to +6.']);
      }
    } if (v.weight != null && Math.abs(v.weight - 1) > .001) T.push(['Hand', '×' + mul(v.weight), v.weight < 1, v.weight < 1 ? 'You hold more cards than you were dealt, so everything scores less.' : 'You hold fewer cards than you were dealt, so everything scores more.']); if (v.crowd > 1) T.push(['Crowd', '×' + mul(v.crowd), false, 'The more rivals at the table, the more your own plays score.']); if (v.lies != null) T.push(['Lies left', v.lies, v.lies < 2, 'After these, every lie you tell gets called.']); if (v.dawn != null && v.dawn <= 8) T.push(['Laps till dawn', v.dawn, true, 'Times round the table before the night is over. Meet the bet before then.']); if (v.streak?.lies > 1) T.push(['Lies in a row', v.streak.lies, false, 'From the third on, each lie that passes also counts as a Web of Lies.']); if (this.scale !== 1) T.push(['Clock', '×' + this.scale]); const k = JSON.stringify(T); if (k !== this._t) { this._t = k; this.tags.replaceChildren(...this.tagRow(T)); }
  }
}
