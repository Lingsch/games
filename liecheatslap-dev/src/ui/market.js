// Between tables: getting paid, the market, jars, and the end of a run.
import { h, tap, rich, num, set, sfx, music, wait, clamp, roll, pop, rand, safe, zoom } from './core.js';
import { picture, goodPicture, DPR } from './cards.js';
import { overlay, btn, detail, toast, ask, sheetHeading, closeButton, bigPortrait, RAR, cardName, cardText } from './sheets.js';
import { icon } from './icons.js';
import { MARKS } from '../core/marks.js';
import { badge } from '../art/marks.js';
import { Screen, markList, trialOf, comingUp, unlockName, thumb, head, Shelf, WHYNOT, cant, showDid, pickCards, showDeck, showCombos, deckFan, heartJar } from './menus.js';
import { drawHall } from '../art/hall.js';
import { Brush, mural, canvas, C, shade } from '../art/kit.js';
import { P } from '../art/props.js';
import { B } from '../art/beasts.js';

const vw = () => { const s = safe(); return (innerWidth - s.l - s.r) / zoom; }, vh = () => innerHeight / zoom;
let stallCache = {}; function stall(mode, W, H) { // striped awning over a dark back room
  const k = [mode, W, H].join(); if (stallCache.k !== k) { const px = Math.min(2, DPR), c = canvas(W * px, H * px), x = c.getContext('2d'); x.scale(px, px); const [a1, a2, bg] = mode === 'lie' ? ['#1f6f55', '#efe2c0', '#231c33'] : ['#b23a24', '#efe2c0', '#2a1d18']; x.fillStyle = bg; x.fillRect(0, 0, W, H);
    mural(x, W, H, px, 'stall' + mode, a => { for (let y = 60; y < H; y += 34) { a.r(-4, y, W + 8, 30, shade(bg, .06 + (y / 34 % 2) * .03), 1, shade(bg, -.4)); } const n = Math.max(7, Math.round(W / 54)), w = W / n; for (let i = 0; i < n; i++) { a.r(i * w, 0, w, 40, i % 2 ? a2 : a1, 1.2); a.s(`${i * w},40! ${i * w + w},40! ${i * w + w * .86},56 ${i * w + w / 2},61 ${i * w + w * .14},56`, i % 2 ? a2 : a1, 1.2); } for (const X of [W * .04, W * .96]) { a.r(X - 5, 40, 10, H, C.brick, 1.2); }   }, { wear: .22, grain: .7 }); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.05)'); g.addColorStop(.3, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, W, H); stallCache = { k, c }; }
  const s = stallCache.c, c = canvas(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); c.className = 'hall'; return c;
}
const LINE = { table: 'Won at the table', round: 'Table won', sweep: 'Clean sweep', empty: 'Out first', interest: 'Interest, 1 for every 5', cartouche: 'Gold cartouches', omen: 'Omen' };

export function cashOut(app, res) { // the lines come up one at a time
  const run = app.run, G = run.game; return overlay('cash', close => { const list = h('div.lines'), tot = h('b', '0'), go = btn(run.s.phase === 'won' ? 'Go on' : 'To the market', () => close(), 'gold wide'); (async () => { await wait(260); let t = 0; for (const l of [...(res.earned ? [{ why: 'table', amount: res.earned }] : []), ...res.lines]) { const amt = l.amount, row = h('div.ln', h('span', l.why === 'joker' ? G.jokers[l.id]?.name || 'Joker' : l.why === 'sweep' && G.id === 'lie' ? LINE.empty : LINE[l.why] || l.why), h('b', (amt < 0 ? '−' : '+') + Math.abs(amt), icon('ring'))); list.append(row); t += amt; roll(tot, t, 160); sfx('coin'); await wait(set.speed >= 4 ? 40 : 230 / set.speed); } showDid(run, (res.did || []).filter(d => d.type !== 'gold')); })(); return h('div.sheet', h('h2', { bet: 'Bet met', sweep: 'Clean sweep', empty: 'Out first' }[res.why] || 'Table won'), h('p.sub', `${num(res.score)} scored against a bet of ${num(res.bet)}.`), list, h('div.ln.sum', h('span', 'Gold now'), h('b', num(res.gold), icon('ring'))), h('div.acts', go)); }, { stay: true });
}

