// Holds the screens together: menus, runs, saving.
import { h, store, sfx, music, set, wait, now, applySettings } from './core.js';
import { beginRun, restartRun, resetProgress } from '../core/progress.js';
import { GAMES, Run, Profile } from '../core/index.js';
import { SlapTable } from './slap.js';
import { CheatTable } from './cheat.js';
import { LieTable } from './lie.js';
import { Title, Setup, Gate, settings, showDeck, showCombos, GNAME, trialOf, unlockToasts } from './menus.js';
import { Market, End, cashOut, openJar } from './market.js';
import { testPanel } from './testpanel.js';
import { overlay, btn, ask, toast } from './sheets.js';
import { icon } from './icons.js';
import { openGuide } from './guide.js';
import { coach } from './coach.js';

const newSeed = () => Array.from({ length: 7 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
export class App {
  constructor(root) {
    this.root = root; this.profile = Profile.load(store.get('profile', null)); this.mode = store.get('mode', 'slap'); this.screen = null; this.coach = coach(this);
    const flush = () => { if (this.run && !this.run.over) this.saveRun(true); }; addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); const s = this.screen; if (s?.t && !s.paused && !s.over && !document.querySelector('.over')) s.pause(); music('hush'); } else music('wake'); });
    const q = new URLSearchParams(location.search); if (q.has('inset')) ['--st', '--sr', '--sb', '--sl'].forEach((k, i) => document.documentElement.style.setProperty(k, (q.get('inset').split(',')[i] || 0) + 'px')); if (q.has('table')) { this.mode = q.get('game') || 'slap'; this.run = Run.start({ game: this.mode, deck: q.get('deck') || 'standard', heart: +(q.get('heart') || 1), seed: q.get('seed') || 'TEST', profile: this.profile }); for (const j of (q.get('jokers') || '').split(',').filter(Boolean)) this.run.cheat({ joker: j }); if (q.get('gate')) this.run.cheat({ gate: +q.get('gate'), round: +(q.get('round') || 0), ...(q.get('keeper') ? { gatekeeper: q.get('keeper') } : {}) }); this.isTest = true; this.run.s.touched = true; this.sit(); } else this.title();
  }
  show(s) { const old = this.screen; this.screen = s; document.querySelectorAll('.toast').forEach(t => t.remove()); this.root.classList.toggle('attable', !!s.t); document.body.classList.toggle('attitle', s instanceof Title); old?.destroy?.(); this.root.querySelectorAll(':scope>.screen').forEach(e => e.remove()); this.root.prepend(s.el); if (s.layout) s.layout(true); s.shown?.(); return s; }
  title() { document.querySelectorAll('.over').forEach(e => { e.closeNow?.(); e.remove(); }); this.saveRun(true); this.run = null; this.isTest = this.panel = false; this.show(new Title(this)); }
  setMode(m) { this.mode = m; store.set('mode', m); }
  // --- runs
  slot(r = this.run) { return 'run.' + r.s.game + (r.s.mode && r.s.mode !== 'run' ? '.' + r.s.mode : ''); }
  savedRun(m) { const s = store.get('run.' + m); return s?.d ? s.t : null; }
  resume(slot) { const s = store.get(slot || 'run.' + this.mode); if (!s?.d) return this.title(); try { this.run = Run.load(s.d, this.profile); this.route(); } catch (e) { console.error(e); store.set(slot || 'run.' + this.mode, undefined); toast('That run could not be opened, so it was put away.'); this.title(); } }
  async newRun(o) {
    if (!o.mode || o.mode === 'run') {
      const deck = o.deck || 'standard', h = o.heart || 1;
      if (!GAMES[this.mode].decks[deck] || !this.profile.open(this.mode, 'decks', deck) ||
          !Number.isInteger(h) || h < 1 || h > this.profile.topHeart(this.mode, deck)) {
        toast('Choose an open difficulty for this deck.'); return;
      }
    }
    const old = store.get('run.' + this.mode + (o.mode && o.mode !== 'run' ? '.' + o.mode : '')); if (old?.d && !(await ask('Give up the old run?', `Your ${o.mode === 'custom' ? 'custom run' : o.mode === 'trial' ? 'trial' : 'run'} at {${old.t}} will be gone.`, 'Give it up', 'Keep it'))) return; this.run = beginRun({ game: this.mode, profile: this.profile, ...o, seed: o.seed || newSeed() }); sfx('start'); this.saveRun(true); this.route(); }
  again() { // the same kind of run once more. A normal run goes through the deck choice, there may be a new one
    const s = this.run?.s; if (!s) return this.show(new Setup(this)); this.setMode(s.game); const t = trialOf(s); if (t) return this.newRun({ mode: 'trial', trial: t.id, deck: t.deck, heart: t.heart, rules: t.rules, gates: t.gates, gold: t.gold }); if (s.mode === 'custom') return this.newRun({ mode: 'custom', deck: s.deck, heart: s.heart, rules: s.rules, gates: s.gates }); this.show(new Setup(this)); }
  classic() { this.run = Run.start({ game: this.mode, mode: 'classic', seed: newSeed(), profile: this.profile, heart: store.get('heart.' + this.mode, 1) }); sfx('start'); this.sit(); }
  testTable() { this.isTest = true; this.run = Run.start({ game: this.mode, mode: 'custom', deck: 'standard', heart: 1, seed: newSeed(), profile: this.profile }); this.sit(); setTimeout(() => this.openTest(), 500); }
  openTest() { const s = this.screen; if (s.t) s.paused = true; testPanel(this).then(() => { if (this.screen === s && s.t) { s.resume(); s.pump?.(); s.layout?.(true); } }); }
  route() { const p = this.run.s.phase; if (p === 'table') { if (!this.run.table) return this.sit(); const done = this.run.table.view().phase === 'over'; this.table(); const s = this.screen; if (done) { s.over = true; setTimeout(() => this.screen === s && this.settle(), 700); } else { s.paused = true; overlay('ready', close => h('button.readyb', { tap: () => close() }, h('b', 'Tap to go on'))).then(() => this.screen === s && s.resume()); } return; } if (p === 'shop') { this.show(new Market(this)); setTimeout(() => this.screen instanceof Market && !document.querySelector('.over') && this.coach.say('any', 'market'), 900); return; } if (p === 'jar') { if (this.run.s.after === 'shop' || this.run.shop?.()) return this.show(new Market(this)); return this.gateJar(); } if (p === 'won' || p === 'lost') return this.show(new End(this, this.res || { won: p === 'won' }, this.news)); this.show(new Gate(this)); setTimeout(() => this.screen instanceof Gate && !document.querySelector('.over') && this.coach.say('any', 'gate'), 900); }
  async gateJar() { const run=this.run; this.show(new Gate(this)); await openJar(this); if (!run || this.run!==run) return; this.saveRun(true); if (this.run?.s.phase !== 'jar') this.route(); }
  sit() { this.run.sit(); this.saveRun(true); this.table(); }
  table() { const T = this.run.s.game === 'cheat' ? CheatTable : this.run.s.game === 'lie' ? LieTable : SlapTable; const s = this.show(new T(this, this.run, this.run.table)); if (this.isTest || this.panel) s.hud.append(h('button.ic', { 'aria-label': 'Test panel', tap: () => this.openTest() }, icon('flask'))); music('table', { mode: this.run.s.game, boss: !!this.run.offer?.()?.gatekeeper, gate: this.run.s.gate }); if (this.run.s.game!=='cheat') this.coach.table(s); }
  async settle() { document.querySelectorAll('.over').forEach(o => o.closeNow?.()); const run = this.run, earned = run.table?.s?.earned || 0; try { this.lastSeats = run.table.view().seats.filter(x => x.seat); } catch { this.lastSeats = []; } this.res = run.settle(); this.res.earned = earned; this.news = !this.isTest && (run.s.mode === 'run' || !run.s.mode) ? this.profile.record(run) || [] : []; this.saveProfile(); const p = run.s.phase; if (p === 'won' && run.s.trial) { const all = store.get('trials', {}); (all[run.s.game] ||= {})[run.s.trial] = 1; store.set('trials', all); } if (p === 'won' || p === 'lost') { if (!this.isTest) store.set(this.slot(), undefined); if (p === 'won' && run.s.mode !== 'classic') await cashOut(this, this.res).catch(() => 0); return this.show(new End(this, this.res, this.news)); } this.saveRun(true); await cashOut(this, this.res); if (this.run === run) this.route(); if (this.news.length) unlockToasts(this.news, run.game); }
  saveProfile() { store.set('profile', this.profile.save()); }
  saveRun(force) { if (!this.run || this.isTest || this.run.s.mode === 'classic') return; const p = this.run.s.phase; if (p === 'won' || p === 'lost') return; if (!force) { if (this.sv) return; this.sv = setTimeout(() => { this.sv = 0; this.saveRun(true); }, 1500); return; } try { const s = this.run.s; store.set(this.slot(), { t: `Gate ${s.gate}, ${['first table', 'second table', 'gatekeeper'][s.round] || 'table'}`, d: this.run.save() }); } catch (e) { console.error('save', e); } }
  reset(scope) {
    if (this.run) return;
    const next = resetProgress(store, this.profile, scope);
    if (!next) return toast('Could not reset this save. Check your browser storage.');
    clearTimeout(this.sv);
    this.sv = 0;
    this.profile = next;
    if (scope === 'all') this.mode = 'slap';
    this.coach = coach(this);
    this.news = this.res = this.lastSeats = null;
    this.title();
    toast(scope === 'all' ? 'All three games reset.' : GNAME[scope] + ' reset.');
  }
  restart() {
    if (!this.run || this.isTest) return;
    const next = restartRun(this.run, this.profile);
    clearTimeout(this.sv);
    this.sv = 0;
    this.run = next;
    this.res = this.news = this.lastSeats = null;
    this.panel = false;
    this.saveRun(true);
    sfx('start');
    if (next.s.mode === 'classic') this.sit();
    else this.route();
  }
  pauseMenu(scr) {
    const run = this.run, s = run.s, classic = s.mode === 'classic';
    const level = s.game === 'cheat' ? 'badge' : s.game === 'lie' ? 'ribbon' : 'heart';
    overlay('pausem', close => {
      const restart = async () => {
        const message = classic ? 'Deal the same starting cards again.' :
          'Return to gate 1 with the same deck, difficulty and seed. You’ll lose the cards, gold and upgrades you picked up this run. Earned unlocks and records stay.';
        if (await ask(classic ? 'Deal again?' : 'Restart from gate 1?',message,'Restart','Keep playing')) close('restart');
      };
      return h('div.sheet.narrow', h('h2', scr ? 'Paused' : GNAME[s.game]),
        h('p.sub', (trialOf(s) ? trialOf(s).name + '. ' : '') + run.game.decks[s.deck].name + ' deck, ' +
          run.game.hearts[s.heart-1].name + ' ' + level + (classic ? '' : ', gate ' + s.gate) + '.'),
        h('div.stackb',
          btn(scr ? 'Back to the table' : 'Back', () => close('r'), 'gold'),
          classic ? null : btn(s.game !== 'slap' ? 'Moves' : 'Combos', () => showCombos(run), 'a'),
          classic ? null : btn('Your deck', () => showDeck(run), 'a'),
          btn('Game guide', () => openGuide(s.game), 'quiet'),
          btn('Settings', () => settings(this, { inRun: 1 }), 'quiet'),
          btn('Test panel', () => { this.panel = true; close('t'); }, 'quiet'),
          btn(classic ? 'Leave' : 'Save and leave', () => close('x'), 'quiet'),
          this.isTest ? null : btn(classic ? 'Restart deal' : 'Restart from gate 1', restart, 'quiet'),
          classic ? null : btn('Give up this run', async () => {
            if (await ask('Give up?', 'This run ends here.', 'Give up', 'Keep playing')) close('g');
          }, 'red')));
    }).then(r => {
      if (run !== this.run) return;
      if (r === 'x') this.title();
      else if (r === 'restart') this.restart();
      else if (r === 'g') {
        if (!this.isTest) store.set(this.slot(), undefined);
        this.run = null;
        this.title();
      } else if (r === 't') {
        this.openTest();
        if (scr && !scr.hud.querySelector('[aria-label="Test panel"]'))
          scr.hud.append(h('button.ic', { 'aria-label': 'Test panel', tap: () => this.openTest() }, icon('flask')));
      } else if (scr && this.screen === scr) scr.resume();
    });
  }
}
