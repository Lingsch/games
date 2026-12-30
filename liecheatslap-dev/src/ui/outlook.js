import { allowanceText } from './limits.js';
import { budget, outlook } from '../core/outlook.js';
import { h, num, rich, sfx } from './core.js';
import { overlay, sheetHeading, btn, bigPortrait, ruleLine } from './sheets.js';
import { icon } from './icons.js';
import { exact, tableName } from './recap-data.js';

const count = p => num(p.left)+' '+p.unit+(p.left===1?'':'s');
const finish = game => game==='slap'?'Sweep':'Go out';

export function marketOutlook(run) {
  const p=outlook(run);
  if (!p) return null;
  const game=run.s.game;
  const show = () => {
    sfx('click');
    overlay('outlook',close=>{
      const boss=run.game.gatekeepers[p.keeper];
      const rule=ruleLine(p.rule,true);
      const why=p.bonus?
        (game==='slap'?'Take every card':'Play your last card')+' with at least {'+exact(p.minimum)+' points} to win with the ×'+p.bonus+' bonus. Finish below that and the run ends.':
        (game==='cheat'?'You need an average of {'+exact(Math.ceil(p.bet/p.limit))+' points per deal}. A lost deal earns nothing.':
          'Reach the bet before dawn.');
      return h('div.sheet.forecast',{'data-game':game},
        sheetHeading('Next table',close),
        h('div.route-label',tableName(p.gate,p.round)),
        h('div.route-ticket',h('div',h('small','Bet'),h('strong',exact(p.bet))),
          h('div',h('small',p.unit==='deal'?'Deal limit':'Till dawn'),h('strong',count(p)))),
        p.mistakes ? h('p.route-rule',allowanceText(p.mistakes)) : null,
        h('p',rich(why)),
        rule && p.round!==2 ? h('p.route-rule',rich(rule)) : null,
        h('div.keeper-note',bigPortrait(p.keeper,70,{},game),
          h('div',h('small',p.round===2?'At this table':'Later at Gate '+p.gate+' · '+exact(p.bossBet)+' pts'),
            h('h3',boss.name),h('p',rich(run.text('gatekeeper',p.keeper))))),
        p.finalBets.length ? h('p.route-rule',rich('Gate 8 gatekeeper · {'+p.finalBets.map(v=>exact(v)).join(' or ')+' points}')) : null,
        h('p.sub','Based on your current deck and items.'),
        btn('Back to market',()=>close(),'gold wide'));
    });
  };
  return h('button.next-bet',{tap:show,'aria-label':'Preview next table, bet '+exact(p.bet)+', '+count(p)},
    h('span',p.round===2?'Gatekeeper':'Next table'),h('b',num(p.bet)+' pts'),
    h('span',count(p)),icon('info'));
}

export function liveBudget(run) {
  const t=run.table?.s;
  if (!t || !t.bet || t.phase==='over') return null;
  const p=budget(run.s,t), gap=Math.max(0,t.bet-t.score);
  const left=count(p)+(p.unit==='lap'?' including this lap':' left');
  const min=p.minimum==null ? null : p.minimum-t.score;
  let advice;
  if (p.bonus) advice=min>0?finish(run.s.game)+' ×'+p.bonus+' needs '+exact(min)+' more points':
    finish(run.s.game)+' ×'+p.bonus+' now covers the bet';
  else if (run.s.game==='cheat' && p.left) advice=exact(Math.ceil(gap/p.left))+' points per deal to reach the bet';
  return h('div.live-budget',
    h('div',h('strong',exact(t.score)+' of '+exact(t.bet)),h('span',left)),
    h('div.progress-track',h('i',{style:{width:Math.min(100,t.score/t.bet*100)+'%'}})),
    h('div',h('strong',exact(gap)+' to go')),
    p.mistakes ? h('small',allowanceText(p.mistakes)) : null,
    advice?h('small',advice):null);
}
