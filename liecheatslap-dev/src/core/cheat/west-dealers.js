// Keep five dealers in each of the six original seats' ranges. A seed that
// dealt a particular stop in v2.0 usually still deals that stop here.
export function westernLineup(original) {
  const dealers = [];
  const add = (id, name, trade, stop, soft, rule={}) => {
    const stand = 'Stands on ' + (soft?'hard ':'') + stop + (soft?' and hits soft '+stop:'') + '.';
    const extra = rule.watch ? ' +1 heat to swap every ' + rule.watch + 'th deal.'
      : rule.startHeat ? ' Start with 1 heat.'
      : rule.swapStop ? ' After a swap, stands on any ' + rule.swapStop + '.' : '';
    dealers.push({id,name,trade,stop,soft,gate:1,...rule,habit:stand+extra,classicHabit:stand});
  };
  const [eddie,abby,rock,ginger,smoky,annie] = original;
  dealers.push(eddie);
  add('kit','Kit Jones','blacksmith',15,false);
  add('sarah','Sarah Fox','surveyor',17,false,{startHeat:1});
  add('dutch','Dutch Moss','porter',17,false,{watch:4});
  add('polly','Polly Fern','printer',17,false,{swapStop:18});
  dealers.push(abby);
  add('otis','Otis Pine','mule skinner',15,true);
  add('lizzie','Lizzie Bass','saddler',16,false,{startHeat:1});
  add('hank','Hank Flint','carpenter',16,false,{watch:5});
  add('minnie','Minnie Ross','prospector',16,false,{swapStop:17});
  dealers.push(rock);
  add('bo','Bo Riggs','farrier',19,false);
  add('sylvie','Sylvie Glass','chemist',18,false,{startHeat:1});
  add('cyrus','Cyrus Page','editor',18,false,{watch:4});
  add('lorna','Lorna Hart','telegrapher',18,false,{swapStop:16});
  dealers.push(ginger);
  add('rico','Rico Leon','roper',19,true);
  add('ettie','Ettie Day','guide',17,true,{startHeat:1});
  add('roy','Roy North','conductor',17,true,{watch:5});
  add('martha','Martha Lake','ferry pilot',17,true,{swapStop:16});
  dealers.push(smoky);
  add('aubrey','Aubrey Reed','lawyer',16,true,{watch:4});
  add('ned','Ned Wells','gunsmith',16,true,{startHeat:1});
  add('lou','Lou Cotton','tailor',16,true,{swapStop:18});
  add('bess','Bess Moon','night clerk',16,true,{swapStop:17});
  add('tom','Tom King','auctioneer',18,true,{watch:5});
  add('eve','Eve Stone','photographer',18,true,{startHeat:1});
  dealers.push(annie);
  add('amos','Amos Tate','river pilot',18,true,{swapStop:17});
  add('june','June Hill','musician',18,true,{swapStop:19});
  return dealers;
}

export const westBosses = boss => [
  boss('buck','Buck Mills','The rancher',2,'Stands on 16. After a swap, stands on 19.',{stop:16,swapStop:19}),
  boss('lucy','Lucy Lane','The tax collector',3,'Hits soft 17. Swaps cost 1 more heat every fourth deal. The bet rises 10%.',{soft:true,watch:4,premium:1.1}),
  boss('ash','Ash Quinn','The undertaker',4,'Stands on 16 and takes ties except two naturals.',{stop:16,ties:true}),
  boss('ivy','Ivy Webb','The jail matron',5,'Stands on 18 and starts you at 3 heat.',{stop:18,startHeat:3}),
  boss('pete','Pete Castle','The sheriff',7,'Hits soft 17. After a swap, stands on 18. Only clean even deals cool you.',{soft:true,swapStop:18,freeze:true}),
  boss('dolly','Dolly Knox','The last word',8,'Stands on 18. The bet rises 10%. Swaps cost 1 more heat every third deal.',{stop:18,premium:1.1,watch:3}),
];
