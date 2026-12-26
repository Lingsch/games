// Thresholds follow the size of settled multipliers as the gates advance.
// These are display cutoffs only. Nothing here participates in scoring.
const levels = {
  lie:   [15, 25, 32, 45, 60, 90, 120, 180],
  cheat: [10, 15, 20, 25, 36, 55,  75, 105],
  slap:  [10, 16, 24, 28, 36, 42,  56,  75],
};

export function scoreAccent(game, gate, result) {
  if (!(result.total > 0 || result.points > 0) || !levels[game.id]) return null;
  const peak = result.mult >= levels[game.id][Math.min(8, gate || 1) - 1];
  // Count distinct *contributing* slots. Retriggers, multiple payouts and
  // finishes on the same character cannot create a combination on their own.
  let rare = 0, legend = false;
  const slots = new Map();
  for (const s of result.steps || []) {
    if (s.by !== 'joker' || !Number.isInteger(s.i) || slots.has(s.i)) continue;
    if (!(s.chips>0 || s.mult>0 || s.xmult>1 || s.xchips>1)) continue;
    const r = game.jokers[s.id]?.r;
    if (r !== 'L' && r !== 'R' && r !== 'U') continue;
    slots.set(s.i,s.id);
    if (r==='L') legend = true;
    if (r!=='U') rare++;
  }
  const linked = rare>=2 && (legend || slots.size>=3);
  return peak || linked ? {peak, linked, slots} : null;
}

// Mirrored ornaments around the existing points. Art paths are static,
// never taken from a card name, save or other player-provided input.
const ornaments = {
  lie: `
    <path fill="#48956c" d="M8 29Q24 29 43 46Q19 53 8 29ZM38 46Q46 31 62 29Q58 48 38 46Z"/>
    <path stroke="#152f26" stroke-width="7" fill="none" d="M54 42Q18 33 9 9"/>
    <path stroke="#fdd566" stroke-width="3" fill="none" d="M54 42Q18 33 9 9"/>
    <path fill="#f3b546" d="M14 17Q2 15 3 3Q16 3 14 17ZM22 25Q16 14 23 4Q32 14 22 25ZM32 31Q27 18 38 10Q42 23 32 31ZM44 36Q41 24 54 18Q55 31 44 36Z"/>
    <path fill="#ffe184" d="M23 25Q10 29 3 19Q15 15 23 25ZM33 32Q21 41 12 30Q21 25 33 32ZM47 38Q33 48 25 37Q35 32 47 38Z"/>
  `,
  slap: `
    <path fill="#daa13b" d="M64 20Q46 9 4 5Q15 39 60 45Z"/>
    <path fill="#36babe" d="M6 8Q19 28 58 39L62 24Q30 21 6 8Z"/>
    <path fill="#204989" d="M13 21Q22 43 60 47L58 39Q25 32 13 21Z"/>
    <path stroke="#f7c759" stroke-width="2" fill="none" d="M22 15L18 20M31 18L24 26M40 20L31 31M50 22L40 33M58 25L49 36M22 28L19 31M30 32L26 36M39 35L35 41M48 38L45 44M55 39L53 46"/>
    <path fill="#fac766" d="M62 17Q41 14 5 5Q31 23 60 26Z"/>
    <circle cx="57" cy="32" r="7" fill="#e89b3e"/><circle cx="57" cy="32" r="3.4" fill="#ac4532" stroke="none"/>
  `,
  cheat: `
    <circle cx="33" cy="26" r="22" fill="#4b2716"/>
    <circle cx="33" cy="26" r="18" stroke="#ffda76" fill="#864020"/>
    <path fill="#ffd36f" d="M33 2L40 17L56 19L44 31L47 48L33 40L18 48L22 31L9 19L26 17Z"/>
    <path fill="#d28d2d" stroke="none" d="M33 3V27L26 18ZM33 27L54 20L43 31ZM33 27L46 46L33 39ZM33 27L19 46L23 31ZM33 27L12 20L26 18Z"/>
    <circle cx="33" cy="27" r="6" fill="#fff0ab"/>
  `
};

function ornament(game,side) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 66 52');
  svg.setAttribute('class','score-wing '+side);
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<g stroke="#2f2019" stroke-width="2.3" stroke-linejoin="round">'+ornaments[game]+'</g>';
  return svg;
}

// Triggered only by a finished count (or a newly won deal). Never await
// these effects or create another particle canvas. The host owns their life.
export function decorateScore(table, host, result, set, delay = 0) {
  if (set.calm || set.speed>=4 || table.skipCount || table.dead) return;
  const mark = scoreAccent(table.game,table.run.s.gate,result);
  if (!mark) return;
  const west = table.game.id === 'cheat';
  // Reserve space for both wings even on narrow phones with seven digits.
  if (!west) {
    const available = 2*Math.min(table.L.cx,table.W-table.L.cx);
    host.style.setProperty('--max-score', Math.floor(available/(2.45+host.textContent.length*.66))+'px');
  }
  const duration = (west ? 710 : host.classList.contains('big') ? 520 : 330) / (set.speed || 1);
  host.style.setProperty('--score-delay', delay+'ms');
  host.style.setProperty('--score-life', duration+'ms');
  host.classList.add('score-medal');
  host.append(ornament(table.game.id,'port'),ornament(table.game.id,'starboard'));
  if (!mark.linked) return;
  host.classList.add('score-link');
  // One simultaneous gold edge on the active contributors. Ignore stale
  // indices if a card was destroyed or traded during the last play.
  for (const [i,id] of mark.slots) {
    const el = west ? table.tray.children[i] : table.jk[i]?.el;
    if (el?.querySelector('[data-actor]')?.dataset.actor !== id) continue;
    const edge = document.createElement('i');
    edge.className = 'score-edge';
    edge.setAttribute('aria-hidden','true');
    edge.style.setProperty('--score-life',duration+'ms');
    edge.style.setProperty('--score-delay',delay+'ms');
    edge.onanimationend = edge.onanimationcancel = () => edge.remove();
    el.querySelector('.score-edge')?.remove();
    el.append(edge);
  }
}
