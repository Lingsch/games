import { mistakeLimit } from '../core/limits.js';
import { allowanceText } from './limits.js';
import { browseDecks } from './deck-browser.js';
import { currentCurve, dealRules } from '../core/pressure.js';
import { earned, moveValue, practiceLimit } from '../core/scoring.js';
import { practiceNeeded } from '../core/table.js';
import { credits } from './presentation.js';
import { controlHelp } from './access.js';
import { openJournal, crewNote } from './runbook.js';
import { castBook } from './castbook.js';
import { outlook } from '../core/outlook.js';
import { practice } from './practice.js';
import { honorState, awardPin, renderHonors } from './honors.js';
import {backName,badgeArt} from '../art/west.js';
import {saloonBoard,WEST_BOARDS} from '../art/saloon.js';
const westName=id=>WEST_BOARDS[id]||backName(id);
import { farmRibbon, farmName } from '../art/farm.js';
export const skin = (g, id) => g==='cheat' ? 'west-'+id : g === 'lie' ? 'farm-' + id : id;
const award = (g, w, n, state) => (g==='cheat' ? badgeArt : g === 'lie' ? farmRibbon : heartJar)(w, n, state);
const cosmetic = (g, n) => g==='cheat' && ['boards','backs'].includes(n.kind) ? westName(n.id) : g === 'lie' && ['boards', 'backs'].includes(n.kind) ? farmName(n.id) : n.name;
import { offlineStatus } from './offline.js';
import { openGuide } from './guide.js';
import { MARKS, markSet } from '../core/marks.js';
import { badge } from '../art/marks.js';
// Title, new run, gates, collection, settings, how to play.
import { h, tap, rich, num, mul, set, save, sfx, canBuzz, music, store, now, clamp, wait, roll, pop, onSetting, safe, zoom, onSize } from './core.js';
import { pausePortraitPainting, livingPortrait, picture, goodPicture, CardEl, DPR } from './cards.js';
import { overlay, btn, closeButton, heldAction, detail, ask, toast, bigPortrait, RAR, TELL, cardName, cardText, ruleLine } from './sheets.js';
import { icon } from './icons.js';
import { portrait, LOOKS } from '../art/looks.js';
import { drawHall, modeArt } from '../art/hall.js';
import { drawBoard, BOARD } from '../art/boards.js';
import { completion } from '../core/progress.js';
import { GAMES } from '../core/index.js';
import * as SHARED from '../content/shared.js';
import { TRIALS } from '../content/trials.js';
import { P } from '../art/props.js';
import { Brush, C, canvas } from '../art/kit.js';

export const GNAME = { slap: 'Slap', lie: 'Lie', cheat:'Cheat' };
const vw = () => { const s = safe(); return (innerWidth - s.l - s.r) / zoom; }, vh = () => innerHeight / zoom;
let hall = {}; function hallCanvas(mode, noTable) { const W = innerWidth, H = innerHeight, k = [mode, W, H, noTable].join(); if (!hall[k]) { if (Object.keys(hall).length > 4) hall = {}; hall[k] = drawHall(W, H, Math.min(2, DPR), mode, { noTable }); } const s = hall[k], c = canvas(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); c.className = 'hall'; return c; }
export class Screen { constructor(app, cls, game) { this.app = app; this.offs = []; this.el = h('div.screen.' + cls, game ? { 'data-game': game } : null); this.offs.push(onSize(() => !this.dead && this.resized?.())); } destroy() { this.dead = true; this.offs.forEach(f => f()); this.el.remove(); } }
export const head = (title, back, extra, saveAndLeave) => h('header.top',
  back ? h('button.ic', { 'aria-label': saveAndLeave ? 'Pause' : 'Back', tap: () => { sfx('click'); back(); } }, icon(saveAndLeave ? 'pause' : 'back')) : h('span.gap'),
  h('h1', title), extra, closeButton(saveAndLeave || back, saveAndLeave ? 'Save and leave' : 'Close'));
export const face = (id, w, game) => bigPortrait(id, w, {}, game);

// --- title --------------------------------------------------------------------------------
export class Title extends Screen {
  constructor(app) {
    super(app, 'title', app.mode);
    this.offs.push(onSetting(k => { if (k === 'big') this.resized(); }));
    this.build(); music('menu', { mode: app.mode });
  }
  resized() { this.build(); this.layout(); }
  layout() {
    const box = this.el.querySelector('.titlebox'), logo = box.querySelector('.logo');
    // Let the lettering give up space before shrinking buttons or hiding words.
    const room = box.clientHeight - box.querySelector('.below').getBoundingClientRect().height - 18;
    const max = box.classList.contains('wide') ? room * .91 : room * .345;
    logo.style.fontSize = Math.max(30, Math.min(max, parseFloat(logo.style.fontSize))) + 'px';
    const m = box.querySelector('.modes').getBoundingClientRect(), l = logo.querySelector('.w4').getBoundingClientRect();
    document.body.style.setProperty('--hint', Math.round(Math.max((l.bottom + m.top) / 2 - 20, m.top - 52)) + 'px');
  }
  build() {
    const {app} = this, m = app.mode, {pins,fresh} = honorState(app);
    const saves = Object.fromEntries(Object.keys(GNAME).map(id => [id, app.savedRun(id)])), saved = saves[m];
    const inset = safe(), W = vw(), H = (innerHeight - inset.t - inset.b) / zoom;
    const wide = W >= 440 && W > H * 1.05, low = wide && H < 480, tight = H < 615;
    const width = Math.floor(Math.min(W - (W < 365 ? 24 : 32), wide ? 668 : 506));
    const gap = width < 360 ? 9 : 13, artW = Math.floor((width - 2 * gap) / 3) - 4;
    const artH = Math.floor(low ? clamp(Math.min(H * .219, H - 204), 42, 100) : clamp(Math.min(H * .164, artW * 1.1), 68, 160));
    const size = zoom * (wide ? Math.min(.108 * W, .195 * H) : Math.min(.252 * W, .134 * H));
    const hook = {
      lie: 'Bluff for points. Catch a lie.',
      cheat: 'Beat the dealer with a card up your sleeve.',
      slap: 'Spot a match. Slap the pile first.',
    };
    this.el.dataset.game = m;
    const mode = (id, name, sub) => {
      const on = id === m, sv = saves[id];
      const card = h('button.mode' + (on ? '.on' : ''), {
        'aria-pressed':String(on), 'data-mode':id,
        tap: e => {
          if (id === app.mode) return;
          app.setMode(id); sfx('switch'); this.build(); this.layout(); music('menu', { mode:id });
          if (e.type === 'keydown') this.el.querySelector('.mode.on').focus({preventScroll:true});
        },
      });
      const art = modeArt(artW, artH, DPR * zoom, id);
      art.className = 'mode-art';
      art.style.height = artH + 'px';
      art.setAttribute('aria-hidden', 'true');
      card.append(art, h('span.mode-caption', h('b', on ? icon('check') : null, name), h('small', sub)));
      if (pins[id]) card.append(awardPin(pins[id]));
      if (sv) card.append(h('i.sv', { 'aria-label':sv }, sv === 'Check saved run' ? '!' : sv.split(',')[0]));
      return card;
    };
    const actions = [
      ['Classic', 'Plain cards', () => app.classic()],
      ['Trials', 'Challenges', () => app.show(new Trials(app))],
      ['Custom', 'Your rules', () => app.show(new Custom(app))],
    ];
    const nav = [
      ['book', 'Collection', () => app.show(new Collection(app))],
      ['journal', 'Journal', () => openJournal(app, setUpEntry(app))],
      ['help', 'Guide', () => openGuide(app.mode)],
      ['board', 'Tables', () => app.show(new Looks(app))],
      ['gear', 'Settings', () => settings(app)],
      ...(__DEV__ ? [['flask', 'Test', () => app.testTable()]] : []),
    ];
    const cls = (wide ? '.wide' : '') + (tight ? '.tight' : '') + (low ? '.low' : '')
      + (width < 345 ? '.slim' : '') + (low && width < 525 ? '.compact' : '');
    this.el.replaceChildren(hallCanvas(m), h('div.light'), h('div.titlebox' + cls,
      h('div.logo', { 'aria-label':'Lie, Cheat and Slap', role:'heading', 'aria-level':'1', style:{fontSize:size+'px'} },
        h('span.w1' + (m === 'lie' ? '.lit' : ''), 'Lie,'), h('span.w2' + (m === 'cheat' ? '.lit' : ''), 'Cheat'),
        h('span.w3', 'and'), h('span.w4' + (m === 'slap' ? '.lit' : ''), 'Slap')),
      h('div.below', {style:{width:width+'px', '--mode-gap':gap+'px'}},
        h('div.modes', {role:'group','aria-label':'Choose a game'},
          mode('lie','Lie','Bullshit'), mode('cheat','Cheat','Crooked 21'), mode('slap','Slap','Egyptian Ratscrew')),
        low && H < 300 ? null : h('p.mode-hook', {'aria-live':'polite'}, hook[m]),
        h('div.plays' + (saved ? '.has-run' : ''),
          saved ? btn(['Continue', h('small', saved)], () => app.resume(), 'gold wide two') : null,
          btn(saved ? 'New run' : 'Play', () => app.show(new Setup(app)), (saved ? 'a' : 'gold') + ' wide'),
          h('div.pairs', actions.map(([n,t,f]) => btn(tight ? n : [n,h('small',t)], f, tight ? 'quiet' : 'quiet two')))),
        h('nav.icons', nav.map(([i,n,f]) => h('button.nav', { tap: () => { sfx('click'); f(); } },
          icon(i), h('span', n, n==='Collection' && fresh[m] ? h('i.pin-dot',{'aria-label':'New achievement'}) : null)))))));
  }
}

