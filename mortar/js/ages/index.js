// The ages. What a page needs to talk about an age is always here: its names, places, costs and texts.
// The heavy parts (rules, models, screens, jobs, music) are fetched when somebody plays or looks at that age, and the rest follow quietly in the background.
import { CAVES } from './caves.js'; import { SUMER } from './sumer.js'; import { ROME } from './rome.js'; import { CONST } from './const.js'; import { CORD } from './cord.js'; import { ELIZ } from './eliz.js'; import { MILLS } from './mills.js'; import { VICT } from './vict.js'; import { D20 } from './d20.js'; import { D30 } from './d30.js'; import { D40 } from './d40.js'; import { D50 } from './d50.js'; import { D70 } from './d70.js'; import { D60 } from './d60.js';
export const BUILT = { caves: CAVES, sumer: SUMER, rome: ROME, const: CONST, cordoba: CORD, eliz: ELIZ, mills: MILLS, vict: VICT, d20: D20, d30: D30, d40: D40, d50: D50, d60: D60, d70: D70 };
// an age that is still being made can only be reached with ?dev in the address
if (location.search.includes('dev')) Object.assign(BUILT, {});
const PARTS = {
  caves: () => [import('./caves-art.js')],
  sumer: () => [import('./sumer-art.js'), import('./sumer-view.js'), import('./sumer-ui.js'), import('./sumer-jobs.js'), import('./sumer-music.js'), import('./sumer-game.js')],
  rome: () => [import('./rome-art.js'), import('./rome-view.js'), import('./rome-ui.js'), import('./rome-jobs.js'), import('./rome-music.js'), import('./rome-game.js')],
  const: () => [import('./const-art.js'), import('./const-view.js'), import('./const-ui.js'), import('./const-jobs.js'), import('./const-music.js'), import('./const-game.js')],
  cordoba: () => [import('./cord-art.js'), import('./cord-view.js'), import('./cord-ui.js'), import('./cord-jobs.js'), import('./cord-music.js'), import('./cord-game.js')],
  eliz: () => [import('./eliz-art.js'), import('./eliz-view.js'), import('./eliz-ui.js'), import('./eliz-jobs.js'), import('./eliz-music.js'), import('./eliz-game.js')],
  mills: () => [import('./mills-art.js'), import('./mills-view.js'), import('./mills-ui.js'), import('./mills-jobs.js'), import('./mills-music.js'), import('./mills-game.js')],
  vict: () => [import('./vict-art.js'), import('./vict-view.js'), import('./vict-ui.js'), import('./vict-jobs.js'), import('./vict-music.js'), import('./vict-game.js')],
  d20: () => [import('./d20-art.js'), import('./d20-view.js'), import('./d20-ui.js'), import('./d20-jobs.js'), import('./d20-music.js'), import('./d20-game.js')],
  d30: () => [import('./d30-art.js'), import('./d30-view.js'), import('./d30-ui.js'), import('./d30-jobs.js'), import('./d30-music.js'), import('./d30-game.js')],
  d40: () => [import('./d40-art.js'), import('./d40-view.js'), import('./d40-ui.js'), import('./d40-jobs.js'), import('./d40-music.js'), import('./d40-game.js')],
  d50: () => [import('./d50-art.js'), import('./d50-view.js'), import('./d50-ui.js'), import('./d50-jobs.js'), import('./d50-music.js'), import('./d50-game.js')],
  d60: () => [import('./d60-art.js'), import('./d60-view.js'), import('./d60-ui.js'), import('./d60-jobs.js'), import('./d60-music.js'), import('./d60-game.js')],
  d70: () => [import('./d70-art.js'), import('./d70-view.js'), import('./d70-ui.js'), import('./d70-jobs.js'), import('./d70-music.js'), import('./d70-game.js')]
};
export const ART = {}, UI = {}, JOB = {}, SONG = {};
const wait = {};
export const loaded = id => !!ART[id];
export const loadAge = id => wait[id] ||= Promise.all(PARTS[id]()).then(([art, view, ui, jobs, song]) => { if (ui) UI[id] = ui.UI; if (jobs) JOB[id] = jobs.JOBS; if (song) SONG[id] = song.default; ART[id] = { ...art, ...view }; }, e => { delete wait[id]; throw e; });
export const loadRest = async () => { for (const id in BUILT) if (!loaded(id)) try { await loadAge(id); } catch { return; } };
