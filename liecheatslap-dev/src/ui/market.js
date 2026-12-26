import { reviewRun } from './runbook.js';
import { marketOutlook } from './outlook.js';
import { recapButton, tableResult } from './recap.js';
import { tableName } from './recap-data.js';
import { farmVictory } from '../art/farm.js';
// Between tables: getting paid, the market, jars, and the end of a run.
import { h, tap, rich, num, set, sfx, music, wait, clamp, roll, pop, safe, zoom } from './core.js';
import { picture, goodPicture, DPR } from './cards.js';
import { overlay, btn, detail, toast, ask, sheetHeading, closeButton, bigPortrait, characterTag, cardName, cardText } from './sheets.js';
import { icon } from './icons.js';
import { MARKS } from '../core/marks.js';
import { badge } from '../art/marks.js';
import { Screen, trialOf, comingUp, unlockName, thumb, head, Shelf, WHYNOT, cant, showDid, pickCards, showDeck, showCombos, deckFan, skin } from './menus.js';
import { drawHall } from '../art/hall.js';
import { Brush, canvas } from '../art/kit.js';
import { P } from '../art/props.js';


const vw = () => { const s = safe(); return (innerWidth - s.l - s.r) / zoom; }, vh = () => innerHeight / zoom;
import { keeperScene } from '../art/keepers.js';

// A service is the same saved offer as in earlier runs. The receipt and
// description come from the actual offer, even when resuming mid-order.
const STORES = {
  lie: ['Mabel’s', 'Farm Stand'],
  cheat: ['The Brass', 'Spur'],
  slap: ['The Ibis', 'Quill'],
};
function serviceName(G, d) {
  const move = G.id === 'slap' ? 'combo' : 'move';
  return ({
    joker: 'Recruit a ' + G.cast.one, god: d.picks === 2 ? 'Raise two ' + move + 's' : 'Raise a ' + move,
    card: d.picks === 2 ? 'Add two cards' : 'Add a card',
    mark: d.picks === 2 ? 'Mark two cards' : 'Mark a card',
    spell: d.picks === 2 ? 'Cast two spells' : 'Cast a spell', curse: 'Take a curse',
  })[d.holds];
}
function illustration(G, g) {
  return h('span.engraving' + (g.card ? '.playing' : '') + (g.kind === 'jar' ? '.insignia' : ''),
    goodPicture(G, g, 94), g.finish ? h('i.fin.' + g.finish) : null);
}
const money = n => h('span.tender', icon('ring'), num(n));
const caption = (G, g) => g.card ? cardName(g.card, G.id) : g.name;
function description(G, g) {
  const info = g.card ? cardText(G, g.card) : g.text;
  const mark = g.card?.mark && MARKS[g.card.mark].name;
  return h('span.explain', mark ? h('strong.markname', mark + ' · ') : null, rich(info || ''));
}
function entry(G, g, title, info, inspect, action, sold) {
  const j = g.kind === 'joker' && G.jokers[g.id];
  const rarity = j && characterTag(G, j);
  const flags = [g.gift && 'Omen', g.tablesLeft && '3-table rental', rarity, g.finish && G.finishes?.[g.finish]?.name].filter(Boolean);
  const copy = h('span.entrycopy', h('span.entryname', title),
    flags.length ? h('span.imprint', flags.join(' · ')) : null, info);
  return h('div.billrow' + (sold ? '.settled' : ''),
    h('button.inspect', { disabled: !!sold, 'aria-label': 'Inspect ' + title, tap: () => { sfx('click'); inspect(); } },
      illustration(G, g), copy), sold ? h('span.stamp', sold) : action);
}
function storefront(G, s, wide) {
  const [name, place] = STORES[G.id], size = wide ? 222 : Math.min(168, Math.round(vw() * .44));
  const sign = h('div.shopname', h('span', name), h('b', place),
    h('small', s.cards.length + ' cards  ·  ' + s.cards.filter(c => c.mark).length + ' marked'));
  return h('div.storefront', sign, keeperScene(G.id, size, Math.round(size * .665), Math.min(2, DPR)));
}

