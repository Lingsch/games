'use strict';

let offlineMessage = 'Preparing this browser for offline play…';

function menu() {
  pending = null;
  show('menu', 'Menu & saves',
    two(btn('Studio profile', 'profile'), btn('Team & roles', 'roles')) +
    two(btn('Ambitions', 'goals'), btn('Ledger', 'ledger')) +
    btn('How to play', 'guide') +
    line('Garage Years · v0.2', E.date(s)) +
    (storeOk ? small('This browser saves your progress automatically. Export a backup to move your studio to another device.') :
      '<p class="bad">This browser cannot save progress. Export or copy your save before leaving.</p>') +
    two(btn('Export save', 'export', 'dark'), btn('Import save', 'import')) +
    two(btn('Copy save', 'copy'), btn('Paste save', 'paste')) +
    '<p id="saveNotice" class="small" role="status" hidden></p>' +
    title('Offline play') +
    '<p class="small" id="offlineStatus" role="status">' + esc(offlineMessage) + '</p>' +
    (portable ? '' : '<a class="btn" href="Garage-Years.html" download="Garage-Years.html">Download offline game</a>' +
      small('The download contains the game. Export your save separately to take your studio with you.')) +
    flat('Start a new career', 'reset'));
}

function saveNotice(message, error = false) {
  const notice = $('saveNotice');
  if (!notice) return;
  notice.textContent = message;
  notice.className = 'small ' + (error ? 'bad' : 'good');
  notice.hidden = false;
}

function reviewSave(text) {
  let incoming;
  try {
    const data = JSON.parse(text.trim());
    if (valid(data)) incoming = data;
  } catch {}
  if (!incoming) {
    saveNotice('Couldn’t read that save. Use a complete Garage Years JSON export or copied save. Your current studio is unchanged.', true);
    return;
  }
  pending = incoming;
  show('restore', 'Import this studio?',
    box(title(esc(incoming.name)) +
      row('Founder', esc(incoming.owner)) +
      row('Date', E.date(incoming)) +
      row('Cash', money(incoming.cash)) +
      row('Arcade titles', incoming.library.length) +
      (incoming.studio ? row('Home releases',incoming.ports.length) : '') +
      (incoming.p ? row('In development', esc(incoming.p.title)) : '')) +
    '<p>Importing will replace your current save for <b>' + esc(s.name) + '</b>.</p>' +
    btn('Replace current save', 'restore', 'main') +
    flat('Cancel', 'menu'));
}

$('upload').addEventListener('change', async event => {
  const input = event.target;
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  if (file.size > 16000000) { saveNotice('That file is too large. Choose a game save under 16 MB.',true); return; }
  const notice = $('saveNotice');
  try {
    const text = await file.text();
    if (notice && notice.isConnected) reviewSave(text);
  } catch {
    if (notice && notice.isConnected) saveNotice('Couldn’t open that file. Try another file or paste your save.', true);
  }
});

async function copySave() {
  const text = JSON.stringify(s);
  const notice = $('saveNotice');
  try {
    await navigator.clipboard.writeText(text);
    if (notice && notice.isConnected) saveNotice('Save copied. Paste it into a note or another copy of Garage Years.');
  } catch {
    if (!notice || !notice.isConnected) return;
    show('copy', 'Copy your save',
      small('Use your device’s Copy command on the selected text. Paste the whole save to restore it later.') +
      '<textarea id="saveText" readonly aria-label="Save data" spellcheck="false"></textarea>' +
      btn('Select all', 'copy:1') + flat('Back to menu', 'menu'));
    $('saveText').value = text;
    selectSaveText();
  }
}

function selectSaveText() {
  const field = $('saveText');
  field.focus();
  field.select();
  field.setSelectionRange(0, field.value.length);
}

