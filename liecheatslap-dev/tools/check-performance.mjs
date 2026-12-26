// Run this against a QA build. Count callbacks and allocations, independent
// of the machine's frame rate. Browser events emulate backgrounding a phone.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const url=new URL('../dist/qa/index.html',import.meta.url).href;
const errors=[];
async function open() {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  await p.addInitScript(()=>{
    localStorage.setItem('lcs.settings', JSON.stringify({music:.5, sound:.3, tips:false, calm:false}));
    const probe=window.probe={frames:0,fx:0,resizes:0,timers:new Set()};
    const raf=window.requestAnimationFrame, every=window.setInterval, stop=window.clearInterval;
    window.requestAnimationFrame=fn=>raf(t=>{probe.frames++;fn(t);});
    window.setInterval=(fn,ms,...rest)=>{
      const id=every(fn,ms,...rest);
      if(ms===40) probe.timers.add(id);
      return id;
    };
    window.clearInterval=id=>{probe.timers.delete(id);stop(id);};
    const clear=CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect=function(...args){
      if(this.canvas.matches('.fx')) probe.fx++;
      clear.apply(this,args);
    };
    const proto=HTMLCanvasElement.prototype, width=Object.getOwnPropertyDescriptor(proto,'width');
    Object.defineProperty(proto,'width',{...width,set(value){
      if(value>0 && this.matches('.fx')) probe.resizes++;
      width.set.call(this,value);
    }});
    window.AudioContext=class extends AudioContext {
      constructor(options) {super(options);probe.ctx=this;}
    };
  });
  await p.goto(url);
  await p.waitForSelector('body.ready');
  return p;
}
async function counts(p) {
  await p.evaluate(()=>{probe.frames=probe.fx=0;});
  await p.waitForTimeout(500);
  return p.evaluate(()=>[probe.frames,probe.fx,probe.timers.size]);
}
try {
  const p=await open();
  await p.waitForTimeout(1000);
  const title=await counts(p);
  console.log('Title idle [frames, dust repaints, music timers]', title);
  assert.deepEqual(title,[0,0,0]);
  await p.keyboard.press('Shift');
  await p.waitForFunction(()=>probe.ctx?.state==='running' && probe.timers.size===1);
  await p.locator('button.nav').filter({hasText:'Settings'}).tap();
  const volume=async value=>p.locator('input[aria-label="Music"]').evaluate((input,v)=>{
    input.value=v;
    input.dispatchEvent(new Event('input'));
    return probe.timers.size;
  },value);
  assert.equal(await volume(0),0);
  assert.equal(await volume(0.5),1);
  assert.equal(await volume(0.6),1);
  await p.locator('.settings .closex').tap();
  for(let n=0;n<3;n++) {
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    await p.waitForFunction(()=>probe.ctx.state==='suspended');
    assert.equal(await p.evaluate(()=>probe.timers.size),0);
    await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
    await p.waitForFunction(()=>probe.ctx.state==='running' && probe.timers.size===1);
  }
  await p.evaluate(()=>probe.ctx.suspend());
  await p.waitForFunction(()=>probe.timers.size===0);
  await p.keyboard.press('Shift');
  await p.waitForFunction(()=>probe.ctx.state==='running' && probe.timers.size===1);
  await p.evaluate(()=>probe.ctx.close());
  await p.waitForFunction(()=>probe.timers.size===0);
  await p.keyboard.press('Shift');
  await p.waitForFunction(()=>probe.ctx.state==='running' && probe.timers.size===1);
  console.log('Audio resumed after background, interruption and closed context');
  await p.close();
  for(const id of ['slap','lie','cheat']) {
    const p=await open();
    await p.evaluate(async id=>{
      const a=window.game;
      a.setMode(id);
      await a.newRun({deck:'standard',heart:1,seed:'STRESS'});
      const defs=Object.keys(a.run.game.jokers);
      for (const j of defs.slice(0,3)) a.run.addJoker(j);
      a.sit();
    },id);
    await p.waitForFunction(()=>game.screen.lineup.ready());
    const initial=await p.evaluate(()=>probe.resizes);
    console.log(id,'full-screen effect buffers sized',initial);
    assert.equal(initial,id==='cheat'?0:1);
    await p.evaluate(()=>game.screen.pause());
    await p.waitForTimeout(1200);
    const pause=await counts(p);
    console.log(id,'paused [frames, dust repaints, music timers]',pause);
    assert.deepEqual(pause,[0,0,0]);
    for(const [width,height] of [[844,390],[390,844]]) {
      await p.evaluate(()=>probe.oldBoard=game.screen.el.querySelector('canvas.board,canvas.ctBoard'));
      await p.setViewportSize({width,height});
      await p.waitForFunction(width=>{
        const s=game.screen, board=s.el.querySelector('canvas.board,canvas.ctBoard');
        return board.width===2*width && (s.fx ?
          s.fx.cv.width===2*width && probe.oldBoard.width===0 : probe.oldBoard===board);
      },width);
    }
    await p.evaluate(()=>document.querySelector('.pausem').closeNow());
    await p.waitForFunction(()=>game.screen.lineup.ready());
    if(id!=='cheat') {
      await p.waitForFunction(()=>probe.fx>0);
      await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      await p.evaluate(()=>new Promise(requestAnimationFrame));
      assert.deepEqual(await counts(p),[0,0,0]);
      await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      await p.evaluate(()=>document.querySelector('.pausem:not(.out)')?.closeNow());
      await p.waitForFunction(()=>probe.fx>0);
    }
    if(id==='slap') {
      // Stress the renderer with many consecutive burn events. check-polish
      // separately exercises real wrong slaps, the loss and replay.
      const burns=await p.evaluate(async ()=>{
        const s=game.screen;
        for(let i=0;i<32;i++) await s.on_burn({seat:0,left:12,cards:[{id:'stress'+i,rank:7,suit:'H'}]});
        const burned=s.pile.filter(c=>c.dead);
        return [burned.length,burned.filter(c=>c.in.firstElementChild?.width).length];
      });
      assert.deepEqual(burns,[32,3]);
      console.log('Burn cards and retained pictures',burns);
    }
    // Trap leaked window/document event handlers across repeated mounts.
    const client=await p.context().newCDPSession(p);
    const listeners=async()=>{
      const result=[];
      for(const expression of ['window','document']) {
        const {result:{objectId}}=await client.send('Runtime.evaluate',{expression});
        const {listeners}=await client.send('DOMDebugger.getEventListeners',{objectId});
        result.push(listeners.map(l=>l.type).sort());
        await client.send('Runtime.releaseObject',{objectId});
      }
      return result;
    };
    const before=await listeners();
    const cycles=await p.evaluate(async ()=>{
      const a=game;
      let closed=0, released=0;
      const portraits=[];
      for(let i=0;i<12;i++) {
        const s=a.screen;
        const board=s.el.querySelector('canvas.board,canvas.ctBoard');
        const old=s.el.querySelectorAll('canvas');
        s.lineup.inspect(a.run.s.jokers[0].key);
        const sheet=document.querySelector('.over:not(.out)');
        if(sheet) {portraits.push(sheet.querySelector('canvas')); sheet.closeNow(); closed++;}
        await Promise.resolve();
        a.table();
        if(board?.width===0 && [...old].every(c=>!c.width)) released++;
      }
      await new Promise(done=>setTimeout(done,250));
      return [closed,released,portraits.filter(c=>c?.width===0).length];
    });
    await p.waitForTimeout(400);
    console.log(id,'details closed, old tables and detail portraits released',cycles);
    assert.deepEqual(cycles,[12,12,12]);
    assert.deepEqual(await listeners(),before);
    await p.close();
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
