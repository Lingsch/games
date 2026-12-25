import { farmVictory } from '../art/farm.js';
// Between tables: getting paid, the market, jars, and the end of a run.
import { h, tap, rich, num, set, sfx, music, wait, clamp, roll, pop, rand, safe, zoom } from './core.js';
import { picture, goodPicture, DPR } from './cards.js';
import { overlay, btn, detail, toast, ask, sheetHeading, closeButton, bigPortrait, RAR, cardName, cardText } from './sheets.js';
import { icon } from './icons.js';
import { MARKS } from '../core/marks.js';
import { badge } from '../art/marks.js';
import { Screen, trialOf, comingUp, unlockName, thumb, head, Shelf, WHYNOT, cant, showDid, pickCards, showDeck, showCombos, deckFan, skin } from './menus.js';
import { drawHall } from '../art/hall.js';
import { Brush, mural, canvas, C, shade } from '../art/kit.js';
import { P } from '../art/props.js';
import { B } from '../art/beasts.js';

const vw = () => { const s = safe(); return (innerWidth - s.l - s.r) / zoom; }, vh = () => innerHeight / zoom;
let stallCache = {}; function stall(mode, W, H) { // striped awning over a dark back room
  const k = [mode, W, H].join(); if (stallCache.k !== k) { const px = Math.min(2, DPR), c = canvas(W * px, H * px), x = c.getContext('2d'); x.scale(px, px); const [a1, a2, bg] = mode==='cheat' ? ['#85452d','#dfab62','#2a1713'] : mode === 'lie' ? ['#1f6f55', '#efe2c0', '#231c33'] : ['#b23a24', '#efe2c0', '#2a1d18']; x.fillStyle = bg; x.fillRect(0, 0, W, H);
    mural(x, W, H, px, 'stall' + mode, a => { for (let y = 60; y < H; y += 34) { a.r(-4, y, W + 8, 30, shade(bg, .06 + (y / 34 % 2) * .03), 1, shade(bg, -.4)); } const n = Math.max(7, Math.round(W / 54)), w = W / n; for (let i = 0; i < n; i++) { a.r(i * w, 0, w, 40, i % 2 ? a2 : a1, 1.2); a.s(`${i * w},40! ${i * w + w},40! ${i * w + w * .86},56 ${i * w + w / 2},61 ${i * w + w * .14},56`, i % 2 ? a2 : a1, 1.2); } for (const X of [W * .04, W * .96]) { a.r(X - 5, 40, 10, H, C.brick, 1.2); }   }, { wear: .22, grain: .7 }); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.05)'); g.addColorStop(.3, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, W, H); stallCache = { k, c }; }
  const s = stallCache.c, c = canvas(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); c.className = 'hall'; return c;
}
const LINE = { table: 'Won at the table', round: 'Table won', sweep: 'Clean sweep', empty: 'Out first', interest: 'Interest, 1 for every 5', cartouche: 'Gold cartouches', omen: 'Omen' };

export function cashOut(app, res) { // the lines come up one at a time
  const run = app.run, G = run.game; return overlay('cash', close => { const list = h('div.lines', (res.did||[]).filter(d=>d.type==='expired').map(d=>h('p.sub', G.jokers[d.id].name+' rental ended.'))), tot = h('b', '0'), go = btn(run.s.phase === 'won' ? 'Go on' : 'To the market', () => close(), 'gold wide'); (async () => { await wait(260); let t = 0; for (const l of [...(res.earned ? [{ why: 'table', amount: res.earned }] : []), ...res.lines]) { const amt = l.amount, row = h('div.ln', h('span', l.why === 'joker' ? G.jokers[l.id]?.name || 'Joker' : l.why === 'sweep' && G.id === 'lie' ? LINE.empty : l.why === 'cartouche' && G.id === 'cheat' ? 'Gold brands' : l.why === 'cartouche' && G.id === 'lie' ? 'Gold ribbons' : LINE[l.why] || l.why), h('b', (amt < 0 ? '−' : '+') + Math.abs(amt), icon('ring'))); list.append(row); t += amt; roll(tot, t, 160); sfx('coin'); await wait(set.speed >= 4 ? 40 : 230 / set.speed); } showDid(run, (res.did || []).filter(d => d.type !== 'gold')); })(); return h('div.sheet', h('h2', { bet: 'Bet met', sweep: 'Clean sweep', empty: 'Out first' }[res.why] || 'Table won'), h('p.sub', (res.killMult ? num(res.score/res.killMult)+' × '+res.killMult+' = ' : '') + `${num(res.score)} scored against a bet of ${num(res.bet)}.`), list, h('div.ln.sum', h('span', 'Gold now'), h('b', num(res.gold), icon('ring'))), h('div.acts', go)); }, { stay: true });
}

