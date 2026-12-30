// The total is safe to spend. Only the next mistake after zero ends play.
export function allowanceText(m) {
  const lie = m.scope === 'table';
  if (!m.left) return lie ? 'Next wrong call ends run' : 'Next burn ends run';
  const noun = lie ? 'wrong call' : 'burn';
  return m.left+' '+noun+(m.left === 1 ? '' : 's')+' left this '+m.scope;
}

export function allowanceTag(m) {
  const lie = m.scope === 'table';
  const rule = lie ? 'Only calling an honest rival counts. Resets every table.'
    : 'A wrong slap that burns cards counts once, even if you lose several cards. Resets every gate.';
  return [m.left ? (lie ? 'Wrong calls' : 'Burns') : allowanceText(m),
    m.left ? m.left+'/'+m.limit : '', m.left <= 2,
    allowanceText(m)+'. '+rule+(m.left ? ' At zero, one more ends your run.' : ''), 'allowance'];
}