const LINE = { table: 'Won at the table', round: 'Table won', sweep: 'Clean sweep', empty: 'Out first', interest: 'Interest, 1 for every 5', cartouche: 'Gold cartouches', omen: 'Omen' };

export function cashOut(app, res) { // the lines come up one at a time
  const run = app.run, G = run.game; return overlay('cash', close => { const list = h('div.lines', (res.did||[]).filter(d=>d.type==='expired').map(d=>h('p.sub', G.jokers[d.id].name+' rental ended.'))), tot = h('b', '0'), go = btn(run.s.phase === 'won' ? 'Go on' : 'To the market', () => close(), 'gold wide'); (async () => { await wait(260); let t = 0; for (const l of [...(res.earned ? [{ why: 'table', amount: res.earned }] : []), ...res.lines]) { const amt = l.amount, row = h('div.ln', h('span', l.why === 'joker' ? G.jokers[l.id]?.name || G.cast.one : l.why === 'sweep' && G.id === 'lie' ? LINE.empty : l.why === 'cartouche' && G.id === 'cheat' ? 'Gold brands' : l.why === 'cartouche' && G.id === 'lie' ? 'Gold ribbons' : LINE[l.why] || l.why), h('b', (amt < 0 ? '−' : '+') + Math.abs(amt), icon('ring'))); list.append(row); t += amt; roll(tot, t, 160); sfx('coin'); await wait(set.speed >= 4 ? 40 : 230 / set.speed); } showDid(run, (res.did || []).filter(d => d.type !== 'gold')); })(); return h('div.sheet', h('h2', { bet: 'Bet met', sweep: 'Clean sweep', empty: 'Out first' }[res.why] || 'Table won'), h('p.sub', (res.killMult ? num(res.score/res.killMult)+' × '+res.killMult+' = ' : '') + `${num(res.score)} scored against a bet of ${num(res.bet)}.`), list, h('div.ln.sum', h('span', 'Gold now'), h('b', num(res.gold), icon('ring'))), h('div.acts', recapButton(run), go)); }, { stay: true });
}

const fullRow = (run, g) => g.kind === 'joker' && g.finish !== 'ka' && run.jokerSpace() === 0;
const itemsFull = (run, g) => ['god', 'spell', 'curse'].includes(g.kind) && run.itemSpace() <= 0;

// A trade gets its own quote after the player chooses a joker to sell.
function purchaseHint(run, g) {
  if (fullRow(run, g)) return '';
  if (itemsFull(run, g)) return 'Use or sell an item first';
  if (!run.fitsBundle(g)) return 'Too few unmarked cards';
  if (!run.canAfford(g.price)) return `Need ${g.price - run.s.gold - run.val('debt', 0)} more gold`;
  return '';
}

