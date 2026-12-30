// A saved run owns its allowance. Older saves have no limit, even on restart.
export function mistakeLimit(game, heart) {
  if (heart !== 7 && heart !== 8) return 0;
  if (game === 'lie') return heart === 7 ? 6 : 5;
  if (game === 'slap') return heart === 7 ? 12 : 10;
  return 0;
}

export function mistakeBudget(limit, used, scope) {
  if (limit) return {limit, used, left: Math.max(0, limit - used), scope};
}

// Burn counts follow the gate, including skips. Only a settled table writes
// back to the run. The live table owns its own count through save and resume.
export function gateBurns(s) {
  return s.burnGate === s.gate ? s.burnsUsed || 0 : 0;
}
