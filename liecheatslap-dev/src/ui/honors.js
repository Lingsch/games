import { h, store, sfx, set } from './core.js';
import { overlay, btn, toast } from './sheets.js';
import { icon } from './icons.js';
import { Brush, canvas } from '../art/kit.js';
import { honors, equipped } from '../core/honors.js';

const modes = {lie:'Lie',cheat:'Cheat',slap:'Slap'};
const palette = {
  lie: ['#143f36','#277a59','#cbed9f'], cheat: ['#642d22','#ac482f','#ffcf83'],
  slap: ['#142757','#27549a','#8ce4e7'], all: ['#43174f','#743476','#ffa5ae'],
};
const ink='#281b19', gilt='#e9a238', bright='#ffe898', silk='#fff6df', copper='#93502a', scarlet='#bf4027';

// Hard enamel designs in a 50-unit circle. These are drawn directly at
// display resolution, including the small pin on the game selector.
function emblem(b,id,tint) {
  const gold=(d)=>b.p(d,bright,1.2), slash=(d)=>b.p(d,null,.95,ink);
  const star=(x,y,r)=>b.at(x,y,r/20,0,a=>a.p('M0 -20L5 -6L20 0L5 5L0 20L-5 5L-20 0L-5 -6Z',bright,.85));
  switch(id) {
    case 'hen':
      b.p('M-15 -6C-24 -17 -13 -18 -9 -13Q-5 -30 1 -16Q17 -21 11 -6Z',scarlet)
        .p('M-14 17Q-20 -3 -12 -10Q4 -18 12 -8L11 6Q17 16 20 21L6 17L1 21L-6 16Z',silk)
        .p('M8 -3L23 3L9 7Z',gilt).o(3,-4,2.7,ink);break;
    case 'fox':
      b.p('M-22 -19L-6 -12H6L22 -19L18 4L0 22L-18 4Z', '#e76929')
        .p('M-21 1Q-7 1 0 16Q7 1 21 1L0 22Z',silk).o(0,15,3.5,ink)
        .o(-8,-1,1.9,ink).o(8,-1,1.9,ink);break;
    case 'apple':
      b.p('M1 -10Q-1 -23 14 -22Q15 -8 1 -10',tint).p('M0 -8L-5 -21',null,1.6,gilt)
        .p('M0 -9C-24 -22 -24 12 -7 21L0 19L7 21C24 12 24 -22 0 -9Z',scarlet)
        .p('M-11 -4Q-15 -1 -13 5',null,1.75,silk);break;
    case 'gate':
      b.r(-22,-17,7,36,gilt).r(15,-17,7,36,gilt).r(-15,-11,30,23,copper)
        .p('M-16 -11L16 13M16 -11L-16 13',null,2.8,bright)
        .r(-15,-14,30,5,bright,.7).r(-15,9,30,5,bright,.7);break;
    case 'bell':
      b.o(0,-16,6,null,2,bright).o(0,15,6,gilt);
      gold('M-12 -3C-12 -18 12 -18 12 -3Q11 5 19 11V14H-19V11Q-11 5 -12 -3Z');
      b.p('M-7 -4Q-6 -9 -2 -9',null,1.6,silk);slash('M-17 9H17');break;
    case 'ace':
      b.at(0,0,1,-12,a=>a.r(-15,-20,30,40,silk,1.3,ink,4)
        .p('M0 -13C1 -8 19 1 9 7Q4 10 1 6L4 12H-4L-1 6Q-4 10 -9 7C-19 1 -1 -8 0 -13',ink,0));break;
    case 'fire':
      b.p('M-6 21C-26 13 -14 -1 -17 -7L-9 -4Q-12 -14 2 -24Q2 -13 10 -7L14 -12C17 -1 26 10 7 21Z',scarlet);
      gold('M-4 20C-14 9 -2 7 2 -5Q17 12 4 20Z');break;
    case 'shoe':
      gold('M-17 -19H-6V-6C-12 15 12 15 6 -6V-19H17Q32 19 0 22Q-32 19 -17 -19Z');
      for(const dir of [-1,1]) for(const [x,y] of [[13,-10],[15,0],[11,10],[5,15]]) b.o(dir*x,y,1.7,ink,0);break;
    case 'return':
      gold('M-2 -22L-22 -7L-2 7V-2C15 -3 19 14 -1 19C27 26 31 -10 -2 -12Z');break;
    case 'hat':
      b.p('M-15 6L-10 -15Q-9 -20 0 -15Q10 -20 11 -14L16 6',gilt)
        .p('M-16 -2Q0 5 16 -2V7H-16Z',scarlet)
        .p('M-24 2Q0 13 24 2C26 22 -26 22 -24 2Z',bright);break;
    case 'sun':
      for(let i=0;i<12;i++) b.at(0,0,1,i*30,a=>a.p('M-3 -14L0 -25L3 -14Z',bright,.6));
      b.o(0,0,13,'#e3682f').o(0,0,9,bright,.65);break;
    case 'crook':
      b.at(0,0,1,-25,a=>a.p('M-3 24V-13C-3 -23 8 -23 8 -13V-8H16V-14C16 -31 -10 -31 -10 -13V20Z',bright));
      b.p('M-11 -10L10 20',null,2.6,tint).p('M-16 -5L-6 -15',null,2.4,bright);break;
    case 'ankh':
      gold('M-4 23L-2 2H-16V-5H-5C-29 -31 29 -31 5 -5H16V2H2L4 23Z');
      b.e(0,-13,4,6,'#193979',.8);break;
    case 'pyramid':
      b.o(12,-10,9,'#e56537');gold('M-24 16L-4 -19L24 16Z');
      b.p('M-4 -19L5 16H24Z',copper).p('M-14 -2L0 -2M-18 7H2',null,.7,copper);break;
    case 'eye':
      b.p('M-22 -6Q-3 -17 22 -5Q1 12 -22 -6Z',silk)
        .o(0,-5,6.6,gilt).o(0,-5,3,ink).p('M-21 -13Q-4 -23 20 -12M-4 5V20M2 6Q16 24 20 9',null,2,bright);break;
    case 'cup':
      b.p('M-12 -12H-22Q-23 0 -9 1M12 -12H22Q23 0 9 1',null,2.2,gilt);
      gold('M-15 -17H15Q15 2 3 7V13L12 16V20H-12V16L-3 13V7Q-15 2 -15 -17Z');
      b.p('M-10 -12Q-9 -4 -5 -2',null,2,silk);break;
    case 'flag':
      b.p('M-13 20V-21',null,2.3,bright).p('M-11 -18Q-1 -23 7 -17Q15 -13 20 -17V1Q14 6 4 1Q-2 -3 -11 1Z',scarlet);
      star(3,-9,6);break;
    case 'shield':
      b.p('M-19 -14L0 -21L19 -14Q18 12 0 23Q-18 12 -19 -14Z',bright)
        .p('M0 -16L14 -11Q14 5 0 17Z',gilt,0);
      b.p('M-9 -3L-3 5L9 -8',null,2.8,ink);break;
    case 'gem':
      b.p('M-22 -5L-12 -15H12L22 -5L0 19Z',tint).p('M-22 -5H22M-11 -15L-7 -5L0 19L7 -5L11 -15M-7 -5L0 -15L7 -5',null,.8);
      star(14,-14,8);break;
    case 'book':
      b.p('M-20 -15Q-10 -18 0 -12Q10 -18 20 -15V16Q10 13 0 18Q-10 13 -20 16Z',silk).p('M0 -12V18',null,1.3);
      for(let i=-8;i<=7;i+=6)b.p('M-15 '+i+'l10 2M5 '+(i+2)+'l10 -2',null,.73,copper);break;
    case 'eight':
      b.o(0,0,20,ink,1.3,bright).o(0,0,15,silk,0).o(0,-5,4.3,null,1.7).o(0,5,5.4,null,1.7);break;
    case 'crown':
      gold('M-18 10L-23 -12L-10 -3L0 -20L10 -3L23 -12L18 10Z');
      b.r(-18,11,36,5,gilt).p('M0 -8L5 0L0 8L-5 0Z',scarlet);break;
    case 'three':
      for(const [i,c] of [[-1,'#62bb83'],[1,'#cf5d43'],[0,'#559ade']])
        b.at(i*10,0,1,i*24,a=>a.r(-8,-15,16,31,c,1.4,bright,3));
      star(0,1,7);break;
    case 'trail':
      b.o(0,0,17,null,1.5,gilt).p('M0 -24L5 -5L24 0L5 5L0 24L-5 5L-24 0L-5 -5Z',bright)
        .p('M0 -24L0 0L-5 -5Z M0 0L5 5L0 24Z',scarlet,.3).o(0,0,3,ink);break;
    case 'world':
      b.o(0,0,21,'#318981',1.6,bright).e(0,0,10,21,null,.9,bright)
        .p('M-21 0H21M-17 -11H17M-17 11H17',null,.9,bright);
      star(12,-11,10);break;
    case 'grand':
      for(let i=0;i<8;i++) b.at(0,0,1,i*45,a=>a.p('M-5 -7L0 -26L5 -7Z',bright,.7));
      b.o(0,0,13,'#d73955',1.5,silk);star(0,0,9);break;
  }
}

