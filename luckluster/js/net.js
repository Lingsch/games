// Two wizards on one expedition. Whoever opened the gate runs the foes; each wizard is run on their own machine, with their own loot, their own fee and their own death.
// The two machines find each other through a free meeting service (a five-letter code), or, if that will not answer, by sending each other a letter. After that they talk directly.
import { S, wearing } from './state.js';
export const VER = 63;
export const NET = { on: false, host: false, state: 'off', code: '', f: null, say: '', pend: [], run: null };
let pc = null, ch = null, ws = null, hb = 0, onMsg = () => {}, onState = () => {};
export const listen = (m, s) => { onMsg = m; onState = s; };
const set = (state, say = '') => { NET.state = state; NET.say = say; onState(state, say); };
const Q = new URLSearchParams(location.search), BROKER = Q.get('broker') || 'wss://0.peerjs.com/peerjs', ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];   // the last line is the meeting service's own public relay, for two networks (two phones on mobile data, say) that cannot reach each other directly
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ', word = n => Array.from({ length: n }, () => ABC[(Math.random() * ABC.length) | 0]).join('');
export const send = m => { if (ch && ch.readyState === 'open') { try { ch.send(JSON.stringify(m)); return true; } catch (e) { return false; } } return false; };
// The two introduce themselves, and go on doing so until each knows the other has heard. Nothing else counts before that.
const sayHi = () => send({ k: 'hi', v: VER, name: S.char.name, look: wearing(), lvl: S.char.level, got: NET.f ? 1 : 0 });
function wire(c) { ch = c; let t = 0, known = 0;
  c.onopen = () => { closeWs(); sayHi(); t = setInterval(() => { if (ch !== c || c.readyState !== 'open' || (NET.f && known)) return clearInterval(t); sayHi(); }, 600); };
  c.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (ch !== c) return;
    if (m.k !== 'hi') { if (NET.on) onMsg(m); return; }
    if (m.v !== VER) { bye(); return set('off', 'Your friend is on a different build. Both of you should reload the page.'); } if (m.got) known = 1;
    if (NET.f) { if (!m.got) sayHi(); return; }
    NET.f = { remote: 1, name: String(m.name || 'A friend').slice(0, 24), look: m.look && typeof m.look === 'object' ? m.look : {}, lvl: +m.lvl || 1, x: 0, z: 0, hp: 1, mv: 0, face: 0, inv: 0, slow: 0, fl: 0, mana: 0, cds: {}, atk: {}, hH: [], skin: 0, rage: 0 };
    NET.on = true; sayHi(); set('met'); onMsg(m); };
  c.onclose = () => { if (ch === c) gone(); }; }
function peer() { NET.f = null; pc = new RTCPeerConnection({ iceServers: ICE }); pc.onconnectionstatechange = () => { if (!pc || pc.connectionState !== 'failed') return; if (NET.on) return gone();
    if (NET.state === 'letter' || NET.state === 'replied') return;   // by letter, the first tries run out long before the reply has been pasted; the line comes alive again when it is
    close(); set('off', 'The two of you could not be joined up. One of the networks will not allow it. Try with both of you on Wi-Fi.'); }; return pc; }
function gone() { if (!NET.on && NET.state === 'off') return; const was = NET.on; close(); onMsg({ k: 'gone', was }); }
function close() { NET.on = false; NET.run = null; clearTimeout(lostT); closeWs(); try { ch && ch.close(); } catch (e) {} try { pc && pc.close(); } catch (e) {} ch = pc = null; NET.state = 'off'; }
export function bye() { send({ k: 'bye' }); const c = ch; setTimeout(() => { if (ch === c) close(); }, 120); NET.on = false; NET.state = 'off'; onState('off', ''); }
function closeWs() { clearInterval(hb); if (ws) { ws.onclose = ws.onmessage = ws.onerror = null; try { ws.close(); } catch (e) {} } ws = null; }
// ---- the meeting service: it passes the first few notes between two machines and is not used after that
function meet(id, got, fail, token = word(9), back = false, lost = null) { closeWs(); let open = false, over = false; try { ws = new WebSocket(`${BROKER}?key=peerjs&id=${id}&token=${token}&version=1.5.4`); } catch (e) { return fail(); }
  const me = ws, end = f => { if (over) return; over = true; clearTimeout(t); if (ws === me) { clearInterval(hb); ws = null; } f && f(); }, t = setTimeout(() => { if (!open) { closeWs(); end(fail); } }, 9000);
  const start = () => { if (open || over || ws !== me) return; open = true; clearTimeout(t); hb = setInterval(() => { try { me.send('{"type":"HEARTBEAT"}'); } catch (x) {} }, 5000); got({ type: 'OPEN' }); };
  if (back) me.onopen = () => setTimeout(start, 1300);   // when you come back under the same letters it lets you in without a word
  me.onerror = me.onclose = () => end(open ? lost : fail);
  me.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.type === 'OPEN') start(); else if (m.type === 'ID-TAKEN') { over = true; clearTimeout(t); closeWs(); got({ type: 'TAKEN' }); } else { start(); got(m); } }; }
