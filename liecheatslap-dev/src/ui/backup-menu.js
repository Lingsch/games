import { h, store } from './core.js';
import { ask, btn, overlay } from './sheets.js';
import { exportBackup, fileLimit, previewBackup } from './backup.js';

const modes = {lie:'Lie',cheat:'Cheat',slap:'Slap'};
const count = (n,what) => n.toLocaleString() + ' ' + what + (n===1?'':'s');

function confirmRestore(p) {
  return overlay('restore-preview', close => h('div.sheet.narrow',
    h('h2','Use this backup?'),
    h('p.sub',new Date(p.created).toLocaleString()+' · v'+p.version),
    h('div.save-list', Object.entries(modes).map(([id,name])=>{
      const {wins,runs} = p.totals[id];
      return h('div',h('b',name),h('span',count(wins,'win')+' · '+count(runs,'save')));
    })),
    h('p','This replaces progress for all three games. Settings stay on this device.'),
    __SYNC__ ? h('p.sub','If sync is on, the change also applies to your other devices.') : null,
    h('div.stackb',btn('Restore all three',()=>close(true),'red'),btn('Cancel',()=>close(false),'quiet'))));
}

export function backupMenu(app) {
  const release=[];
  return overlay('backups',()=>{
    const status = h('p.sub.backup-status',{role:'status'});
    const valid = () => !app.run && status.isConnected && !status.closest('.out');
    const report = e => {
      if (valid()) status.textContent = e instanceof SyntaxError
        ? 'Couldn’t read your saves. Check storage and try again.' : e.message;
    };
    const restore = fn => {
      if (!valid()) return;
      try { app.applyBackup(fn); } catch (e) { report(e); }
    };
    const file = h('input',{type:'file',accept:'.json,application/json',hidden:true,on:{change:async()=>{
      const f = file.files?.[0]; file.value = '';
      if (!f) return;
      try {
        if (f.size>fileLimit) throw Error('That file is too large. Choose a game backup.');
        const p = await previewBackup(store,await f.text());
        if (valid() && await confirmRestore(p)) restore(p.apply);
      } catch(e) { report(e); }
    }}});
    const download = btn('Save a copy',()=>{
      if (!url) return;
      const link=h('a',{href:url,download:'Lie-Cheat-and-Slap-'+new Date().toISOString().slice(0,10)+'.json'});
      document.body.append(link);
      link.click();
      link.remove();
      status.textContent='Keep the .json file to restore your progress later.';
    },'gold');
    download.disabled=true;
    let url;
    // Prepare before the tap, so the download stays inside the user gesture.
    exportBackup(store,VERSION).then(text=>{
      if (!valid()) return;
      url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
      download.disabled=false;
      release.push(()=>setTimeout(()=>URL.revokeObjectURL(url),10000));
    }).catch(report);
    const undo = app.undoBackup;
    return h('div.sheet.narrow',h('h2','Save backups'),
      h('p','Keep a copy of your runs, records and unlocks for all three games.'),
      h('p.sub','Choose your own backup file to move progress to another device or the offline game.'),
      file,h('div.stackb',download,btn('Choose a backup',()=>file.click(),'quiet'),
        undo ? btn('Undo last restore',async()=>{
          if (await ask('Undo restore?','Bring back the progress you had before restoring this backup?','Undo','Cancel')) restore(undo);
        },'quiet') : null),
      status);
  }).finally(()=>{ for (const f of release) f(); });
}
