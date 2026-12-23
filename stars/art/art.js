// Stars Beneath: the interface skin and its icons, from the art code this game shares with the MMO (../../artkit). The world itself is
// drawn by ../look, so the shared lights, effects, figures and creatures stay out of it here.
import { S, X } from '../js/core.js';
import { SET } from '../js/settings.js';
import { CLASSES } from '../js/data.js';
import { INSTANCES } from '../js/dungeons.js';
import { theme } from './theme.js';
import { ABILITY } from './icons.js';
import { initUi } from '../../artkit/ui.js';
theme.setInstances(INSTANCES); theme.icons = ABILITY; SET.art = 1;
const G = { S, X, SET, CLASSES, theme, game: 'stars', base: new URL('../../artkit/', import.meta.url).href, version: '25', quality: () => SET.gfx || 'high' };
try { const ui = initUi(G); ui.setOn(true); window.__ART = { G, parts: [ui], version: '25', set() { } }; } catch (e) { console.warn('art: the interface skin failed to start', e); }