function medal(a, size) {
  const c = canvas(size*3, size*3), ctx=c.getContext('2d');
  c.className='honor-pin';
  c.style.width=c.style.height=size+'px';
  c.setAttribute('aria-hidden','true');
  const [base, enamel, tint] = palette[a.mode];
  const metal=ctx.createLinearGradient(-40,-40,40,40);
  for (const [t,col] of [[0,bright],[.28,gilt],[.48,silk],[.72,gilt],[1,copper]]) metal.addColorStop(t,col);
  ctx.scale(c.width/100,c.width/100);ctx.translate(50,50);
  const b=new Brush(ctx,1.9);
  const west=a.mode==='cheat', farm=a.mode==='lie', trinity=a.mode==='all';
  const count=farm?14:west?6:trinity?12:8;
  b.o(0,1,40,ink,1.7);
  for(let i=0;i<count;i++)b.at(0,0,1,i*360/count,k=>{
    if(farm)k.e(0,-36,9,11,enamel,.95).p('M0 -44L0 -32',null,.9,bright);
    else k.p(west?'M-18 -31L0 -46L18 -31Z':trinity?'M-10 -35L0 -48L10 -35Z':'M-16 -34L-8 -44L8 -44L16 -34Z',metal,1);
    if(west) k.o(0,-44,4.1,metal,.9);
    if(!trinity&&!farm&&!west) k.p('M-4 -40H4L0 -36Z',tint,.6);
  });
  b.o(0,0,39,metal,1.15).o(0,0,35,base,1).o(0,0,30,enamel,.8,bright);
  for(let i=0;i<16;i++)b.at(0,0,1,i*22.5,k=>k.o(0,-32.4,i%2?1.2:1.55,bright,0));
  b.arc(0,0,27,209,302,1,tint).arc(0,0,27,37,146,1,base);
  emblem(b,a.symbol,tint);
  return c;
}