const fullRow = (run, g) => g.kind === 'joker' && g.finish !== 'ka' && run.jokerSpace() === 0;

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
  constructor(app) { super(app, 'market', app.run.s.game); this.build(); music('market', { mode: app.run.s.game }); if (app.run.s.phase === 'jar') setTimeout(() => { if (!this.dead && app.screen===this && app.run?.s.phase==='jar') this.jar(); }, 60); }
  resized() { this.build(); }
  build() {
    const { app } = this, run = app.run, G = run.game, s = run.s;
    if (s.phase === 'jar' && this.el.firstChild) return;
    const sh = run.shop(), W = Math.min(vw() - 24, 900), H = vh() - safe().t - safe().b, top = this.body?.scrollTop || 0;
    const wide = W >= 565 && W > H * .94, flat = wide && H < 540;
    const won = sh.won.filter(x => !x.sold), n = sh.goods.length;
    this.shelf = new Shelf(app, run, { onChange: () => this.build() });
    const w = wide ? clamp(Math.min((W - 110) / (n + 3), flat ? (H - 288) / 1.4 : H * .19), 65, 138)
      : clamp(Math.min((W + 10) / Math.max(3, n) - 10, (H - 420) / 2.8), 65, 130);
    const boxW = wide ? w : Math.min(w, Math.floor((W - 42) / 3));
    const tile = (g, width) => {
      const bundle = g.kind === 'jar' ? G.jars[g.id] : null, swap = fullRow(run, g);
      const el = h('div.good' + (g.sold ? '.sold' : ''), { style: { width: width + 'px' } });
      const name = g.name || (g.card ? cardName(g.card, G.id) : '');
      const height = width * 1.4 + 'px';
      if (g.sold) {
        el.append(h('div.gone', { style: { height } }, bundle ? 'Opened' : 'Sold'));
        return el;
      }
      const pic = h('button.gp', { style: { height }, 'aria-label': 'Inspect ' + name,
        tap: () => { sfx('click'); this.look(g); } }, goodPicture(G, g, width),
        g.finish ? h('i.fin.' + g.finish) : null, g.tablesLeft ? h('i.gift.rent', '3 tables') : g.gift ? h('i.gift', 'Omen') : null);
      const label = bundle ? h('b.gn.bundlelabel', bundle.holds === 'card' && width < 104 ? 'Cards' : bundle.label, h('small', 'Pick ' + bundle.picks + ' of ' + bundle.size)) : h('b.gn', name);
      const cost = h('span.pr', icon('ring'), String(g.price));
      const action = swap ? 'Swap' : bundle ? 'Open' : g.price === 0 ? 'Free' : '';
      const price = h('button.price' + (swap ? '.swap' : '') + (bundle ? '.openprice' : ''), {
        'aria-label': `${swap ? 'Trade for' : bundle ? 'Open' : 'Buy'} ${name} for ${g.price} gold`,
        tap: () => this.buy(g),
      }, action, g.price ? cost : null);
      if (!swap && !g.can) {
        price.classList.add('off');
        price.disabled = true;
        if (bundle?.holds === 'mark' && !run.fitsBundle(g)) price.textContent = 'No room';
      }
      el.append(pic, label, price);
      return el;
    };
    this.el.classList.toggle('compact', !wide && H < 620);
    this.el.classList.toggle('flat', flat);
    this.el.classList.toggle('broad', wide && !flat);
    this.goldEl = h('b', num(s.gold));
    const reroll = btn(['Reroll', h('span.pr', icon('ring'), String(sh.reroll))], () => {
      const r = run.reroll();
      if (!r.ok) return toast(WHYNOT[r.why]);
      sfx('shuffle'); this.build(); app.saveRun(true);
      if (!set.calm) this.el.querySelector('.goods')?.animate([{ transform: 'translateY(-10px)', opacity: .3 }, { transform: 'none', opacity: 1 }], 200);
    }, 'a small');
    reroll.classList.toggle('off', !sh.canReroll);
    const theme = s.game==='cheat' ? 'Saddlebags' : s.game === 'slap' ? 'Papyrus Scrolls' : 'Farm Boxes';
    const summary = h('span', s.cards.length + ' cards · ' + s.cards.filter(c => c.mark).length + ' marked');
    const offers = h('div.stall.counter', h('div.sech', summary, reroll), h('div.goods', sh.goods.map(g => tile(g, w))));
    const sealed = h('div.two',
      h('div.stall.sealed', h('div.sech', theme), h('div.goods', sh.jars.map(g => tile(g, boxW)))),
      sh.amulet ? h('div.stall.am', h('div.sech', 'Amulet'), h('div.goods', tile(sh.amulet, boxW))) : null);
    const loot = won.length ? h('div.stall.loot', h('div.sech', 'Thief · Keep one free'),
      h('div.goods.won', won.map(g => tile(g, Math.min(88, boxW * .8))))) : null;
    this.body = h('div.body', offers, sealed, loot, this.shelf.el);
    this.el.replaceChildren(stall(s.game, innerWidth, innerHeight),
      head('The market', () => app.pauseMenu(null), h('div.purse', icon('ring'), this.goldEl), () => app.title()), this.body,
      h('footer.duo', btn('Deck', () => showDeck(run), 'quiet'),
        btn(s.game !== 'slap' ? 'Moves' : 'Combos', () => showCombos(run), 'quiet'),
        btn('Next table', () => { run.leave(); app.saveRun(true); app.route(); }, 'gold')));
    this.body.scrollTop = top;
  }
  look(g) {
    const run = this.app.run, swap = fullRow(run, g), bundle = g.kind === 'jar';
    const label = swap ? 'Compare and swap' : !g.price ? 'Take it' : (bundle ? 'Open' : 'Buy') + ' for ' + g.price;
    const buy = { label, cls: !swap && !g.can ? 'off' : 'gold', fn: () => this.buy(g) };
    detail({ game: run.game, run, kind: g.kind, id: g.id, card: g.card, finish: g.finish, tablesLeft:g.tablesLeft, actions: [buy], lore: 1 });
  }
  async buy(g) { const { app } = this, run = app.run, r = fullRow(run,g) ? await tradePicker(run, g, g.key) : run.buy(g.key); if (!r) return; if (!r.ok) { sfx('no'); toast(r.why === 'room' ? (g.kind === 'joker' ? 'No room for another joker. Sell one first.' : 'No room. Use or sell an item first.') : WHYNOT[r.why] || 'Not now.'); return; } sfx('buy'); app.saveRun(true); if (run.s.phase === 'jar') { roll(this.goldEl, run.s.gold, 200); this.jar(); return; } showDid(run, (r.did || []).filter(d => !['gold', 'jokerNew', 'item', 'cardNew', 'jar'].includes(d.type))); if (g.kind === 'card') toast(`{${cardName(g.card, run.s.game)}} joins your deck`, picture('face', { ...g.card, game: run.s.game }, 34)); this.build(); pop(this.goldEl, 1.3); }
  async jar() { const run=this.app.run; await openJar(this.app); if (!run || this.dead || this.app.run!==run || this.app.screen!==this) return; this.app.saveRun(true); if (this.app.run.s.phase === 'jar') return; if (this.app.run.s.phase !== 'shop') this.app.route(); else this.build(); }
}

