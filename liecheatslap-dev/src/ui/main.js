import { enableOffline } from './offline.js';
import { App } from './app.js';
import { applySettings } from './core.js';
import { startAudio } from '../audio/audio.js';
applySettings(); startAudio();
const fonts = Promise.all([document.fonts.load('400 20px Lintel'), document.fonts.load('900 20px Lintel')]).catch(() => 0);
// On the games site, bring in the newest save from the player's other devices first. Settings stay with each device
const keys = ['profile', 'seen', 'run.cheat','run.cheat.trial','run.cheat.custom', 'run.slap', 'run.lie', 'run.slap.custom', 'run.lie.custom', 'run.slap.trial', 'run.lie.trial', 'trials'].map(k => 'lcs.' + k);
const synced = window.RodSync ? RodSync.start({ game: 'liecheatslap', keys, wait: navigator.onLine === false ? 100 : 5000 }).catch(e => console.warn(e)) : 0;
Promise.all([fonts, synced]).then(() => { window.game = new App(document.querySelector('#app')); document.body.classList.add('ready'); setTimeout(() => document.querySelector('.boot')?.remove(), 500); window.RodSync?.arm(); });
enableOffline();
