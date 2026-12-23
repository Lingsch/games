// The ages. What a page needs to talk about an age is always here: its names, places, costs and texts.
// The heavy parts (rules, models, screens, jobs, music) are fetched when somebody plays or looks at that age, and the rest follow quietly in the background.
import { CAVES } from './caves.js'; import { SUMER } from './sumer.js';
export const BUILT = { caves: CAVES, sumer: SUMER };
const PARTS = {
  caves: () => [import('./caves-art.js')],
  sumer: () => [import('./sumer-art.js'), import('./sumer-view.js'), import('./sumer-ui.js'), import('./sumer-jobs.js'), import('./sumer-music.js'), import('./sumer-game.js')]
};
export const ART = {}, UI = {}, JOB = {}, SONG = {};
const wait = {};
export const loaded = id => !!ART[id];
export const loadAge = id => wait[id] ||= Promise.all(PARTS[id]()).then(([art, view, ui, jobs, song]) => { if (ui) UI[id] = ui.UI; if (jobs) JOB[id] = jobs.JOBS; if (song) SONG[id] = song.default; ART[id] = { ...art, ...view }; }, e => { delete wait[id]; throw e; });
export const loadRest = async () => { for (const id in PARTS) if (!loaded(id)) try { await loadAge(id); } catch { return; } };
