import { installAccess } from './access.js';
import { titlePolish } from './presentation.js';
import { enableOffline, startSync } from './offline.js';
import { progressKeys } from '../core/progress.js';
import { App } from './app.js';
import { applySettings, h, store } from './core.js';
import { fileReloadCheck } from './save-storage.js';
import { repairRestore } from './backup.js';
import { toast } from './sheets.js';
import { startAudio } from '../audio/audio.js';
applySettings(); startAudio();
const fonts = Promise.all([document.fonts.load('400 20px Lintel'), document.fonts.load('900 20px Lintel')]).catch(() => 0);
// On the games site, bring in the newest save from the player's other devices first. Settings stay with each device
const keys = progressKeys.map(k => 'lcs.' + k);
const fileCheck = fileReloadCheck([...progressKeys,'settings']);
const recovery = fileCheck==='retry' ? 'retry' : repairRestore(store);
const root = document.querySelector('#app');
if (recovery === 'retry') {
  setTimeout(()=>location.reload(),40);
} else if (recovery === 'blocked') {
  root.append(h('div.over.in',h('div.sheet.narrow',h('h2','Restore interrupted'),
    h('p','Free some browser storage and reload to recover your previous saves.'),
    h('button.btn.gold',{tap:()=>location.reload()},'Reload'))));
  document.body.classList.add('ready');
} else {
  Promise.all([fonts, startSync(keys)]).then(([, helper]) => {
    const app = new App(root);
    if (__DEV__) window.game = app;
    installAccess(app);
    document.body.classList.add('ready');
    titlePolish(root);
    helper?.arm();
    if (fileCheck === 'missing') toast('Saves unavailable. Reopen this file or restore a backup before playing.',null,6500);
    if (recovery === 'repaired') toast('Interrupted restore cancelled. Previous saves recovered.',null,4500);
  });
}
enableOffline();
