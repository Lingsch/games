import test from 'node:test';
import assert from 'node:assert/strict';
import {GAMES, Run} from '../src/core/index.js';
import {markSet} from '../src/core/marks.js';

const oldTerms = /\b(?:chips|mults?|multi|xmult|xchips)\b|\b\d+ chip\b/i;
for (const [game,G] of Object.entries(GAMES)) {
  test(game+' displays Base and Boost in the collection and during play',()=>{
    const run=Run.start({game,seed:'WORDS361'});
    for (const kind of ['joker','god','combo','amulet','deck','gatekeeper','material','spell','curse','cartouche','finish','mark']) {
      const entries=kind==='mark'?markSet(game):G[kind==='finish'?'finishes':kind+'s'];
      for (const id of Object.keys(entries)) {
        const label=kind+' '+id;
        const wording=G.text(kind,id);
        assert.doesNotMatch(wording,oldTerms,label);
        assert.doesNotMatch(run.text(kind,id),oldTerms,label);
        if(kind==='joker'){
          const owned=Run.start({game,seed:'OWNED361'});
          owned.addJoker(id);
          assert.doesNotMatch(owned.text(kind,id,0),oldTerms,label);
        }
        if(kind==='god')assert.match(wording,/\+\d+ Base.*\+\d+ Boost/,label);
        if(kind==='combo' && !entries[id].words) {
          assert.match(wording,/\d+ Base/,label);
          assert.doesNotMatch(wording,/\b0 Boost\b/,label);
        }
      }
    }
  });
}
