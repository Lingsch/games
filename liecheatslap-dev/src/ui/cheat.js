import { useHeldItem } from './live-upgrade.js';
import { TableOrder } from './table-order.js';
import { decorateScore } from './score-effects.js';
import { rememberScore } from './recap-data.js';
import { scoreTap } from './recap.js';
// Turn-based table. All player decisions wait for input. Only the public
// snapshot is drawn, so even a suspended hand keeps the hole card secret.
import { h, num, mul, rich, tap, onSize, set, sfx, clamp, buzz, roll } from './core.js';
import { releaseCanvases, livingPortrait, picture, goodPicture } from './cards.js';
import { ask, btn, cardName, detail, overlay, toast } from './sheets.js';
import { icon } from './icons.js';
import { MARKS } from '../core/marks.js';
import { RANK_SHORT } from '../core/cards.js';
import { portrait } from '../art/looks.js';
import { saloonBoard, stamp } from '../art/saloon.js';

const signed = n => (n > 0 ? '+' : '') + n;
const val = (n, soft) => (soft ? 'Soft ' : '') + n;
const loss = { bust: 'Bust', push: 'Push', caught: 'Caught', loss: 'Dealer wins' };
const outcome = a => loss[a.outcome] || (a.natural ? 'Blackjack' : 'You win');
const suit = { S:'♠', D:'♦', C:'♣', H:'♥' };
const short = c => c.up === 'basalt' ? 'Lead' : RANK_SHORT[c.rank] + (suit[c.suit] || '');
const info = (title, ...content) => overlay('ctInfo', close =>
  h('div.sheet', h('h2', title), ...content, h('div.acts', btn('Back to the table', () => close(), 'quiet'))));
const words = text => h('p.sub', rich(text));

