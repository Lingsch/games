// Wayfarer: the talk log goes to GitHub, where Claude can read it (Build 15.9). Rod (12 December): "earlier we talked
// about github and checking the log, now that im home can you set that up". The save gist cannot be read from
// Claude's side, so the talk log (and only the talk log) is also written to a private repository on Rod's own GitHub,
// Lingsch/wayfarer-log, as talklog.json. It needs its own key: a fine-grained token that can write to that one
// repository and nothing else, pasted once per device in the talk log card. The save key (gist only) is unchanged.
import { S, X } from './core.js';
import { card, bind, open, close } from './ui.js';

const API = 'https://api.github.com', KEY = 'wf_log_key', REPO = 'wf_log_repo', SHA = 'wf_log_sha', FILE = 'talklog.json';
const DEF_REPO = 'Lingsch/wayfarer-log';
const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
const key = () => (LS.get(KEY) || '').trim(), repo = () => (LS.get(REPO) || DEF_REPO).trim();
const b64 = s => btoa(unescape(encodeURIComponent(s)));
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
let last = '', busy = false, status = { when: 0, ok: null, msg: '' };

async function gh(path, opt = {}) { const r = await fetch(API + path, { method: opt.method || 'GET', cache: 'no-store', keepalive: !!opt.keepalive, body: opt.body,
    headers: { Authorization: 'Bearer ' + key(), Accept: 'application/vnd.github+json', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
  if (!r.ok) { const e = new Error('GitHub said ' + r.status); e.code = r.status; throw e; } return r.status === 204 ? null : r.json(); }
const payload = () => JSON.stringify({ game: 'wayfarer', build: document.querySelector('#title .ver, .ver')?.textContent || null, sent: new Date().toISOString(), day: Math.floor((S.clock || 0) / 1440) + 1, name: S.name || null, rows: S.talkLog || [] }, null, 1);
async function sha() { const c = LS.get(SHA); if (c) return c; try { const f = await gh(`/repos/${repo()}/contents/${FILE}`); LS.set(SHA, f.sha); return f.sha; } catch (e) { if (e.code === 404) return null; throw e; } }
// send the log if it has changed since the last send
export async function send(force = false, keepalive = false) { if (!key() || busy || !S.talkLog) return status; const body = payload(), h = hashS(JSON.stringify(S.talkLog)); if (!force && h === last) return status; busy = true;
  try { const put = async s => gh(`/repos/${repo()}/contents/${FILE}`, { method: 'PUT', keepalive, body: JSON.stringify({ message: `Talk log: ${(S.talkLog || []).length} lines`, content: b64(body), ...(s ? { sha: s } : {}) }) });
    let r; try { r = await put(await sha()); } catch (e) { if (e.code === 409 || e.code === 422) { LS.del(SHA); r = await put(await sha()); } else throw e; }
    LS.set(SHA, r.content.sha); last = h; status = { when: Date.now(), ok: true, msg: 'Sent.' }; }
  catch (e) { status = { when: Date.now(), ok: false, msg: e.code === 401 ? 'GitHub did not accept the key.' : e.code === 403 ? 'The key cannot write to that repository.' : e.code === 404 ? 'No repository by that name, or the key cannot see it.' : 'Could not reach GitHub.' }; }
  busy = false; return status; }
X.logSend = send;
// every two minutes while playing, and when the page is hidden (phone locked, tab changed)
setInterval(() => { if (!document.hidden) send(); }, 120000);
document.addEventListener('visibilitychange', () => { if (document.hidden) send(false, true); });
// straight away when a line is marked or words are highlighted
{ const f0 = X.talkFlag; X.talkFlag = i => { f0?.(i); setTimeout(() => send(), 500); }; }

// the card: paste the key once on each device
X.logSyncCard = () => { const on = !!key(), ago = status.when ? Math.round((Date.now() - status.when) / 60000) : null;
  const k = card({ title: 'Send the log to Claude', cls: 'sm', body: `<p class="say" style="font-size:14px">Your talk log goes to a private repository on your GitHub, <b>${repo()}</b>, so Claude can read it when you say "check the log". It sends by itself every two minutes, when you mark a line, and when you put the game away.</p>
    <p class="say" style="font-size:14px">${on ? (status.ok === true ? `On. Last sent ${ago < 1 ? 'just now' : ago + ' min ago'}.` : status.ok === false ? `On, but the last try failed: ${status.msg}` : 'On. Nothing sent yet this session.') : 'Off on this device.'}</p>
    <p class="say" style="font-size:13px;opacity:.8">It needs its own key, separate from the save key: a fine-grained token with access to that one repository and permission to read and write its contents. Paste it here once on each device.</p>
    <input id="wfLogKey" type="password" autocomplete="off" placeholder="${on ? 'Key saved. Paste a new one to replace it.' : 'Paste the key here'}" style="width:100%;margin:6px 0;padding:8px;font-size:15px">
    <input id="wfLogRepo" type="text" value="${repo()}" style="width:100%;margin:2px 0 6px;padding:6px;font-size:13px" aria-label="Repository">`,
    foot: `<button class="pri" data-a="save">Save and send</button>${on ? '<button data-a="now">Send now</button><button data-a="off">Turn off</button>' : ''}<button data-a="close">Close</button>` });
  const go = async () => { X.toast?.('Sending...'); const s = await send(true); X.toast?.(s.ok ? 'Sent. Claude can read it now.' : s.msg, s.ok ? 'quest' : 'warn'); };
  bind(k, { save: async () => { const v = k.querySelector('#wfLogKey').value.trim(), rp = k.querySelector('#wfLogRepo').value.trim(); if (rp && rp !== repo()) { LS.set(REPO, rp); LS.del(SHA); } if (v) { LS.set(KEY, v); LS.del(SHA); } if (!key()) { X.toast?.('Paste the key first.', 'warn'); return; } close(); await go(); },
    now: async () => { close(); await go(); }, off: () => { LS.del(KEY); LS.del(SHA); close(); X.toast?.('The log will not be sent from this device.'); } });
  open(k, { name: 'logsync' }); };
X.logSyncState = () => ({ on: !!key(), repo: repo(), ...status });
