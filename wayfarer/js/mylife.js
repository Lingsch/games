// Wayfarer: your own life (Build 11.1). Everyone in the game has a life made of moments. Now you do too. On the
// last page of New Game you choose three things from the same pool the people are rolled from: where you grew up,
// what happened when you were young, and what happened after. Leave any of them to be rolled. In talk you can tell
// a person about yourself, one thing at a time. Somebody who lived the same thing, or something near it, answers
// differently from somebody who did not, and trusts you more for it. A save made before this build rolls a life
// the first time you tell anyone anything.
import { S, X } from './core.js';
import * as R from './rules.js';
import { MOMENTS, lifeOf } from './lives.js';
import { story, randomName } from './lifestory.js';
export { story as lifeStory };

export const MINE = {
  1: [['1a', 'A fire, when you were small'], ['1b', 'A childhood on the water'], ['1c', 'Brought up by the temple'], ['1d', 'A big family and not enough to eat'], ['1e', 'Brought up by your grandmother'], ['1f', 'A family that had money once'], ['1g', 'A childhood with the herd'], ['1h', 'A childhood among soldiers']],
  3: [['3a', 'Taken by bandits'], ['3c', 'Held for ransom'], ['3d', 'Years at sea'], ['3e', 'Someone you loved'], ['3f', 'The war'], ['3g', 'Vows you took'], ['3h', 'The dice'], ['3i', 'A beast you killed']],
  5: [['5a', 'A marriage'], ['5c', 'A friend, and a betrayal'], ['5d', 'A child you buried'], ['5e', 'The year you lost everything'], ['5f', 'Something you saw on the road'], ['5g', 'A stranger on the road'], ['5h', 'Faith you lost']],
};
const HEAD = { 1: 'Where you grew up', 3: 'When you were young', 5: 'What came after' };
const labelOf = id => MINE[+id[0]].find(m => m[0] === id)?.[1] || MOMENTS[id]?.chip || id;
const roll = (slot, rnd = Math.random) => { const l = MINE[slot].filter(m => MOMENTS[m[0]]); return l[(rnd() * l.length) | 0][0]; };
export function myLife() { if (!S.myLife?.ids?.length) { let h = 2166136261; for (const c of String(S.name) + (S.seed || 1)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000; S.myLife = { ids: [1, 3, 5].map(s => roll(s, rnd)), rolled: 1 }; } return S.myLife; }

// ---------- New Game ----------
{ const h0 = X.newWorldHtml, a0 = X.newWorldApply, n = s => MINE[s].length, rnd = s => 1 + ((Math.random() * n(s)) | 0);
  // Build 11.5: every choice is made (rolled if you leave it), so the story can be told as you choose. "Roll it for
  // me" rolls a new one on the spot. The story of the three shows on the left (above, on a phone).
  X.newWorldHtml = cr => { for (const s of [1, 3, 5]) if (!cr['my' + s]) cr['my' + s] = rnd(s); lastCr = cr; setTimeout(showStory, 0);
    return `<p class="dim" style="margin-top:12px">Your life so far. Each choice changes the story of the ones after it. People can be told about it, and some of them have lived the same thing.</p>${[1, 3, 5].map(s => `<p class="dim" style="margin-top:8px">${HEAD[s]}</p><div class="chips"><button data-a="set" data-k="my${s}" data-id="${rnd(s)}">Roll it for me</button>${MINE[s].map((m, i) => `<button class="${cr['my' + s] === i + 1 ? 'on' : ''}" data-a="set" data-k="my${s}" data-id="${i + 1}">${m[1]}</button>`).join('')}</div>`).join('')}${h0?.(cr) || ''}`; };
  X.newWorldApply = cr => { const r = a0?.(cr); const ids = [1, 3, 5].map(s => cr['my' + s] ? MINE[s][cr['my' + s] - 1][0] : roll(s)); S.myLife = { ids, story: story(ids, S.people) }; hideStory();
    R.journal(`Your life so far. ${S.myLife.story.join(' ')}`); return r; }; }
let lastCr = null, storyIv = 0;
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function hideStory() { document.getElementById('lifeStory')?.remove(); clearInterval(storyIv); storyIv = 0; }
function showStory() { const cr = lastCr; if (!cr || !document.getElementById('crName')) return hideStory();
  let d = document.getElementById('lifeStory'); if (!d) { d = document.createElement('div'); d.id = 'lifeStory'; document.body.appendChild(d); }
  const wide = innerWidth > 760; d.style.cssText = `position:fixed;z-index:60;${wide ? 'left:16px;top:16px;bottom:16px;width:min(420px,36vw)' : 'left:8px;right:8px;top:8px;max-height:40vh'};overflow:auto;padding:14px 16px;border-radius:10px;background:rgba(14,20,24,.86);color:#e8e2d0;font-size:14px;line-height:1.5;box-shadow:0 4px 20px rgba(0,0,0,.4)`;
  const ids = [1, 3, 5].map(s => MINE[s][cr['my' + s] - 1][0]), p = story(ids, cr.people), L = s => MINE[s][cr['my' + s] - 1][1];
  d.innerHTML = `<div style="font-size:16px;margin-bottom:6px;color:#f3d98a">Your story</div>${[1, 3, 5].map((s, i) => `<div style="color:#9fb8b0;font-size:12px;margin-top:10px">${HEAD[s]}: ${esc(L(s))}</div><p style="margin:4px 0 0">${esc(p[i])}</p>`).join('')}`;
  if (!storyIv) storyIv = setInterval(() => { if (!document.getElementById('crName')) hideStory(); }, 400);
  const nb = document.getElementById('crRandName'); if (nb && !nb.dataset.on) { nb.dataset.on = 1; nb.onclick = e => { e.preventDefault(); e.stopPropagation(); const i = document.getElementById('crName'); if (i) { i.value = randomName(cr.people, cr.female); cr.name = i.value; } }; } }

// ---------- telling people ----------
const SAME = ['That happened to me as well. I do not often meet someone who knows what it is like from the inside. You do not have to explain any of it to me.', 'I have my own version of the same thing, and I have carried it for a long time. It is strange to hear it told back to me by somebody else. I am glad that you told me.'];
const NEAR = ['I know something of that, though mine went differently from yours. It is not a thing people here talk about. Thank you for trusting me with it.', 'Something close to that happened in my own life. I will not say that I know how it was for you, but I know the shape of it.'];
const PLAIN = ['Thank you for telling me that. Most people who come through here say nothing about themselves at all, and then they are gone.', 'I did not know that about you. It makes you easier to talk to, knowing a little of where you have been.', 'That is a good deal to carry about with you. I will not repeat it. People here repeat things, but I will not repeat that.'];
const COLD = ['I did not ask you about your life. Keep it for somebody who wants to hear it.'];
const untold = k => { const t = S.npc[k]?.life?.me || {}; return myLife().ids.filter(id => !t[id]); };
function tellMine(e, id) { const k = e.key, n = e.npc, st = S.npc[k] = S.npc[k] || {}; const lf = st.life = st.life || { dug: 0, rev: {}, asked: {}, said: [] }; lf.me = lf.me || {}; if (lf.me[id]) return { lines: ['You have told me that already. I have not forgotten it.'] };
  if (R.dispOf(n) < 30) return { lines: COLD }; lf.me[id] = 1; const L = lifeOf(k) || { ids: [] }, mine = MOMENTS[id]?.tags || [], bump = d => { st.disp = Math.max(-60, Math.min(60, (st.disp || 0) + d)); };
  const pick = a => a[(k.length + id.charCodeAt(1) + Object.keys(lf.me).length) % a.length];
  if (L.ids.includes(id)) { bump(8); (S.world.lifeKnown = S.world.lifeKnown || {})[k] = { ...(S.world.lifeKnown[k] || {}), [id]: 1 }; return { lines: [pick(SAME)] }; }
  if (L.ids.some(o => (MOMENTS[o]?.tags || []).some(t => mine.includes(t)))) { bump(5); return { lines: [pick(NEAR)] }; }
  bump(2); return { lines: [pick(PLAIN)] }; }
{ const c0 = X.lifeExtraChips, s0 = X.lifeExtraSay;
  X.lifeExtraChips = e => { const out = [...(c0?.(e) || [])]; if (e.npc && !e.hailed && !(lifeOf(e.key) || {}).none) { const u = untold(e.key); if (u.length) out.push({ t: 'Tell them: ' + labelOf(u[0]), say: 'x:me:' + u[0] }); } return out; };
  X.lifeExtraSay = (e, s) => { const m = /^x:me:(\w+)$/.exec(s); return m ? tellMine(e, m[1]) : s0?.(e, s) ?? null; }; }
X.myLifeTest = { MINE, myLife, tellMine, untold, labelOf };