// Compare two banked states around a successful save. Unseen pins from a
// loaded profile are not rewards for this table. A retried result that
// already has a receipt also has the same earned pins on both sides.
const recentPins = new WeakMap();
function bankedPins(app) {
  const trials = store.read('trials');
  if (trials.status !== 'ok' && trials.status !== 'empty') return null;
  const book = honors(app.profile, trials.value || {});
  return [...book[app.run.s.game], ...book.all].filter(a => a.earned);
}
export function earnedPins(app) {
  const s=app.run.s;
  if ((s.mode!=='run' || s.touched) && !(s.trial && s.phase==='won')) return null;
  const pins = bankedPins(app);
  return pins && new Set(pins.map(a=>a.id));
}

// One compact ribbon under the score regardless of how many pins just
// unlocked. It does not overlay anything, play audio, or change a timer.
export function pinStrip(app, before) {
  if (!before) return null;
  const pins = bankedPins(app)?.filter(a=>!before.has(a.id));
  if (!pins?.length) return null;
  const recent = recentPins.get(app) || new Set();
  for (const pin of pins) recent.add(pin.id);
  recentPins.set(app, recent);
  // Show the highest milestone first, including cross-game achievements.
  pins.reverse();
  const n = pins.length, names = pins.map(a=>a.name);
  const label = n === 1 ? 'Pin earned' : n+' pins earned';
  const strip = h('div.pin-strip', {role:'status','aria-label':label+', '+names.join(', '),
      'data-pin':pins[0].mode, 'data-count':n},
    h('span.pin-bunch', pins.slice(0,3).map((a,i)=>h('span.pin-burst',medal(a, i ? 42 : 48)))),
    h('span.pin-caption',h('small',label),h('strong', n<3 ? names.join(' · ') : names[0]+' +'+(n-1))),
    h('span.pin-sheen',{'aria-hidden':'true'},h('i.pin-foil')));
  // Animate the actual nodes once. Rotating a phone may reattach this strip
  // to a rebuilt results screen. It must not trigger a second celebration.
  if (!set.calm && set.speed < 4 && strip.animate) requestAnimationFrame(()=>{
    if (!strip.isConnected || set.calm || set.speed >= 4 || document.hidden) return;
    const duration = set.speed >= 2 ? 320 : 650;
    strip.querySelectorAll('.pin-burst').forEach((el,i)=>el.animate([
      {transform:'scale(.65) rotate(-19deg)',offset:0},
      {transform:'scale(1.1) rotate(5deg)',offset:.48},
      {transform:'scale(.96) rotate(-1deg)',offset:.74},
      {transform:'scale(1) rotate(0deg)'}
    ], {duration:duration*.77,delay:duration*(.05+i*.1),easing:'ease-out',fill:'backwards'}));
    strip.querySelector('.pin-foil').animate([
      {transform:'translateX(-110%)',opacity:0},
      {opacity:1,offset:.45},
      {transform:'translateX(310%)',opacity:0}
    ],{duration,delay:duration*.22,easing:'ease-out'});
  });
  return strip;
}

