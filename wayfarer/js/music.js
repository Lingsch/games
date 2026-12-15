// Wayfarer's soundtrack player (Build 16.5). Every piece was composed and played in-house (wayfarer-dev/music): nothing
// sampled, nothing downloaded from anywhere else. The pieces are streamed from music/ as they are needed.
//
// How it plays (Rod chose "come and go"): a land's piece plays once, then a few quiet minutes with only the wind and the birds,
// then music again. Crossing into another land brings that land's piece in at once. Night gets each land's night version;
// a fight brings in the land's battle music at once, and winning it a short victory call. Dungeons and caves have their own
// pieces in the style of the land above; boats sail to the sea music and the shanties; the title plays the main theme.
import { G, S, X } from './core.js';
import { landOf } from './world.js';
import { TRACKS } from './musiclist.js';
import { wake } from './audio.js';

const BASE = new URL('../music/', import.meta.url).href;
// which family each kind of far land belongs to, for battle and dungeon music (and for its own piece until it has one)
const FAMILY = { shire: 'vale', elder: 'vale', sky: 'vale', dream: 'vale', empire: 'vale', frost: 'north', storm: 'north', isles: 'north', bright: 'north',
  plains: 'west', sands: 'west', canyon: 'west', machine: 'west', market: 'west', makers: 'west', jungle: 'south', river: 'south', fen: 'south', hive: 'south',
  fire: 'east', peaks: 'east', giant: 'east', godbones: 'east', under: 'east', dead: 'east' };
const R = (a, b) => a + Math.random() * (b - a);

let ac = null, bus = null, pool = [], sting = null, unlocked = false;
let cur = null, quietUntil = 0, lastCtx = '', lastLand = 'vale', fight = null, recent = {}, boatTurn = 0, now = 0;

function el() {
  const a = new Audio(); a.preload = 'none'; a.crossOrigin = 'anonymous';
  const s = { a, g: null, id: '', want: 0 };
  try { const src = ac.createMediaElementSource(a); s.g = ac.createGain(); s.g.gain.value = 0; src.connect(s.g); s.g.connect(bus); } catch (e) { s.g = null; }
  return s;
}
function setup() {
  if (bus || !ac) return;
  bus = ac.createGain(); bus.gain.value = vol(); bus.connect(ac.destination);
  pool = [el(), el()]; sting = el();
}
const vol = () => (S.opts?.musicVol ?? 70) / 100 * 0.75;
// iPhones only let a page start a sound from a tap; an element that has played once may play again later, so the first tap
// plays each of our three players silently for a moment
X.musicUnlock = (ctx) => {
  if (unlocked) return; ac = ctx || ac; if (!ac) return; setup(); unlocked = true;
  for (const s of [...pool, sting]) { s.a.src = BASE + 'silence.m4a'; s.a.play().then(() => s.a.pause()).catch(() => {}); }
};

function gain(s, v, t = 1.5) {
  if (s.g) { const g = s.g.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(v, ac.currentTime, t / 3); }
  else s.a.volume = Math.max(0, Math.min(1, v));
  s.want = v;
}
function start(id, { fade = 2.5, loop = false, level = 1 } = {}) {
  const tr = TRACKS[id]; if (!tr) return null;
  const s = pool[0] === cur ? pool[1] : pool[0];
  if (s === cur) return null;
  s.a.pause(); s.a.loop = loop; s.a.src = BASE + tr[0]; s.a.currentTime = 0; s.id = id; s.level = level;
  if (s.g) s.g.gain.value = 0; else s.a.volume = 0;
  s.a.play().catch(() => {});
  gain(s, level, fade); recent[id] = now;
  if (cur) stop(cur, fade);
  cur = s; return s;
}
function stop(s, fade = 2) { if (!s) return; gain(s, 0, fade); const a = s.a, id = s.id; setTimeout(() => { if (s.id === id && s.want === 0) a.pause(); }, fade * 1000 + 200); if (cur === s) cur = null; }
function playSting(id) { const tr = TRACKS[id]; if (!tr || !sting) return; sting.a.pause(); sting.a.loop = false; sting.a.src = BASE + tr[0]; sting.a.currentTime = 0; sting.id = id; if (sting.g) sting.g.gain.value = 0.9; else sting.a.volume = .9; sting.a.play().catch(() => {}); }
const has = id => !!TRACKS[id];

