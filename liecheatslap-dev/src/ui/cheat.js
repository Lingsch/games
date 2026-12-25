import { rememberScore } from './recap-data.js';
import { scoreTap } from './recap.js';
// Turn-based table. All player decisions wait for input. Only the public
// snapshot is drawn, so even a suspended hand keeps the hole card secret.
import { h, num, mul, rich, tap, onSize, set, sfx, clamp, buzz, roll, pop } from './core.js';
import { picture, goodPicture } from './cards.js';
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
    this.tray = h('div.ctTray');
    this.houseCards = h('div.ctCards');
    this.playerCards = h('div.ctCards');
    this.houseTotal = h('div.ctTotal');
    this.playerTotal = h('div.ctTotal');
    this.count = h('button.ctMeter.ctCount', { tap: () => this.countInfo() });
    this.heat = h('button.ctMeter.ctHeat', { tap: () => this.sleeveInfo() });
    this.holster = h('button.ctHolster', { tap: () => this.sleeve() });
    this.hint = h('button.ctHint', { tap: () => this.explain(), 'aria-live':'polite' });
    this.actions = h('div.ctActions');
    this.el.append(this.board, h('div.ctGrid',
      this.hud, dealer, this.tray,
      h('div.ctHouse', this.houseCards, this.houseTotal),
      h('div.ctMeters', this.count, this.logo, this.heat),
      h('div.ctMine', h('div.ctHand', this.playerCards, this.playerTotal), this.holster),
      this.hint, this.actions));
    this.offSize = onSize(() => this.layout(), 50);
    this.onKey = e => this.key(e);
    addEventListener('keydown', this.onKey);
    this.pump();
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
    const w = Math.max(12, Math.min((box.clientHeight - 15) / 1.56, box.clientWidth / (1.12 + (n - 1) * .28)));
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
  inventory() {
    const { jokers, items } = this.run.s;
    const sig = JSON.stringify([jokers.map(j => [j.id, j.finish]), items.map(it => it.id)]);
    if (this.goodsKey === sig) return;
    this.goodsKey = sig;
    const goods = [...jokers.map((j, i) => ({ ...j, i, kind: 'joker' })), ...items.map((it, i) => ({ ...it, i }))];
    this.tray.style.setProperty('--n', Math.max(1, goods.length));
    this.tray.replaceChildren(...goods.map(g => h('button.ctGood' + (g.kind !== 'joker' && !g.i ? '.ctItem' : ''), {
      tap: () => this.showGood(g),
      'aria-label': this.game[g.kind + 's'][g.id]?.name || g.id
    }, goodPicture(this.game, g, 66), g.finish ? h('i.fin.' + g.finish) : null)));
  }
  buildJokers() { this.inventory(); }
  buildItems() { this.inventory(); }
  showGood(g) {
    if (!this.ready()) return;
    if (g.kind === 'joker') return detail({ game: this.game, run: this.run, kind: 'joker', i: g.i });
    const use = g.kind === 'god' && this.v.phase !== 'over' ? () => {
      const r = this.run.useItem(g.i);
      if (!r.ok) return toast('Save that one for the market.');
      sfx('power');
      for (const e of r.did || []) if (e.type === 'combo') toast(this.game.combos[e.id].name + ' is now level ' + e.level);
      this.app.saveRun(true);
      this.pump();
    } : null;
    return detail({ game: this.game, run: this.run, kind: g.kind, id: g.id, use });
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
    this.count.setAttribute('aria-label', 'Count ' + signed(v.count) + ', ' + v.shoe + ' left' + (v.rankCount ? '. Open Pocket Ledger' : ''));
    this.heat.classList.toggle('ctWarn', this.danger);
    this.heat.replaceChildren(h('div', h('span', 'Heat'), h('strong', v.heat + '/' + v.maxHeat)),
      h('div.ctPips', Array.from({ length:v.maxHeat }, (_, i) =>
        h('i' + (i < v.heat ? '.filled' : this.selected >= 0 && i < v.heat + v.cost ? '.due' : '')))));
  }
  cards(v, action) {
    // Reuse canvases across moves. The anonymous back has no associated id.
    const old = new Map();
    for (const el of this.el.querySelectorAll('.ctPaper')) {
      old.set(el._key, { rect:el.getBoundingClientRect(), pic:el.firstElementChild, box:el.parentElement });
    }
    const made = [];
    const card = (c, where, i, target) => {
      const key = [c?.id, c?.rank, c?.suit, c?.mark, c?.up, c?.seal, set.four].join('|');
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
      this.holster.classList.toggle('chosen', this.selected >= 0);
      this.holster.setAttribute('aria-label', 'Sleeve, ' + cardName(v.sleeve, 'cheat'));
    } else this.holster.replaceChildren();
    this.houseTotal.textContent = 'Dealer  ' + val(v.dealerTotal, v.dealerSoft);
    this.playerTotal.textContent = 'You  ' + val(v.total, v.soft);
    for (const [box, n] of [[this.houseTotal, v.dealerTotal], [this.playerTotal, v.total]]) {
      box.classList.toggle('ctWarn', n > 21);
      box.classList.toggle('ctPerfect', n === 21);
    }
    this.layout();
    if (!action || set.calm) return;
    for (const {el, prev, where, i, target} of made) {
      if (prev && prev.box === target) continue;
      const q = el.getBoundingClientRect();
      const swap = prev && prev.box !== target && action === 'swap';
      const start = swap ? 'translate(' + (prev.rect.x - q.x) + 'px,' + (prev.rect.y - q.y) + 'px) rotate(10deg)' :
        where === 'house' && i === 1 && action !== 'next' ? 'scaleX(.04)' : 'translate(26px,-22px) rotate(12deg)';
      const speed = where === 'house' ? set.playSpeed || 1 : 1;
      el.firstChild.animate([{ transform:start, opacity:swap ? 1 : .1 }, { transform:'none', opacity:1 }],
        { duration:(swap ? 310 : 200) / speed, easing:'ease-out', fill:'backwards', delay:swap ? 0 : i * 36 / speed });
    }
  }
  pump(action) {
    if (this.dead) return;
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
    if (action && prev) {
      if (prev.count !== v.count) pop(this.count.querySelector('strong'), 1.36);
      if (prev.heat !== v.heat) pop(this.heat.querySelector('strong'), 1.25);
      if (v.last?.points && !set.calm) {
        pop(this.hint, 1.12, 260);
        const used = new Set(v.last.steps.filter(s => s.by === 'joker').map(s => s.i));
        let delay = 0;
        for (const i of used) {
          const el = this.tray.children[i];
          if (!el) continue;
          el.animate([{ transform:'none' }, { transform:'translateY(-4px) scale(1.06)', boxShadow:'0 0 10px #f8d783' },
            { transform:'none' }], { duration:300 / set.speed, delay:delay / set.speed });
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
    this.el.classList.toggle('ctResolved', v.phase !== 'play');
    if (v.phase !== 'play') {
      const a = v.last;
      const title = a ? outcome(a) : v.won ? 'Table won' : 'Table over';
      this.hint.replaceChildren(h('b', title, a?.points ? '   +' + num(a.points) : '', a ? icon('info') : null),
        h('small', a?.points ? num(a.chips) + ' chips × ' + mul(a.mult) + ' mult' : a?.text || ''));
      if (a?.points || v.won) this.hint.classList.add('ctWin');
      this.actions.replaceChildren(done ? control('finish', this.classic ? 'Finish' : v.won ? 'Cash out' : 'End run', 'gold') :
        control('next', this.classic ? 'Deal again' : 'Next deal', 'gold'));
      return;
    }
    const i = this.selected, bust = v.total > 21;
    let title = '', sub = '';
    if (i >= 0) {
      const predicted = v.preview[i];
      title = this.danger ? 'Heat ' + v.heat + ' + ' + v.cost + ' reaches the limit' : short(v.hand[i]) + '  ↔  ' + short(v.sleeve) + '     ·     ' + v.total + ' → ' + predicted;
      sub = this.danger ? 'Caught! You’ll lose this deal.' : predicted > 21 ? 'That still busts. Pick another card.' : 'Tap here to inspect both cards.';
    } else if (bust) {
      title = 'Over 21';
      sub = v.canSwap && !this.danger ? 'Save it with a swap or fold.' : 'Fold to give up this deal.';
    } else if (v.swapped) {
      title = 'Sleeve used';
      sub = 'Your new sleeve card stays for the next deal.';
    } else if (this.danger) {
      title = 'The dealer is watching';
      sub = 'A swap costs you this deal.';
    } else if (v.canSwap) {
      title = this.picking ? 'Which card goes up your sleeve?' : v.total === 21 ? 'Twenty-one! Stand to play it.' : 'Tap a card in your hand to swap it.';
    } else title = v.total === 21 ? 'Twenty-one! Stand to play it.' : 'Beat the dealer without going over 21.';
    this.hint.classList.toggle('ctCaution', bust || this.danger);
    this.hint.replaceChildren(h('b', title), sub ? h('small', sub) : null);
    this.actions.replaceChildren(
      control('hit', 'Hit', 'green', null, v.canHit),
      control('stand', bust ? 'Fold' : 'Stand', bust ? 'red' : 'gold', null, v.canStand),
      !v.sleeve ? null : control('swap', 'Swap', this.danger ? 'red' : 'ctSwap', v.swapped ? 'Used' : this.danger ? 'Caught' : '+' + v.cost + ' heat', v.canSwap)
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
        if (this.picking && !set.calm) this.playerCards.animate([{ transform:'translateY(0)' }, { transform:'translateY(-7px)' }, { transform:'none' }], 330);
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
    if (this.v.phase === 'play') sfx(action === 'swap' ? 'steal' : 'deal');
    else if (this.v.last?.outcome === 'win') sfx('combo');
    else { sfx('reveal'); if (this.v.last?.outcome === 'caught') buzz(45); }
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
      words('Jokers use the count at the moment you stand. The dealer’s reveal changes the count for the next deal.'),
      v.rankCount ? h('div', h('h3','Pocket Ledger'), words('This includes any hidden dealer card.'),
        h('div.ctLedger', RANK_SHORT.map((r, k) => !k && !v.rankCount[0] ? null : h('div', h('b', k ? r : 'Lead'), v.rankCount[k] ?? 0)))) : null);
  }
  sleeveInfo() {
    const v = this.v;
    return info('Up your sleeve',
      words('Tap one of your cards, check the new total, then tap {Swap}. Keep the card you take out for the next deal. You can swap once per deal, even after a bust.'),
      words('Each swap adds {' + v.cost + '} heat. At {' + v.maxHeat + '} you get caught, lose the deal and start cold. Playing without swapping cools you by {' + v.cool + '}.'),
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
      const gain = [s.chips && '{+' + num(s.chips) + ' chips}', s.mult && '{+' + mul(s.mult) + ' mult}',
        s.xchips && '{x' + mul(s.xchips) + ' chips}', s.xmult && '{x' + mul(s.xmult) + ' mult}', s.gold && '{+' + s.gold + ' gold}', s.text].filter(Boolean).join(' ');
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
    this.paused = true;
    this.app.pauseMenu(this);
  }
  resume() { if (!this.dead) { this.paused = false; this.pump(); } }
  destroy() {
    this.dead = true;
    this.offSize();
    removeEventListener('keydown', this.onKey);
    cancelAnimationFrame(this.score._r);
    cancelAnimationFrame(this.money._r);
    this.board.width = this.board.height = 0;
    this.el.remove();
  }
}
