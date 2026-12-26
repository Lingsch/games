// Access localStorage lazily. Even reading window.localStorage may throw.
export function createStore(storage) {
  function raw(key) {
    try { return storage().getItem('lcs.' + key); }
    catch { return undefined; }
  }
  function read(key) {
    const value = raw(key);
    if (value === undefined) return { status: 'unavailable' };
    if (value === null) return { status: 'empty' };
    try { return { status: 'ok', value: JSON.parse(value) }; }
    catch { return { status: 'invalid' }; }
  }
  function write(key, value, watched) {
    try {
      const db = storage(), name = 'lcs.' + key;
      const next = value === undefined ? null : JSON.stringify(value);
      if (watched) {
        const current = db.getItem(name);
        // A background tab can receive pagehide long after another tab has
        // advanced (or reset) the run. Never replace a different checkpoint.
        // If read access was denied on entry, only an empty slot is safe.
        watched.changed = current !== (watched.expected ?? null) && current !== next;
        if (watched.changed) return false;
      }
      if (next === null) db.removeItem(name);
      else db.setItem(name, next);
      // Some storage providers silently discard writes.
      if (db.getItem(name) !== next) return false;
      if (watched) watched.expected = next;
      return true;
    } catch { return false; }
  }
  return {
    read,
    get(key, fallback) {
      const result = read(key);
      return result.status === 'ok' ? result.value : fallback;
    },
    set: (key, value) => write(key, value),
    watch(key) {
      const slot = { key, expected: raw(key), changed: false, set: value => write(key, value, slot) };
      slot.current = () => {
        const value = raw(key);
        slot.changed = value !== undefined && value !== (slot.expected ?? null);
        return value !== undefined && !slot.changed;
      };
      return slot;
    },
  };
}

export const saveKey = ({ game, mode }) => 'run.' + game + (mode && mode !== 'run' ? '.' + mode : '');

export function readRun(store, key) {
  const result = store.read(key);
  if (result.status !== 'ok') return result;
  const d = result.value?.d, pending = result.value?.pending;
  if (!d?.deck || saveKey(d) !== key) return { status: 'invalid' };
  if (pending) {
    // Only a pending result can restore a finished run. Older saves
    // never set this field, and retain their original validation rules.
    if (typeof pending.id !== 'string' || !pending.id || !Array.isArray(pending.res?.lines) ||
        typeof pending.res.won !== 'boolean' || !['shop','won','lost'].includes(d.phase) ||
        (d.phase === 'shop' ? !d.shop : d.result?.won !== (d.phase === 'won')) ||
        pending.res.won !== (d.phase !== 'lost')) return { status: 'invalid' };
    return result;
  }
  if (!['table', 'offer', 'shop', 'jar'].includes(d.phase) ||
      !d[d.phase] || typeof d[d.phase] !== 'object') return { status: 'invalid' };
  return result;
}

// Some browsers occasionally expose an empty local store on a file://
// reload, even though the previous page read its saves successfully.
// Remember presence only, never a second (possibly stale) copy of a save.
// Retry once before starting the game. Never interrupt a running table.
export function fileReloadCheck(keys) {
  if (location.protocol !== 'file:') return 'normal';
  try {
    const flag = 'lcs.hadData.'+location.pathname;
    const had = sessionStorage.getItem(flag);
    const present = () => keys.some(k=>localStorage.getItem('lcs.'+k)!==null);
    const missing = had && performance.getEntriesByType('navigation')[0]?.type==='reload' && !present();
    if (missing && had==='yes') {
      sessionStorage.setItem(flag,'retry');
      return 'retry';
    }
    sessionStorage.removeItem(flag);
    addEventListener('pagehide',()=>{
      try {
        if (present()) sessionStorage.setItem(flag,'yes');
        else sessionStorage.removeItem(flag);
      } catch { /* A browser may revoke storage access during play. */ }
    });
    return missing ? 'missing' : 'normal';
  } catch { return 'normal'; }
}