// Tapping a candidate only highlights it. The final button confirms the exact net cost.
async function tradePicker(run, g, key) {
  const game = run.game;
  const pick = await overlay('trade', close => {
    const row = (j, i) => {
      const pic = h('div.gp', goodPicture(game, { kind: 'joker', id: j.id }, 50), j.finish ? h('i.fin.' + j.finish) : null);
      const text = h('div', h('h3', run.name('joker', j.id) + (j===g && g.tablesLeft ? ' · 3-table rental' : '')),
        h('p', rich(run.text('joker', j.id, i))),
        j.finish ? h('p', rich(game.text('finish', j.finish))) : null);
      if (i == null) return h('div.traderow.incoming', pic, text);
      const q = run.tradeQuote(key, i);
      const el = h('button.traderow', { 'aria-pressed': 'false', tap: () => {
        for (const b of list.children) b.setAttribute('aria-pressed', b === el ? 'true' : 'false');
        chosen = i;
        confirm.classList.toggle('off', !q.ok);
        confirm.disabled = !q.ok;
        if (!q.ok) {
          confirm.textContent = q.why === 'room' ? 'No room after swap' : 'Not enough gold';
          return;
        }
        const cost = q.net > 0 ? 'Swap for ' + q.net + ' gold' : q.net < 0 ? 'Swap and gain ' + -q.net + ' gold' : 'Swap for free';
        confirm.replaceChildren(cost, h('small', 'Trade in ' + run.name('joker', j.id)));
      } }, pic, text, q.credit == null ? null : h('b.credit', '+' + q.credit, icon('ring')));
      return el;
    };
    let chosen;
    const list = h('div.tradelist');
    const confirm = btn('Choose a ' + game.cast.one, () => close(chosen), 'gold two off');
    confirm.disabled = true;
    run.s.jokers.forEach((j,i) => { if (j.finish !== 'ka') list.append(row(j,i)); });
    return h('div.sheet', h('h2', 'Trade for ' + run.name('joker', g.id)), row(g),
      h('p.sub', (g.price ? g.price + ' gold before the trade. ' : '') + 'Choose a ' + game.cast.one + ' to sell. Your recruit takes that spot.'), list,
      h('div.acts.stick', confirm, btn('Cancel', () => close(), 'quiet')));
  });
  return pick == null ? null : run.trade(key, pick);
}