// --- choosing a deck and a heart ------------------------------------------------------------
// A journal link pre-fills setup. Starting still goes through the ordinary
// deck and save checks, and the seed uses the current rules and unlocks.
const setUpEntry = app => (mode, row) => {
  if (app.mode !== mode) { app.setMode(mode); music('menu', {mode}); }
  app.show(new Setup(app, row.deck, row));
};
const SAMPLE = { eggbasket: '2H 2S *b', scarecrow: '5C *b 5D', fox: '4S 9D 4C', stampede: '8D 8C 8H', standard: 'AS KH 7D', jacks: 'JS JH JD', queens: 'QS QH QC', kings: 'KS KH KD', aces: 'AS AH AD', pairs: '7S 7H 4C', red: 'KH 9D 3H', black: 'QS 8C 5S', low: '2S 5H 3D', high: 'KS 9H JD', double: '8S 8S 8H', nofaces: '10S 6H 4D', faces: 'KC QH JS', wild: '* 9H *', thief: 'KH *b 5S', oracle: '*b *b AH', glass: '9S~alabaster QH~alabaster 4D~alabaster', blackout: '*b *b *b', opposites: '7H 7S 4C', ascending: '5S 6H 7D', descending: '9C 8H 7S', suits: 'KH 9H 4H', odds: '9S 9H 3D', evens: '8C 8H 4S', magic: '9S 4H 6D', shifting: 'AS *b 7D', cursed: '6S 6H 6C', patience: '3S 7H KD', flipped: 'JC AH QS', hidden: '*b 5H *b', updown: '6S 7H 5D', stuck: '4S 4H 4D', free: 'QS 3H 9D', colors: 'KH 5S 8D', oddeven: '3S 8H 5D', singles: '*b *b 2H', loud: '9S 9H *b', skips: '2S 5H 8D', blindfold: 'KS *b *b', silence: 'QC 6S 2D', confession: '*b AS *b' };
export function deckFan(app, id, w, locked) { const s = (GAMES[app.mode].decks[id]?.sample || (app.mode==='cheat' && ({standard:'AS KH *b',derby:'8S AC 10C',bootleg:'KS KS 2D',sunset:'AD 8H QH',penny:'2S 5H 8C',colt:'2H 3S 6C',aces:'AH AC AS'})[id]) || SAMPLE[id] || SAMPLE[id.replace(/_.*/, '')] || 'AS *b 7D').split(' '), box = h('div.fan', { style: { width: w * 1.9 + 'px', height: w * 1.62 + 'px' } }); s.forEach((t, i) => { let pic; if (locked || t.endsWith('b')) pic = picture('back', { id: skin(app.mode, app.profile.s[app.mode].looks.back) }, w); else if (t === '*') pic = picture('face', { game: app.mode, rank: 0 }, w); else { const [k, up] = t.split('~'), r = k.slice(0, -1), n = { A: 1, J: 11, Q: 12, K: 13 }[r] || +r; pic = picture('face', { game: app.mode, rank: n, suit: k.slice(-1), up }, w); } const d = h('div.f' + i, { style: { width: w + 'px', left: '50%', marginLeft: -w / 2 + 'px', transform: `translate(${(i - 1) * w * .42}px,${Math.abs(i - 1) * w * .07}px) rotate(${(i - 1) * 9}deg)` } }, pic); box.append(d); }); if (locked) box.append(h('i.lock', icon('lock'))); return box; }
export function heartJar(w, n, state) { const c = canvas(w * DPR, w * 1.12 * DPR), x = c.getContext('2d'); x.scale(w * DPR / 100, w * DPR / 100); const col = ['#e9dcb8', '#8fae4a', '#b5623a', '#8f8a86', '#b9762c', '#5d6470', '#e3b04b', '#7a1f2e'][n - 1], a = new Brush(x, 3); a.at(50, 58, .98, 0, b => P.heartjar(b, { c: state === 'locked' ? '#4c453c' : col })); c.style.width = w + 'px'; c.style.height = w * 1.12 + 'px'; return c; }

