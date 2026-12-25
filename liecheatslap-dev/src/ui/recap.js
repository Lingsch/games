import { h, tap, rich } from './core.js';
import { overlay, btn } from './sheets.js';
import { exact, recentScores, tableName, tableMargin } from './recap-data.js';

export function tableResult(res) {
  if (!res?.bet || !Number.isFinite(res.score)) return null;
  const { label, math, ratio } = tableMargin(res);
  return h('div.finalTally',
    h('div.ftline', h('span', 'Table score'), h('b', label)),
    h('div.ftscore', h('strong', exact(res.score)), h('small', 'of ' + exact(res.bet))),
    h('div.fttrack', h('i', {style:{width:ratio * 100 + '%'}})),
    math ? h('div.ftbonus', 'Finish bonus · ' + math) : null);
}

export function scoreBook(run) {
  const list = recentScores(run);
  return overlay('recap', () => {
    const page = h('div', {'aria-live':'polite'}), tabs = h('div.scoretabs');
    function show(i) {
      const rec = list[i];
      [...tabs.children].forEach((el,k) => el.setAttribute('aria-pressed', String(i === k)));
      page.replaceChildren(
        h('div.scoremeta', tableName(rec.gate, rec.round) + (rec.deal ? ' · Deal ' + rec.deal : '')),
        h('div.playtotal', h('h3', rec.title), h('strong', exact(rec.total) + ' pts'),
          h('div', h('b', exact(rec.chips) + ' chips'), ' × ', h('b', exact(rec.mult) + ' mult'))),
        h('div.scorelegend', h('span','In scoring order'), h('span','Chips × mult')),
        ...rec.rows.map(r => h('div.scorecredit.from-' + r.by,
          h('div', h('strong', r.name), h('small', rich(r.effect))),
          r.running ? h('b', exact(r.running[0]) + ' × ' + exact(r.running[1])) : null)),
        h('p.sub', 'Points round down after multiplying. This list keeps the last three scoring plays while the run is open.'));
    }
    if (list.length > 1) list.forEach((r,i) => tabs.append(h('button', {tap:() => show(i)}, ['Latest','Previous','Earlier'][i])));
    if (list.length) show(0);
    else {
      const v = run.table?.view();
      page.append(h('p', 'Multiply chips by mult to get points. Your next scoring play will appear here, step by step.'));
      if (v?.bet) page.prepend(tableResult(v));
    }
    return h('div.sheet', h('h2','Score breakdown'), tabs, page);
  });
}

export function recapButton(run, cls = 'small quiet') {
  return recentScores(run).length ? btn('Score breakdown', () => scoreBook(run), cls) : null;
}
export function scoreTap(screen) {
  const el = screen.hud.querySelector('.betbox');
  if (!el || screen.run.s.mode === 'classic') return;
  el.setAttribute('aria-label', 'Score breakdown');
  el.title = 'Score breakdown';
  tap(el, () => {
    if (screen.over || screen.paused || screen.dead || screen.busy) return;
    screen.paused = true;
    scoreBook(screen.run).then(() => {
      if (!screen.dead && screen.app.screen === screen && !document.querySelector('.over:not(.out)')) screen.resume();
    });
  });
}