const fullRow = (run, g) => g.kind === 'joker' && g.finish !== 'ka' && run.jokerSpace() === 0;

// Tapping a candidate only highlights it. The final button confirms the exact net cost.
async function tradePicker(run, g, key) {
  const game = run.game;
  const pick = await overlay('trade', close => {
    const row = (j, i) => {
      const pic = h('div.gp', goodPicture(game, { kind: 'joker', id: j.id }, 50), j.finish ? h('i.fin.' + j.finish) : null);
      const text = h('div', h('h3', run.name('joker', j.id)),
        h('p', rich(run.text('joker', j.id, i))),
        j.finish ? h('p', rich(game.text('finish', j.finish))) : null);
      if (i == null) return h('div.traderow.incoming', pic, text);
      const q = run.tradeQuote(key, i);
      const el = h('button.traderow', { 'aria-pressed': 'false', tap: () => {
        for (const b of list.children) b.setAttribute('aria-pressed', b === el ? 'true' : 'false');
        chosen = i;
        confirm.classList.toggle('off', !q.ok);
        confirm.textContent = !q.ok ? 'Not enough gold' : q.net > 0 ? 'Swap for ' + q.net + ' gold' : q.net < 0 ? 'Swap and gain ' + -q.net + ' gold' : 'Swap for free';
      } }, pic, text, h('b.credit', '+' + q.credit, icon('ring')));
      return el;
    };
    let chosen;
    const list = h('div.tradelist');
    const confirm = btn('Choose a joker', () => close(chosen), 'gold off');
    run.s.jokers.forEach((j,i) => { if (j.finish !== 'ka') list.append(row(j,i)); });
    return h('div.sheet', h('h2', 'Trade for ' + run.name('joker', g.id)), row(g),
      h('p.sub', (g.price ? g.price + ' gold before the trade. ' : '') + 'Choose a joker to sell. The new one takes its place.'), list,
      h('div.acts.stick', confirm, btn('Cancel', () => close(), 'quiet')));
  });
  return pick == null ? null : run.trade(key, pick);
}