export class Setup extends Screen {
  constructor(app, selected, entry) { super(app, 'setup', app.mode); this.G = GAMES[app.mode]; this.ids = Object.keys(this.G.decks); this.deck = selected || store.get('deck.' + app.mode, 'standard'); if (!this.G.decks[this.deck] || !app.profile.open(app.mode, 'decks', this.deck)) this.deck = 'standard'; this.heart = entry?.heart ?? app.profile.topHeart(app.mode, this.deck); this.shared = entry?.shared ?? true; this.seed = entry?.seed ?? ''; this.build(); const key = e => { if (document.querySelector('.over') || e.target.tagName === 'INPUT') return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); this.pick(this.ids[clamp(this.ids.indexOf(this.deck) + d, 0, this.ids.length - 1)]); } else if (e.key === 'Escape') app.title(); }; addEventListener('keydown', key); this.offs.push(() => removeEventListener('keydown', key)); }
  shown() { this.center(true); }
  center(instant) {
    const el = this.list.querySelector('.on');
    if (!el || !this.list.clientWidth) return;
    this.list.scrollTo({ left: el.offsetLeft - (this.list.clientWidth - el.offsetWidth) / 2, behavior: instant ? 'instant' : 'smooth' });
  }
  resized() { this.build(); }
  build() {
    const { app, G } = this, g = app.mode, cw = clamp(Math.min(vw() * .31, vh() * .185), 64, 150); this.list = h('div.decks');
    this.ids.forEach(id => { const d = G.decks[id], open = app.profile.open(g, 'decks', id), mk = app.profile.cleared(g, id); const el = h('button.deck' + (open ? '' : '.locked'), { 'aria-label': d.name, tap: () => this.pick(id) }, deckFan(app, id, cw, !open), h('b', d.name), mk ? h('div.mark' + (mk === 8 ? '.complete' : ''), award(g, 21, app.profile.mark(g, id)), mk + '/8') : null); el.dataset.id = id; this.list.append(el); });
    this.info = h('div.info'); this.hearts = h('div.hearts'); this.htext = h('div.htext', { 'aria-live': 'polite' }); this.heading = h('h3'); const seed = h('input', { type: 'text', placeholder: 'Random', maxlength: '12', 'aria-label': 'Seed', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', on: { input: e => this.seed = e.target.value.trim().toUpperCase() } }); seed.value = this.seed;
    const sh = g === 'slap' ? h('button.check' + (this.shared ? '.on' : ''), { role: 'switch', 'aria-checked': String(this.shared), tap: e => { this.shared = !this.shared; sh.classList.toggle('on', this.shared); sh.setAttribute('aria-checked', this.shared); sfx('click'); } }, h('i', icon('check')), h('span', 'One deck for the whole table')) : null;
    this.go = btn('Sit down', () => this.start(), 'gold wide'); this.el.replaceChildren(hallCanvas(g, true), h('div.veil'), head('Choose deck', () => app.title(), h('button.db-open', {tap:()=>this.browse()},icon('grid'),'All decks')), h('div.body', this.list, this.info, this.heading, this.hearts, this.htext, h('div.opts', sh, h('label.seed', h('span', 'Seed'), seed))), h('footer.duo', btn([icon('book'), 'Practice'], () => practice(g), 'quiet train'), this.go)); this.pick(this.deck, true);
  }
  async browse() {
    sfx('click');
    const id = await browseDecks(this);
    if (!id || this.dead) return;
    this.pick(id, true);
    // On short landscape screens, bring the rule above the footer.
    const body = this.el.querySelector('.body'), rule = this.info.querySelector('p');
    body.scrollTop = 0;
    const overflow = rule.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom;
    if (overflow > -12) body.scrollTop = Math.ceil((overflow + 18) / zoom);
    this.list.querySelector('.on').focus({preventScroll:true});
    sfx('click');
  }
  pick(id, quiet) {
    const { app, G } = this, g = app.mode, p = app.profile, d = G.decks[id], open = p.open(g, 'decks', id);
    const goal = p.goal(g, 'decks', id), count = p.cleared(g, id), changed = id !== this.deck;
    this.deck = id;
    if (!quiet) sfx('click');
    for (const e of this.list.children) {
      const on = e.dataset.id === id;
      e.classList.toggle('on', on);
      e.setAttribute('aria-pressed', String(on));
    }
    this.center(quiet);
    this.info.replaceChildren(h('h2', d.name), h('p', rich(d.text)), !open && goal
      ? h('p.goal', icon('lock'), h('span', goal.text + (goal.need > 1 ? ` (${num(goal.have)} of ${num(goal.need)})` : '')))
      : h('p.goal.ok', `Deck ${this.ids.indexOf(id) + 1} of ${this.ids.length}`));
    this.heading.textContent = (g==='cheat' ? 'Badges' : g === 'lie' ? 'Ribbons' : 'Hearts') + ' · ' + count + ' of 8' + (count === 8 ? ' · Mastered' : '');
    this.go.disabled = !open;
    this.go.classList.toggle('off', !open);
    this.pickHeart(changed ? p.topHeart(g, id) : this.heart, true);
  }
  pickHeart(n, quiet) {
    const { app, G, deck } = this, g = app.mode, p = app.profile, top = p.topHeart(g, deck);
    const open = p.open(g, 'decks', deck), name = G.decks[deck].name;
    if (!quiet && (!open || n > top)) {
      sfx('no');
      this.htext.replaceChildren(h('b', G.hearts[n - 1].name), h('span', open
        ? `Win on ${G.hearts[top - 1].name} with ${name} next. Beat each difficulty in order with this deck.`
        : `Unlock ${name} first.`));
      return;
    }
    this.heart = n;
    if (!quiet) sfx('click');
    this.hearts.replaceChildren(...G.hearts.map((x, i) => {
      const k = i + 1, locked = !open || k > top, won = p.beaten(g, deck, k), on = open && k === n;
      const state = won ? 'Beaten' : locked ? 'Locked' : 'Open';
      return h('button.hj' + (on ? '.on' : '') + (locked ? '.locked' : '') + (won ? '.won' : ''), {
        'aria-label': x.name + ', ' + state, 'aria-pressed': String(on), tap: () => this.pickHeart(k),
      }, award(g, clamp((vw() - 92) / 8, 22, 46), k, locked ? 'locked' : ''),
      won ? h('i.hw', icon('check')) : locked ? h('i.hl', icon('lock')) : null);
    }));
    const cap = mistakeLimit(g,n);
    let rule = G.hearts[n-1].text;
    if (cap) rule = 'You get '+cap+(g==='lie'?' wrong calls per table.':' burns per gate.')+
      ' One more ends the run. '+rule;
    else if (n>1) rule += ' Earlier rules still apply.';
    if (g==='cheat') {
      const changes=G.decks[deck].tableRules || {};
      const rules=G.levelRules(n,dealRules({deck,rules:{},mode:'run',curve:currentCurve},G.levelRules(n)));
      const deals=rules.deals+(changes.deals||0), cost=rules.cost+(changes.cost||0), limit=rules.maxHeat+(changes.maxHeat||0);
      const extra=G.hearts[n-1].rules.bets && n>1 ? ' '+G.hearts[n-1].text : n===1 || n===8 ? ' Most bosses add a deal.' : '';
      rule=deals+' deals. Swaps cost '+cost+' heat. Get caught at '+limit+'.'+extra;
    }
    this.htext.replaceChildren(...(open ? [h('b', G.hearts[n-1].name), h('span',rule)]
      : [h('span','Unlock this deck to begin at '+G.hearts[0].name+'.')]));
  }
  start() { const { app } = this; if (!app.profile.open(app.mode, 'decks', this.deck) || this.heart > app.profile.topHeart(app.mode, this.deck)) return; store.set('deck.' + app.mode, this.deck); store.set('heart.' + app.mode, this.heart); app.newRun({ deck: this.deck, heart: this.heart, shared: this.shared, seed: this.seed || undefined }); }
}

// --- the gate: three tables ------------------------------------------------------------------
export class Gate extends Screen {
  constructor(app) { super(app, 'gate', app.run.s.game); this.big = 0; this.build(); music('gate', { mode: app.run.s.game }); }
  resized() { this.layout(); }
  // When an upright screen has room to spare, the people you are about to face get it
  layout() {
    if (this.big) { this.big = 0; this.build(); } if (vw() > vh() * 1.05) return; const q = s => this.el.querySelector(s).getBoundingClientRect(), b = this.el.querySelector('.body'), room = (b.getBoundingClientRect().height - 30 - (b.lastElementChild.getBoundingClientRect().bottom - b.firstElementChild.getBoundingClientRect().top) + q('.cur').height - q('.cur .about').height) / zoom - 44; if (room >= 92) { this.big = Math.min(room, 300); this.build(); }
  }
  lineup(o, G) {
    const R = o.rivals.map(r => ({ id: r.id, name: r.name, boss: !!G.gatekeepers[r.id] })), n = R.length, inner = Math.min(vw(), 820) - 60, chief = o.kind === 'gatekeeper' && R.filter(r => r.boss).length === 1; let best = null;
    for (const rows of n > 3 ? [1, 2] : [1]) { const per = Math.ceil(n / rows), more = chief && rows === 1 && n > 1 ? .26 : 0, w = Math.min(n === 1 ? 168 : 148, (inner - (per - 1) * 10) / (per + more), (this.big / rows - 20) / (1.16 * (1 + more))); if (!best || w > best.w * (n > 4 ? 1.12 : 1.3)) best = { rows, per, more, w }; }
    const { w, per, more } = best; if (chief) { const c = R.splice(R.findIndex(r => r.boss), 1)[0]; R.splice(Math.floor(per / 2), 0, c); } const two = R.some(r => r.name.length * (r.boss && more ? 8 : 7.1) > w * (r.boss && more ? 1 + more : 1) + 9), box = h('div.lineup' + (two ? '.longn' : ''), { style: { maxWidth: per * w * (1 + more) + per * 10 + 'px' } });
    for (const r of R) { const plain = set.cast === 'none' && !r.boss, k = r.boss && more ? 1 + more : 1; box.append(h('div.fc' + (r.boss ? '.keeper' : '') + (r.boss && more ? '.chief' : ''), { style: { width: w * k + 'px' } }, face(plain ? 'shades' : r.id, w * k, G.id), h('b', plain ? 'A stranger' : r.name))); } return box;
  }
  build() {
    const { app } = this, run = app.run, G = run.game, s = run.s, o = run.offer(), pw = clamp(Math.min(vw() * .17, vh() * .105), 54, 104); this.el.dataset.game = s.game; const rows = [];
    const forecast = outlook(run);
    const coming = i => run.targetAt(o.gate, i);
    for (let i = 0; i < 3; i++) { const cur = i === o.round, done = i < o.round, bossId = i === 2 ? (cur ? o.gatekeeper : run.keeperAt(o.gate)) : null, keeper = bossId && G.gatekeepers[bossId]; const bet = cur ? o.bet : done ? 0 : coming(i), pay = cur ? o.pay : 3 + i;
      const tall = cur && this.big > 0; let faces = h('div.faces'); const ids = cur ? o.rivals.map(r => r.id) : keeper ? [bossId] : []; if (tall) { faces = this.lineup(o, G); if (keeper && o.rivals.length===1) faces.querySelector('.fc b')?.remove(); } else if (ids.length) { const n = ids.length, w = n > 2 ? pw * .8 : pw, step = n > 1 ? Math.max(20, Math.min(w * (n > 2 ? .72 : .88), (vw() * .4 - w) / (n - 1))) : 0; ids.forEach((id, k) => { const f = face(set.cast === 'none' && !G.gatekeepers[id] ? 'shades' : id, w, G.id); f.style.marginLeft = k ? step - w + 'px' : 0; faces.append(f); }); } else faces.append(h('div.noface', { style: { width: pw + 'px', height: pw * 1.16 + 'px' } }, done ? icon('check') : h('b', i === 2 ? '?' : String(i + 1))));
      rows.push(h('section.seatrow' + (tall ? '.tall' : '') + (cur ? '.cur' : done ? '.done' : '.next') + (i === 2 ? '.boss' : ''), faces, h('div.about', h('h2', keeper ? keeper.name : ['First table', 'Second table', 'Gatekeeper'][i]), keeper ? h('small.ttl', keeper.title) : cur && !tall ? h('small.ttl', o.rivals.map(r => set.cast === 'none' ? 'A stranger' : r.name).join(', ')) : null, keeper ? h('button.power.bosshelp', { tap: () => openGuide(s.game, 'boss-' + bossId, s) }, rich(run.text('gatekeeper', bossId)), icon('help')) : null, bet && !done ? h('div.betline', h('span', 'Bet ', h('b', num(bet))), cur && s.mode==='run' && s.game!=='cheat' ? h('span',s.game==='slap'?'Sweep ×3 ':'Out ×2 ',h('b',num(Math.ceil(bet/(s.game==='slap'?3:2))))) : null, h('span', 'Pays ', h('b.g', icon('ring'), String(pay)))) : null, cur && forecast ? h('div.table-limit', icon('cards'), forecast.limit + ' ' + forecast.unit + 's' + (s.game==='cheat'?'':' till dawn')) : null, cur && forecast?.mistakes ? h('div.table-limit.allowance', allowanceText(forecast.mistakes)) : null, cur && ruleLine(o.rule, true) ? h('p.rl', ruleLine(o.rule, true)) : null)));
    }
    const flat = vw() > vh() * 1.3 && vh() < 460; this.el.classList.toggle('flat', flat); /* a phone held sideways: tables on the left, the omen and your jokers on the right */ const om = o.omen && G.omens[o.omen]; const skip = o.kind !== 'gatekeeper' && om ? h('div.omen', h('div', h('b', om.name), h('p', rich(run.text('omen', o.omen)))), btn('Skip this table', () => this.skip(), 'quiet small')) : null;
    this.el.replaceChildren(hallCanvas(s.game, true), h('div.veil'), head(o.gate > 8 ? `Gate ${o.gate}, past the end` : `Gate ${o.gate} of ${s.gates || 8}`, () => app.pauseMenu(null), h('div.purse', icon('ring'), h('b', num(s.gold))), () => app.title()), flat ? h('div.body', h('div.rows', ...rows), h('div.side', skip, new Shelf(app, run, { w: (vw() - 38) / 2.25 + 26 }).el)) : h('div.body', h('div.rows', ...rows), skip, new Shelf(app, run).el), h('footer.duo', btn('Deck', () => showDeck(run), 'quiet'), btn(s.game !== 'slap' ? 'Moves' : 'Combos', () => showCombos(run), 'quiet'), btn('Sit down', () => app.sit(), 'gold')));
  }
  async skip() { const r = this.app.run.skipTable(); sfx('omen'); if (!r.ok) return; this.app.saveRun(true); const run = this.app.run, o = run.game.omens[r.omen], did = r.did || []; if (run.s.phase !== 'jar') { if (did.length) showDid(run, did); else toast(`{${o.name}}. ${run.text('omen', r.omen)}`); } this.app.route(); }
}

// Your jokers and items, shown on gates and in the market. Tap for details, drag to reorder.
export class Shelf {
  constructor(app, run, o = {}) { this.app = app; this.run = run; this.o = o; this.el = h('div.shelf'); this.build(); }
  build() {
    const { run } = this, G = run.game, s = run.s, nj = Math.max(s.jokers.length + Math.max(0, run.jokerSpace()), 1), ni = Math.max(s.items.length + Math.max(0, run.itemSpace()), 1), jw = Math.floor(Math.min(vh() * .115, 96, ((this.o.w || Math.min(vw(), 820)) - 26 - 14 - 5 * (nj - 1) - 5 * (ni - 1)) / (nj + .78 * ni))), iw = Math.floor(jw * .78); this.jw = jw; const J = this.row = h('div.sj'); s.jokers.forEach((j, i) => { const el = h('div.jk.st' + (G.jokers[j.id].use ? '.usable' : ''), { style: { width: jw + 'px', height: jw * 1.4 + 'px' } }, livingPortrait(G, j.id, jw, 'shelf')); if (j.finish) el.append(h('i.fin.' + j.finish)); this.drag(el, j, J); J.append(el); });
    const free = run.jokerSpace ? run.jokerSpace() : 0; for (let k = 0; k < Math.min(free, 8); k++) J.append(h('i.slot', { style: { width: jw + 'px', height: jw * 1.4 + 'px' } })); const I = h('div.si'); s.items.forEach((it, i) => { const el = h('div.it'+(it.armed?'.armed':''), { 'aria-label':run.name(it.kind,it.id)+(it.armed?', armed':''), style: { width: iw + 'px', height: iw * 1.4 + 'px' } }, goodPicture(G, it, iw)); tap(el, () => this.item(i)); I.append(el); }); const ir = run.itemSpace ? run.itemSpace() : 0; for (let k = 0; k < Math.min(ir, 4); k++) I.append(h('i.slot', { style: { width: iw + 'px', height: iw * 1.4 + 'px' } }));
    this.el.replaceChildren(h('div.lab', h('span', `${G.cast.group} · ${s.jokers.length} of ${run.jokerRoom()}`), h('span', `Items ${s.items.length} of ${run.itemRoom()}`)), h('div.rowz', J, I));
  }
  saleAction(kind, i) {
    const { run } = this, price = run.worth(kind, i);
    const slot = () => (kind === 'joker' ? run.s.jokers : run.s.items)[i];
    const owned = slot(), name = run.name(kind === 'joker' ? 'joker' : owned.kind, owned.id);
    return { label: `Sell for ${price}`, cls: 'red', fn: async () => {
      if (set.confirmSales !== false) {
        const payout = price ? `You’ll get {${price} gold}.` : 'You won’t get any gold.';
        if (!await ask(`Sell ${name}?`, payout + ' You can’t undo a sale.', 'Sell', 'Keep')) return;
      }
      if (this.app.run !== run || slot() !== owned || run.worth(kind, i) !== price) return;
      const r = run.sell(kind, i);
      sfx(r.ok ? 'sell' : 'no');
      if (r.ok) this.changed(r.did);
    } };
  }
  joker(i) {
    const { run } = this, j = run.s.jokers[i], acts = [];
    const step = (label, direction) => ({ label, cls: 'quiet', fn: () => {
      const current = run.s.jokers.indexOf(j);
      if (current >= 0) this.move(current, current + direction);
    } });
    if (i > 0) acts.push(step('Move left', -1));
    if (i + 1 < run.s.jokers.length) acts.push(step('Move right', 1));
    acts.push(this.saleAction('joker', i));
    detail({ game: run.game, run, kind: 'joker', i, actions: acts, contribution: crewNote(run, j) });
  }

  // Moving changes effect order. Keep the actual card nodes, their canvases,
  // the market artwork, scroll position and gesture targets in place.
  move(from, to, dragOffset) {
    const { run, row } = this, card = row.children[from];
    if (!card || !this.el.isConnected || this.app.run !== run || from === to) return;
    pausePortraitPainting();
    const deals = run.val('deals', 0);
    if (!run.move(from, to).ok) return;
    row.insertBefore(card, row.children[to + (to > from ? 1 : 0)] || null);
    const step = this.jw + 5, dx = (from - to) * step;
    if (!set.calm) {
      const slide = (el, x) => {
        if (!x) return;
        el.animate([{transform:'translateX(' + x + 'px)'}, {transform:'none'}],
          {duration:145, easing:'cubic-bezier(.15,.75,.35,1)'});
      };
      slide(card, dx + (dragOffset || 0));
      if (dragOffset == null) slide(row.children[from], -dx);
    }
    const limitChanged = deals !== run.val('deals', 0);
    if (this.o.onMove) this.o.onMove(limitChanged);
    else if (limitChanged) {
      const label = this.app.screen.el.querySelector('.table-limit');
      if (label) label.replaceChildren(icon('cards'), outlook(run).limit + ' deals');
    }
    // Batch rapid moves just past the drop. The existing lifecycle flushes
    // pending writes on backgrounding, leaving the screen or starting play.
    this.app.saveRun(false, false, 115);
    sfx('deal');
  }
  item(i) {
    const {run,app}=this, it=run.s.items[i];
    if(!it)return;
    const def=run.definition(it.kind,it.id);
    const current=()=>app.run===run && run.s.items[i]===it;
    detail({game:run.game,run,kind:it.kind,id:it.id,actions:[this.saleAction('item',i)],
      ...heldAction(run,i),use:async()=>{
        if(!current())return;
        const targets=def.targets ? await pickCards(run,def,tt=>run.canUse(i,tt)) : [];
        if(!targets || !current())return;
        const r=run.useItem(i,targets);
        if (!r.ok) {sfx('no');toast(cant(it.id,r.why));return;}
        sfx('power');
        if (r.armed!=null) toast(r.armed?'Armed for the next opportunity.':'Disarmed. Kept in Items.');
        else showDid(run,r.did);
        this.changed(r.did);
      }});
  }
  changed(did) { this.app.saveRun(true); (this.o.onChange || (() => this.app.screen.build?.()))(did); }
  drag(el, character, row) {
    el.style.touchAction = 'pan-y';
    el.classList.add('tap');
    el.tabIndex = 0;
    el.dataset.key = character.key;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', this.run.game.jokers[character.id].name);
    const index = () => this.run.s.jokers.indexOf(character);
    const open = () => { if (index() >= 0) { sfx('click'); this.joker(index()); } };
    el.addEventListener('keydown', e => {
      if (e.repeat || !['Enter', ' '].includes(e.key)) return;
      e.preventDefault(); e.stopPropagation(); open();
    });
    el.addEventListener('click', e => { if (!e.detail && !e.defaultPrevented) open(); });

    let start, y, from, target, moved, dx;
    el.addEventListener('pointerdown', e => {
      if (e.button || e.isPrimary === false || this.pointer != null || index() < 0) return;
      pausePortraitPainting();
      this.pointer = e.pointerId;
      start = e.clientX; y = e.clientY; from = target = index(); dx = 0; moved = false;
      el.setPointerCapture(e.pointerId);
    });
    const steer = e => {
      dx = (e.clientX - start) / zoom;
      const pitch = this.jw + 5, n = this.run.s.jokers.length;
      dx = clamp(dx, -from * pitch - 12, (n - 1 - from) * pitch + 12);
      el.style.transform = 'translate3d(' + dx + 'px,' + (set.calm ? 0 : -7) + 'px,0)';
      const next = clamp(from + Math.round(dx / pitch), 0, n - 1);
      if (next === target) return;
      target = next;
      for (let i=0; i<n; i++) {
        if (i === from) continue;
        const shift = i > from && i <= target ? -pitch : i < from && i >= target ? pitch : 0;
        row.children[i].style.transform = shift ? 'translateX(' + shift + 'px)' : '';
      }
    };
    el.addEventListener('pointermove', e => {
      if (this.pointer !== e.pointerId) return;
      if (!moved) {
        if (Math.abs(e.clientX - start) <= 7) return;
        moved = true;
        for (const node of row.children) node.getAnimations?.().forEach(a => a.cancel());
        row.classList.add('dragging'); el.classList.add('lifted');
      }
      steer(e);
    });
    const finish = (e, cancel) => {
      if (this.pointer !== e.pointerId) return;
      this.pointer = null;
      if (moved) {
        if (!cancel) steer(e);
        row.classList.remove('dragging'); el.classList.remove('lifted');
        for (const node of row.children) node.style.transform = '';
        if (!cancel && from !== target && index() === from) this.move(from, target, dx);
      } else if (!cancel && Math.abs(e.clientY - y) < 13) open();
    };
    el.addEventListener('pointerup', e => finish(e, false));
    for (const type of ['pointercancel','lostpointercapture']) el.addEventListener(type, e => finish(e,true));
  }
}
export const WHYNOT = { gold: 'Not enough gold.', room: 'No room for that.', targets: 'Pick the right number of cards.', phase: 'Not now.', sold: 'Already sold.' };

const CANT = { s_names: 'No room for more items.', s_voices: 'No room for more items.', s_purse: 'You have no gold for this.', s_market: 'Recruit someone first.', s_company: 'Your row is full.', s_again: 'There is nothing to repeat yet, or no room for it.', s_shine: 'You need someone in your row without a finish.', s_forgetting: 'Your deck has to keep at least 14 cards.', s_becoming: 'Pick two different cards.', c_thin: 'Choose someone who still uses a slot.', c_jewels: 'Recruit someone first.', c_twin: 'Recruit someone first.', c_guest: 'Your row is full.', c_soul: 'No eligible Legendary is available.' };
export const cant = (id, why) => why === 'targets' ? WHYNOT.targets : CANT[id] || WHYNOT[why] || 'That can’t be used now.';
export function showDid(run, did = []) { // say what a spell or god did
  const G = run.game;
  const ups = did.filter(d => d.type === 'combo'); if (ups.length > 3) toast(`{${ups.length} ${G.id !== 'slap' ? 'moves' : 'combos'}} went up a level`); for (const d of did) { if (d.type === 'combo' && ups.length > 3) continue; if (d.type === 'combo') toast(`{${G.combos[d.id].name}} is now level ${d.level}`); else if (d.type === 'known') toast(`You can now use {${G.combos[d.id].name}}`); else if (d.type === 'gold' && d.amount) toast((d.amount > 0 ? 'You gain ' : 'You lose ') + `{${Math.abs(d.amount)} gold}`); else if (d.type === 'jokerNew') toast(`{${G.jokers[d.id]?.name || 'A ' + G.cast.one}} joins you`, d.id ? goodPicture(G, { kind: 'joker', id: d.id }, 34) : null); else if (d.type === 'joker' && d.finish) toast(`{${G.jokers[d.id].name}} is now ${G.finishes[d.finish].name}`); else if (d.type === 'jokerGone') toast(`{${G.jokers[d.id]?.name || 'A ' + G.cast.one}} is gone`); else if (d.type === 'item') toast(`You get {${run.name(d.kind, d.id)}}`); else if (d.type === 'gatekeeper') toast(`{${G.gatekeepers[d.id].name}} now stands at this gate`); else if (d.type === 'nothing') toast('Nothing happens this time.'); }
  const cards = did.filter(d => ['card', 'cardNew', 'cardGone'].includes(d.type)); if (cards.length) { const c = cards.filter(d => d.type === 'card').length, n = cards.filter(d => d.type === 'cardNew').length, g = cards.filter(d => d.type === 'cardGone').length; if (c && c <= 3) for (const d of cards.filter(d => d.type === 'card')) toast(`{${cardName(d.card, run.s.game)}}`, picture('face', { ...d.card, game: run.s.game }, 34)); else if (c) toast(`{${c} cards} changed`); if (n) toast(`{${n === 1 ? '1 card' : n + ' cards'}} added to your deck`, picture('face', { ...cards.find(d => d.type === 'cardNew').card, game: run.s.game }, 34)); if (g) { const G1 = cards.filter(d => d.type === 'cardGone' && d.card); if (g <= 2 && G1.length === g) for (const d of G1) toast(`{${cardName(d.card, run.s.game)}} is gone from your deck`, picture('face', { ...d.card, game: run.s.game }, 34)); else toast(`{${g} cards} gone from your deck`); } }
}

// --- your deck, and picking cards from it ------------------------------------------------------
const deckW = () => { const room = Math.min(vw(), 760) - 66, per = room > 560 ? 13 : 7; return Math.floor((room - (per - 1) * 4) / per); };
function deckGrid(run, sel, onTap, w) { const by = { S: [], H: [], C: [], D: [], x: [] }; for (const c of run.s.cards) (by[c.suit] || by.x).push(c); const g = h('div.dgrid'); for (const k of ['S', 'H', 'C', 'D', 'x']) { if (!by[k].length) continue; const row = h('div.drow'); by[k].sort((a, b) => (b.rank || 0) - (a.rank || 0)).forEach(c => { const el = h('button.dc', { 'aria-label': cardName(c, run.s.game) + (c.mark ? ', ' + MARKS[c.mark].name : ''), style: { width: w + 'px', height: w * 1.4 + 'px' } }, picture('face', { ...c, game: run.s.game }, w)); el.dataset.id = c.id; if (c.mark) el.classList.add('marked'); tap(el, () => onTap(c, el)); row.append(el); }); g.append(row); } return g; }
export function markList(game, ids, choose) {
  return h('div.marklist', ids.map(id => {
    const m = MARKS[id];
    return h(choose ? 'button.markrow' : 'div.markrow', choose ? { tap: () => choose(id) } : null,
      badge(id), h('div', h('h3', m.name), h('p', rich(m.text))), choose ? h('b.markgo', '›') : null);
  }));
}

export function markGuide(game) {
  return overlay('markguide', close => h('div.sheet', h('h2', game === 'cheat' ? 'Frontier marks' : game === 'slap' ? 'Hieroglyphs' : 'Emoji marks'),
    h('p', `A mark stays with its card for the run, alongside any material and ${game==='cheat' ? 'brand' : game === 'lie' ? 'ribbon' : 'cartouche'}. ` +
      'Look for Add a card or Mark a card under Services at the market.'),
    markList(game, Object.keys(markSet(game))), h('div.acts.stick', btn('Close', () => close(), 'quiet'))));
}

export function showDeck(run) {
  const s = run.s, marked = s.cards.filter(c => c.mark), canMark = run.ownDeck() && s.mode !== 'classic';
  const inspect = c => detail({ game: run.game, run, kind: 'card', card: c, guide: c.up ? () => openGuide(s.game, 'material-' + c.up, s) : null });
  return overlay('deckview', close => {
    const shared = s.game !== 'slap' || s.rules.shared;
    const note = shared ? 'Everyone draws from this deck.' : 'Only you draw from this deck.';
    const all = deckGrid(run, null, inspect, deckW()), body = h('div', all);
    let filtered = false;
    const toggle = marked.length ? btn('Show ' + marked.length + ' marked', () => {
      filtered = !filtered;
      toggle.textContent = filtered ? 'Show all ' + s.cards.length : 'Show ' + marked.length + ' marked';
      toggle.setAttribute('aria-pressed', String(filtered));
      if (!filtered) return body.replaceChildren(all);
      const rows = marked.map(c => h('button.cardoffer', { tap: () => inspect(c) },
        h('span.gp', picture('face', { ...c, game: s.game }, 96)),
        h('div', h('h3', cardName(c, s.game)), h('b', MARKS[c.mark].name), h('p', rich(cardText(run.game, c))))));
      body.replaceChildren(h('div.cardoffers', rows));
    }, 'small markedonly') : h('b', '0 marked');
    return h('div.sheet.big', h('h2', `Your deck, ${s.cards.length} cards`),
      h('p.sub', note + (canMark && !marked.length ? ' Look for Add a card or Mark a card under Services at the market.' : '')),
      canMark ? h('div.markhead', toggle, btn('All 16 marks', () => markGuide(s.game), 'small quiet'), btn('Materials', () => openGuide(s.game, 'materials', s), 'small quiet')) : null,
      body, h('div.acts', btn('Close', () => close(), 'quiet')));
  });
}
export function pickCards(run, def, ok) { const max = Math.min(def.targets.max, run.s.cards.length), min = def.targets.min, sel = []; return overlay('deckview', close => { const go = btn(def.inscribe ? 'Pick a card' : 'Use', () => close(sel.map(c => c.id)), 'gold off'); const note = h('p', rich(def.text)); const upd = () => { go.classList.toggle('off', sel.length < min || (ok && !yes(ok(sel.map(c => c.id))))); go.textContent = def.inscribe ? (sel.length ? 'Apply ' + def.name : 'Pick a card') : sel.length ? `Use on ${sel.length}` : 'Use'; }; const yes = r => r === true || r?.ok; return h('div.sheet.big' + (def.inscribe ? '.inscribe' : ''), h('h2', def.name), note, h('p.sub', def.inscribe ? 'Choose one unmarked card.' : def.id === 's_becoming' ? 'Pick the card to change first, then the card to copy.' : min === max ? `Pick ${max}.` : `Pick up to ${max}.`), deckGrid(run, sel, (c, el) => { if (def.inscribe && c.mark) { sfx('no'); toast('That card already has a mark.'); return; } const i = sel.indexOf(c); if (i >= 0) { sel.splice(i, 1); el.classList.remove('sel'); } else { if (sel.length >= max) { const old = sel.shift(); el.closest('.dgrid').querySelector(`[data-id="${old.id}"]`)?.classList.remove('sel'); } sel.push(c); el.classList.add('sel'); } sfx('tick'); upd(); }, deckW()), h('div.acts.stick', go, btn('Cancel', () => close(null), 'quiet'))); }, { stay: false }).then(r => r || null); }

const EX = { pyramid: '2S 7H 5D', double: '7S 7H', ten: '6D 4C', sandwich: '7S 2H 7D', topbottom: '9C … 9H', marriage: 'KH QS', sixnine: '6S 9D', run: '4S 5H 6D 7C', triple: '8S 8H 8D', four: '5S 5H 5D 5C', flush: '3H 9H KH', mirror: '4S 7H 7C 4D', fifteen: '8S 7H', twentyone: '9S 7H 5D', joker: '*', climb: '5S 6H', fall: '9C 8H', magic: '9S 4H', challenge: 'KS' };
export function exampleCards(str, w = 34, game = 'slap') { return h('span.exs', str.split(' ').map(t => t === '…' ? h('i', '…') : h('span', { style: { width: w + 'px' } }, t === '*' ? picture('face', { game, rank: 0 }, w) : t.endsWith('b') && t[0] === '*' ? picture('back', { id: 'lotus' }, w) : picture('face', { rank: { A: 1, J: 11, Q: 12, K: 13 }[t.slice(0, -1)] || +t.slice(0, -1), suit: t.slice(-1) }, w)))); }
export function comboRow(G, id, st, known, state) {
  const c = G.combos[id], level=st?.level || 1;
  const {chips,mult}=moveValue(state,c,level);
  const xp=G.id==='cheat' ? 6 : practiceNeeded(level);
  return h('button.combo' + (known ? '' : '.unk'), {tap:()=>openGuide(G.id,id,state)},
    h('div.cname',h('b',c.name,icon('help')),h('p',c.text)),
    EX[id] && G.id==='slap' ? exampleCards(EX[id],30,G.id) : null,
    h('div.cval',h('small','Level '+level),
      mult ? [h('span.vc',num(chips)),h('i','×'),h('span.vm',mul(mult))] :
        h('span.vc',{style:{gridColumn:'1/4'}},'+'+num(chips)+' Base'),
      known && earned(state) ? h('small',(st?.xp || 0)+' / '+xp+' XP') : null));
}
export function showCombos(run) {
  const G=run.game, s=run.s, known=new Set(G.id==='lie'?Object.keys(G.combos):s.known || G.startCombos || Object.keys(G.combos));
  const ids=Object.keys(G.combos).filter(i=>known.has(i)||i==='challenge'||!G.combos[i].hidden);
  const K=ids.filter(i=>known.has(i)||i==='challenge');
  const U=ids.filter(i=>!K.includes(i)&&!['climb','fall','magic','joker'].includes(i));
  const card=G.id==='cheat'?'Wanted Posters':G.id==='lie'?'Tractor Cards':'God cards';
  const what=G.id==='slap'?'combo':'move';
  const limit=practiceLimit(s);
  const hint=earned(s) ? 'At Gate '+s.gate+', each '+what+' can earn '+limit+' practice XP per table. '+card+' raise levels immediately.' :
    'Tap a name for the rule and an example. Use '+card+' to level up faster.';
  return overlay('combos',close=>h('div.sheet.big',h('h2',G.id!=='slap'?'Moves':'Combos'),h('p.sub',hint),
    ...K.map(i=>comboRow(G,i,s.combos[G.combos[i].level || i],true,s)),
    U.length?h('h3','Not learned yet. The market sells them'):null,
    ...U.map(i=>comboRow(G,i,null,false,s)),h('div.acts',btn('Close',()=>close(),'quiet'))));
}

// --- collection ---------------------------------------------------------------------------------
export class Collection extends Screen {
  constructor(app) { super(app, 'coll', app.mode); this.tab = 'jokers'; this.offs.push(()=>this.io?.disconnect()); this.build(); }
  resized() { this.fill(); }
  build() { const G = GAMES[this.app.mode]; this.tabs = h('div.tabsrow'); this.body = h('div.body.grid'); this.el.replaceChildren(hallCanvas(this.app.mode, true), h('div.veil'), head(GNAME[this.app.mode] + ' collection', () => this.app.title()), this.tabs, this.body); this.fill(); }
  fill() {
    const { app } = this, g = app.mode, G = GAMES[g], pr = app.profile, T = [['jokers', G.cast.many], ['honors', 'Achievements'], ['record', 'Record'], ['progress', 'Progress'], ['legends', G.cast.legends], ['gods', g==='cheat' ? 'Posters' : g === 'lie' ? 'Tractor Cards' : 'Gods'], ['spells', 'Spells'], ['curses', 'Curses'], ['amulets', 'Amulets'], ['rivals', 'Regulars'], ['gatekeepers', 'Gatekeepers']]; this.tabs.replaceChildren(...T.map(([id, n]) => h('button.tb' + (this.tab === id ? '.on' : ''), { tap: () => { this.tab = id; sfx('click'); this.fill(); this.body.scrollTop = 0; } }, n))); requestAnimationFrame(() => this.tabs.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' })); this.io?.disconnect(); const w = clamp((Math.min(vw(), 900) - 30) / Math.max(4, Math.floor(Math.min(vw(), 900) / 92)) - 8, 62, 100);
    if (this.tab === 'jokers' || this.tab === 'legends') return castBook(this);
    if (this.tab === 'honors') return renderHonors(this);
    if (this.tab === 'progress') return this.progress();
    if (this.tab === 'record') return this.record();
    const kind = { gods:'god', spells:'spell', curses:'curse', amulets:'amulet', rivals:'rival', gatekeepers:'gatekeeper' }[this.tab];
    const all = Object.keys(G[this.tab]), seen = all.filter(i => pr.found(g,kind,i));
    const people = kind === 'rival' || kind === 'gatekeeper';
    const io = this.io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); e.target._draw(); }
    }, {root:this.body,rootMargin:'300px'});
    this.body.className = 'body grid';
    this.body.replaceChildren(h('p.tally', seen.length + ' of ' + all.length + ' found'), ...all.map(id => {
      const found = pr.found(g,kind,id);
      const el = h('button.cell' + (found ? '' : '.unk'), {
        style:{width:w+'px',height:w*(people?1.16:1.4)+'px'},
        'aria-label':found ? G[this.tab][id].name : 'Not found yet'
      });
      el._draw = () => el.append(found ? people ? bigPortrait(id,w,{},g) : goodPicture(G,{kind,id},w)
        : h('div.mystery',icon('help')));
      io.observe(el);
      tap(el,()=>{
        sfx('click');
        if (found) return people ? detail({game:G,kind:'rival',id}) : detail({game:G,kind,id});
        toast(people ? 'You haven’t met yet.' : 'Not found yet.');
      });
      return el;
    }));
  }
  progress() {
    const {book,pins} = honorState(this.app);
    const {app} = this, trials = store.get('trials', {});
    const games = ['lie','cheat','slap'], all = games.map(g => completion(app.profile,g,trials));
    const sum = id => [0,1].map(i => all.reduce((n,p)=>n+p[id][i],0));
    const total = sum('checks'), beaten = sum('trials');
    const meter = (name,[a,b],open) => h('button.goalrow', {tap:open},
      h('span',name), h('b',a+' / '+b), icon(a===b ? 'check' : 'right'),
      h('span.goalline',h('i',{style:{width:(100*a/b)+'%'}})));
    const boxes = games.map((g,i)=>{
      const d = all[i], label = {lie:'Ribbons',cheat:'Badges',slap:'Hearts'}[g];
      const open = tab => () => {
        sfx('click');
        if (g!==app.mode) { app.setMode(g); music('menu',{mode:g}); }
        if (tab==='trials') return app.show(new Trials(app));
        if (tab==='looks') return app.show(new Looks(app));
        const page = g===this.el.dataset.game ? this : app.show(new Collection(app));
        page.tab = tab;
        page.fill();
        page.body.scrollTop = 0;
      };
      return h('section.sheet.plain.goalbox',{'data-game':g},
        h('div.goalintro',pins[g] ? awardPin(pins[g],45) : award(g,39,Math.max(1,...Object.values(app.profile.s[g].marks)),d.checks[0] ? 'won' : 'locked'),
          h('div',h('h2',GNAME[g]),h('small',d.mastered.join(' / ')+' decks mastered'))),
        meter(label,d.checks,open('record')),meter('Trials beaten',d.trials,open('trials')),
        meter('Achievements',[book[g].filter(a=>a.earned).length,book[g].length],open('honors')),
        meter('Collection',d.collection,open('jokers')),meter(G.cast.legends + ' found',d.legends,open('legends')),
        meter('Tables',d.boards,open('looks')),meter('Card backs',d.backs,open('looks')));
    });
    const i = games.indexOf(app.mode);
    this.body.className = 'body milestones';
    this.body.replaceChildren(h('div.goalhead',h('h2','All three games'),
      h('p',total.join(' / ')+' difficulty wins · '+beaten.join(' / ')+' trials')),
      h('div.goalgrid', boxes[i], boxes.filter((_,j)=>i!==j)));
  }
  record() { const g = this.app.mode, G = GAMES[g], s = this.app.profile.s[g] || {}, st = s.stats || {}; const row = (a, b) => h('div.rrow', h('span', a), h('b', b)); this.body.className = 'body'; const best = Object.entries(s.combos || {}).sort((a, b) => (b[1].uses || b[1]) - (a[1].uses || a[1]))[0]; const p = this.app.profile, ids = Object.keys(G.decks), total = ids.reduce((n, id) => n + p.cleared(g, id), 0);
    const complete = ids.filter(id => p.cleared(g, id) === 8).length, label = g==='cheat' ? 'Badges' : g === 'lie' ? 'Ribbons' : 'Hearts';
    const medals = ids.map(id => {
      const d = G.decks[id], count = p.cleared(g, id), open = p.open(g, 'decks', id);
      return h('button.deckrow' + (count === 8 ? '.mastered' : '') + (open ? '' : '.shut'), {
        'aria-label': d.name + ', ' + (open ? count + ' of 8' : 'locked'),
        tap: () => { if (open) this.app.show(new Setup(this.app, id)); else toast(p.goal(g, 'decks', id).text); },
      }, h('span', open ? null : icon('lock'), d.name), h('div.steps', G.hearts.map((x, i) =>
        h('i' + (p.beaten(g, id, i + 1) ? '.checked' : open && p.topHeart(g, id) === i + 1 ? '.next' : ''), { title: x.name },
          p.beaten(g, id, i + 1) ? icon('check') : i + 1))), h('b', count + '/8'));
    });
    this.body.replaceChildren(h('div.sheet.plain', btn([icon('journal'), 'Run journal'], () => openJournal(this.app, setUpEntry(this.app)), 'quiet wide'), row('Runs played', num(s.runs || 0)), row('Runs won', num(s.wins || 0)), row('Rounds won', num(st.rounds || 0)), row('Best single score', num(s.best?.score || 0)), g==='cheat' ? [row('Sleeve swaps',num(st.swaps||0)),row('Blackjacks',num(st.naturals||0)),row('Bust saves',num(st.bustSaves||0))] : g === 'lie' ? row('Lies caught', num(st.catches || 0)) : row('Rivals knocked out', num(st.knockouts || 0)), row('Gatekeepers beaten', num(st.keepers || 0)), best ? row(g !== 'slap' ? 'Favorite move' : 'Favorite combo', G.combos[best[0]]?.name || best[0]) : null), h('div.recordhead', h('h3.lite', label + ' · ' + total + '/' + ids.length * 8),
      h('b', complete + '/' + ids.length + ' decks mastered')),
      h('p.recordnote', 'Choose a deck to play its next difficulty. Tap a lock to see the goal.'),
      h('div.deckrecord', medals)); }

}