const post = (type, dst, payload) => ws && ws.readyState === 1 && ws.send(JSON.stringify({ type, dst, payload }));
const ID = c => 'luckluster-gate-' + c.toLowerCase();
let tok = '', lostT = 0, awayAt = 0;
export function host() { close(); NET.host = true; NET.code = word(5); tok = word(9); set('opening'); gate(0); }
// The gate stays open under the same letters. A phone drops the line the moment you leave the page to tell your friend what they are, so it is picked up again when you come back.
function gate(n) { const code = NET.code, mine = () => NET.host && NET.state === 'waiting' && NET.code === code; let to = null, turn = 0, jt = 0; clearTimeout(lostT);
  const again = () => { clearTimeout(lostT); if (mine()) lostT = setTimeout(() => { if (mine()) gate(n + 1); }, 1500); };
  meet(ID(code), async m => { if (m.type === 'TAKEN') return n ? again() : host(); if (m.type === 'OPEN') return NET.state === 'opening' ? set('waiting') : 0; if (NET.on) return;
    const q = m.payload || {};
    if (m.type === 'OFFER' && (!to || (m.src === to && q.n !== turn))) { to = m.src; turn = q.n; drop(); peer(); const me = pc; pc.onicecandidate = e => { if (e.candidate && pc === me) post('CANDIDATE', to, { c: e.candidate.toJSON(), n: turn }); }; pc.ondatachannel = e => wire(e.channel);
      await me.setRemoteDescription(q.d); await me.setLocalDescription(await me.createAnswer()); if (pc !== me) return; post('ANSWER', to, { d: me.localDescription.toJSON(), n: turn }); set('joining');
      clearTimeout(jt); jt = setTimeout(() => { if (NET.host && NET.state === 'joining' && NET.code === code) { drop(); to = null; set('waiting'); } }, 45000); }
    else if (m.type === 'CANDIDATE' && pc && m.src === to && q.n === turn) pc.addIceCandidate(q.c).catch(() => {}); }, () => n ? again() : set('nobroker', 'The meeting service is not answering. You can still join up by letter.'), tok, n > 0, again); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { awayAt = Date.now(); return; } if (NET.host && NET.state === 'waiting' && Date.now() - awayAt > 3000) gate(1); });
// let go of a line that never came up, without telling anybody it is gone
function drop() { if (ch) { ch.onopen = ch.onmessage = ch.onclose = null; try { ch.close(); } catch (e) {} } if (pc) { pc.onconnectionstatechange = pc.onicecandidate = pc.ondatachannel = null; try { pc.close(); } catch (e) {} } ch = pc = null; }
// Knocking goes on for most of a minute, because the one who opened the gate has probably just put their phone down to send you the letters.
// If the gate answers but the line does not come up, it is tried twice more from the start.
export function join(code) { close(); NET.host = false; NET.code = code.toUpperCase().replace(/[^A-Z]/g, ''); set('joining'); const to = ID(NET.code), c0 = NET.code, still = () => !NET.on && !NET.host && NET.state === 'joining' && NET.code === c0, NO = 'The two of you could not be joined up. One of the networks will not allow it. Try with both of you on Wi-Fi.'; let held = [], mine = [], done = 0, offer = null, told = 0, turn = 0;
  const knock = () => { post('OFFER', to, { d: offer, n: turn }); for (const c of mine) post('CANDIDATE', to, { c, n: turn }); }, every = setInterval(() => { if (!still()) return clearInterval(every); if (offer && !done) knock(); }, 5000);
  const begin = async () => { turn++; offer = null; mine = []; held = []; done = 0; drop(); peer(); const me = pc; wire(pc.createDataChannel('ll', { ordered: true })); pc.onicecandidate = e => { if (e.candidate && pc === me) { const c = e.candidate.toJSON(); mine.push(c); if (offer) post('CANDIDATE', to, { c, n: turn }); } }; await me.setLocalDescription(await me.createOffer()); if (pc !== me) return; offer = me.localDescription.toJSON(); knock(); };
  setTimeout(() => { if (still() && !done) { close(); set('off', 'Nobody answered at that gate. Check the letters with your friend.'); } }, 55000);
  meet('luckluster-' + word(10).toLowerCase(), async m => { const q = m.payload || {}; if (m.type === 'OPEN') begin();
    else if (m.type === 'ANSWER' && pc && !done && q.n === turn) { done = 1; const t0 = turn, me = pc; setTimeout(() => { if (!still() || turn !== t0) return; if (turn < 3) begin(); else { close(); set('off', NO); } }, 11000); await me.setRemoteDescription(q.d); if (pc !== me) return; done = 2; for (const c of held) pc.addIceCandidate(c).catch(() => {}); }
    else if (m.type === 'CANDIDATE' && pc && q.n === turn) { if (done === 2) pc.addIceCandidate(q.c).catch(() => {}); else held.push(q.c); }
    else if ((m.type === 'EXPIRE' || m.type === 'LEAVE') && still() && !told && !done) { told = 1; set('joining', 'Nobody is at that gate yet. Still knocking.'); } }, () => { if (still()) set('nobroker', 'The meeting service is not answering. Ask your friend to send you a letter instead.'); }); }
// ---- by letter: no service at all, two long codes sent by hand
const pack = async o => { const b = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw')), u = new Uint8Array(await new Response(b).arrayBuffer()); let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unpack = async t => { const s = atob(t.trim().replace(/^.*[#&?]letter=/, '').replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(s, c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()); };
const gathered = () => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 3500); pc.addEventListener('icegatheringstatechange', () => { if (pc && pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
export async function letter() { close(); NET.host = true; peer(); wire(pc.createDataChannel('ll', { ordered: true })); await pc.setLocalDescription(await pc.createOffer()); await gathered(); set('letter'); return pack({ v: VER, d: pc.localDescription.toJSON() }); }
export async function reply(t) { const o = await unpack(t); close(); NET.host = false; peer(); pc.ondatachannel = e => wire(e.channel); await pc.setRemoteDescription(o.d); await pc.setLocalDescription(await pc.createAnswer()); await gathered(); set('replied'); return pack({ v: VER, d: pc.localDescription.toJSON() }); }
export async function open(t) { const o = await unpack(t); await pc.setRemoteDescription(o.d); set('joining'); }
