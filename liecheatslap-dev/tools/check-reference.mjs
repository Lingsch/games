// Run after node tools/build.mjs --qa. No interaction with a real profile.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {GAMES} from '../src/core/index.js';
const {chromium} = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({executablePath:process.env.CHROME || undefined, args:['--disable-gpu']});
const errors=[];

async function check(G) {
  const page = await browser.newPage({viewport:{width:320,height:568}, isMobile:true, hasTouch:true});
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>localStorage.setItem('lcs.settings',
    JSON.stringify({calm:true, sound:0, music:0, tips:false, big:true})));
  await page.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await page.waitForSelector('body.ready');
  await page.tap('[data-mode='+G.id+']');
  await page.tap('nav button:has-text("Guide")');
  const search = page.locator('input[aria-label="Search the guide"]');
  for (const word of ['Base','Boost','base x boost','chips','mult','chips and mult']) {
    await search.fill(word);
    assert.match(await page.locator('.gentry[data-topic="points"]').innerText(), /Base × Boost/i);
  }
  await search.fill('');
  const {topics, links} = await page.evaluate(async () => {
    const first = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
    const topics=[], links=[];
    const checkText = (name,el) => {
      if (/\b(?:chips|mults?|multi)\b|undefined|\bNaN\b|\[object Object\]|\.{2}/.test(el.innerText)) throw Error('Broken text in '+name);
      if (el.scrollWidth - el.clientWidth > 2) throw Error('Overflow in '+name);
    };
    for (let i=0; i<all('.gtabs button').length; i++) {
      all('.gtabs button')[i].click();
      const ids = all('.gentry').map(el=>el.dataset.topic);
      for (const id of ids) {
        topics.push(id);
        first('.gentry[data-topic="'+id+'"]').click();
        checkText(id,first('.gbody'));
        for (const button of all('.gtopic button.kind')) {
          const name=button.getAttribute('aria-label').slice('Inspect '.length);
          links.push(name);
          button.click();
          const sheet=first('.over.detail:not(.out) .sheet');
          if (sheet.querySelector('h2').textContent !== name) throw Error('Wrong card for '+name);
          checkText(name,sheet);
          sheet.querySelector('.closex').click();
          await new Promise(resolve=>setTimeout(resolve,0));
        }
        first('.gback').click();
      }
    }
    return {topics,links};
  });
  assert.equal(topics.length,new Set(topics).size);
  const expected=[...Object.keys(G.combos), ...Object.keys(G.gatekeepers).map(id=>'boss-'+id),
    ...Object.keys(G.materials).map(id=>'material-'+id)];
  for (const id of expected) assert.ok(topics.includes(id),G.id+' missing '+id);
  const items = [G.gods,G.spells,G.curses,G.amulets].flatMap(group=>Object.values(group));
  const legends = Object.values(G.jokers).filter(j=>j.r==='L');
  assert.deepEqual(links.sort(),[...items,...legends].map(item=>item.name).sort());
  const input=page.locator('.guidebook input');
  for (const [id,term] of [['spells',G.spells.s_gold.name],['curses',G.curses.c_soul.name],
      ['finishes',G.finishes.ka.name],['omens',G.omens.o_grave.name],['controls','keyboard'],
      ['material-gold',G.materials.gold.name]]) {
    await input.fill(term);
    assert.equal(await page.locator('.gentry[data-topic="'+id+'"]').count(),1,G.id+' '+term);
  }
  await input.fill(G.spells.s_again.name);
  await page.tap('.gentry[data-topic=spells]');
  const match=page.getByRole('button',{name:'Inspect '+G.spells.s_again.name,exact:true});
  assert.ok(await match.evaluate(el=>{
    const row=el.getBoundingClientRect(), body=el.closest('.gbody').getBoundingClientRect();
    return row.top<=body.bottom && row.bottom>=body.top;
  }), 'Search left the matching spell offscreen');
  await page.close();
  console.log(G.id,topics.length,'articles and',links.length,'inspection links passed');
}
try {
  for (const game of Object.values(GAMES)) await check(game);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