// --- boards and backs ----------------------------------------------------------------------------
export class Looks extends Screen {
  constructor(app) { super(app, 'looks', app.mode); this.build(); } resized() { this.build(); }
  build() { const { app } = this, p = app.profile, top = this.body?.scrollTop || 0; const bw = clamp((Math.min(vw(), 900) - 40) / 3 - 8, 90, 190), cw = clamp((Math.min(vw(), 900) - 40) / 5 - 8, 56, 110); const cell = (kind, d, pic, w) => { const open = p.open(app.mode, kind + 's', d.id), on = p.s[app.mode].looks[kind] === d.id, goal = open ? null : p.goal(app.mode, kind + 's', d.id); return h('button.lookc' + (on ? '.on' : '') + (open ? '' : '.locked'), { style: { width: w + 'px' }, 'aria-label': app.mode==='cheat' ? westName(d.id) : app.mode === 'lie' ? farmName(d.id) : d.name, tap: () => { if (!open) { sfx('no'); toast(`Locked. ${goal?.text || d.goal}${goal?.need > 1 ? ` (${num(goal.have)} of ${num(goal.need)})` : ''}`); return; } p.pick(app.mode, kind, d.id); app.saveProfile(); sfx('deal'); this.build(); } }, pic, open ? null : h('i.lock', icon('lock')), h('span', app.mode==='cheat' ? westName(d.id) : app.mode === 'lie' ? farmName(d.id) : d.name)); };
    this.body = h('div.body', h('h3.lite', 'Tables'), h('div.wrap', SHARED.BOARDS.map(d => { const c = thumb(skin(app.mode, d.id), bw); return cell('board', d, c, bw); })), h('h3.lite', 'Card backs'), h('div.wrap', SHARED.BACKS.map(d => cell('back', d, picture('back', { id: skin(app.mode, d.id) }, cw), cw)))); this.el.replaceChildren(hallCanvas(app.mode, true), h('div.veil'), head('Tables and backs', () => app.title()), h('p.note', app.mode === 'lie' ? 'Earn these on the farm.' : app.mode === 'cheat' ? 'Earn these in Crooked 21.' : 'Earn these at the Egyptian tables.'), this.body); this.body.scrollTop = top; }
}
const thumbs = {}; export function thumb(id, w) { const k = id + w; if (!thumbs[k]) thumbs[k] = id.startsWith('west-') ? saloonBoard(canvas(300,210),id.slice(5),200,140) : drawBoard(id, 300, 210, Math.min(1.5, w * DPR / 300)); const s = thumbs[k], c = canvas(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); c.className = 'bthumb'; return c; }

