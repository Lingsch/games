import { reviewRun } from './runbook.js';
import { checkpoint, prepareResult, commitResult } from './recovery.js';
import { earnedPins, pinStrip } from './honors.js';
import { practice } from './practice.js';
import { recapButton } from './recap.js';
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
import { readRun, saveKey } from './save-storage.js';

const newSeed = () => Array.from({ length: 7 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
export class App {
  constructor(root) {
    this.root = root; this.screen = null; this.coach = coach(this);
    this.profileSlot = store.watch('profile');
    const mode = store.get('mode', 'slap'), profile = store.read('profile');
    this.mode = Object.keys(GAMES).includes(mode) ? mode : 'slap';
    try {
      if (Array.isArray(profile.value)) throw new Error('Invalid profile');
      this.profile = Profile.load(profile.value);
    }
    catch { profile.status = 'invalid'; this.profile = Profile.load(null); }
    this.profileBlocked = profile.status === 'invalid' || profile.status === 'unavailable';
    if (this.profileBlocked) this.warnSave('Couldn’t read your progress. Check browser storage and reload before playing.');
    // A phone can freeze a page without dispatching visibilitychange first.
    // On return, never let time spent away count against a slap or a call.
    const suspend = () => {
      const s = this.screen;
      if (s?.t && !s.over && !s.paused && !this.savingResult &&
          !document.querySelector('.over:not(.out)')) s.pause();
      if (this.run && !this.run.over) this.saveRun(true);
      music('hush');
    };
    const wake = () => { if (!document.hidden) music('wake'); };
    addEventListener('pagehide', suspend);
    addEventListener('pageshow', e => { if (e.persisted) wake(); });
    document.addEventListener('freeze', suspend);
    document.addEventListener('resume', wake);
    document.addEventListener('visibilitychange', () => document.hidden ? suspend() : wake());
    const q = new URLSearchParams(location.search); if (__DEV__ && q.has('inset')) ['--st', '--sr', '--sb', '--sl'].forEach((k, i) => document.documentElement.style.setProperty(k, (q.get('inset').split(',')[i] || 0) + 'px')); if (__DEV__ && q.has('table')) { this.mode = q.get('game') || 'slap'; this.run = Run.start({ game: this.mode, deck: q.get('deck') || 'standard', heart: +(q.get('heart') || 1), seed: q.get('seed') || 'TEST', profile: this.profile }); for (const j of (q.get('jokers') || '').split(',').filter(Boolean)) this.run.cheat({ joker: j }); if (q.get('gate')) this.run.cheat({ gate: +q.get('gate'), round: +(q.get('round') || 0), ...(q.get('keeper') ? { gatekeeper: q.get('keeper') } : {}) }); this.isTest = true; this.run.s.touched = true; this.sit(); } else this.title();
  }
  show(s) { const old = this.screen; this.screen = s; document.querySelectorAll('.toast').forEach(t => t.remove()); this.root.classList.toggle('attable', !!s.t); document.body.classList.toggle('attitle', s instanceof Title); old?.destroy?.(); this.root.querySelectorAll(':scope>.screen').forEach(e => e.remove()); this.root.prepend(s.el); if (s.layout) s.layout(true); s.shown?.(); return s; }
  async title() {
    if (this.leaving || this.savingResult) return;
    if (!this.saveRun(true, true)) {
      const run = this.run, screen = this.screen;
      this.leaving = true;
      const choice = await overlay('retryRun', close => h('div.sheet.narrow', h('h2', 'Run not saved'),
        h('p', this.runSlot?.changed ? 'Another session changed this run. Reload to use the latest save.' :
          'Check browser storage, then retry. Leaving now will lose your changes since the last save.'),
        h('div.stackb', this.runSlot?.changed ? null : btn('Retry save', () => close('retry'), 'gold'),
          btn('Stay', () => close('stay'), 'quiet'), btn('Leave anyway', () => close('leave'), 'red'))));
      this.leaving = false;
      if (this.run !== run || this.screen !== screen) return;
      if (choice === 'retry') return this.title();
      if (choice !== 'leave') {
        if (screen?.t && screen.paused) this.pauseMenu(screen);
        return;
      }
    }
    clearTimeout(this.sv); this.sv = 0;
    document.querySelectorAll('.over').forEach(e => { e.closeNow?.(); e.remove(); });
    this.runSlot = null; this.run = null; this.isTest = this.panel = false;
    this.show(new Title(this));
  }
  setMode(m) { this.mode = m; store.set('mode', m); }
  // --- runs
  slot(r = this.run) { return saveKey(r.s); }
  savedRun(m) {
    const saved = readRun(store, 'run.' + m);
    if (saved.status === 'invalid') return 'Check saved run';
    return saved.status === 'ok' ? saved.value.t || 'Saved run' : null;
  }
  resume(slot = 'run.' + this.mode) {
    const watched = store.watch(slot), saved = readRun(store, slot);
    if (saved.status === 'ok') {
      try {
        this.run = Run.load(saved.value.d, this.profile);
        // Resolve a service now, before its deferred picker can fail off the title screen.
        if (this.run.s.phase === 'jar') this.run.jar();
        this.undoBackup = null;
        this.runSlot = watched;
        if (saved.value.pending) {
          const { res, lastSeats } = saved.value.pending;
          this.res = res;
          this.lastSeats = lastSeats || [];
          this.finishResult(saved.value.pending);
          return;
        }
        this.route();
        return;
      } catch (e) { console.warn('Could not resume run', e); }
    }
    // A partially restored run must never be saved by title() or a pending autosave.
    this.run = null;
    this.title();
    toast(saved.status === 'empty' ? 'No saved run found.' : saved.status === 'unavailable'
      ? 'Couldn’t read your run. Check browser storage and retry.' : 'Couldn’t open that run. Your saved copy is still here.', null, 5000);
  }
  async newRun(o) {
    if (!o.mode || o.mode === 'run') {
      const deck = o.deck || 'standard', h = o.heart || 1;
      if (!GAMES[this.mode].decks[deck] || !this.profile.open(this.mode, 'decks', deck) ||
          !Number.isInteger(h) || h < 1 || h > this.profile.topHeart(this.mode, deck)) {
        toast('Choose an open difficulty for this deck.'); return;
      }
    }
    const slot = saveKey({ game: this.mode, mode: o.mode });
    const watched = store.watch(slot), old = readRun(store, slot);
    if (old.status === 'ok' && old.value.pending) {
      if (await ask('Unfinished save', 'Recover the previous result before starting another run.', 'Recover', 'Back')) this.resume(slot);
      return;
    }
    if (old.status === 'invalid' && !(await ask('Replace unreadable run?', 'Starting over will erase the saved copy.', 'Replace it', 'Keep it'))) return;
    if (old.status === 'ok' && !(await ask('Give up the old run?', `Your ${o.mode === 'custom' ? 'custom run' : o.mode === 'trial' ? 'trial' : 'run'} at {${old.value.t || 'this table'}} will be gone.`, 'Give it up', 'Keep it'))) return;
    this.undoBackup = null;
    this.runSlot = watched;
    this.run = beginRun({ game: this.mode, profile: this.profile, ...o, seed: o.seed || newSeed() });
    sfx('start'); this.saveRun(true); this.route();

  }
  again() { // the same kind of run once more. A normal run goes through the deck choice, there may be a new one
    const s = this.run?.s; if (!s) return this.show(new Setup(this)); this.setMode(s.game); const t = trialOf(s); if (t) return this.newRun({ mode: 'trial', trial: t.id, deck: t.deck, heart: t.heart, rules: t.rules, gates: t.gates, gold: t.gold }); if (s.mode === 'custom') return this.newRun({ mode: 'custom', deck: s.deck, heart: s.heart, rules: s.rules, gates: s.gates }); this.show(new Setup(this)); }
  classic() { this.run = Run.start({ game: this.mode, mode: 'classic', seed: newSeed(), profile: this.profile, heart: store.get('heart.' + this.mode, 1) }); sfx('start'); this.sit(); }
  testTable() { if (__DEV__) { this.isTest = true; this.run = Run.start({ game: this.mode, mode: 'custom', deck: 'standard', heart: 1, seed: newSeed(), profile: this.profile }); this.sit(); setTimeout(() => this.openTest(), 500); } }
  openTest() { if (__DEV__) { const s = this.screen; if (s.t) s.paused = true; testPanel(this).then(() => { if (this.screen === s && s.t) { s.resume(); s.pump?.(); s.layout?.(true); } }); } }
  route() { const p = this.run.s.phase; if (p === 'table') { if (!this.run.table) return this.sit(); const done = this.run.table.view().phase === 'over'; this.table(); const s = this.screen; if (done) { s.over = true; setTimeout(() => this.screen === s && this.settle(), 700); } else { s.paused = true; overlay('ready', close => h('button.readyb', { tap: () => close() }, h('b', 'Tap to go on'))).then(() => this.screen === s && s.resume()); } return; } if (p === 'shop') { this.show(new Market(this)); this.coach.say('any', 'market'); return; } if (p === 'jar') { if (this.run.s.after === 'shop' || this.run.shop?.()) return this.show(new Market(this)); return this.gateJar(); } if (p === 'won' || p === 'lost') return this.show(new End(this, this.res || { won: p === 'won' }, this.news)); this.show(new Gate(this)); this.coach.say('any', 'gate'); }
  async gateJar() { const run=this.run; this.show(new Gate(this)); await openJar(this); if (!run || this.run!==run) return; this.saveRun(true); if (this.run?.s.phase !== 'jar') this.route(); }
  sit() { this.run.sit(); this.saveRun(true); this.table(); }
  table() { const T = this.run.s.game === 'cheat' ? CheatTable : this.run.s.game === 'lie' ? LieTable : SlapTable; const s = this.show(new T(this, this.run, this.run.table)); if (__DEV__ && (this.isTest || this.panel)) s.hud.append(h('button.ic', { 'aria-label': 'Test panel', tap: () => this.openTest() }, icon('flask'))); music('table', { mode: this.run.s.game, boss: !!this.run.offer?.()?.gatekeeper, gate: this.run.s.gate }); if (this.run.s.game!=='cheat') this.coach.table(s); }
  async settle() {
    const run = this.run;
    if (!run?.table || run.s.phase !== 'table' || run.table.s.phase !== 'over') return;
    document.querySelectorAll('.over').forEach(o => o.closeNow?.());
    const earned = run.table.s.earned || 0, view = run.table.view();
    this.lastSeats = (view.seats || []).filter(x => x.seat);
    this.res = run.settle();
    if (run.s.game === 'cheat' && view.last) this.res.finalDeal = { number:view.deal, text:view.last.text };
    this.res.earned = earned;
    return this.finishResult();
  }
  async finishResult(pending) {
    const run = this.run, s = run.s;
    clearTimeout(this.sv);
    this.sv = 0;
    this.news = [];
    if (!this.isTest && s.mode !== 'classic') {
      const before = earnedPins(this);
      const tx = prepareResult(run, this.profile, this.res, this.lastSeats, pending);
      this.savingResult = true;
      while (!commitResult(tx, store, this.runSlot, this.profileSlot, this.profileBlocked)) {
        const conflict = this.runSlot.changed || (tx.next && this.profileSlot.changed);
        const canContinue = !tx.saved && !conflict && !tx.final;
        const reload = conflict || (tx.saved && tx.next && this.profileBlocked);
        const choice = await overlay('retryResult', close => h('div.sheet.narrow',
          h('h2', conflict ? 'Save changed' : tx.credited ? 'Finish saving' : 'Save interrupted'),
          h('p', conflict ? 'Another session changed this save. Reload to use the latest version.' :
            reload ? 'Your result is set aside. Allow storage and reload. Choose Continue to finish saving.' :
            tx.credited ? 'Progress saved. Retry to finish updating the run.' :
            tx.saved ? 'Your result is set aside. Retry now or choose Continue from the title later to finish saving.' :
            'Your latest table is still here. Free some space or allow browser storage, then retry before leaving.'),
          h('div.stackb',
            reload ? btn('Reload', () => close('reload'), 'gold') : btn('Retry save', () => close('retry'), 'gold'),
            canContinue ? btn('Continue unsaved', () => close('continue'), 'quiet') : null,
            btn(tx.saved || conflict ? 'Return to title' : 'Leave anyway', () => close('leave'), 'quiet'))));
        if (choice === 'reload') { location.reload(); return; }
        if (choice === 'retry') continue;
        if (choice === 'continue') {
          // With storage entirely denied, keep the run playable. The next
          // successful table includes this one's unbanked stats as well.
          s.banked = tx.staged.pending.prior;
          this.savingResult = false;
          this.warnSave('Playing unsaved. Your progress is still in memory.');
          break;
        }
        if (!tx.saved && !conflict && !await ask('Leave without saving?', 'This table’s result will be lost. Your previous save will stay in place.', 'Leave', 'Stay')) continue;
        if (tx.credited && tx.next) this.profile = tx.next;
        this.savingResult = false;
        this.run = null;
        return this.title();
      }
      if (tx.credited) {
        if (tx.next) {
          this.profile = tx.next;
          this.profileDirty = false;
        }
        this.news = tx.news;
        this.res.pinStrip = pinStrip(this, before);
        this.savingResult = this.saveWarning = false;
      }
    }
    if (s.phase === 'won' || s.phase === 'lost') {
      if (s.phase === 'won' && s.mode !== 'classic') await cashOut(this, this.res).catch(() => 0);
      if (this.run === run) this.show(new End(this, this.res, this.news));
      return;
    }
    await cashOut(this, this.res);
    if (this.run !== run) return;
    this.route();
    if (this.news.length) unlockToasts(this.news, run.game);
  }
  warnSave(message = 'Couldn’t save your progress. Check browser storage before leaving.') {
    if (this.saveWarning) return;
    this.saveWarning = true;
    // Wait for the next screen, since show() removes old notifications.
    requestAnimationFrame(() => { if (this.saveWarning && !this.leaving) toast(message, null, 5000); });
  }
  saveProfile() {
    this.profileDirty = this.profileBlocked || !this.profileSlot.set(this.profile.save());
    if (this.profileDirty) this.warnSave();
  }
  clearSlot() {
    if (this.run.s.mode !== 'classic' && !this.runSlot?.set(undefined)) this.warnSave('Couldn’t remove the old save. Check browser storage.');
  }
  saveRun(force, leaving = false, delay = 1500) {
    if (force) { clearTimeout(this.sv); this.sv = 0; }
    const s = this.run?.s;
    if (!s || this.savingResult || this.isTest || s.mode === 'classic' || s.phase === 'won' || s.phase === 'lost') return true;
    if (!force) {
      if (!this.sv) this.sv = setTimeout(() => this.saveRun(true), delay);
      return true;
    }
    try {
      if (this.runSlot?.set(checkpoint(this.run))) {
        if (leaving && this.profileDirty && !this.profileBlocked) this.saveProfile();
        if (!this.profileBlocked && !this.profileDirty) this.saveWarning = false;
        return true;
      }
    } catch (e) { console.warn('Could not save run', e); }
    if (!leaving) this.warnSave(this.runSlot?.changed ? 'Another session changed your save. Reload for the latest version.' : undefined);
    return false;
  }
  applyBackup(commit) {
    if (this.run || this.savingResult || this.leaving) return;
    if (this.profileDirty || !this.profileSlot.current()) throw Error('Reload your latest progress before restoring.');
    const undoing = commit === this.undoBackup;
    const undo = commit();
    this.undoBackup = undoing ? null : undo;
    this.profile = Profile.load(store.get('profile',null));
    this.profileSlot = store.watch('profile');
    this.profileBlocked = this.profileDirty = this.saveWarning = false;
    this.coach = coach(this);
    this.news = this.res = this.lastSeats = null;
    this.title();
    toast(undoing ? 'Previous progress restored.' : 'Restored. Undo in Save backups before playing.', null, 4500);
  }
  reset(scope) {
    if (this.run) return;
    if (this.profileBlocked && scope !== 'all') return toast('Couldn’t read your progress. Check browser storage and reload.');
    if (!this.profileBlocked && !this.profileSlot.current()) return toast('Reload the latest progress before resetting this game.');
    const next = resetProgress(store, this.profile, scope);
    if (!next) return toast('Could not reset this save. Check your browser storage.');
    clearTimeout(this.sv);
    this.sv = 0;
    this.profile = next;
    this.undoBackup = null;
    this.profileSlot = store.watch('profile');
    this.profileBlocked = this.profileDirty = this.saveWarning = false;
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
          recapButton(run, 'a'),
          classic ? null : btn('This run', () => reviewRun(this.run), 'quiet'),
          classic ? null : btn(s.game !== 'slap' ? 'Moves' : 'Combos', () => showCombos(run), 'a'),
          classic ? null : btn('Your deck', () => showDeck(run), 'a'),
          btn('Practice', () => practice(s.game), 'quiet'),
          btn('Game guide', () => openGuide(s.game, '', s), 'quiet'),
          btn('Settings', () => settings(this, { inRun: 1 }), 'quiet'),
          __DEV__ ? btn('Test panel', () => { this.panel = true; close('t'); }, 'quiet') : null,
          this.saveWarning && !classic && !this.isTest ? btn('Retry save', () => {
            if (this.saveRun(true, true)) toast('Run saved.');
            else toast(this.runSlot?.changed ? 'Another session changed this run. Reload for the latest save.' : 'Couldn’t save. Check browser storage and retry.');
          }, 'gold') : null,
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
        if (!this.isTest) this.clearSlot();
        this.run = null;
        this.title();
      } else if (__DEV__ && r === 't') {
        this.openTest();
        if (scr && !scr.hud.querySelector('[aria-label="Test panel"]'))
          scr.hud.append(h('button.ic', { 'aria-label': 'Test panel', tap: () => this.openTest() }, icon('flask')));
      } else if (scr && this.screen === scr) scr.resume();
    });
  }
}
