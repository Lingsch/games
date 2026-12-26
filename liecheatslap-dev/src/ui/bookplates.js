// Three bookplates, also pressed into each undiscovered card back.
const dies = {
  lie: '<path d="M16 28C5 23 10 12 17 16C12 4 25 3 24 15C34 2 42 17 29 22M16 32L3 26L16 24M22 40Q15 51 12 41L17 35"/><path d="M9 52Q21 49 18 35Q10 17 26 19Q37 21 35 32Q51 23 52 13Q64 49 35 52Z" fill="var(--foil)" stroke="var(--binding)"/><circle cx="22" cy="26" r="2.6" fill="var(--binding)" stroke="none"/><path d="M30 35Q35 41 46 32Q42 45 29 43" stroke="var(--binding)"/>',
  cheat: '<path d="M18 6L8 11Q-6 58 32 59Q70 58 56 11L46 6L42 16Q58 50 32 50Q6 50 22 16ZM9 17L21 21M55 17L43 21"/><path d="M32 9L36 21L49 22L39 30L42 43L32 35L22 43L25 30L15 22L28 21Z" fill="currentColor" stroke-width=".6"/><path d="M11 28V31M53 28V31M14 41L15 43M50 41L49 43M24 52L25 53M39 53L40 52"/>',
  slap: '<circle cx="32" cy="11" r="7" fill="currentColor"/><path d="M19 28Q9 29 3 17Q0 47 21 51M44 28Q55 29 61 17Q64 47 43 51M6 28L18 34M8 37L17 40M58 28L46 34M56 37L47 40M22 21L18 10M42 21L46 10M22 52L17 60M42 52L47 60"/><ellipse cx="32" cy="38" rx="11" ry="17"/><path d="M22 31H42M32 31V55M24 23Q32 15 40 23"/>'
};
export function emblem(mode) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 64 64'); svg.setAttribute('aria-hidden','true');
  svg.setAttribute('class','die');
  svg.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + dies[mode] + '</g>';
  return svg;
}
