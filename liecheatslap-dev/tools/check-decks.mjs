// Build --qa first. Use disposable profiles to preview locked and mastered decks.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {GAMES, Run} from '../src/core/index.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors=[];
try {
  for(const [mode,width,height] of [['slap',390,844],['lie',320,568],['cheat',430,932],['cheat',568,320],['lie',844,390]]) {
    const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
    p.setDefaultTimeout(7200);
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,calm:true,sound:0,music:0,big:true})));
    const query=s=>p.locator(s);
    const tap=async s=>query(s).tap();
    const open=async()=>{await tap('.db-open');await p.waitForSelector('.db-panel');};
    const closed=()=>p.waitForSelector('.deckbrowser',{state:'detached'});
    const snapshot=async label=>{
      if(process.env.CAPTURES)await p.screenshot({path:process.env.CAPTURES+'/'+width+'-decks-'+label+'.png'});
    };
    const checkSize=async()=>{
      const clipped=await p.evaluate(()=>[...document.querySelectorAll('.db-panel,.db-list,.db-tile,.db-rule,.db-name,.db-filters,.setup .top')].filter(el=>
        el.scrollWidth>el.clientWidth+2 || (!el.classList.contains('db-list') && el.scrollHeight>el.clientHeight+2))
        .map(el=>[el.className,el.textContent.slice(0,26),el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]));
      assert.deepEqual(clipped,[]);
    };
    const ids=Object.keys(GAMES[mode].decks);
    await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
    await p.waitForSelector('body.ready');
    await tap('[data-mode='+mode+']');
    await tap('.plays .gold');await p.waitForSelector('.setup');
    await query('.seed input').fill('Kite');
    if(mode==='slap') await tap('.setup .check');
    await open();
    assert.deepEqual(await query('.db-tile').evaluateAll(xs=>xs.map(x=>x.dataset.deck)),ids);
    await checkSize();
    await snapshot('grid');
    await tap('[data-filter=open]');
    assert.equal(await query('.db-locked').count(),0);
    assert.equal(await query('.db-tile').count(),await query('.deck:not(.locked)').count());
    await tap('[data-filter=locked]');
    assert.equal(await query('.db-tile').count(),await query('.deck.locked').count());
    await tap('.db-view');
    await checkSize();
    assert.equal(await query('.db-goal').count(),await query('.db-tile').count());
    await tap('[data-filter=all]');
    await checkSize();
    const strip=s=>s.replace(/[{}]/g,'').replace(/x(?=\d)/g,'×');
    assert.deepEqual(await query('.db-rule').allTextContents(),ids.map(id=>strip(GAMES[mode].decks[id].text)));
    await snapshot('rules');
    const search=query('.db-panel input');
    await search.fill('no-match-xyz');
    assert.equal(await query('.db-tile').count(),0);
    await tap('.db-none button');
    const match={slap:'challenges',lie:'suspicion',cheat:'swap'}[mode];
    await search.fill(match);
    assert((await query('.db-tile').count())>0);
    assert(await query('.db-tile').count()<ids.length);
    await search.fill('#40');
    assert.equal(await query('.db-tile').count(),1);
    await tap('.db-tile');await closed();
    assert.equal(await query('.deck.on').getAttribute('data-id'),ids.at(-1));
    assert(await query('.setup footer .gold').isDisabled());
    assert.equal(await query('.setup .info p').first().textContent(),strip(GAMES[mode].decks[ids.at(-1)].text));
    assert.deepEqual(await p.evaluate(()=>[game.screen.seed,game.screen.shared]),['KITE',mode!=='slap']);
    assert(await query('.setup .info p').first().evaluate(el=>{
      const box=el.getBoundingClientRect(), outer=el.closest('.body').getBoundingClientRect();
      return box.top>=outer.top && box.bottom<=outer.bottom+1;
    }));
    await snapshot('locked');
    await open();
    assert(await query('.db-current').evaluate(el=>{
      const box=el.getBoundingClientRect(), outer=el.parentNode.getBoundingClientRect();
      return box.bottom>outer.top && box.top<outer.bottom;
    }));
    await tap('.db-panel .closex');await closed();
    assert.equal(await query('.deck.on').getAttribute('data-id'),ids.at(-1));
    await open();
    await search.fill(GAMES[mode].decks.standard.name);
    await tap('[data-deck=standard]');await closed();
    assert(await query('.setup footer .gold').isEnabled());
    await p.focus('.deck.on');await p.keyboard.press('ArrowRight');
    assert.equal(await query('.deck.on').getAttribute('data-id'),ids[1]);
    await open();
    await p.keyboard.press('Escape');await closed();
    assert.equal(await query('.deck.on').getAttribute('data-id'),ids[1]);
    if(mode==='cheat' && height>width) {
      const shown=await p.evaluate(()=>{
        const screen=game.screen, profile=game.profile.s.cheat;
        const result=[];
        for (const id of screen.ids) {
          profile.open.decks[id]=true;
          profile.clears[id]=[1,2,3,4,5,6,7,8];
        }
        screen.build();
        for (const id of screen.ids) {
          screen.pick(id,true);
          for(let n=1;n<=8;n++) {
            screen.pickHeart(n,true);
            result.push([id,n,screen.htext.querySelector('span').textContent]);
          }
        }
        return result;
      });
      for(const [deck,heart,label] of shown){
        const t=Run.start({game:mode,deck,heart,seed:'PREVIEW'}).sit();
        assert(label.startsWith(t.s.deals+' deals. Swaps cost '+t.cost()+' heat. Get caught at '+t.maxHeat()+'.'),deck+' '+heart+' '+label);
      }
      console.log(shown.length+' Crooked 21 starting tables matched their previews');
      await open();
      assert(await query('[data-filter=locked]').isDisabled());
      await search.fill('33');await search.press('Enter');await closed();
      assert.equal(await query('.deck.on').getAttribute('data-id'),'curfew');
      assert(await query('.setup footer .gold').isEnabled());
      assert.equal(await query('.deck.on.locked').count(),0);
      await snapshot('curfew');
    }
    await p.close();
    console.log(mode,width,height,'grid, rules, filtering, search, unlocks and carousel passed');
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