export class CheatTable {
  constructor(app, run, t) {
    Object.assign(this, { app, run, t, game: run.game, paused: false, over: false, dead: false, events: [], selected: -1 });
    this.classic = run.s.mode === 'classic';
    this.motion = new Set();
    this.el = h('div.screen.table.crooked' + (this.classic ? '.ctClassic' : ''), { 'data-game': 'cheat' });
    this.board = h('canvas.ctBoard', { 'aria-hidden': 'true' });
    this.logo = h('canvas.ctLogo', { 'aria-hidden': 'true' });
    stamp(this.logo);
    document.fonts?.ready.then(() => { if (!this.dead) stamp(this.logo); });
    this.score = h('b.now');
    this.goal = h('span.goal');
    this.fill = h('i');
    this.money = h('b');
    this.hud = h('header.hud',
      h('button.ic', { tap: () => this.pause(), 'aria-label':'Pause' }, icon('pause')),
      this.classic ? h('h2', 'Blackjack') :
        h('div.betbox', h('div.nums', this.score, h('em','of'), this.goal), h('div.bar', this.fill)),
      this.classic ? h('button.ic', { tap: () => this.rules(), 'aria-label':'Blackjack rules' }, icon('book')) :
        h('div.purse', icon('ring'), this.money));
    scoreTap(this);
    this.face = h('canvas.ctFace', { width: 200, height: 224 });
    this.dealerName = h('b');
    this.rule = h('span');
    this.deal = h('div.ctDeal');
    const dealer = h('button.ctDealer', { tap: () => this.rules() }, this.face,
      h('div.ctWho', this.dealerName, this.rule), this.deal);
    this.tray = h('div.ctTray', { role: 'group', 'aria-label': this.game.cast.group + ' and items' });
    this.lineup = new TableOrder(this,this.tray);
    this.houseCards = h('div.ctCards');
    this.playerCards = h('div.ctCards');
    this.houseTotal = h('div.ctTotal');
    this.playerTotal = h('div.ctTotal');
    this.count = h('button.ctMeter.ctCount', { tap: () => this.countInfo() });
    this.stamp = h('div.ctStamp');
    this.heat = h('button.ctMeter.ctHeat', { tap: () => this.sleeveInfo() });
    this.holster = h('button.ctHolster', { tap: () => this.sleeve() });
    this.hint = h('button.ctHint', { tap: () => this.explain(), 'aria-live':'polite' });
    this.actions = h('div.ctActions');
    this.el.append(this.board, h('div.ctGrid',
      this.hud, dealer, this.tray,
      h('div.ctHouse', this.houseCards, this.houseTotal),
      h('div.ctMeters', this.count, h('div.ctMiddle', this.stamp, this.logo), this.heat),
      h('div.ctMine', h('div.ctHand', this.playerCards, this.playerTotal), this.holster),
      this.hint, this.actions));
    this.offSize = onSize(() => {
      this.stopMotion();
      this.layout();
    }, 50);
    this.onKey = e => this.key(e);
    addEventListener('keydown', this.onKey);
    this.pump();
  }
  // Animate the picture only. Tap targets are always at their final positions,
  // and the engine can immediately accept another move.
  animate(el, frames, duration, delay = 0) {
    if (!el || set.calm || !el.animate) return;
    const effect = el.animate(frames, { duration, delay, fill:'backwards', easing:'cubic-bezier(.2,.64,.28,1)' });
    this.motion.add(effect);
    effect.onfinish = () => this.motion.delete(effect);
    return effect;
  }
  stopMotion() {
    for (const a of this.motion) a.cancel();
    this.motion.clear();
    this.el.querySelector('.ctTurning')?.remove();
    if (this.hint.classList.contains('score-link')) this.tray.querySelectorAll('.score-edge').forEach(el=>el.remove());
  }
  dealCard(pic, order, rate) {
    this.animate(pic, [
      { transform:'translate(55%,-49%) rotate(15deg) scale(.91)', opacity:0 },
      { transform:'translate(-1.3%,1.8%) rotate(-1deg)', opacity:1, offset:.76 },
      { transform:'none', opacity:1 }
    ], 235 / rate, order * 46 / rate);
  }
  shown() {
    if (set.calm || this.v.phase !== 'play' || this.v.deal !== 1 || this.v.hand.length !== 2 || this.v.swapped) return;
    const rate = set.playSpeed || 1;
    for (const [i, el] of [...this.playerCards.children].entries()) this.dealCard(el.firstChild, 2*i, rate);
    for (const [i, el] of [...this.houseCards.children].entries()) this.dealCard(el.firstChild, 2*i+1, rate);
  }
  layout() {
    if (this.dead || !this.el.isConnected) return;
    saloonBoard(this.board, this.app.profile?.s.cheat?.looks.board);
    this.arrange(this.houseCards);
    this.arrange(this.playerCards);
    const holster = this.holster;
    if (holster.firstChild) {
      holster.style.setProperty('--cw', Math.min(holster.clientWidth * .84, (holster.clientHeight - 14) / 1.55) + 'px');
    }
  }
  arrange(box) {
    const n = box.children.length;
    if (!n) return;
    // Spread left corners first. The very longest hands can use all the width.
    const spread = n <= 3 ? .6 : Math.min(.5, Math.max(.28, 1.95 / n));
    const w = Math.max(12, Math.min((box.clientHeight - 15) / 1.56, box.clientWidth / (1.12 + (n - 1) * spread)));
    const step = Math.min(w * .81, (box.clientWidth - w * 1.1) / Math.max(1, n - 1));
    for (const [i, el] of [...box.children].entries()) {
      const offset = i - (n - 1) / 2;
      const tilt = offset / Math.max(1, n - 1);
      el.style.width = w + 'px';
      el.style.left = 'calc(50% + ' + (offset * step) + 'px)';
      el.style.top = 'calc(50% + ' + (Math.abs(tilt) * w * .09 - 4) + 'px)';
      el.style.setProperty('--tilt', tilt * 8 + 'deg');
    }
  }
  // Inventory, portrait, meters and hands redraw only after a decision.
  inventoryKey() {
    const {jokers,items}=this.run.s;
    return JSON.stringify([jokers.map(j=>[j.key,j.id,j.finish]),items.map(it=>it.id)]);
  }
  inventory() {
    const {jokers,items}=this.run.s, sig=this.inventoryKey();
    if (this.goodsKey===sig) return;
    this.lineup.cancel();
    this.goodsKey=sig;
    const cards=jokers.map(j=>{
      const el=h('button.ctGood',livingPortrait(this.game,j.id,66),j.finish ? h('i.fin.'+j.finish) : null);
      this.lineup.bind(el,j);
      return el;
    });
    items.forEach((it,i)=>cards.push(h('button.ctGood'+(!i?'.ctItem':''),{
      tap:()=>this.showGood({...it,i}),
      'aria-label':this.run.name(it.kind,it.id) || it.id
    },goodPicture(this.game,it,66),it.finish ? h('i.fin.'+it.finish):null)));
    this.tray.style.setProperty('--n',Math.max(1,cards.length));
    releaseCanvases(this.tray);
    this.tray.replaceChildren(...cards);
  }
  orderChanged() {
    this.goodsKey=this.inventoryKey();
    // Keep the selected sleeve card and refresh the live swap cost. A paid
    // hand keeps its original receipt, score and contributing portraits.
    const previous=this.v, v=this.v=this.t.view();
    if (v.phase!=='play') return;
    const refreshCards=previous.canSwap!==v.canSwap;
    if (!v.canSwap) this.selected=-1;
    this.danger=v.canSwap && v.heat+v.cost>=v.maxHeat;
    if (refreshCards) this.cards(v);
    this.meters(v);
    this.buttons(v);
  }
  buildJokers() { this.inventory(); }
  buildItems() { this.inventory(); }
  showGood(g) {
    if (!this.ready()) return;
    if (g.kind === 'joker') return this.lineup.inspect(this.run.s.jokers[g.i]?.key);
    if (this.v.phase==='over') return detail({game:this.game,run:this.run,kind:g.kind,id:g.id});
    return useHeldItem(this,g.i);
  }
  meters(v) {
    roll(this.score, v.score, set.calm ? 0 : 360 / (set.speed || 1));
    this.goal.textContent = num(v.bet);
    this.fill.style.transform = 'scaleX(' + clamp(v.score / (v.bet || 1), 0, 1) + ')';
    roll(this.money, v.gold ?? this.run.s.gold, set.calm ? 0 : 210);
    const id = v.seats[1].id;
    const mask = set.cast !== 'named' && !this.game.gatekeepers[id];
    const f = this.face;
    if (this.faceKey !== [id, mask, this.danger].join()) {
      this.faceKey = [id, mask, this.danger].join();
      portrait(f.getContext('2d'), f.width, f.height, mask ? 'shades' : id,
        this.danger ? { eye:.55, brow:-.8 } : {}, { game:'cheat', flip:false });
    }
    this.dealerName.textContent = mask ? 'Dealer' : v.name;
    this.rule.replaceChildren(rich(v.rule));
    if (this.classic) return;
    this.deal.replaceChildren(h('small', 'Deal'), h('b', v.deal + ' / ' + v.deals));
    this.deal.classList.toggle('ctWarn', v.deal === v.deals);
    this.count.replaceChildren(h('div', h('span', 'Count'), h('strong', signed(v.count))),
      h('small', v.shoe + ' left', icon(v.rankCount ? 'book' : 'info')));
    this.count.classList.toggle('ctKnown', !!v.rankCount);
    this.count.setAttribute('aria-label', 'Count ' + signed(v.count) + ', ' + v.shoe + ' left' + (v.rankCount ? '. Open ' + this.game.jokers.ledger.name : ''));
    const choosing = this.selected >= 0;
    this.heat.classList.toggle('ctWarn', this.danger || !!v.bustLocked);
    this.heat.classList.toggle('ctProjected', choosing);
    this.heat.setAttribute('aria-label', 'Heat ' + v.heat + ' of ' + v.maxHeat +
      (!choosing ? '' : this.danger ? '. Swapping loses this deal.' : '. After swap ' + (v.heat + v.cost)));
    // Leave the current total and heat untouched while previewing a swap.
    // Resolved deals show the actual remaining bet, even if a push was refunded.
    const sign = (kind, label, value) => {
      this.stamp.className = 'ctStamp ' + kind;
      this.stamp.replaceChildren(h('small', label), h('b', value));
    };
    if (choosing) {
      const next = v.preview[this.selected];
      if (this.danger) sign('ctAlert', 'If swapped', 'Caught!');
      else sign(next > 21 ? 'ctAlert' : 'ctBrass', 'If swapped', v.total + ' → ' + next);
    } else if (v.bustLocked) {
      sign('ctAlert', 'Swap heat', (v.heat+v.cost)+' / '+v.maxHeat);
    } else if (v.phase !== 'play') {
      if (v.won) sign('ctBrass', 'Bet met', icon('check'));
      else sign(v.phase === 'over' ? 'ctAlert' : 'ctOwed', v.phase === 'over' ? 'Short by' : 'To go', num(v.bet - v.score));
    } else this.stamp.replaceChildren();
    this.heat.replaceChildren(h('div', h('span', 'Heat'), h('strong', v.heat + '/' + v.maxHeat)),
      h('div.ctPips', Array.from({ length:v.maxHeat }, (_, i) =>
        h('i' + (i < v.heat ? '.filled' : this.selected >= 0 && i < v.heat + v.cost ? '.due' : '')))));
  }
  cards(v, action) {
    // Reuse canvases across moves. The anonymous back has no associated id.
    const old = new Map(), move = action && !set.calm;
    for (const el of this.el.querySelectorAll('.ctPaper')) {
      old.set(el._key, { rect:move && el.getBoundingClientRect(), pic:el.firstElementChild, box:el.parentElement });
    }
    const made = [];
    const card = (c, where, i, target) => {
      const key = c ? [c.id, c.rank, c.suit, c.mark, c.up, c.seal, set.four].join('|') : 'back';
      const prev = old.get(key), sel = where === 'hand' && this.selected === i;
      const face = prev?.pic || (c ? picture('face', { ...c, game:'cheat' }, 164, false)
        : picture('back', { game:'cheat', id:this.app.profile?.s.cheat?.looks.back || 'lotus' }, 142, false));
      const props = { 'aria-label':c ? cardName(c, 'cheat') : 'Dealer’s hidden card' };
      if (where === 'hand' && v.canSwap) props['aria-pressed'] = String(sel);
      const el = h((where === 'sleeve' || !c ? 'span' : 'button') + '.ctPaper' + (sel ? '.chosen' : ''), props, face);
      if (where !== 'sleeve' && c) tap(el, () => {
        if (!this.ready()) return;
        if (where === 'hand' && this.v.canSwap) this.select(i);
        else this.inspect(c);
      });
      el._key = key;
      made.push({ el, prev, where, i, target });
      return el;
    };
    this.houseCards.replaceChildren(...v.dealer.map((c, i) => card(c, 'house', i, this.houseCards)));
    this.playerCards.replaceChildren(...v.hand.map((c, i) => card(c, 'hand', i, this.playerCards)));
    if (v.sleeve) {
      this.holster.replaceChildren(card(v.sleeve, 'sleeve', 0, this.holster), h('b', v.swapped ? 'Used' : 'Sleeve'));
      this.holster.classList.toggle('spent', !!v.swapped);
      this.holster.classList.toggle('chosen', this.selected >= 0 && !this.danger);
      this.holster.setAttribute('aria-label', 'Sleeve, ' + cardName(v.sleeve, 'cheat'));
    } else this.holster.replaceChildren();
    this.houseTotal.textContent = 'Dealer  ' + val(v.dealerTotal, v.dealerSoft);
    this.playerTotal.textContent = 'You  ' + val(v.total, v.soft);
    for (const [box, n] of [[this.houseTotal, v.dealerTotal], [this.playerTotal, v.total]]) {
      box.classList.toggle('ctWarn', n > 21);
      box.classList.toggle('ctPerfect', n === 21);
    }
    this.layout();
    if (!move) return;
    const rate = set.playSpeed || 1;
    // Match centers, including the old sleeve's smaller canvas. The destination
    // card has already taken its final position in the fan.
    const path = (from, to) => {
      const dx = from.x - to.x + (from.width - to.width) / 2;
      const dy = from.y - to.y + (from.height - to.height) / 2;
      const scale = from.width / Math.max(1, to.width);
      return { dx, dy, scale, origin:'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')' };
    };
    for (const { el, prev, where, i, target } of made) {
      const pic = el.firstChild;
      if (where === 'house' && i === 1 && v.phase !== 'play' && old.has('back')) {
        // Reuse the actual anonymous back. No face exists until the public
        // result contains it, and no hidden-card ID goes into the DOM.
        const hidden = old.get('back'), back = hidden.pic;
        const { origin } = path(hidden.rect, el.getBoundingClientRect());
        back.classList.add('ctTurning');
        back.setAttribute('aria-hidden', 'true');
        el.append(back);
        const edge = angle => 'perspective(600px) translateY(-5%) rotateY(' + angle + 'deg)';
        const face = this.animate(pic, [{transform:edge(-90)}, {transform:'none'}], 170/rate, 140/rate);
        this.animate(back, [{transform:origin,opacity:1}, {transform:edge(90),opacity:1}], 140/rate);
        if (face) face.addEventListener('finish', () => back.remove(), {once:true});
        else back.remove();
      } else if (prev && (action !== 'next' || where === 'sleeve')) {
        const swap = prev.box !== target, q = el.getBoundingClientRect();
        const { dx, dy, scale, origin } = path(prev.rect, q);
        if (!swap && Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
        const from = {transform:origin};
        const to = {transform:'none'};
        if (swap) {
          const arc = where === 'sleeve' ? 1 : -1;
          this.animate(pic, [from, {
            transform:'translate(' + dx*.5 + 'px,' + (dy*.5 + q.height*.17*arc) + 'px) rotate(' + arc*9 + 'deg) scale(' + ((scale+1)*.56) + ')',
            offset:.42
          }, to], 360);
        } else this.animate(pic, [from, to], where === 'house' ? 210/rate : 180);
      } else if (action === 'next') {
        this.dealCard(pic, 2*i + (where === 'house' ? 1 : 0), rate);
      } else this.dealCard(pic, where === 'house' ? Math.min(12, 5 + 2*(i-2)) : 0, where === 'house' ? rate : 1);
    }
  }
  pump(action) {
    if (this.dead) return;
    this.lineup.cancel();
    this.stopMotion();
    this.t.drain();
    const prev = this.v, v = this.v = this.t.view();
    if (v.last?.steps?.length) {
      const faces = new Map(v.hand.map(c => [c.id, short(c)]));
      if (v.sleeve) faces.set(v.sleeve.id, short(v.sleeve));
      rememberScore(this.run, v.last, v.deal, faces);
    }
    if (!v.canSwap || this.selected >= v.hand.length) this.selected = -1;
    this.danger = v.canSwap && v.heat + v.cost >= v.maxHeat;
    this.meters(v);
    this.inventory();
    this.buttons(v);
    this.cards(v, action);
    if (action && prev && !set.calm) {
      const tempo = set.speed || 1, reveal = v.last ? 150/(set.playSpeed || 1) : 0;
      const pulse = [{transform:'scale(1)'}, {transform:'scale(1.17)'}, {transform:'scale(1)'}];
      if (prev.count !== v.count) this.animate(this.count.querySelector('strong'), pulse, 235, reveal);
      if (prev.heat !== v.heat) {
        this.animate(this.heat.querySelector('strong'), pulse, 250);
        const pips = this.heat.querySelectorAll('.ctPips i');
        for (let i = Math.min(v.heat, prev.heat); i < Math.max(v.heat, prev.heat); i++) {
          this.animate(pips[i], [{background:'#fff1b9'}, {background:v.heat > prev.heat ? '#f07d31' : '#ede0b832'}], 340, 45*i);
        }
      }
      if (v.last) {
        this.animate(this.hint, [{transform:'translateY(4px) scale(.955)'}, {transform:'none'}], 230/tempo, reveal);
        if (!this.classic) this.animate(this.stamp, [{transform:'scale(1.12) rotate(-3deg)'}, {transform:'none'}], 195/tempo, reveal);
      }
      if (v.last?.points) {
        decorateScore(this, this.hint, v.last, set, reveal);
        const used = new Set(v.last.steps.filter(s => s.by === 'joker').map(s => s.i));
        let delay = 0;
        for (const i of used) {
          const el = this.tray.children[i];
          if (!el) continue;
          setTimeout(() => {
            if (el.isConnected && this.v.deal === v.deal) el.querySelector('[data-actor]')?.respond();
          }, reveal + delay / tempo);
          this.animate(el, [{ transform:'none' }, { transform:'translateY(-4px) scale(1.06)', boxShadow:'0 0 10px #f8d783' },
            { transform:'none' }], 300 / tempo, reveal + delay / tempo);
          delay += 68;
        }
      }
    }
    if (prev && v.reshuffles > prev.reshuffles) toast('Shuffled the discards. The count starts fresh.', null, 1700);
  }
  buttons(v) {
    const done = v.phase === 'over';
    const control = (name, label, cls, sub, enabled = true) => {
      const el = btn(h('span', label, sub ? h('small', sub) : null), () => this.act(name), cls + ' ct-' + name);
      el.disabled = !enabled;
      return el;
    };
    this.hint.className = 'ctHint';
    this.hint.removeAttribute('aria-label');
    this.el.classList.toggle('ctResolved', v.phase !== 'play');
    if (v.phase !== 'play') {
      const a = v.last;
      const title = a ? outcome(a) : v.won ? 'Table won' : 'Table over';
      const paid = a?.points ? '  +' + num(a.points) + ' pts' : '';
      const gold = a?.gold ? ' · ' + signed(a.gold) + ' gold' : '';
      this.hint.replaceChildren(h('b', title, paid, a ? icon('info') : null),
        h('small', a?.points ? num(a.chips) + ' Base × ' + mul(a.mult) + ' Boost' + gold : a?.text || ''));
      if (a?.outcome === 'win' || v.won) this.hint.classList.add('ctWin');
      else if (a?.outcome !== 'push') this.hint.classList.add('ctCaution');
      this.actions.replaceChildren(done ? control('finish', this.classic ? 'Finish' : v.won ? 'Cash out' : 'End run', 'gold') :
        control('next', this.classic ? 'Deal again' : 'Next deal', 'gold'));
      return;
    }
    const i = this.selected, bust = v.total > 21;
    let title = '', sub = '';
    if (i >= 0) {
      const predicted = v.preview[i];
      title = this.danger ? 'Heat ' + v.heat + ' + ' + v.cost + ' reaches the limit' :
        short(v.hand[i]) + ' out · ' + short(v.sleeve) + ' in · Heat ' + v.heat + ' → ' + (v.heat + v.cost);
      sub = this.danger ? 'You’ll lose the deal and reset your heat.' : predicted > 21 ? 'That still busts. Pick another card.' : 'Tap here to inspect both cards.';
      if (!this.danger) this.hint.setAttribute('aria-label', 'Swap ' + cardName(v.hand[i], 'cheat') + ' for ' + cardName(v.sleeve, 'cheat') +
        '. Total ' + v.total + ' to ' + predicted + '. Heat ' + v.heat + ' to ' + (v.heat + v.cost) + '. ' + sub);
    } else if (bust) {
      title = v.bustLocked ? 'Over 21 · Too much heat' : 'Over 21';
      sub = v.bustLocked ? 'Fold with '+Math.max(0,v.heat-v.cool)+' heat. No reset after a bust.' :
        v.canSwap && !this.danger ? 'Save it with a swap or fold.' : 'Fold to give up this deal.';
    } else if (v.changedOpener && !v.natural && v.hand.length===2 && v.total===21) {
      title = 'Twenty-One';
      sub = 'The dealer can still draw. A Natural beats this hand.';
    } else if (v.swapped) {
      title = 'Sleeve used';
      sub = 'Your new sleeve card stays for the next deal.';
    } else if (this.danger) {
      title = 'The dealer is watching';
      sub = 'A swap costs you this deal.';
    } else if (v.canSwap) {
      title = this.picking ? 'Which card goes up your sleeve?' : v.total === 21 ? 'Twenty-one! Stand to play it.' : 'Tap a card in your hand to swap it.';
    } else title = v.total === 21 ? 'Twenty-one! Stand to play it.' : 'Beat the dealer without going over 21.';
    this.hint.classList.toggle('ctCaution', (i >= 0 ? v.preview[i] > 21 : bust) || this.danger);
    this.hint.classList.toggle('ctPreview', i >= 0);
    this.hint.replaceChildren(h('b', title), sub ? h('small', sub) : null);
    this.actions.replaceChildren(
      control('hit', 'Hit', 'green', null, v.canHit),
      control('stand', bust ? 'Fold' : 'Stand', bust ? 'red' : 'gold', null, v.canStand),
      !v.sleeve ? null : control('swap', 'Swap', this.danger ? 'red' : 'ctSwap', v.swapped ? 'Used' : v.bustLocked ? 'Too hot' : this.danger ? 'Caught' : '+' + v.cost + ' heat', v.canSwap)
    );
  }
  ready() { return !this.paused && !this.over && !this.dead && !document.querySelector('.over:not(.out)'); }
  select(i) {
    if (!this.ready() || !this.v.canSwap || !this.v.hand[i]) return;
    this.selected = this.selected === i ? -1 : i;
    this.picking = false;
    sfx('tick');
    this.pump();
  }
  sleeve() {
    if (!this.ready()) return;
    if (this.selected >= 0) this.act('swap');
    else this.sleeveInfo();
  }
  async act(action) {
    if (!this.ready()) return;
    const v = this.v;
    if (action === 'finish' && v.phase === 'over') {
      this.over = true;
      return this.app.settle();
    }
    if (action === 'swap') {
      if (!v.canSwap) return;
      if (this.selected < 0) {
        this.picking = !this.picking;
        this.buttons(v);
        if (this.picking) for (const card of this.playerCards.children) {
          this.animate(card.firstChild, [{transform:'none'}, {transform:'translateY(-6px)'}, {transform:'none'}], 260);
        }
        return;
      }
      if (this.danger) {
        const ok = await ask('Get caught?', 'This swap fills the heat meter. You will lose this deal and your heat will reset.', 'Lose this deal', 'Keep playing');
        if (!ok || !this.ready() || v !== this.v) return;
      }
    }
    if (!this.t[action](this.selected)) return;
    this.picking = false;
    this.selected = -1;
    this.app.saveRun(true);
    this.pump(action);
    if (this.v.phase === 'play') sfx(action === 'swap' ? 'swap' : 'deal');
    else {
      const result = this.v.last?.outcome;
      sfx(({ win:'combo', caught:'caught', push:'push', bust:'bust', loss:'stand' })[result] || 'reveal');
      if (result === 'caught') buzz(45);
    }
  }
  key(e) {
    if (!this.ready() || e.repeat || e.metaKey || e.altKey || e.ctrlKey) return;
    const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'p') return this.pause();
    if (k === 'c' && !this.classic) return this.countInfo();
    if (this.v.phase === 'play') {
      if (k >= '1' && k <= '9') this.select(+k - 1);
      if (k === 'h' && this.v.canHit) this.act('hit');
      if (k === 's' && this.v.canStand) this.act('stand');
      if (k === 'x') this.act('swap');
    } else if (k === 'enter' || k === ' ') { e.preventDefault(); this.act(this.v.phase === 'over' ? 'finish' : 'next'); }
  }
  inspect(c) { return detail({ game:this.game, kind:'card', card:c }); }
  rules() {
    const v = this.v;
    return info(this.dealerName.textContent, words(v.rule),
      words('Tap {Hit} for another card, or {Stand} to let the dealer play. The higher total wins. Go over 21 and you bust. Aces count as 1 or 11. Face cards count as 10.'),
      this.classic ? words('A tie is a push. Deal again to break it.') :
        words('Reach {' + num(v.bet) + '} points in {' + v.deals + ' deals}. A tie uses a deal. Tap the result to see the score.'),
      this.classic ? null : words('Tap {Count} to read the shoe. Tap {Heat} to learn about swaps.'),
      words('Keyboard controls include {H} to hit, {S} to stand and {Enter} for the next deal.' +
        (this.classic ? '' : ' Use {1 to 9} to pick a card, {X} to swap and {C} for the count.')));
  }
  countInfo() {
    const v = this.v;
    return info('Running count  ' + signed(v.count),
      words('Count cards when you see them for the first time, including your sleeve. A hidden card only counts when it turns over.'),
      h('div.ctKey', ['2 to 6', '7 to 9', '10, J, Q, K, A'].map((range, i) => h('div', h('b', ['+1', '0', '−1'][i]), range))),
      words('On a standard deck a {positive count} suggests more high cards remain. A negative count favors low cards. Special decks can change that balance.'),
      words('The shoe has {' + v.shoe + '} cards left. Shuffling resets the count. Swapping never counts the same card twice.'),
      words('Cowboys use the count at the moment you stand. The dealer’s reveal changes the count for the next deal.'),
      v.rankCount ? h('div', h('h3',this.game.jokers.ledger.name), words('This includes any hidden dealer card.'),
        h('div.ctLedger', RANK_SHORT.map((r, k) => !k && !v.rankCount[0] ? null : h('div', h('b', k ? r : 'Lead'), v.rankCount[k] ?? 0)))) : null);
  }
  sleeveInfo() {
    const v = this.v;
    return info('Up your sleeve',
      words('Tap one of your cards, check the new total, then tap {Swap}. Keep the card you take out for the next deal. You can swap once per deal, even after a bust.'),
      words('Each swap adds {' + v.cost + '} heat. At {' + v.maxHeat + '} you get caught, lose the deal and start cold. Playing without swapping cools you by {' + v.cool + '}.'),
      v.rules.cheatVersion>=366 ? words('After a bust, you can swap only below the inspection limit. Fold to cool normally. You can still choose to get caught before you bust.') : null,
      v.sleeve ? btn('Inspect ' + cardName(v.sleeve, 'cheat'), () => this.inspect(v.sleeve), 'small quiet') : null);
  }
  explain() {
    const v = this.v, a = v.last, i = this.selected;
    if (i >= 0) return info('Proposed swap',
      words(this.danger ? 'Your heat would reach the limit. You will lose the deal and keep your old sleeve card.' : 'Your total changes from {' + v.total + '} to {' + v.preview[i] + '}. Tap a card to see its bonuses.'),
      h('div.ctCompare', [v.hand[i], v.sleeve].map((c, k) =>
        h('button', { tap: () => this.inspect(c) }, picture('face', { ...c, game:'cheat' }, 104), k ? 'Coming in' : 'Going out'))));
    if (v.phase === 'play' || !a) return v.sleeve ? this.sleeveInfo() : this.rules();
    const steps = (a.steps || []).map(s => {
      const c = v.hand.find(x => x.id === s.card) || (v.sleeve?.id === s.card ? v.sleeve : null);
      const name = s.by === 'combo' ? this.game.combos[s.id]?.name : s.by === 'joker' ? this.game.jokers[s.id]?.name :
        s.by === 'amulet' ? this.game.amulets[s.id]?.name : c ? [short(c), MARKS[s.mark]?.name].filter(Boolean).join(' · ') : 'Bonus';
      const gain = [s.chips && '{+' + num(s.chips) + ' Base}', s.mult && '{+' + mul(s.mult) + ' Boost}',
        s.xchips && '{x' + mul(s.xchips) + ' Base}', s.xmult && '{x' + mul(s.xmult) + ' Boost}', s.gold && '{+' + s.gold + ' gold}', s.text].filter(Boolean).join(' ');
      return h('div.rrow', h('span', name || 'Bonus', gain ? h('small', rich(gain)) : null),
        s.run ? h('b', num(s.run[0]) + ' × ' + mul(s.run[1])) : null);
    });
    return info(outcome(a), words(a.text), this.classic ? null :
      words('Before the dealer revealed, the count was {' + signed(a.count) + '} and heat was {' + a.heat + '}.'),
      a.points ? h('h3', num(a.points) + ' points' + (a.gold ? ' and ' + a.gold + ' gold' : '')) : null,
      ...steps, !steps.length && a.combos?.length ? words(a.combos.map(c => c.name).join(', ')) : null);
  }
  pause() {
    if (!this.ready()) return;
    this.lineup.cancel();
    this.paused = true;
    this.app.pauseMenu(this);
  }
  resume() { if (!this.dead) { this.paused = false; this.pump(); } }
  destroy() {
    this.lineup.destroy();
    this.dead = true;
    this.stopMotion();
    this.offSize();
    removeEventListener('keydown', this.onKey);
    cancelAnimationFrame(this.score._r);
    cancelAnimationFrame(this.money._r);
    releaseCanvases(this.el);
    this.el.remove();
  }
}