export class Market extends Screen {
  constructor(app) { super(app, 'market', app.run.s.game); this.build(); music('market', { mode: app.run.s.game }); if (app.run.s.phase === 'jar') setTimeout(() => this.jar(), 60); }
  resized() { this.build(); }
  build() {
    const { app } = this, run = app.run, G = run.game, s = run.s; if (s.phase === 'jar' && this.el.firstChild) return; const sh = run.shop(), W = Math.min(vw(), 860), flat = vw() > vh() * 1.15 && vh() < 540; this.shelf = new Shelf(app, run, { onChange: () => this.build() }); const won = sh.won.filter(x => !x.sold); const broad = vw() > vh() * 1.15 && !flat, shelfH = this.shelf.jw * 1.4 + 31; const oneRow = broad ? Math.min((vw() * .92 - 168) / (sh.goods.length + 2.64 + .72 * won.length), (vh() - 192 - 105 - shelfH) / 1.4, 132) : 0; const wide3 = oneRow >= 96 ? oneRow : broad ? clamp(Math.min((W - 110) / (sh.goods.length + 2.7) - 8, (vh() - 192 - (won.length ? 142 : 105) - shelfH) / (won.length ? 2.41 : 1.4)), 58, 132) : Math.min((W - 40) / Math.max(3, sh.goods.length) - 7, (vh() - 162 - 226 - this.shelf.jw * 1.4 - 31) / 2.66, 132), names = !won.length && !flat && wide3 >= 88 || oneRow >= 96; /* with nothing won from rivals there is room for bigger goods and their names */ const gw = names || broad ? wide3 : clamp(Math.min((W - 40) / Math.max(3.35, sh.goods.length + .3) - 7, vh() * .128), 58, 132), jw = gw * .88, top = this.body?.scrollTop || 0;
    const tile = (g, w, free) => { const swap = fullRow(run, g); const el = h('div.good' + (g.sold ? '.sold' : ''), { style: { width: w + 'px' } }); if (g.sold) { el.append(h('div.gone', { style: { height: w * 1.4 + 'px' } })); return el; } const pic = h('div.gp', { style: { height: w * 1.4 + 'px' } }, goodPicture(G, g, w), g.finish ? h('i.fin.' + g.finish) : null, g.gift ? h('i.gift', 'Omen') : null); tap(pic, () => { sfx('click'); this.look(g); }); el.append(pic); if (names) el.append(h('b.gn', g.name || (g.card ? cardName(g.card) : ''))); el.append(h('button.price' + (!swap && g.can === false ? '.off' : '') + (swap ? '.swap' : ''), { 'aria-label': `${swap ? 'Trade for' : 'Buy'} ${g.name || 'card'} for ${g.price} gold`, tap: () => this.buy(g, el) }, swap ? ['Swap', h('span.pr', icon('ring'), String(g.price))] : free || g.free || g.price === 0 ? 'Free' : [icon('ring'), String(g.price)])); return el; };
    this.el.classList.toggle('flat', flat); this.el.classList.toggle('broad', broad); this.goldEl = h('b', num(s.gold));
    const reroll = btn(['Reroll', h('span.pr', icon('ring'), String(sh.reroll))], () => { const r = run.reroll(); if (r.ok) { sfx('shuffle'); this.build(); app.saveRun(true); this.el.querySelector('.goods')?.animate([{ transform: 'translateY(-10px)', opacity: .3 }, { transform: 'none', opacity: 1 }], 200); } else { sfx('no'); toast(WHYNOT[r.why]); } }, 'a small'); reroll.classList.toggle('off', sh.canReroll === false);
    const count = s.cards.filter(c => c.mark).length;
    const summary = h('span', s.cards.length + ' cards · ' + count + ' marked');
    this.body = h('div.body', this.deckBar(sh), h('div.stall', h('div.sech', summary, reroll), h('div.goods', sh.goods.map(g => tile(g, gw)))), h('div.two', h('div.stall', h('div.sech', h('span', 'Jars')), h('div.goods', sh.jars.map(g => tile(g, jw)))), sh.amulet ? h('div.stall.am', h('div.sech', h('span', 'Amulet')), h('div.goods', tile(sh.amulet, jw))) : null), won.length ? h('div.stall', h('div.sech', h('span', won.some(x => x.free) ? 'You won these. One is free' : 'Won from rivals')), h('div.goods.won', won.map(g => tile(g, jw * .82, g.free)))) : null, this.shelf.el);
    this.el.replaceChildren(stall(s.game, innerWidth, innerHeight), head('The market', () => app.pauseMenu(null), h('div.purse', icon('ring'), this.goldEl), () => app.title()), this.body, h('footer.duo', btn('Deck', () => showDeck(run), 'quiet'), btn(s.game === 'lie' ? 'Moves' : 'Combos', () => showCombos(run), 'quiet'), btn('Next table', () => { run.leave(); app.saveRun(true); app.route(); }, 'gold'))); this.body.scrollTop = top;
  }
  // A separate counter keeps playing cards visible without taking any joker or item slots.
  deckBar(sh) {
    const { run } = this.app, ink = run.scribe(), cut = run.removal();
    if (!ink || !cut) return null;
    const left = sh.cards.filter(g => !g.sold), marks = left.filter(g => g.card.mark);
    const cost = n => h('span.pr', icon('ring'), String(n));
    return h('div.deckbar',
      btn(['Buy cards', h('small', marks.length ? marks.map(g => badge(g.card.mark, 24)) : left.length ? 'Plain card' : 'Sold out')],
        () => this.cardShop(), 'small gold cardstore'),
      btn(['Mark cards', h('small', ink.used ? 'Next gate' : [badge(ink.ids[0], 23), cost(ink.price)])],
        () => this.mark(), 'small scribe' + (ink.used ? ' quiet' : '')),
      btn(['Remove card', h('small', cut.used ? 'Next market' : cut.enough ? cost(cut.price) : '14 card min.')],
        () => this.remove(), 'small quiet trim'));
  }
  async cardShop() {
    const { run } = this.app, sh = run.shop();
    const choice = await overlay('cardshop', close => {
      const row = g => {
        const c = g.card, name = cardName(c), effect = MARKS[c.mark]?.name || 'Plain';
        const pic = h('button.gp', { 'aria-label': 'Inspect ' + name + ', ' + effect,
          tap: () => detail({ game: run.game, run, kind: 'card', card: c }) }, picture('face', c, 96));
        const buy = btn(g.sold ? 'Sold' : 'Buy for ' + g.price + ' gold', () => close(g), 'small gold' + (g.can ? '' : ' off'));
        buy.disabled = !g.can;
        return h('div.cardoffer', pic, h('div', h('h3', name), h('b', effect), h('p', rich(cardText(run.game, c))), buy));
      };
      const shared = run.s.game === 'lie' || run.s.rules.shared;
      return h('div.sheet', h('h2', 'Buy cards'), h('p', rich(`You have {${run.s.gold} gold}. Cards join ${shared ? 'the shared deck and can go to any player' : 'your deck'} at the next deal. Tap a card to enlarge it.`)),
        h('div.cardoffers', sh.cards.map(row)), h('div.acts', btn('Back to market', () => close(), 'quiet')));
    });
    if (choice && run === this.app.run) await this.buy(choice);
  }
  async remove() {
    const { app } = this, run = app.run, offer = run.removal();
    if (!offer) return;
    if (offer.used) return toast('You can remove another card at the next market.');
    if (!offer.enough) return toast('Keep at least 14 cards in your deck.');
    if (!run.canAfford(offer.price)) return toast(WHYNOT.gold);
    const ids = await pickCards(run, { name: 'Remove a card', removal: true, targets: { min: 1, max: 1 },
      text: `Once per market, spend {${offer.price} gold} to take one card out of the deck for this run. The price rises by 1 each time, up to 10 before discounts.` });
    if (!ids || app.run !== run) return;
    const card = run.s.cards.find(c => c.id === ids[0]);
    if (!card) return;
    const name = cardName(card);
    await detail({ game: run.game, run, kind: 'card', card, name: 'Remove ' + name + '?',
      actions: [{ label: 'Remove for ' + offer.price + ' gold', cls: 'red', fn: () => {
        if (app.run !== run) return;
        const r = run.trim(card.id);
        if (!r.ok) return toast(WHYNOT[r.why] || 'Could not remove that card.');
        app.saveRun(true); this.build(); sfx('sell');
        toast(`Removed {${name}}. ${run.s.cards.length} cards left.`, picture('face', card, 34));
      } }] });
  }
  async mark() {
    const { app } = this, run = app.run, offer = run.scribe();
    if (!offer) return;
    if (offer.used) return toast('The scribe returns at the next gate. You can still buy marked cards.');
    if (!run.s.cards.some(c => !c.mark)) return toast('Every card is already marked.');
    if (!run.canAfford(offer.price)) return toast(WHYNOT.gold);
    const id = await overlay('scribeview', close => h('div.sheet', h('h2', 'The scribe'),
      h('p', rich(`Once per gate, spend {${offer.price} gold} to mark up to two cards. Choose one mark for both.`)),
      markList(run.s.game, offer.ids, close), h('div.acts', btn('Cancel', () => close(), 'quiet'))));
    if (!id) return;
    const def = { ...MARKS[id], id, inscribe: true, targets: { min: 1, max: 2 } };
    const targets = await pickCards(run, def, ids => ids.every(k => run.s.cards.some(c => c.id === k && !c.mark)));
    if (!targets) return;
    const r = run.inscribe(id, targets);
    if (!r.ok) return toast(WHYNOT[r.why]);
    app.saveRun(true); sfx('power'); this.build();
    toast(`${targets.length === 1 ? 'One card' : 'Two cards'} marked with {${def.name}}`, badge(id, 32));
  }
  look(g) { const run = this.app.run, swap = fullRow(run,g); const buy = { label: swap ? 'Compare and swap' : g.free || g.price === 0 ? 'Take it' : `Buy for ${g.price}`, cls: !swap && g.can === false ? 'off' : 'gold', fn: () => this.buy(g) }; detail({ game: run.game, run, kind: g.kind, id: g.id, card: g.card, finish: g.finish, actions: [buy], lore: 1 }); }
  async buy(g, el) { const { app } = this, run = app.run, r = fullRow(run,g) ? await tradePicker(run, g, g.key) : run.buy(g.key); if (!r) return; if (!r.ok) { sfx('no'); toast(r.why === 'room' ? (g.kind === 'joker' ? 'No room for another joker. Sell one first.' : 'No room. Use or sell an item first.') : WHYNOT[r.why] || 'Not now.'); return; } sfx('buy'); app.saveRun(true); if (run.s.phase === 'jar') { roll(this.goldEl, run.s.gold, 200); this.jar(); return; } showDid(run, (r.did || []).filter(d => !['gold', 'jokerNew', 'item', 'cardNew', 'jar'].includes(d.type))); if (g.kind === 'card') toast(`{${cardName(g.card)}} joins your deck`, picture('face', g.card, 34)); this.build(); pop(this.goldEl, 1.3); }
  async jar() { await openJar(this.app); this.app.saveRun(true); if (this.app.run.s.phase === 'jar') return; if (this.app.run.s.phase !== 'shop') this.app.route(); else this.build(); }
}

