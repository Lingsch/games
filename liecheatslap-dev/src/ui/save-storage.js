// Access localStorage lazily. Even reading window.localStorage may throw.
export function createStore(storage) {
  function read(key) {
    let raw;
    try { raw = storage().getItem('lcs.' + key); }
    catch { return { status: 'unavailable' }; }
    if (raw == null) return { status: 'empty' };
    try { return { status: 'ok', value: JSON.parse(raw) }; }
    catch { return { status: 'invalid' }; }
  }
  return {
    read,
    get(key, fallback) {
      const result = read(key);
      return result.status === 'ok' ? result.value : fallback;
    },
    set(key, value) {
      try {
        const db = storage(), name = 'lcs.' + key;
        const raw = value === undefined ? null : JSON.stringify(value);
        if (raw === null) db.removeItem(name);
        else db.setItem(name, raw);
        // Some storage providers silently discard writes.
        return db.getItem(name) === raw;
      } catch { return false; }
    },
  };
}

export const saveKey = ({ game, mode }) => 'run.' + game + (mode && mode !== 'run' ? '.' + mode : '');

export function readRun(store, key) {
  const result = store.read(key);
  if (result.status !== 'ok') return result;
  const d = result.value?.d;
  // A missing table must never cause a fresh deal over the original save.
  if (!d?.deck || saveKey(d) !== key || !['table', 'offer', 'shop', 'jar'].includes(d.phase) ||
      !d[d.phase] || typeof d[d.phase] !== 'object') return { status: 'invalid' };
  return result;
}
