// Wayfarer: start-up and the frame loop.
import { frameTiming, readyAt, suspendTiming } from './performance.js';
import { G, S, X } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { $, initInput, poll, pollPad, card, bind, open } from './ui.js';
import { title } from './screens.js';
import './errlog.js';
import './quests.js';
import './baskets.js';
import './work.js';
import './life.js';
import './picto.js';
import './birds.js';
import './archery.js';
import './melee.js';
import './storm.js';
import './barrel.js';
import './camp.js';
import './throwstick.js';
import './kites.js';
import './wind.js';
import './bell.js';
import './post.js';
import './auction.js';
import './mist.js';
import './fireworks.js';
import './busk.js';
import './beasts.js';
import './bake.js';
import './brawl.js';
import './frame.js';
import './crow.js';
import './ballad.js';
import './cut.js';
import './hardy.js';
import './everyday.js';
import './stealth.js';
import './grades.js';
import './economy.js';
import './magic.js';
import './travel.js';
import './horses.js';
import './homes.js';
import './reactions.js';
import './guilds.js';
import './companions.js';
import './marriage.js';
import './saltplaces.js';
import './seadungeons.js';
import './saltstory.js';
import './saltwar.js';
import './saltfleet.js';
import './saltend.js';
import './saltcomp.js';
import './saltguilds.js';
import './saltside.js';
import './tales.js';
import './west.js';
import './westwar.js';
import './westlife.js';
import './thread.js';
import './lands.js';
import './south.js';
import './east.js';
import './dress.js';
import './towns.js';
import './elements.js';
import './pack.js';
import './touch.js';
import './delve.js';
import './wreck.js';
import './tut.js';
import './guide.js';
import './marks.js';
import './guide2.js';
import './arrive.js';
import './treasure.js';
import './mayhem.js';
import './far.js';
import './hook.js';
import './farland.js';
import './fardeep.js';
import './farrav.js';
import './farguild.js';
import './fartravel.js';
import './farrav2.js';
import './farmap.js';
import './farmakers.js';
import './farbeasts.js';
import './farkits.js';
import './talk3.js';
import './lives.js';
import './choir.js';
import './choir2.js';
import './since.js';
import './mylife.js';
import './gifts.js';
import './vfall.js';
import './talk4.js';
import './talk5.js';
import './citysee.js'; import './cityrooms.js'; import './cityday.js';      // the towns of the Far Lands: a room behind every door, and people
import './cityhold.js'; import './citylaw.js'; import './cityserve.js'; import './saga.js'; import './war.js'; import './deeps.js';
import './landmap.js';      // and what a ruin makes of a town it takes: the look of it, and living there
import './farask.js';
import './fartalk.js';
import './lies.js';
import './highlight.js';
import './talkview.js';
import './jmarks.js';
import './lifemore.js';
import './cursor.js';
import './topics.js'; import './lorevoice.js'; import './lorevoice2.js';
import './farfind.js';
import './bow2.js';
import './ruin.js';
import './farsky.js';
import './story.js';
import './talk2.js';
import './fallen.js';
import './arcana.js'; import './spellart.js'; import './perks.js'; import './character.js'; import './fight.js'; import './foes.js'; import './crafts.js'; import './armory.js'; import './clothes.js'; import './survive.js'; import './locks.js'; import './fates.js'; import './circle.js'; import './college.js'; import './news.js'; import './logsync.js'; import './chargallery.js'; import './artfx.js'; import './music.js'; import './perkwork.js'; import { preload as preloadPeople } from './charmodels.js'; setTimeout(() => { try { preloadPeople(); } catch (e) { } }, 500);      // Build 13.3: the new magic
import './cheats.js';
import './realms.js'; import './realmtown.js'; import './yours.js'; import './last.js'; import './reckon.js'; import './again.js'; import './mend.js'; import './shops.js'; import './quiet.js'; import './forge.js'; import './order.js'; import './cradle.js'; import './cup.js'; import './heap.js'; import './fellow.js'; import './tags.js'; import './wares.js'; import './heirs.js'; import './stead.js'; import './renew.js'; import './charm.js'; import './need.js'; import './serve.js'; import './welcome.js'; import './ways.js'; import './under.js'; import './seafloor.js'; import './fish.js'; import './angling.js'; import './drowned.js'; import './minstrel.js';      // Builds 17.4 to 18.2: after all the rest, because they put something round what is already there
import './audio.js';
import './wildart.js';      // the trees, rocks and plants as models, near by
import './meadow.js';       // grass and flowers
import './lume.js';         // light and shadow
import { groundReady, groundRest, loadSurfaces } from './ground.js';
import './art.js';      // Rod's modelled art over the drawn world: imported last, so it is set down after everything else
import { loadFolk } from './folk.js'; import { warmWear } from './folkwear.js'; loadFolk().then(warmWear);      // Build 16.48: the people themselves
import './everything.js';      // Build 16.47: a use for every object, wherever it stands: after the art, whose models it takes apart
import './supplies.js';

const fade = $('fade');
let grounded = false, up = false, shown = 0, frames = 0, last = performance.now(), fpsN = 0, fpsT = 0;
function oops(e) { console.error(e); (window.wfErrors = window.wfErrors || []).push(String(e?.stack || e)); X.errLogTest?.keep(e?.message || e, (String(e?.stack || '').split('\n')[1] || '').trim(), e?.stack, true); if (shown++ < 3) X.toast?.('Something went wrong: ' + (e?.message || e) + ' (noted in your save)', 'warn'); }
const playing = () => !!G.player && !G.creator && !G.titleCam && !G.player.dead;