// Omens and purchased scrolls or boxes use the same picker. Cards stay hidden until opened.
export function openJar(app) {
  const run = app.run, G = run.game, noun = G.id==='cheat' ? 'saddlebag' : G.id === 'slap' ? 'scroll' : 'box';
  sfx('jar');
  return overlay('jarov', close => {
    const box = h('div.sheet.big.jarbox');
    const leave = async () => {
      const yes = await ask('Leave this ' + noun + '?', 'You’ll lose the remaining picks. Anything you already took stays yours.', 'Leave ' + noun, 'Keep choosing');
      if (yes && app.run === run && run.s.phase === 'jar') { run.skip(); close(); }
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
      const kind = G.jars[j.id].holds, n = j.cards.length;
      const w = clamp(Math.min((Math.min(vw(), 760) - 64) / Math.min(n, vw() < 520 ? 3 : 5) - 10, vh() * .22), 72, 140);
      const choice = (c, i) => {
        const name = c.card ? cardName(c.card, G.id) : c.name;
        const def = c.kind === 'mark' ? { ...MARKS[c.id], id: c.id, inscribe: true, targets: { min: 1, max: 1 } }
          : c.id ? { god: G.gods, spell: G.spells, curse: G.curses, joker: G.jokers }[c.kind]?.[c.id] : null;
        const text = c.card ? cardText(G, c.card) : c.text;
        const pic = h('div.gp', { style: { height: w * 1.4 + 'px' }, 'aria-label': 'Inspect ' + name },
          goodPicture(G, c, w), c.finish ? h('i.fin.' + c.finish) : null);
        const el = h('div.jc' + (c.taken ? '.taken' : ''), { style: { width: w + 'px' } }, pic);
        if (!c.taken) {
          const swap = fullRow(run, c), label = swap ? 'Swap' : c.kind === 'mark' ? 'Apply' : c.card ? 'Add' : 'Take';
          tap(pic, () => {
            sfx('click');
            detail({ game: G, run, kind: c.kind, id: c.id, card: c.card, finish: c.finish,
              actions: [{ label: swap ? 'Compare and swap' : label, cls: 'gold', fn: () => take(i, c, def) }] });
          });
          el.append(h('b.jn', name), c.card?.mark ? h('b.markname', MARKS[c.card.mark].name) : '',
            h('p.jt', rich(text)), btn(label, () => take(i, c, def), 'gold small'));
        } else el.append(h('b.jn', 'Taken'));
        if (first && !set.calm) el.animate([{ transform: 'translateY(30px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 240, delay: i * 55, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
        return el;
      };
      const note = kind === 'mark' ? 'Choose a mark, then a card to put it on.'
        : kind === 'card' ? 'Add your picks to the deck for the next deal.' : 'Tap a picture for details.';
      box.replaceChildren(sheetHeading(j.name, leave), h('p.sub', h('b', j.picks + (j.picks === 1 ? ' pick left. ' : ' picks left. ')), note),
        h('div.jarcards', j.cards.map(choice)),
        h('div.acts', btn(j.cards.some(c => c.taken) ? 'Leave the rest' : 'Take nothing', () => { run.skip(); sfx('click'); close(); }, 'quiet')));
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
    this.el.replaceChildren(c, h('div.veil'), closeButton(() => app.title(), 'Close results'), h('div.body.endb', h('h1.endt', won ? (classic ? 'You win' : west ? 'King of the river' : farm ? 'Best in show' : 'The scales balance') : classic ? 'You lose' : west ? 'Out of deals' : farm ? 'Back to the barn' : 'Your heart is too heavy'), h('p.endp', won ? (classic ? (west ? 'You beat the dealer.' : farm ? 'You won the table.' : 'Every card is yours.') : trialOf(s) ? `${trialOf(s).name} is beaten.` : victory) : `${west ? (classic ? 'The dealer won this hand.' : num(res.score)+' scored against a bet of '+num(res.bet)+'.') : res.why==='short' ? (farm ? 'You went out. ' : 'You swept the table. ')+num(res.score/res.killMult)+' × '+res.killMult+' = '+num(res.score)+'. You needed '+num(res.bet)+'.' : WHY[res.why] || 'The table beat you.'}${classic ? '' : ` Gate ${s.gate}, ${['first table', 'second table', 'gatekeeper'][s.round] || 'table'}.`}`), killer ? h('div.killer', bigPortrait(killer, clamp(Math.min(W * .36, H * .2), 96, 190), { mouth: 'smile', eye: .8 }, G.id)) : won && !classic ? h('div.killer', west ? bigPortrait(s.offer.rivals[0].id,136,{},'cheat') : (farm ? farmVictory : weighing)(clamp(Math.min(W * .56, H * .26), 130, 260))) : null,
      classic ? null : h('div.sheet.plain', row('Deck', G.decks[s.deck].name), row(west ? 'Badge' : farm ? 'Ribbon' : 'Heart', G.hearts[s.heart - 1].name), row('Rounds won', num(st.rounds || 0)), best ? row('Best score', num(best[1])) : null, favorite ? row(s.game !== 'slap' ? 'Favorite move' : 'Favorite combo', G.combos[favorite[0]]?.name) : null, row('Seed', s.seed)), s.jokers.length ? h('div.endj', s.jokers.map(j => { const w = clamp(W * .14, 48, 80), el = h('div.jk.st', { style: { width: w + 'px', height: w * 1.4 + 'px' } }, goodPicture(G, { kind: 'joker', id: j.id }, w), j.finish ? h('i.fin.' + j.finish) : null); tap(el, () => detail({ game: G, kind: 'joker', id: j.id, finish: j.finish })); return el; })) : null,
      this.news.length ? h('div.sheet.plain.news', h('h2', 'Unlocked'), h('div.nw', this.news.map(n => h('div', n.kind === 'decks' ? deckFan(app, n.id, 40) : n.kind === 'jokers' ? h('div', { style: { width: '54px' } }, goodPicture(G, { kind: 'joker', id: n.id }, 54)) : n.kind === 'backs' ? h('div', { style: { width: '54px' } }, picture('back', { id: skin(G.id, n.id) }, 54)) : n.kind === 'boards' ? h('div', { style: { width: '84px' } }, thumb(skin(G.id, n.id), 84)) : h('div', icon('star')), h('span', unlockName(n)))))) : null, (s.mode || 'run') === 'run' ? (() => { const u = comingUp(app, s.game); return u.length ? h('div.sheet.plain.news', h('h2', 'Coming up'), ...u) : null; })() : null),
      h('footer.duo', won && !classic ? btn('Keep going', () => { run.endless(); app.saveRun(true); app.route(); }, 'a') : null, btn('Title', () => app.title(), 'quiet'), btn(classic ? 'Again' : 'New run', () => classic ? app.classic() : app.again(), 'gold')));
  }
}