// --- settings --------------------------------------------------------------------------------------
import { backupMenu } from './backup-menu.js';

function resetOptions(app) {
  const mode = app.mode, game = GNAME[mode];
  return overlay('resetmenu', close => {
    const choose = async scope => {
      const all = scope==='all', games = all ? ['lie','cheat','slap'] : [mode];
      const wins = games.reduce((n,id)=>n+app.profile.s[id].wins,0);
      const who = all ? 'Lie, Cheat and Slap' : game;
      const text = 'Erase all saved runs, unlocks, trial results and records for {' + who +
        '}, including '+num(wins)+' run '+(wins===1?'win':'wins')+'? This cannot be undone.';
      if (await ask(all ? 'Reset all three games?' : 'Reset '+game+'?',text,all?'Reset all three':'Reset '+game,'Cancel')) {
        close();
        app.reset(scope);
      }
    };
    return h('div.sheet.narrow',h('h2','Reset from beginning'),
      h('p','Choose which progress to erase. Your sound, speed and accessibility settings stay.'),
      window.RodSync ? h('p.sub','If save sync is on, the reset carries over to your other devices.') : null,
      h('div.stackb',btn('Reset '+game+' only',()=>choose(mode),'quiet'),
        btn('Reset all three games',()=>choose('all'),'red'),btn('Cancel',()=>close(),'gold')));
  });
}

