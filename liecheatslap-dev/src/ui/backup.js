// Only the game's progress travels with a file. Never enumerate localStorage.
import { GAMES, Profile, Run } from '../core/index.js';
import { progressKeys } from '../core/progress.js';
import { readRun } from './save-storage.js';

const games = ['lie','cheat','slap'];
const journal = 'restoreInProgress';
const format = 'lie-cheat-slap/1';
export const fileLimit = 4 * 1024 * 1024;
const object = v => v != null && typeof v === 'object' && !Array.isArray(v);
const integer = (v, min=0, max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= min && v <= max;
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const invalid = 'That backup is incomplete or incompatible. Your saves are unchanged.';
const changed = 'Your progress changed. Reopen Save backups and try again.';
const full = 'Couldn’t write your backup. Check browser storage and try again.';
const check = ok => { if (!ok) throw Error(invalid); };

function checkedTree(value, depth=0) {
  if (typeof value === 'number') check(Number.isFinite(value));
  if (!value || typeof value !== 'object') return;
  check(depth < 48);
  for (const [key,v] of Object.entries(value)) {
    check(!['__proto__','prototype','constructor'].includes(key));
    checkedTree(v,depth+1);
  }
}

function inspect(data) {
  check(object(data) && Object.keys(data).every(k => progressKeys.includes(k)));
  checkedTree(data);
  check(object(data.profile) && data.profile.v === 2);
  if ('seen' in data) check(Array.isArray(data.seen) && data.seen.every(k => typeof k === 'string'));
  if ('trials' in data) check(object(data.trials) && Object.entries(data.trials).every(([g,v]) =>
    games.includes(g) && object(v) && Object.values(v).every(flag=>[0,1,true,false].includes(flag))));
  const totals = {};
  for (const g of games) {
    const p = data.profile[g];
    check(object(p) && integer(p.wins) && integer(p.runs) && integer(p.losses) && Array.isArray(p.history));
    for (const k of ['stats','found','open','marks','combos','best','runBest','jokerMarks','clears','looks']) check(object(p[k]));
    check(object(p.open.jokers) && object(p.open.decks));
    for (const row of Object.values(p.clears)) check(Array.isArray(row) && row.every(h=>integer(h,1,8)));
    totals[g] = { wins:p.wins, runs:0 };
  }
  Profile.load(data.profile);
  const db = {read:k=>({status:'ok',value:data[k]})};
  for (const k of progressKeys) {
    if (!k.startsWith('run.') || !(k in data)) continue;
    const row = readRun(db,k);
    check(row.status === 'ok');
    const {d,t} = row.value, game = GAMES[d.game];
    check(games.includes(d.game) && ['run','custom','trial'].includes(d.mode) && typeof t === 'string' &&
      typeof d.deck === 'string' && Object.hasOwn(game.decks,d.deck) && typeof d.seed === 'string' &&
      integer(d.heart,1,8) && integer(d.round,0,2) && integer(d.gate,1) && integer(d.gates,1) &&
      Array.isArray(d.rng) && d.rng.length === 4 && d.rng.every(Number.isSafeInteger) &&
      Array.isArray(d.cards) && d.cards.every(c=>object(c) && typeof c.id==='string') &&
      Array.isArray(d.jokers) && d.jokers.every(j=>object(j) && Object.hasOwn(game.jokers,j.id)) &&
      Array.isArray(d.items) && Array.isArray(d.amulets) && object(d.rules) && object(d.stats) && object(d.combos));
    const run = Run.load(d);
    if (run.s.phase === 'table') check(run.table?.view()?.phase);
    if (run.s.phase === 'jar') check(run.jar());
    totals[d.game].runs++;
  }
  return totals;
}

function capture(store) {
  const data = {}, slots = {};
  for (const k of progressKeys) {
    const slot = slots[k] = store.watch(k);
    if (slot.expected === undefined) throw Error('Browser storage is unavailable.');
    if (slot.expected !== null) data[k] = JSON.parse(slot.expected);
  }
  return {data,slots};
}

// The digest detects truncated files or an accidental edit. It is not a signature.
async function digest(body) {
  const bytes = new TextEncoder().encode(JSON.stringify(body));
  if (bytes.length > fileLimit-256) throw Error('This backup is too large to transfer.');
  if (!globalThis.crypto?.subtle) throw Error('Open the offline file or the secure game site to use backups.');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
}

export async function exportBackup(store,version) {
  const {data} = capture(store);
  if (!data.profile && !Object.keys(data).some(k => k.startsWith('run.') || k==='trials'))
    throw Error('No progress to back up yet. Start a run first.');
  data.profile = Profile.load(data.profile).save();
  inspect(data);
  const body = {format,version,created:new Date().toISOString(),data};
  return JSON.stringify({body,checksum:await digest(body)});
}

export async function previewBackup(store, text) {
  try {
    check(typeof text === 'string' && text.length <= fileLimit);
    const {body,checksum} = JSON.parse(text);
    check(body?.format === format && typeof body.created === 'string' && Number.isFinite(Date.parse(body.created)));
    check(typeof body.version === 'string' && /^\d+\.\d+\.\d+$/.test(body.version));
    checkedTree(body);
    check(checksum === await digest(body));
    const totals = inspect(body.data);
    const before = capture(store);
    return {totals,created:body.created,version:body.version,apply:()=>replace(store,before,body.data)};
  } catch { throw Error(invalid); }
}

// Journal both sides before touching a slot. On a crash, restore the old
// values before sync starts. Leave newer writes from other tabs alone.
export function repairRestore(store) {
  const tx = store.read(journal);
  if (tx.status === 'empty' || tx.status === 'unavailable') return 'clean';
  if (tx.status !== 'ok' || !object(tx.value?.old) || !object(tx.value?.next)) return 'blocked';
  const {old,next} = tx.value;
  for (const k of progressKeys) {
    const slot = store.watch(k);
    if (slot.expected === undefined) return 'blocked';
    if (slot.expected === (JSON.stringify(next[k]) ?? null) && !same(old[k],next[k]) && !slot.set(old[k])) return 'blocked';
  }
  return store.set(journal,undefined) ? 'repaired' : 'blocked';
}

function replace(store,before,next) {
  const {data:old,slots} = before;
  if (!Object.values(slots).every(slot=>slot.current())) throw Error(changed);
  const tx = store.watch(journal);
  if (tx.expected !== null || !tx.set({old,next})) throw Error(full);
  try {
    for (const k of progressKeys) {
      if (!same(old[k],next[k]) && !slots[k].set(next[k])) throw Error(slots[k].changed ? changed : full);
    }
    if (!tx.set(undefined)) throw Error(full);
  } catch (error) {
    if (repairRestore(store)==='blocked') throw Error('Restore interrupted. Free storage and reload before playing.');
    throw error;
  }
  // Undo is deliberately local and short-lived. Never undo past a new checkpoint.
  return () => replace(store,{data:next,slots},old);
}
