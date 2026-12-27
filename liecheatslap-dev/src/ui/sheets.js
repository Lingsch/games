import { cardText, effectInfo } from './effect-info.js';
import { effectView } from './effect-view.js';
import { farmPortrait } from '../art/farm-portraits.js';
import { MARKS } from '../core/marks.js';
// Things that open over the game: the big card view, panels, questions, short notices.
import { h, tap, rich, sfx, set, num, zoom } from './core.js';
import { releaseCanvases, livingPortrait, goodPicture, picture, DPR } from './cards.js';
import { portrait, LOOKS } from '../art/looks.js';
import { icon } from './icons.js';

export const RAR = { C: 'Common', U: 'Uncommon', R: 'Rare', L: 'Legendary', common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary' };
// The callback never receives the tap event. In particular, X must never confirm
// a question, approve a trade, or return a card selection.
export const closeButton = (fn, label = 'Close') => h('button.closex', {
  'aria-label': label, title: label, tap: () => { sfx('click'); fn(); },
}, icon('close'));

export function sheetHeading(title, dismiss) {
  return h('header.sheetbar', typeof title === 'string' ? h('h2', title) : title, closeButton(dismiss));
}

export function overlay(cls, build, o = {}) {
  return new Promise(done => {
    const root = h('div.over.' + cls), previous = document.activeElement;
    const close = v => {
      if (root.closing) return;
      root.closing = true;
      removeEventListener('keydown', key, true);
      root.classList.add('out');
      const parents = document.querySelectorAll('.over:not(.out)'), active = parents[parents.length - 1];
      if (previous?.isConnected && !previous.closest('.out') && (!active || active.contains(previous))) previous.focus?.({ preventScroll:true });
      else if (active) (active.querySelector('button:not(:disabled)') || active).focus({ preventScroll:true });
      setTimeout(() => {
        if (root.classList.contains('detail')) releaseCanvases(root);
        root.remove();
      }, set.calm ? 0 : 150);
      done(v);
    };
    const key = e => {
      const tops = document.querySelectorAll('.over:not(.out)');
      if (tops[tops.length - 1] !== root) return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        if (!o.stay) close();
      } else if (e.key === 'Tab') {
        const focusable = [...root.querySelectorAll('button,input,select,textarea,summary,a[href],[tabindex]')]
          .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
        const first = focusable[0] || root, last = focusable[focusable.length - 1] || root;
        if (!root.contains(e.target) || e.target === root || e.target === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      } else if (!root.contains(e.target)) e.stopPropagation();
    };
    root.closeNow = close;
    addEventListener('keydown', key, true);
    let dn = null;
    root.addEventListener('pointerdown', e => dn = e.target);
    root.addEventListener('click', e => { if (e.target === root && dn === root && !o.stay) close(); });
    const panel = build(close);
    // A static sheet starts with a heading. Panels that redraw themselves
    // supply the same bar on each draw. The full-screen tap to resume has none.
    if (panel.firstElementChild?.matches('h2')) panel.prepend(sheetHeading(panel.firstElementChild, close));
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', panel.querySelector('h2')?.textContent || panel.getAttribute('aria-label') || 'Game menu');
    root.tabIndex = -1;
    root.append(panel);
    document.querySelector('#app').append(root);
    requestAnimationFrame(() => root.classList.add('in'));
    (root.querySelector('button:not(:disabled)') || root).focus({ preventScroll:true });
  });
}
export const btn = (label, fn, cls = '') => h('button.btn' + (cls ? '.' + cls.replace(/ /g, '.') : ''), { tap: e => { sfx('click'); fn(e); } }, label);
export function bigPortrait(id, w = 170, mood = {}, game) { const c = h('canvas.bigface'), D = Math.min(3, DPR * zoom); c.width = w * D; c.height = w * 1.16 * D; c.style.width = w + 'px'; c.style.height = w * 1.16 + 'px'; (game === 'lie' ? farmPortrait : portrait)(c.getContext('2d'), c.width, c.height, id, mood, { lw: 1.7, game }); return c; }
export const TELL = { pause: 'Takes a moment longer', rush: 'Hurries', eyes: 'Looks away', touch: 'Touches the face', tap: 'Drums the fingers', smile: 'Smiles', talk: 'Talks more', stiff: 'Goes still' };

// One card, big, with its words. Blow up from anywhere in the game.
export function characterTag(game, def) {
  const rarity = RAR[def.rarity || def.r];
  return rarity === 'Legendary' ? 'Legendary · ' + game.cast.legend : rarity + ' ' + game.cast.one;
}
// One set of actions in the market, at the gate and during play.
export function heldAction(run,i,ready=false) {
  const it=run.s.items[i];
  if(it.armed) return {useLabel:'Disarm', useNote:'Armed. This spell will fire automatically when its conditions are met.'};
  if(run.definition(it.kind,it.id)?.table && !ready) return {
    useLabel:'Arm', useNote:'Arm to cast automatically at the first opportunity. Tap again to disarm.'
  };
  if (run.s.phase==='table' && ['s_forgetting','s_split','s_westpair','c_crypt','c_grave','c_royal'].includes(it.id)) return {
    useNote:'Cards added or removed take effect next table.'
  };
  return {};
}

export function detail(o) {
  const { game, run, kind } = o; let id = o.id, i = o.i; const J = kind === 'joker' && i != null ? run.s.jokers[i] : null; if (J) id = J.id;
  return overlay('detail', close => {
    const info = effectInfo(game, kind, id, run);
    const w = Math.min(220, innerWidth * .52, innerHeight * .4); let pic, name, text, tag = '', extra = [];
    if (kind === 'rival') { const g = game.gatekeepers[id], r = g || game.rivals[id]; pic = bigPortrait(o.plain ? 'shades' : id, w, {}, game.id); name = o.plain ? 'A stranger' : r.name; tag = g ? r.title : r.trade; text = g ? run?.text('gatekeeper', id) || game.text('gatekeeper', id) : o.plain ? 'No rival details available.' : r.habit; if (!g && !o.plain && r.tell) extra.push(h('p.sub', 'Tell: ', h('b.k-b', TELL[r.tell] || r.tell))); }
    else if (kind === 'card') { pic = picture('face', { ...o.card, game: game.id }, w); name = o.name || cardName(o.card, game.id); text = cardText(game, o.card); if (o.card.mark || o.card.up || o.card.seal) tag = [MARKS[o.card.mark]?.name, o.card.up && game.materials?.[o.card.up]?.name, o.card.seal && game.cartouches?.[o.card.seal]?.name].filter(Boolean).join(', '); }
    else { const def = { joker: game.jokers, god: game.gods, spell: game.spells, curse: game.curses, amulet: game.amulets, jar: game.jars, mark: MARKS, combo: game.combos }[kind]?.[id] || {}; pic = kind === 'joker' ? livingPortrait(game, id, w, 'inspect') : goodPicture(game, { kind, id }, w); name = def.name || id; text = run ? run.text(kind, id, J ? i : undefined) : game.text(kind, id); tag = kind === 'joker' ? characterTag(game, def) : { god: game.id === 'cheat' ? 'Wanted Poster' : game.id === 'lie' ? 'Tractor Card' : 'God card', spell: 'Spell', curse: 'Curse', amulet: 'Amulet', jar: 'Service', mark: game.id==='cheat' ? 'Frontier mark' : game.id === 'slap' ? 'Hieroglyph' : 'Emoji', combo: 'New combo' }[kind] || ''; if(o.tablesLeft) extra.push(h('p.sub','Rental · Lasts 3 played tables. No resale value.')); const f = (J || o).finish; if (f) extra.push(h('p.sub', h('b.fin-' + f, game.finishes?.[f]?.name || f), ': ', rich(game.text('finish', f)))); if (J && run.s.jokers.length > 1 && o.actions) extra.push(h('p.sub', game.cast.many + ' count from left to right.')); if (def.use) extra.push(h('p.sub', def.use === 1 ? 'Tap it at the table to use it, once a round.' : `Tap it at the table to use it, ${def.use === 2 ? 'twice' : def.use + ' times'} a round.`)); if (o.contribution) extra.push(o.contribution); }
    const wrap = h('div.bigpic', { style: { width: w + 'px' } }, pic); const f = (J || o).finish; if (f) wrap.append(h('i.fin.' + f)); const acts = [];
    if (o.guide) acts.push(btn(kind === 'card' ? 'Material guide' : 'Rule explained', o.guide, 'a'));
    if (o.use) acts.push(btn(o.useLabel || 'Use', () => { close(); o.use(); }, 'gold')); for (const a of o.actions || []) acts.push(btn(a.label, () => { close(); a.fn(); }, a.cls || '')); acts.push(btn('Close', () => close(), 'quiet'));
    const words = h('div.words',
      tag ? h('div.tagline.r-' + (kind === 'card' ? 'c' : (tag[0] || 'c').toLowerCase()), tag) : null,
      h('p', rich(text)), ...extra, o.useNote ? h('p.sub.item-note',o.useNote) : null);
    const buttons = h('div.acts', ...acts);
    if (info) return h('div.sheet.card.withresult', h('h2', name),
      h('div.effectlayout', wrap, words, effectView(game, info, run), buttons));
    words.append(buttons);
    if (kind === 'joker') {
      pic.addEventListener('click', () => pic.respond());
      return h('div.sheet.card.character', { 'data-game':game.id }, h('h2', name), h('div.cardbody', wrap, words));
    }
    return h('div.sheet.card', h('h2', name), h('div.cardbody', wrap, words));
  });
}
const RN = ['Joker', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King'], SN = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };
export const cardName = (c, game) => c.up === 'basalt' ? (game==='cheat' ? 'Lead' : game === 'lie' ? 'Fieldstone' : 'Basalt block') : c.rank ? `${RN[c.rank]} of ${SN[c.suit]}` : 'Joker';
export const RANKWORD = RN;
export { cardText };
export function ask(title, text, yes = 'Yes', no = 'No') { return overlay('ask', close => h('div.sheet', h('h2', title), h('p', rich(text)), h('div.acts', btn(yes, () => close(true), 'red'), btn(no, () => close(false), 'quiet')))); }
export function toast(text, pic, ms = 2600) { let box = document.querySelector('.toasts'); if (!box) document.querySelector('#app').append(box = h('div.toasts')); const el = h('div.toast', pic || null, h('span', rich(text))); box.append(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, ms); }

// A table's rule in one short line. Nothing for the ordinary one. full: the whole explanation, where there is room
const many = r => RN[r] + (r === 6 ? 'es' : 's'), PLAIN = ['all', 'standard', 'normal', 'count', 'rank'], SHORT = {
  skips: 'The rank jumps by three', updown: 'One rank up or down', stuck: 'Same rank until somebody calls', free: 'Any rank but the last one', suit: 'Spades, Hearts, Clubs, Diamonds', color: 'Red one turn, black the next', parity: 'Odd one turn, even the next',
  opposites: 'Combos must mix red and black', climb: 'Slap one higher than the last', fall: 'Slap one lower than the last', suits: 'Slap three of a suit in a row', odds: 'Combos count only on odd cards', evens: 'Combos count only on even cards', magic: r => `Slap two cards that add to ${r.number}`, cursed: r => `${many(r.rank)} are cursed`, patience: 'No slaps before five cards', flipped: 'Jacks give 4 chances, aces only 1',
};
const PAIR = { climb: 'One higher', fall: 'One lower', suits: 'Three of a suit', magic: r => `Add to ${r.number}`, opposites: 'red with black', odds: 'Only odd cards', evens: 'Only even cards', patience: 'not before five cards', cursed: r => `${many(r.rank).toLowerCase()} are cursed`, flipped: 'Jacks give 4 chances' };
export function ruleLine(r, full) { if (!r) return ''; if (r.hidden) return full ? 'Hidden rule. Work out what can be slapped' : 'Hidden rule'; if (PLAIN.includes(r.id) && !r.cursed) return ''; if (full && !r.cursed) return r.text; const ids = String(r.id).split('+').filter(x => !PLAIN.includes(x)); if (ids.length > 1 && !full) { const t = ids.map(id => typeof PAIR[id] === 'function' ? PAIR[id](r) : PAIR[id] || '').filter(Boolean).join(', '); return t[0].toUpperCase() + t.slice(1); } const w = r.cursed?.words, one = id => { const t = SHORT[id]; return typeof t === 'function' ? t(r) : t; }; return [...String(r.id).split('+').filter(x => !PLAIN.includes(x)).map(id => one(id) || r.text || r.name), w && `${w[0].toUpperCase() + w.slice(1)} are cursed`].filter(Boolean).join('. '); }