export function settings(app, o = {}) {
  const slide = (k, name, min, max, step, fmt) => { const v = h('b', fmt(set[k])), i = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), 'aria-label': name, on: { input: e => { save(k, +e.target.value); v.textContent = fmt(set[k]); }, change: () => sfx('coin') } }); i.value = set[k]; return h('label.srow', h('span', name), i, v); };
  const flip = (k, name, sub) => { const b = h('button.check' + (set[k] ? '.on' : ''), { role: 'switch', 'aria-checked': String(!!set[k]), tap: () => { save(k, !set[k]); b.classList.toggle('on', set[k]); b.setAttribute('aria-checked', !!set[k]); sfx('click'); } }, h('i', icon('check')), h('span', name, sub ? h('small', sub) : null)); return b; };
  const choice = (k, name, opts) => { const box = h('div.seg'); const draw = () => box.replaceChildren(...opts.map(([v, n]) => h('button' + (set[k] === v ? '.on' : ''), { tap: () => { save(k, v); sfx('click'); draw(); } }, n))); draw(); return h('div.srow.col', h('span', name), box); };
  return overlay('settings', close => h('div.sheet', h('h2', 'Settings'), h('p.offlineinfo', { role: 'status' }, offlineStatus()),
    o.inRun ? null : btn([icon('journal'),'Save backups'], () => backupMenu(app), 'quiet small wide backupgo'),
    o.inRun ? null : btn([icon('reroll'),'Reset from beginning'], () => resetOptions(app), 'quiet small wide resetgo'),
    window.SITE_BUILD && !navigator.standalone && /iPhone|iPad|iPod/.test(navigator.userAgent)
      ? h('p.sub', 'In Safari, tap Share, Add to Home Screen, then Add. Leave Open as Web App on if shown. Launch the icon once online and check for Ready offline here.') : null, slide('sound', 'Sound', 0, 1, .05, v => Math.round(v * 100) + '%'), slide('music', 'Music', 0, 1, .05, v => Math.round(v * 100) + '%'),
    h('div.playpace', slide('playSpeed', 'Rival card speed', .5, 3, .25, v => v + '×'),
      h('p.sub', 'Changes the wait before rivals play. Slap timing and bluff calls stay the same.')),
    flip('confirmSales', 'Confirm sales', 'Ask before selling a character or item.'),
    choice('speed', 'Counting speed', [[1, 'Normal'], [2, 'Fast'], [4, 'Instant']]), choice('call', 'What you shout', [['Bullshit', 'Bullshit'], ['Cheat', 'Cheat'], ['Liar', 'Liar']]), choice('cast', 'Rivals', [['named', 'Named regulars'], ['bosses', 'Only gatekeepers'], ['none', 'Strangers']]), app.mode === 'slap' ? flip('hints', 'Show combos I missed', 'On Feather and Reed') : null, flip('tips', 'Tips for new players'), flip('four', 'Four-color suits'), flip('big', 'Bigger text'), flip('contrast', 'High contrast', 'Darker print, clearer controls and brighter table labels.'), flip('shake', 'Screen shake'), canBuzz ? flip('buzz', 'Vibration') : null, flip('calm', 'Less motion'), flip('lefty', 'Left-handed layout'), btn('Keyboard and controller', () => controlHelp(app.mode), 'quiet small wide'), h('div.acts', btn('Credits', () => credits(app.mode), 'quiet'), btn('Done', () => close(), 'gold')), h('p.sub', 'Version ' + (typeof VERSION === 'string' ? VERSION : 'dev'))));
}