// Don't let an idle title queue several full landscape frames ahead of a
// click on a busy GPU. Poll once without waiting. Never gate play or creation.
let heldMenu = null, refreshBackdrop = false, titleFence = null, titleStarted = null, slowDraws = 0;
function drawingTitle() {
  const title = G.titleCam;
  if (!title) slowDraws = 0;
  if (titleFence) {
    const gl = G.renderer.getContext();
    if (title && !refreshBackdrop && gl.clientWaitSync(titleFence, 0, 0) === gl.TIMEOUT_EXPIRED) return true;
    gl.deleteSync(titleFence);
    titleFence = null;
  }
  // A slow GPU can have a clear queue and still spend seconds on every
  // frame. Include the wait for the fence, not just the render() call.
  if (title && up && !refreshBackdrop && !document.hidden && titleStarted !== null && slowDraws < 2) {
    const ms = performance.now() - titleStarted;
    slowDraws = ms >= 1500 ? 2 : ms >= 180 ? slowDraws + 1 : 0;
  }
  titleStarted = null;
  // Hold only the painted landscape. DOM input and audio continue. Resizing
  // or restoring the context redraws once. Leaving the title resets the count.
  return title && up && slowDraws >= 2 && !refreshBackdrop && !G.snap;
}
function resize() { Gm.resize(); refreshBackdrop = true; }
function frame(now) {
  requestAnimationFrame(frame); if ((S.opts?.fps30 || (G.titleCam && up)) && now - last < 30) return;      // the 30-a-second setting skips every other screen refresh
  const real = Math.min(1, Math.max(0, (now - last) / 1000)), dt = Math.min(.05, real); last = now; if (!dt) return;
  try {
    if (up) frameTiming(now);
    pollPad(dt);
    // A tab change or an equipment / settings change replaces the card.
    // Draw its backdrop once. Keep the DOM responsive while the player reads.
    // Conversations and creation keep moving. Inspection draws its own canvas.
    const page = up && G.player && !G.titleCam && !G.creator && G.paused && (G.menu === 'menu' || G.menu === 'shortcuts' || G.menu === 'performance' || G.menu === 'examine')
      ? $('modal').firstElementChild : null;
    if (!page) heldMenu = null;
    if (drawingTitle() || (up && G.paused && !refreshBackdrop && !G.snap &&
      (G.menu === 'news' || (page && heldMenu === page)))) {
      if (G.titleCam) X.musicTick?.(dt, 0, true);
      return;
    }
    refreshBackdrop = false;
    if (G.titleCam) {
      if (up) titleStarted = performance.now();
      Gm.titleFrame(dt);
    }
    else if (G.creator) Gm.creatorFrame(dt);
    else if (G.player && !G.paused) { poll(); Gm.update(dt); X.questTick?.(dt); fpsN++; fpsT += real; if (fpsT >= 4) { if (fpsN / fpsT < 25 && G.quality > 0 && S.opts && S.opts.q == null) { G.quality--; Gm.resize(); X.toast?.('Drawing a little softer to keep things smooth.'); } else if (fpsN / fpsT < 22 && G.quality === 0 && S.opts && S.opts.shadows == null && !X.shadeLow) { X.shadeLow = true; X.toast?.('Shadows are off, to keep things smooth. The switch is under System.'); } fpsN = 0; fpsT = 0; } }
    else if (G.player) { X.hud?.(dt); Gm.pausedFrame(dt); }
    if (G.titleCam || G.cell?.outdoor || G.cell?.far) X.meadow?.inView();
    Gm.render();
    heldMenu = page;
    if (G.titleCam) {
      const gl = G.renderer.getContext();
      titleFence = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    }
    if (++frames >= 3 && grounded && !up) { up = true; readyAt(performance.now()); fade.classList.add('out'); }
  } catch (e) { oops(e); }
}

try {
  Gm.initWorld($('c')); initInput(); groundReady().then(async () => { grounded = true; await loadSurfaces(); groundRest(); });      // the ground you start on is there before the curtain goes up
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
  document.addEventListener('visibilitychange', () => { suspendTiming(); if (document.hidden) { if (playing()) R.save(); } else { last = performance.now(); refreshBackdrop = true; } });
  addEventListener('pagehide', () => { if (playing()) R.save(); });
  // A phone that takes the picture away mostly gives it back when you return, and ground.js fills it again. If it does not, then say so, and open the game anew.
  { const cv = G.renderer.domElement; let t = 0; const look = () => { if (document.hidden) { t = setTimeout(look, 1500); return; } if (!G.renderer.getContext().isContextLost()) return; open(bind(card({ title: 'The picture is gone', cls: 'sm', noX: true, body: '<p class="say">Your phone has taken back the memory that the picture was drawn in. Nothing is lost. The game was saved when it happened.</p>', foot: '<button class="pri" data-a="anew">Open it again</button>' }), { anew: () => location.reload() }), { name: 'lost' }); }; cv.addEventListener('webglcontextlost', () => { if (playing()) R.save(); clearTimeout(t); t = setTimeout(look, 5000); }); cv.addEventListener('webglcontextrestored', () => { clearTimeout(t); titleFence = null; refreshBackdrop = true; }); }
  window.wf = { G, S, X, Gm, R, C, step: (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) { pollPad(dt); poll(); Gm.update(dt); X.questTick?.(dt); } } };      // a handle for testing from the console
  title(); requestAnimationFrame(frame);
} catch (e) { console.error(e); fade.classList.remove('out'); fade.textContent = 'Wayfarer could not start: ' + (e?.message || e); (window.wfErrors = window.wfErrors || []).push(String(e?.stack || e)); }