export class Market extends Screen {
  constructor(app) { super(app, 'market', app.run.s.game); this.build(); music('market', { mode: app.run.s.game }); if (app.run.s.phase === 'jar') setTimeout(() => { if (!this.dead && app.screen===this && app.run?.s.phase==='jar') this.jar(); }, 60); }
  resized() { this.build(); }
  build() {
    const { app } = this, run = app.run, G = run.game, s = run.s;
    if (s.phase === 'jar' && this.el.firstChild) return;
    const sh = run.shop(), top = this.body?.scrollTop || 0, wide = vw() >= 715;
    const won = sh.won.filter(x => !x.sold);
    this.el.classList.toggle('spread', wide);
    // A copy ability moving next to a lender, discount or extra deal can
    // change the quoted price or preview. Update only those controls.
    const quotes = [];
    const onMove = limitChanged => {
      if (limitChanged) this.el.querySelector('.next-bet')?.replaceWith(marketOutlook(run));
      if (!s.jokers.some(j => G.jokerLogic[j.id].copies)) return;
      const cost = run.rerollPrice();
      refresh.disabled = !run.canAfford(cost);
      refresh.setAttribute('aria-label', 'Refresh stock for ' + cost + ' gold');
      if (cost !== sh.reroll) {
        sh.reroll = cost;
        refresh.querySelector('.tender').replaceWith(money(cost));
      }
      for (const update of quotes) update();
    };
    this.shelf = new Shelf(app, run, { w: Math.min(vw() - 20, 775), onChange: () => this.build(), onMove });
    this.goldEl = h('b', num(s.gold));
    const offer = g => {
      const d = g.kind === 'jar' && G.jars[g.id], swap = fullRow(run, g);
      const name = d ? serviceName(G, d) : caption(G, g), hint = purchaseHint(run, g);
      const cost = g.price ? money(g.price) : 'Free';
      const price = h('button.till' + (swap ? '.tradein' : ''), {
        'aria-label': (swap ? 'Trade for ' : d ? 'Order ' : 'Buy ') + name + ' for ' + g.price + ' gold' + (hint ? '. ' + hint : ''),
        tap: () => this.buy(g), disabled: !swap && (!g.can || !!hint),
      }, h('small', swap ? 'Swap' : itemsFull(run, g) ? 'Full' : d ? 'Order' : !g.price ? 'Take' : 'Buy'), cost);
      if (!g.sold && !swap) quotes.push(() => {
        const next = purchaseHint(run, g);
        g.can = run.canAfford(g.price) && run.fitsBundle(g);
        price.disabled = !g.can || !!next;
        price.setAttribute('aria-label', (d ? 'Order ' : 'Buy ') + name + ' for ' + g.price + ' gold' + (next ? '. ' + next : ''));
      });
      if (d?.holds === 'mark' && !run.fitsBundle(g)) price.textContent = 'No room';
      const note = d ? h('span.explain', 'Choose ', h('b', d.picks + ' of ' + d.size), ' · ', d.label) : description(G, g);
      const row = entry(G, g, name, note, () => this.look(g), price, g.sold && (d ? 'Done' : 'Sold'));
      if (d) row.dataset.service = d.holds;
      return row;
    };
    const refresh = h('button.refresh', { disabled: !sh.canReroll, 'aria-label': 'Refresh stock for ' + sh.reroll + ' gold', tap: () => {
      const r = run.reroll();
      if (!r.ok) return toast(WHYNOT[r.why]);
      sfx('shuffle'); this.build(); app.saveRun(true);
      if (!set.calm) this.el.querySelector('.inventory')?.animate([{ opacity: .2 }, { opacity: 1 }], 210);
    } }, icon('reroll'), 'Refresh', money(sh.reroll));
    const line = (label, right) => h('div.chapter', h('h2', label), h('i'), right);
    const stock = h('section', line('Today’s stock', refresh), h('div.inventory', sh.goods.map(offer)),
      won.length ? [line('Thief', sh.won.some(g => g.free) ? 'Keep one free' : 'Recovered goods'), ...won.map(offer)] : null);
    const services = h('section', line('Services', 'Choose after paying'), sh.jars.map(offer),
      sh.amulet ? [line('Gate amulet'), offer(sh.amulet)] : null);
    this.body = h('div.body', h('div.store', storefront(G, s, wide), marketOutlook(run), h('div.ledger', stock, services)), this.shelf.el);
    this.el.replaceChildren(
      head('Market · Gate ' + s.gate, () => app.pauseMenu(null), h('div.purse', icon('ring'), this.goldEl), () => app.title()), this.body,
      h('footer.duo', btn('Deck', () => showDeck(run), 'quiet'),
        btn(s.game !== 'slap' ? 'Moves' : 'Combos', () => showCombos(run), 'quiet'),
        btn('Next table', () => { run.leave(); app.saveRun(true); app.route(); }, 'gold')));
    this.body.scrollTop = top;
  }
  look(g) {
    const run = this.app.run, swap = fullRow(run, g), G = run.game, hint = purchaseHint(run, g);
    if (g.kind === 'jar') {
      const d = G.jars[g.id];
      return overlay('service', close => h('div.sheet',
        sheetHeading(serviceName(G, d), close),
        h('div.intaglio', illustration(G, g), h('h3', d.label)),
        h('p', rich(d.text)),
        g.price ? h('p.sub', 'Pay before you choose. Unused picks cannot be refunded.') : null,
        !run.fitsBundle(g) ? h('p.sub', 'You need ' + d.picks + ' unmarked ' + (d.picks === 1 ? 'card.' : 'cards.')) : null,
        h('div.acts', btn('Cancel', close, 'quiet'),
          btn(hint || 'Order for ' + g.price + ' gold', () => { close(); this.buy(g); }, g.can ? 'gold' : 'off'))));
    }
    const label = swap ? 'Compare and swap' : !g.price ? 'Take it' : 'Buy for ' + g.price + ' gold';
    const buy = { label: hint || label, cls: !swap && (!g.can || hint) ? 'off' : 'gold', fn: () => this.buy(g) };
    detail({ game: G, run, kind: g.kind, id: g.id, card: g.card, finish: g.finish, tablesLeft:g.tablesLeft, actions: [buy], lore: 1 });
  }
  async buy(g) { const { app } = this, run = app.run, r = fullRow(run,g) ? await tradePicker(run, g, g.key) : run.buy(g.key); if (!r) return; if (!r.ok) { sfx('no'); toast(r.why === 'room' ? (g.kind === 'joker' ? 'Your row is full. Sell someone first.' : 'No room. Use or sell an item first.') : WHYNOT[r.why] || 'Not now.'); return; } sfx('buy'); app.saveRun(true); if (run.s.phase === 'jar') { roll(this.goldEl, run.s.gold, 200); this.jar(); return; } showDid(run, (r.did || []).filter(d => !['gold', 'jokerNew', 'item', 'cardNew', 'jar'].includes(d.type))); if (g.kind === 'card') toast(`{${cardName(g.card, run.s.game)}} joins your deck`, picture('face', { ...g.card, game: run.s.game }, 34)); this.build(); pop(this.goldEl, 1.3); }
  async jar() { const run=this.app.run; await openJar(this.app); if (!run || this.dead || this.app.run!==run || this.app.screen!==this) return; this.app.saveRun(true); if (this.app.run.s.phase === 'jar') return; if (this.app.run.s.phase !== 'shop') this.app.route(); else this.build(); }
}