function saveAction(a, b) {
  switch (a) {
    case 'export': {
      try {
        const file = new Blob([JSON.stringify(s)], { type: 'application/json' });
        const anchor = document.createElement('a');
        anchor.href = URL.createObjectURL(file);
        anchor.download = 'Garage-Years-Day-' + (s.day + 1) + '.json';
        panel.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(anchor.href), 60000);
        saveNotice('Save download requested. If your browser blocks it, choose Copy save.');
      } catch {
        saveNotice('Couldn’t download here. Choose Copy save to keep a backup.', true);
      }
      break;
    }
    case 'import':
      $('upload').click();
      break;
    case 'restore':
      if (modal === 'restore' && pending && valid(pending)) {
        const incoming = pending;
        pending = null;
        replaceSave(incoming);
      }
      break;
    case 'copy':
      if (modal === 'copy') selectSaveText();
      else copySave();
      break;
    case 'paste':
      if (modal === 'paste' && +b === 1) {
        reviewSave($('saveText').value);
        break;
      }
      show('paste', 'Paste a save',
        '<label>Save data<textarea id="saveText" placeholder="Paste the full JSON here" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></label>' +
        '<p id="saveNotice" class="small" role="status" hidden></p>' +
        btn('Preview save', 'paste:1', 'main') + flat('Cancel', 'menu'));
      $('saveText').focus();
      break;
    case 'reset':
      if (modal === 'reset' && +b === 1) {
        replaceSave(E.fresh(s.seed+1));
        break;
      }
      show('reset', 'Start a new career?',
        '<p>This will erase <b>' + esc(s.name) + '</b>, its games and all earned skills. You’ll return to the garage in 1977.</p>' +
        small('To keep this studio, cancel and export your save first.') +
        btn('Cancel', 'menu', 'main') + btn('Erase save and restart', 'reset:1'));
      break;
    default: return false;
  }
  return true;
}

function setOfflineStatus(ready, message) {
  offline = ready;
  offlineMessage = message;
  const label = $('offlineStatus');
  if (label) label.textContent = message;
}

async function prepareOffline() {
  if (portable) {
    setOfflineStatus(true, 'This copy runs offline. Keep a separate backup of your studio.');
    return;
  }
  const fallback = 'Offline access is unavailable here. Download the game to play without a connection.';
  if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
    setOfflineStatus(false, fallback);
    return;
  }
  let timeout;
  try {
    const deadline = new Promise((_, reject) => {
      timeout = setTimeout(() => reject(new Error('Offline setup timed out')), 15000);
    });
    const registration = await Promise.race([navigator.serviceWorker.register('./sw.js'), deadline]);
    const ready = await Promise.race([navigator.serviceWorker.ready, deadline]);
    if (registration.scope !== ready.scope) throw new Error('Unexpected offline scope');
    const url = new URL('Garage-Years.html', ready.scope).href;
    const cache = await caches.open('garage-years:' + ready.scope + ':2');
    // The versioned cache only holds complete portable builds.
    const previous = await cache.match(url, { ignoreVary: true });
    const saved = previous && previous.status === 200 && !previous.redirected;
    try {
      const file = await Promise.race([window.fetch(url, {
        mode: 'same-origin', credentials: 'same-origin', redirect: 'error', cache: 'no-cache'
      }), deadline]);
      if (file.status >= 500) throw new Error('Server unavailable');
      if (file.status !== 200 || file.redirected) {
        setOfflineStatus(false, fallback);
        return;
      }
      const content = await Promise.race([file.clone().text(), deadline]);
      if (!/<html\b[^>]*\bdata-portable="true"/i.test(content) ||
          !content.includes('id="garage"') || !/<\/html>\s*$/i.test(content)) {
        setOfflineStatus(false, fallback);
        return;
      }
      await cache.put(url, file);
      const stored = await cache.match(url, { ignoreVary: true });
      if (!stored || stored.status !== 200) throw new Error('Offline copy missing');
      setOfflineStatus(true, 'Ready to play offline. Reopen this page in the same browser.');
    } catch {
      if (saved) setOfflineStatus(true, 'A previous copy is available offline in this browser.');
      else setOfflineStatus(false, fallback);
    }
  } catch {
    setOfflineStatus(false, fallback);
  } finally {
    clearTimeout(timeout);
  }
}
