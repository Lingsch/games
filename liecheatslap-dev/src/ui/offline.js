// The optional games-site helper must not hold the HTML parser or boot screen
// open on a broken connection. Never start a late helper over a live run.
export async function startSync(keys) {
  if (!__SYNC__) return;
  const offline = navigator.onLine === false;
  try {
    const helper = window.RodSync || await new Promise(resolve => {
      const script = document.createElement('script');
      const timer = setTimeout(() => resolve(null), offline ? 300 : 1800);
      script.src = '../sync.js';
      script.onload = script.onerror = () => { clearTimeout(timer); resolve(window.RodSync); };
      document.head.appendChild(script);
    });
    if (helper) {
      await helper.start({ game: 'liecheatslap', keys, wait: offline ? 100 : 5000 });
      return helper;
    }
  } catch (e) { console.warn(e); }
}

const preparing = 'Preparing offline play…';
const unavailable = 'Offline copy unavailable. Reopen online to retry.';
let status = window.SITE_BUILD ? preparing : 'Offline copy · Local saves';
let latest = 0;
function hasGame(worker) {
  return new Promise(resolve => {
    const {port1, port2} = new MessageChannel();
    const finish = ok => { clearTimeout(timer); port1.close(); resolve(ok); };
    const timer = setTimeout(() => finish(false), 2500);
    port1.onmessage = e => finish(e.data === true);
    worker.postMessage('offline-check', [port2]);
  });
}
async function check() {
  // Installation events can arrive while a previous check is still waiting.
  const request = ++latest;
  let result = unavailable;
  try {
    const scope = new URL('./', location.href).href;
    const reg = await navigator.serviceWorker.getRegistration(scope);
    if (reg?.scope === scope) {
      if (reg.installing || reg.waiting || reg.active?.state === 'activating') result = preparing;
      else if (reg.active && await hasGame(reg.active)) result = 'Ready offline';
    }
  } catch { /* storage or service workers unavailable */ }
  if (request !== latest) return;
  status = result;
  for (const el of document.querySelectorAll('.offlineinfo')) el.textContent = status;
}
export function offlineStatus() {
  if (window.SITE_BUILD) check();
  return status;
}
export function enableOffline() {
  if (!window.SITE_BUILD) return;
  if (!navigator.serviceWorker || !window.caches) { status = unavailable; return; }
  const worker = navigator.serviceWorker;
  const refresh = () => { if (document.querySelector('.offlineinfo')) check(); };
  worker.addEventListener('controllerchange', refresh);
  worker.ready.then(refresh).catch(() => {});
  worker.register('sw.js', {updateViaCache:'none'}).then(reg => {
    const watch = () => reg.installing?.addEventListener('statechange', refresh);
    reg.addEventListener('updatefound', watch);
    watch();
    refresh();
  }).catch(refresh);
}