// Omens and paid services share the same selection screen.
export function openJar(app) {
  const run = app.run, G = run.game;
  sfx('jar');
  return overlay('jarov', close => {
    const box = h('div.sheet.receipt', { 'data-game': G.id });
    const leave = async () => {
      const jar = run.s.jar;
      if (!jar) return;
      const left = jar.picks === 1 ? '1 pick' : jar.picks + ' picks';
      const kept = jar.cards.some(c => c.taken) ? ' You keep what you already took.' : '';
      const yes = await ask('Finish choosing?', `You’ll lose {${left}}.` + kept, 'Finish', 'Keep choosing');
      if (yes && app.run === run && run.s.phase === 'jar' && run.s.jar === jar) { run.skip(); close(); }
    };
    const take = async (i, c, def) => {
      let t = [];
      if (def?.targets && !def.table) {
        t = await pickCards(run, def, ids => def.inscribe
          ? ids.length === 1 && run.s.cards.some(k => k.id === ids[0] && !k.mark)
          : run.check(c.kind, c.id, ids));
        if (!t || app.run !== run) return;
      }
      const r = fullRow(run, c) ? await tradePicker(run, c, i) : run.take(i, t);
      if (!r) return;
      if (!r.ok) {
        sfx('no');
        toast(r.why === 'room' && !def?.targets && c.kind !== 'spell' && c.kind !== 'curse'
          ? 'No room for that. Sell something first.' : cant(c.id, r.why));
        return;
      }
      app.saveRun(true); sfx('power');
      if (c.kind === 'mark') toast(`${cardName(run.chosen(t)[0], G.id)} now has {${c.name}}`, badge(c.id, 36));
      else if (c.card) toast(`{${cardName(c.card, G.id)}} joins your deck`, picture('face', { ...c.card, game: G.id }, 36));
      else showDid(run, (r.did || []).filter(d => !['jokerNew', 'item'].includes(d.type) || c.kind === 'spell' || c.kind === 'curse'));
      draw(false);
    };
    const draw = first => {
      const j = run.jar();
      if (!j || run.s.phase !== 'jar') { close(); return; }
      const service = G.jars[j.id], kind = service.holds;
      const choice = (c, i) => {
        const def = c.kind === 'mark' ? { ...MARKS[c.id], id: c.id, inscribe: true, targets: { min: 1, max: 1 } }
          : c.id ? { god: G.gods, spell: G.spells, curse: G.curses, joker: G.jokers }[c.kind]?.[c.id] : null;
        const swap = fullRow(run, c), label = swap ? 'Swap' : c.kind === 'mark' ? 'Apply' : c.card ? 'Add' : 'Take';
        // Most spells are cast immediately. Only those used at the table need a slot.
        const blocked = def?.table && itemsFull(run, c);
        const inspect = () => detail({ game: G, run, kind: c.kind, id: c.id, card: c.card, finish: c.finish,
          actions: [{ label: blocked ? 'Item slots full' : swap ? 'Compare and swap' : label, cls: blocked ? 'off' : 'gold', fn: () => take(i, c, def) }] });
        const row = entry(G, c, caption(G, c), description(G, c), inspect,
          h('button.till', { tap: () => take(i, c, def), disabled: blocked }, blocked ? 'Full' : label), c.taken && 'Taken');
        if (first && !set.calm) row.animate([{ transform: 'translateX(-8px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 180, delay: i * 40, fill: 'backwards' });
        return row;
      };
      const note = kind === 'mark' ? 'Choose a mark and an unmarked card.'
        : kind === 'card' ? 'Add your choices to this run’s deck.' : 'Tap a name to inspect it.';
      box.replaceChildren(sheetHeading(serviceName(G, service), leave), h('p.sub', h('b', j.picks + (j.picks === 1 ? ' pick left. ' : ' picks left. ')), note),
        h('div.orderlist', j.cards.map(choice)),
        h('div.acts', btn(j.cards.some(c => c.taken) ? 'Leave the rest' : 'Take nothing', leave, 'quiet')));
    };
    draw(true);
    return box;
  }, { stay: true });
}

function weighing(w) { const c = canvas(w * DPR, w * .86 * DPR), x = c.getContext('2d'); x.scale(w * DPR / 100, w * DPR / 100); const a = new Brush(x, 1.5); a.at(50, 46, .84, 0, b => P.scales(b, { l: q => P.heartjar(q), r: q => P.feather(q) })); c.style.width = w + 'px'; c.style.height = w * .86 + 'px'; return c; }
export class End extends Screen {
  constructor(app, res, news) { super(app, 'end', app.run.s.game); this.res = res; this.news = news || []; this.build(); music(res.won ? 'win' : 'lost', { mode: app.run.s.game }); }
  resized() { this.build(); }
  build() {
    const { app, res } = this, run = app.run, s = run.s, G = run.game, st = s.stats || {}, W = vw(), H = vh(), won = s.phase === 'won'; const c = canvas(innerWidth * 1.5, innerHeight * 1.5); c.getContext('2d').drawImage(drawHall(innerWidth, innerHeight, 1.5, s.game, { noTable: 1 }), 0, 0); c.className = 'hall' + (won ? '' : ' dim');
    const killer = !won && (this.by ||= (app.lastSeats || []).filter(x => !x.out || s.game === 'lie').sort((a, b) => b.score - a.score || (s.game === 'lie' ? (a.cards ?? 99) - (b.cards ?? 99) : b.cards - a.cards))[0]?.id); const favorite = Object.entries(st.combos || {}).sort((a, b) => b[1] - a[1])[0], best = Object.entries(st.best || {}).sort((a, b) => b[1] - a[1])[0]; const row = (a, b) => b == null ? null : h('div.rrow', h('span', a), h('b', b)); const classic = s.mode === 'classic', WHY = { cards: 'You ran out of cards.', race: 'A rival reached the bet first.', slaps: 'You ran out of slaps.', piles: 'The table closed before you met the bet.', time: 'The night ran out.', out: 'A rival emptied their hand first.', rival: 'A rival emptied their hand first.' };
    const west = G.id==='cheat', farm = G.id === 'lie', progress = won && s.mode === 'run' && !s.touched && !app.isTest;
    const count = app.profile.cleared(s.game, s.deck), next = app.profile.topHeart(s.game, s.deck);
    const victory = progress ? (count === 8 ? `${G.decks[s.deck].name} mastered! All 8 difficulties beaten.`
      : `${G.decks[s.deck].name} · ${count} of 8 beaten. Next up, ${G.hearts[next - 1].name}.`)
      : west ? 'You beat the last dealer on the river.' : farm ? 'The last table is yours. Take a bow at the county fair.' : 'You walk out past the eighth gate, and nobody at the table can say how.';
    const replay = !won && (s.mode || 'run') === 'run' && !app.isTest && !s.touched &&
      app.profile.open(s.game, 'decks', s.deck) && app.profile.topHeart(s.game, s.deck) >= s.heart;
    const again = () => {
      if (app.screen !== this) return;
      app.setMode(s.game);
      app.newRun({ deck:s.deck, heart:s.heart, shared:s.shared });
    };
    const reason = res.why === 'short'
      ? (farm ? 'You went out first' : 'You swept the table') + ' but the finish bonus fell short.'
      : west && res.finalDeal?.text ? (classic ? '' : 'Deal ' + res.finalDeal.number + ' · ') + res.finalDeal.text
      : west ? (classic ? 'The dealer won this hand.' : 'You ran out of deals.') : WHY[res.why] || 'The table beat you.';
    const outcome = classic ? reason : tableName(s.gate, s.round) + ' · ' + reason;
    this.el.replaceChildren(c, h('div.veil'), closeButton(() => app.title(), 'Close results'), h('div.body.endb', h('h1.endt', won ? (classic ? 'You win' : west ? 'King of the river' : farm ? 'Best in show' : 'The scales balance') : classic ? 'You lose' : west ? 'Out of deals' : farm ? 'Back to the barn' : 'Your heart is too heavy'), h('p.endp', won ? (classic ? (west ? 'You beat the dealer.' : farm ? 'You won the table.' : 'Every card is yours.') : trialOf(s) ? `${trialOf(s).name} is beaten.` : victory) : outcome), classic ? null : tableResult(res), classic ? null : h('div.review-actions',
      btn([icon('journal'), 'Run review'], () => reviewRun(run), 'gold small'), recapButton(run)), killer ? h('div.killer', bigPortrait(killer, clamp(Math.min(W * .36, H * .2), 96, 190), { mouth: 'smile', eye: .8 }, G.id)) : won && !classic ? h('div.killer', west ? bigPortrait(s.offer.rivals[0].id,136,{},'cheat') : (farm ? farmVictory : weighing)(clamp(Math.min(W * .56, H * .26), 130, 260))) : null,
      classic ? null : h('div.sheet.plain', row('Deck', G.decks[s.deck].name), row(west ? 'Badge' : farm ? 'Ribbon' : 'Heart', G.hearts[s.heart - 1].name), row('Rounds won', num(st.rounds || 0)), best ? row('Best score', num(best[1])) : null, favorite ? row(s.game !== 'slap' ? 'Favorite move' : 'Favorite combo', G.combos[favorite[0]]?.name) : null, row('Seed', s.seed)), s.jokers.length ? h('div.endj', s.jokers.map(j => { const w = clamp(W * .14, 48, 80), el = h('div.jk.st', { style: { width: w + 'px', height: w * 1.4 + 'px' } }, goodPicture(G, { kind: 'joker', id: j.id }, w), j.finish ? h('i.fin.' + j.finish) : null); tap(el, () => detail({ game: G, kind: 'joker', id: j.id, finish: j.finish })); return el; })) : null,
      this.news.length ? h('div.sheet.plain.news', h('h2', 'Unlocked'), h('div.nw', this.news.map(n => h('div', n.kind === 'decks' ? deckFan(app, n.id, 40) : n.kind === 'jokers' ? h('div', { style: { width: '54px' } }, goodPicture(G, { kind: 'joker', id: n.id }, 54)) : n.kind === 'backs' ? h('div', { style: { width: '54px' } }, picture('back', { id: skin(G.id, n.id) }, 54)) : n.kind === 'boards' ? h('div', { style: { width: '84px' } }, thumb(skin(G.id, n.id), 84)) : h('div', icon('star')), h('span', unlockName(n)))))) : null, (s.mode || 'run') === 'run' ? (() => { const u = comingUp(app, s.game); return u.length ? h('div.sheet.plain.news', h('h2', 'Coming up'), ...u) : null; })() : null),
      h('footer.duo', won && !classic ? btn('Keep going', () => { run.endless(); app.saveRun(true); app.route(); }, 'a') : null, btn('Title', () => app.title(), 'quiet'),
        replay ? btn('Change deck', () => app.again(), 'a') : null,
        replay ? btn('Play again', again, 'gold') : btn(classic ? 'Again' : 'New run', () => classic ? app.classic() : app.again(), 'gold')));
  }
}