// Pins are display preferences on this device. Always check them against
// the active record so that resets and older saves cannot keep stale pins.
export function honorState(app) {
  const book = honors(app.profile, store.get('trials',{}));
  const prefs = store.get('honorPins',{}) || {}, pins = {}, fresh = {};
  let changed = false;
  for (const g of Object.keys(modes)) {
    pins[g] = equipped(book,g,prefs[g]);
    if (prefs[g] && !pins[g]) { delete prefs[g]; changed = true; }
  }
  const count = list => list.filter(a=>a.earned).length;
  for (const group of [...Object.keys(modes),'all']) {
    const n = count(book[group]);
    for (const a of book[group]) if (!a.earned) recentPins.get(app)?.delete(a.id);
    if (prefs[group+'Seen'] > n) { prefs[group+'Seen'] = n; changed = true; }
    fresh[group] = n > (prefs[group+'Seen'] || 0);
  }
  if (fresh.all) for (const g of Object.keys(modes)) fresh[g] = true;
  if (changed) store.set('honorPins',prefs);
  return {book,pins,prefs,fresh};
}

export function awardPin(a,size=38) {
  const c = medal(a,size);
  c.removeAttribute('aria-hidden');
  c.setAttribute('role','img');
  c.setAttribute('aria-label',c.title=a.name+' pin');
  return c;
}

export function renderHonors(page) {
  const {app,body} = page, g = app.mode, {book,pins,prefs,fresh} = honorState(app);
  const count = list => list.filter(a=>a.earned).length;
  if (fresh[g]) {
    prefs[g+'Seen'] = count(book[g]);
    prefs.allSeen = count(book.all);
    store.set('honorPins',prefs);
  }
  function inspect(a) {
    sfx('click');
    const pinned = pins[g]===a;
    overlay('honor',close=>{
      function select() {
        if (pinned) delete prefs[g];
        else prefs[g] = a.id;
        if (!store.set('honorPins',prefs)) return toast('Couldn’t save this pin on your device.');
        close();
        const y = body.scrollTop;
        page.fill();
        body.scrollTop = y;
      }
      return h('div.sheet.narrow', h('h2',a.name),
        h('div.pin-display',medal(a,150)),
        h('div.pin-detail', h('b',a.earned ? 'Earned' : a.have+' / '+a.need), h('p',a.goal),
          h('small',a.mode==='all' ? 'Wear this pin in any game. It has no gameplay effect.' : 'Cosmetic pin for '+modes[g]+'.')),
        h('div.acts',a.earned ? btn(pinned?'Remove pin':'Pin to '+modes[g],select,pinned?'quiet':'gold') : btn('Close',()=>close(),'quiet')));
    });
  }
  function row(a) {
    const pinned = pins[g]===a, isNew = a.earned && recentPins.get(app)?.delete(a.id);
    return h('button.pin-row'+(pinned?'.pinned':a.earned?'.earned':'.locked'),{tap:()=>inspect(a)},
      medal(a,57),
      h('span.pin-info',h('b',a.name),h('span',a.goal)),
      h('small',a.earned ? [icon('check'),pinned?'Pinned':isNew?'New':'Earned'] : a.have+' / '+a.need),
      a.earned?null:h('i',{style:{width:(100*a.have/a.need)+'%'}}));
  }
  const section = (name,list) => h('section.pin-section',
    h('h3',name,h('small',count(list)+' / '+list.length)),
    h('div.pin-list',list.map(row)));
  body.className='body honors';
  body.replaceChildren(
    h('div.pin-head',h('div',h('b','Enamel pins'),h('strong',book.earned+' / '+book.total+' earned')),
      h('p','Earn pins in regular runs and trials. Tap one to wear it on the '+modes[g]+' button on the title screen.')),
    section(modes[g],book[g]),section('Across all games',book.all));
}