// --- custom run: everything is a dial ------------------------------------------------------------------
export class Custom extends Screen {
  constructor(app) { super(app, 'custom', app.mode); const G = GAMES[app.mode]; this.o = { deck: 'standard', heart: 1, rules: {}, gates: 8, ...store.get('custom.' + app.mode, {}) }; if (!G.decks[this.o.deck]) this.o.deck = 'standard'; this.build(); } resized() {}
  build() { const { app, o } = this, slot = 'run.' + app.mode + '.custom', old = store.get(slot), G = GAMES[app.mode], base = { ...G.levelRules(o.heart), shared: true, ...o.rules }; const R = ruleRows(app.mode, base, (k, v) => { o.rules[k] = v; }); this.el.replaceChildren(hallCanvas(app.mode, true), h('div.veil'), head('Custom run', () => app.title()), h('p.note', 'Custom runs don’t earn unlocks.'), h('div.body', h('section.sheet.plain', h('label.srow.col', h('span', 'Deck'), sel(Object.values(G.decks).map(d => [d.id, d.name]), o.deck, v => { o.deck = v; })), h('label.srow.col', h('span', 'Start from'), sel(G.hearts.map((x, i) => [i + 1, x.name]), o.heart, v => { o.heart = +v; o.rules = {}; this.build(); })), h('label.srow.col', h('span', 'Gates'), sel([2, 4, 6, 8].map(n => [n, String(n)]), o.gates, v => { o.gates = +v; }))), h('section.sheet.plain', h('h2', 'Rules'), ...R)), h('footer' + (old?.d ? '.duo' : ''), old?.d ? btn(['Continue', h('small', old.t)], () => app.resume(slot), 'quiet two') : null, btn('Sit down', () => { store.set('custom.' + app.mode, o); app.newRun({ mode: 'custom', deck: o.deck, heart: o.heart, rules: o.rules, gates: o.gates }); }, 'gold wide'))); }
}
// --- trials: whole runs with something wrong from the start ---------------------------------------------
export class Trials extends Screen {
  constructor(app) { super(app, 'trials', app.mode); this.build(); } resized() { this.build(); }
  build() { const { app } = this, g = app.mode, G = GAMES[g], done = store.get('trials', {})[g] || {}, slot = 'run.' + g + '.trial', old = store.get(slot), w = clamp(vw() * .13, 44, 66), top = this.body?.scrollTop || 0;
    this.body = h('div.body', h('div.rows', TRIALS[g].map(t => { const row = h('button.seatrow.trial' + (done[t.id] ? '.beaten' : ''), { 'aria-label': t.name, tap: () => { sfx('click'); app.newRun({ mode: 'trial', trial: t.id, deck: t.deck, heart: t.heart, rules: t.rules, gates: t.gates, gold: t.gold }); } }, t.jokers.length ? h('div.tj', t.jokers.map(id => h('div', { style: { width: w + 'px', height: w * 1.4 + 'px' } }, goodPicture(G, { kind: 'joker', id }, w)))) : deckFan(app, t.deck, w * .8), h('div.about', h('h2', t.name), h('p.power', rich(t.text)), h('small.ttl', `${G.decks[t.deck].name} deck, ${G.hearts[t.heart - 1].name} ${g === 'lie' ? 'ribbon' : g === 'cheat' ? 'badge' : 'heart'}`)), done[t.id] ? h('div.tick', award(g, 34, 7), h('small', 'Beaten')) : null); return row; })));
    this.el.replaceChildren(hallCanvas(g, true), h('div.veil'), head('Trials', () => app.title()), h('p.note', `${Object.keys(done).length} of ${TRIALS[g].length} beaten`), this.body, ...(old?.d ? [h('footer', btn(['Continue', h('small', old.t)], () => app.resume(slot), 'gold wide two'))] : [])); this.body.scrollTop = top; }
}
export const unlockName = n => cosmetic(n.game, n) + ({ decks: ' deck', backs: ' card back', boards: ' table' }[n.kind] || '');
const KINDW = { decks: 'deck', backs: 'card back', boards: 'table' };
export function unlockToasts(list, G) { list.slice(0, list.length > 4 ? 3 : 4).forEach(n => toast(`Unlocked ${n.kind === 'jokers' ? G.cast.one : KINDW[n.kind] || ''}: {${cosmetic(G.id, n)}}`, n.kind === 'jokers' ? goodPicture(G, { kind: 'joker', id: n.id }, 34) : n.kind === 'backs' ? picture('back', { id: skin(G.id,n.id) }, 34) : null, 3400)); if (list.length > 4) toast(`And {${list.length - 3} more}`, null, 3400); }
// The unlocks closest to opening, with how far along they are
export function comingUp(app, g, n = 3) {
  const pr = app.profile, G = GAMES[g], all = []; const add = (kind, id, name, i) => { if (pr.open(g, kind, id)) return; const goal = pr.goal(g, kind, id); if (!goal || goal.done) return; all.push({ game: g, kind, id, name, goal, k: goal.need > 1 ? goal.have / goal.need : .08 - i * .002 }); };
  Object.values(G.decks).forEach((d, i) => add('decks', d.id, d.name, i)); Object.values(G.jokers).forEach(j => add('jokers', j.id, j.name, 20)); SHARED.BOARDS.forEach(b => add('boards', b.id, b.name, 24)); SHARED.BACKS.forEach(b => add('backs', b.id, b.name, 24));
  const out = [], kinds = {}; for (const x of all.sort((a, b) => b.k - a.k)) { if ((kinds[x.kind] || 0) > 1) continue; kinds[x.kind] = (kinds[x.kind] || 0) + 1; out.push(x); if (out.length === n) break; }
  return out.map(x => h('div.soon', h('div.sp', x.kind === 'jokers' ? h('div', { style: { width: '38px' } }, goodPicture(G, { kind: 'joker', id: x.id }, 38)) : x.kind === 'backs' ? h('div', { style: { width: '38px' } }, picture('back', { id: skin(g,x.id) }, 38)) : x.kind === 'boards' ? h('div', { style: { width: '54px' } }, thumb(skin(g,x.id), 54)) : deckFan(app, x.id, 32)), h('div.about', h('b', unlockName(x)), h('p', x.goal.text), x.goal.need > 1 ? h('div.meter', h('i', { style: { width: Math.round(100 * x.goal.have / x.goal.need) + '%' } }), h('span', `${num(x.goal.have)} of ${num(x.goal.need)}`)) : null)));
}
export const trialOf = s => s.trial && TRIALS[s.game].find(t => t.id === s.trial);
export function sel(opts, v, fn) { const s = h('select', { on: { change: e => fn(e.target.value) } }, opts.map(([a, n]) => h('option', { value: String(a) }, n))); s.value = String(v); return s; }
const RULES = {
  cheat: [['deals','Deals per table',3,16,1],['maxHeat','Inspection at',3,10,1],['cost','Heat per swap',1,3,1],['bets','Bet multiplier',.5,2,.1]],
  slap: [['shared', 'One deck for the whole table'], ['deal', 'Dealing', [['tap', 'You tap'], ['timer', 'You tap, on a timer'], ['beat', 'On the beat']]], ['rivals', 'Most rivals', 1, 6, 1], ['rivalsMin', 'Rivals at the first table', 1, 6, 1], ['pace', 'Time between cards', 350, 1600, 50, 'ms'], ['flipTime', 'Flip timer', 800, 5000, 100, 'ms'], ['quick', 'Rival reaction time', 300, 1800, 20, 'ms2'], ['slips', 'Rival mistakes', 0, 3, .25, 'x'], ['bluffs', 'Rival fakes', 0, 3, .25, 'x'], ['burn', 'Cards a wrong slap burns', 0, 6, 1], ['burnGrow', 'Extra burn each time', 0, 4, 1], ['comebacks', 'Slap back in', [['-1', 'Any time'], ['0', 'Never'], ['1', 'Once'], ['2', 'Twice'], ['3', 'Three times']]], ['race', 'Rivals race to the bet'], ['hurry', 'Speed-up each lap', 0, .4, .02, '%'], ['toll', 'Cards paid each lap', 0, 4, 1], ['slaps', 'Slaps per round', 0, 60, 1, 'inf'], ['piles', 'Piles per round', 0, 80, 1, 'inf'], ['bets', 'Size of the bets', .25, 4, .25, 'x'], ['order', 'Piles you win', [['same', 'Keep their order'], ['shuffle', 'Get shuffled']]], ['sweep', 'Every card wins the round'], ['rivalsReturn', 'Rivals can slap back in'], ['deadScore', 'Burned cards score'], ['darkAfter', 'Cards go dark after', 0, 2000, 100, 'inf']],
  lie: [['rivals', 'Most rivals', 2, 6, 1], ['rivalsMin', 'Rivals at the first table', 2, 6, 1], ['handSize', 'Cards dealt', 5, 26, 1], ['callClock', 'Time to call', 0, 8000, 250, 'inf'], ['turnClock', 'Time to play', 0, 20000, 500, 'inf'], ['trust', 'How trusting rivals are', .25, 3, .25, 'x'], ['caughtDraw', 'Extra cards when caught', 0, 5, 1], ['caughtGrow', 'And more each time', 0, 4, 1], ['race', 'Rivals race to the bet'], ['fade', 'Suspicion fades each lap', 0, 1, .05, '%'], ['clockShrink', 'Call clock shrinks each lap', 0, .3, .02, '%'], ['lies', 'Lies per round', 0, 20, 1, 'inf'], ['toll', 'Cards drawn each lap', 0, 4, 1], ['fakeTells', 'Tells that are faked', 0, 1, .05, '%'], ['rivalOut', 'When a rival goes out', [['last', 'You get one last turn'], ['end', 'The round ends'], ['stay', 'The rest play on']]], ['bets', 'Size of the bets', .25, 4, .25, 'x']],
};
export function ruleRows(game, vals, on) { const fmt = (v, u) => u === 'ms' || u === 'ms2' ? (v / 1000).toFixed(2) + ' s' : u === 'x' ? '×' + v : u === '%' ? Math.round(v * 100) + '%' : u === 'inf' ? (v ? (v >= 100 ? (v / 1000).toFixed(2) + ' s' : String(v)) : 'Off') : String(v); const refs = {}, put = (k, v) => { const r = refs[k]; if (r) { r.i.value = v; r.out.textContent = fmt(v, r.u); } on(k, v); }; return RULES[game].filter(r => r[0] in vals).map(([k, name, a, b, step, u]) => { const v0 = vals[k]; if (a === undefined) { const bt = h('button.check' + (v0 ? '.on' : ''), { role: 'switch', 'aria-checked': String(!!v0), tap: () => { const n = !bt.classList.contains('on'); bt.classList.toggle('on', n); bt.setAttribute('aria-checked', n); on(k, n); sfx('click'); } }, h('i', icon('check')), h('span', name)); return bt; } if (Array.isArray(a)) return h('label.srow.col', h('span', name), sel(a, v0, v => on(k, typeof v0 === 'number' ? +v : v))); const cur = u === 'ms2' ? (Array.isArray(v0) ? v0[0] : v0) : v0, out = h('b', fmt(cur, u)), i = h('input', { type: 'range', min: String(a), max: String(b), step: String(step), 'aria-label': name, on: { input: e => { let v = +e.target.value; if (k === 'callClock' && v && v < 500) v = 500; out.textContent = fmt(v, u); on(k, u === 'ms2' ? [v, Math.round(v * .62)] : v); if (k === 'rivalsMin' && refs.rivals && +refs.rivals.i.value < v) put('rivals', v); if (k === 'rivals' && refs.rivalsMin && +refs.rivalsMin.i.value > v) put('rivalsMin', v); } } }); i.value = cur; refs[k] = { i, out, u }; return h('label.srow', h('span', name), i, out); }); }
