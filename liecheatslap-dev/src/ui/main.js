import { installAccess } from './access.js';
import { titlePolish } from './presentation.js';
import { enableOffline } from './offline.js';
import { progressKeys } from '../core/progress.js';
import { App } from './app.js';
import { applySettings } from './core.js';
import { startAudio } from '../audio/audio.js';
applySettings(); startAudio();
const fonts = Promise.all([document.fonts.load('400 20px Lintel'), document.fonts.load('900 20px Lintel')]).catch(() => 0);
// On the games site, bring in the newest save from the player's other devices first. Settings stay with each device
const keys = progressKeys.map(k => 'lcs.' + k);
const synced = window.RodSync ? RodSync.start({ game: 'liecheatslap', keys, wait: navigator.onLine === false ? 100 : 5000 }).catch(e => console.warn(e)) : 0;
Promise.all([fonts, synced]).then(() => { const app = new App(document.querySelector('#app')); if (__DEV__) window.game = app; installAccess(app); document.body.classList.add('ready'); titlePolish(document.querySelector('#app')); window.RodSync?.arm(); });
enableOffline();
