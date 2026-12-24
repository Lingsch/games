// Signal readiness only when the installed worker actually has the game.
let status = window.SITE_BUILD ? 'Preparing offline play…' : 'Offline copy · Local saves';
const unavailable = 'Offline copy unavailable. Reopen online to retry.';
let checking = false;
async function check() {
  if (checking) return;
  checking = true;
  try {
    const scope = new URL('./', location.href).href;
    const reg = await navigator.serviceWorker.getRegistration(scope);
    const keys = (await caches.keys()).filter(k => k.startsWith('lcs-'));
    const stored = await Promise.all(keys.map(key => caches.match(scope, { cacheName: key })));
    if (reg?.active && reg.scope === scope && stored.some(r => r?.ok)) status = 'Ready offline';
    else if (!reg?.installing) status = unavailable;
  } catch { status = unavailable; }
  finally { checking = false; }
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
  worker.addEventListener('controllerchange', check);
  worker.ready.then(check).catch(() => {});
  worker.register('sw.js').then(reg => {
    if (reg.installing) reg.installing.addEventListener('statechange', check);
    return check();
  }).catch(check);
}