// where are we, musically?
function where() {
  const c = G.cell, p = G.player; if (!c || !p) return { land: lastLand, kind: 'land' };
  let land = null;
  if (c.id === 'vale' && c.outdoor) { land = landOf(p.x, p.z); if (land === 'vale' && S.world?.vfall?.fall) land = 'vale_fallen'; }
  else if (c.far) land = c.far.makers ? 'far_makers' : 'far_' + c.far.zone;
  if (land) lastLand = land;
  const fam = famOf(lastLand);
  if (p.boat) return { land: lastLand, fam, kind: 'boat' };
  if (c.dungeon) return { land: lastLand, fam, kind: 'deep' };
  if (!land) return { land: lastLand, fam, kind: 'inside' };
  return { land, fam, kind: 'land' };
}
const famOf = l => l.startsWith('far_') ? (FAMILY[l.slice(4)] || 'vale') : l === 'vale_fallen' ? 'vale' : l;

function exploreTrack(w, night) {
  if (w.kind === 'boat') {       // the sea: sailing music, then a shanty, in turn
    const list = ['boat', 'shanty1', 'shanty2', 'shanty3'].filter(has); if (!list.length) return null;
    return list[boatTurn++ % list.length];
  }
  if (w.kind === 'deep') return has('deep_' + w.fam) ? 'deep_' + w.fam : null;
  const base = has(w.land) ? w.land : has(w.fam) ? w.fam : 'vale';
  if ((night || w.kind === 'inside') && has(base + '_night')) return base + '_night';
  return base;
}

// called every frame: dt seconds, night 0..1, title = on the title screen
X.musicTick = (dt, night = 0, title = false) => {
  now += dt;
  if (!ac || !unlocked) return;
  if (bus) bus.gain.setTargetAtTime(vol(), ac.currentTime, .1);
  const off = S.opts?.mute || S.opts?.music === false;
  if (off) { if (cur) stop(cur, 1); fight = null; return; }
  if (title) {
    if (!cur || cur.id !== 'title') { if (!cur || now > quietUntil) { start('title', { fade: 3 }); } }
    else if (cur.a.ended) { stop(cur, .5); quietUntil = now + 20; }
    return;
  }
  const p = G.player;
  const w = where(); const key = w.kind + ':' + w.land;
  const fighting = !!(G.threat || G.combatT > 2) && !p?.dead;
  // ---- battle ----
  if (fighting) {
    const id = has('battle_' + (w.fam || 'vale')) ? 'battle_' + (w.fam || 'vale') : null;
    if (!fight) fight = { t: now, kills: kills(), id };
    if (id && (!cur || cur.id !== id)) start(id, { fade: .8, loop: true, level: .95 });
    fight.last = now; lastCtx = key; return;
  }
  if (fight) {
    if (now - fight.last < 3) return;                        // a pause in the fight is not the end of it
    const won = kills() > fight.kills && !p?.dead;
    if (cur && cur.id.startsWith('battle_')) stop(cur, 2.2);
    if (won) setTimeout(() => playSting('victory'), 900);
    fight = null; quietUntil = now + R(25, 50); lastCtx = key; return;
  }
  // ---- exploring ----
  const changed = key !== lastCtx; lastCtx = key;
  if (cur) {
    const ended = cur.a.ended || (TRACKS[cur.id] && cur.a.currentTime > TRACKS[cur.id][1] - 0.15);
    if (ended) { stop(cur, .6); quietUntil = now + (w.kind === 'deep' ? R(60, 150) : R(70, 200)); return; }
    if (changed && !cur.id.startsWith('title')) {          // a new land, a dungeon, a boat: change at once (day and night do not)
      const id = exploreTrack(w, night > .6);
      if (id && id !== cur.id && id.replace('_night', '') !== cur.id.replace('_night', '')) start(id, { fade: 3, level: w.kind === 'inside' ? .6 : 1 });
      else if (!id) { stop(cur, 3); quietUntil = now + R(30, 60); }
    }
    return;
  }
  // nothing playing: wait out the quiet, unless we have just come somewhere new whose music has not played for a while
  const fresh = changed && (now - (recent[exploreTrack(w, night > .6) || ''] ?? -1e9) > 300);
  if (now >= quietUntil || fresh) {
    const id = exploreTrack(w, night > .6);
    if (id) start(id, { fade: fresh ? 4 : 3, level: w.kind === 'inside' ? .6 : 1 });
    else quietUntil = now + 60;
  }
};
function kills() { return S.stats?.kills || 0; }

// the quest-complete call, from the soundtrack, in place of the little three-note jingle
X.musicSting = id => { if (!unlocked || S.opts?.mute || S.opts?.music === false || !has(id)) return false; playSting(id); return true; };
// any tap or key on the title screen's buttons wakes the sound too (the game's own controls already do)
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { if (!unlocked) wake(); }, { passive: true });

X.musicTest = { TRACKS, state: () => ({ cur: cur?.id || null, quietUntil, now, fight, lastLand, unlocked, where: where() }), where, exploreTrack, FAMILY,
  skipQuiet: () => { quietUntil = 0; }, force: (id, o) => start(id, o) };