export function openJar(app) { // also used when an omen opens one at the gate
  const run = app.run, G = run.game; sfx('jar'); return overlay('jarov', close => { const box = h('div.sheet.big.jarbox'); const draw = first => { const j = run.jar(); if (!j || run.s.phase !== 'jar') { close(); return; } const n = j.cards.length, w = clamp(Math.min((Math.min(vw(), 760) - 60) / Math.min(n, vw() < 520 ? 3 : 5) - 12, vh() * .2), 72, 140);
      const leave = async () => {
        const yes = await ask('Leave this jar?', 'You’ll lose the remaining picks. Anything you already took stays yours.', 'Leave jar', 'Keep choosing');
        if (yes && app.run === run && run.s.phase === 'jar') { run.skip(); close(); }
      };
      box.replaceChildren(sheetHeading(j.name, leave), h('p.sub', j.picks > 1 ? `Take ${j.picks}.` : 'Take one.'), h('div.jarcards', j.cards.map((c, i) => { const name = c.name || (c.card ? cardName(c.card) : run.name(c.kind, c.id)), def = c.id ? { god: G.gods, spell: G.spells, curse: G.curses, joker: G.jokers }[c.kind]?.[c.id] : null, text = c.text || (c.id ? run.text(c.kind, c.id) : c.card ? cardText(G, c.card) : ''); const el = h('div.jc' + (c.taken ? '.taken' : ''), { style: { width: w + 'px' } }, h('div.gp', { style: { height: w * 1.4 + 'px' } }, goodPicture(G, c, w), c.finish ? h('i.fin.' + c.finish) : null)); if (!c.taken) { tap(el.firstChild, () => { sfx('click'); detail({ game: G, run, kind: c.kind, id: c.id, card: c.card, finish: c.finish, actions: [{ label: fullRow(run,c) ? 'Compare and swap' : 'Take it', cls: 'gold', fn: () => take(i, c, def) }] }); }); el.append(h('b.jn', name), h('p.jt', rich(text)), btn(fullRow(run,c) ? 'Swap' : 'Take', () => take(i, c, def), 'gold small')); } if (first) el.animate([{ transform: 'translateY(60px) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 70, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }); return el; })), h('div.acts', btn(j.cards.some(c => c.taken) ? 'Leave the rest' : 'Take nothing', () => { run.skip(); sfx('click'); close(); }, 'quiet'))); };
      const take = async (i, c, def) => { let t = []; if (def?.targets && !def.table) { t = await pickCards(run, def, tt => run.check ? run.check(c.kind, c.id, tt) : true); if (!t) return; } const r = fullRow(run,c) ? await tradePicker(run, c, i) : run.take(i, t); if (!r) return; if (r.ok) app.saveRun(true); if (!r.ok) { sfx('no'); toast(r.why === 'room' && !def?.targets && c.kind !== 'spell' && c.kind !== 'curse' ? 'No room for that. Sell something first.' : cant(c.id, r.why)); return; } sfx('power'); showDid(run, (r.did || []).filter(d => !['jokerNew', 'item'].includes(d.type) || c.kind === 'spell' || c.kind === 'curse')); draw(false); }; draw(true); return box; }, { stay: true });
}

function weighing(w) { const c = canvas(w * DPR, w * .86 * DPR), x = c.getContext('2d'); x.scale(w * DPR / 100, w * DPR / 100); const a = new Brush(x, 1.5); a.at(50, 46, .84, 0, b => P.scales(b, { l: q => P.heartjar(q), r: q => P.feather(q) })); c.style.width = w + 'px'; c.style.height = w * .86 + 'px'; return c; }
export class End extends Screen {
  constructor(app, res, news) { super(app, 'end', app.run.s.game); this.res = res; this.news = news || []; this.build(); music(res.won ? 'win' : 'lost', { mode: app.run.s.game }); }
  resized() { this.build(); }
  build() {
    const { app, res } = this, run = app.run, s = run.s, G = run.game, st = s.stats || {}, W = vw(), H = vh(), won = s.phase === 'won'; const c = canvas(innerWidth * 1.5, innerHeight * 1.5); c.getContext('2d').drawImage(drawHall(innerWidth, innerHeight, 1.5, s.game, { noTable: 1 }), 0, 0); c.className = 'hall' + (won ? '' : ' dim');
    const killer = !won && (this.by ||= (app.lastSeats || []).filter(x => !x.out || s.game === 'lie').sort((a, b) => b.score - a.score || (s.game === 'lie' ? (a.cards ?? 99) - (b.cards ?? 99) : b.cards - a.cards))[0]?.id); const favorite = Object.entries(st.combos || {}).sort((a, b) => b[1] - a[1])[0], best = Object.entries(st.best || {}).sort((a, b) => b[1] - a[1])[0]; const row = (a, b) => b == null ? null : h('div.rrow', h('span', a), h('b', b)); const classic = s.mode === 'classic', WHY = { cards: 'You ran out of cards.', race: 'A rival reached the bet first.', slaps: 'You ran out of slaps.', piles: 'The table closed before you met the bet.', time: 'The night ran out.', out: 'A rival emptied their hand first.', rival: 'A rival emptied their hand first.' };
    this.el.replaceChildren(c, h('div.veil'), closeButton(() => app.title(), 'Close results'), h('div.body.endb', h('h1.endt', won ? (classic ? 'You win' : 'The scales balance') : classic ? 'You lose' : 'Your heart is too heavy'), h('p.endp', won ? (classic ? 'Every card is yours.' : trialOf(s) ? `${trialOf(s).name} is beaten.` : 'You walk out past the eighth gate, and nobody at the table can say how.') : `${WHY[res.why] || 'The table beat you.'}${classic ? '' : ` Gate ${s.gate}, ${['first table', 'second table', 'gatekeeper'][s.round] || 'table'}.`}`), killer ? h('div.killer', bigPortrait(killer, clamp(Math.min(W * .36, H * .2), 96, 190), { mouth: 'smile', eye: .8 })) : won && !classic ? h('div.killer', weighing(clamp(Math.min(W * .56, H * .26), 130, 260))) : null,
      classic ? null : h('div.sheet.plain', row('Deck', G.decks[s.deck].name), row('Heart', G.hearts[s.heart - 1].name), row('Rounds won', num(st.rounds || 0)), best ? row('Best score', num(best[1])) : null, favorite ? row(s.game === 'lie' ? 'Favorite move' : 'Favorite combo', G.combos[favorite[0]]?.name) : null, row('Seed', s.seed)), s.jokers.length ? h('div.endj', s.jokers.map(j => { const w = clamp(W * .14, 48, 80), el = h('div.jk.st', { style: { width: w + 'px', height: w * 1.4 + 'px' } }, goodPicture(G, { kind: 'joker', id: j.id }, w), j.finish ? h('i.fin.' + j.finish) : null); tap(el, () => detail({ game: G, kind: 'joker', id: j.id, finish: j.finish })); return el; })) : null,
      this.news.length ? h('div.sheet.plain.news', h('h2', 'Unlocked'), h('div.nw', this.news.map(n => h('div', n.kind === 'decks' ? deckFan(app, n.id, 40) : n.kind === 'jokers' ? h('div', { style: { width: '54px' } }, goodPicture(G, { kind: 'joker', id: n.id }, 54)) : n.kind === 'backs' ? h('div', { style: { width: '54px' } }, picture('back', { id: n.id }, 54)) : n.kind === 'boards' ? h('div', { style: { width: '84px' } }, thumb(n.id, 84)) : h('div', icon('star')), h('span', unlockName(n)))))) : null, (s.mode || 'run') === 'run' ? (() => { const u = comingUp(app, s.game); return u.length ? h('div.sheet.plain.news', h('h2', 'Coming up'), ...u) : null; })() : null),
      h('footer.duo', won && !classic ? btn('Keep going', () => { run.endless(); app.saveRun(true); app.route(); }, 'a') : null, btn('Title', () => app.title(), 'quiet'), btn(classic ? 'Again' : 'New run', () => classic ? app.classic() : app.again(), 'gold')));
  }
}
