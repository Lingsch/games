/* Desk portraits of the Ember 8 and Vista 16. All three labels are drawn at cartridge scale. */
(() => {
  'use strict';
  const images = new Map();
  const ink = '#14213a', black = '#202b40', steel = '#55647b', ice = '#9aadc1';
  const cream = '#ffefd3', white = '#fffcef', orange = '#ff7634', gold = '#ffbf54';
  const teal = '#107578', mint = '#4ed9bc', ruby = '#d83841';
  const labels = [
    ['#19133f','#5a318e','#f03288','#ff7058','#ffce58','#138dd9','#39f6f0'],
    ['#0f233e','#226864','#ff811f','#ffae20','#fff06f','#019d7d','#61f7ae'],
    ['#171237','#4836aa','#c51d57','#ff4449','#ffb951','#626dff','#9edaff']
  ];

  window.hardwareArt = function hardwareArt(platform = 0, genre = 'shooter', palette = 0) {
    const vista = Number(platform) === 1;
    const key = [vista, genre, palette].join('/');
    if (images.has(key)) return images.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 108;
    const ctx = canvas.getContext('2d');
    const {round, abs, max} = Math;
    function rect(c,x,y,w=1,h=1) {
      ctx.fillStyle=c;
      ctx.fillRect(round(x),round(y),w,h);
    }
    function line(c,x,y,u,v,w=1) {
      const n = max(1,abs(u-x),abs(v-y));
      for (let i=0;i<=n;i++) rect(c,x+(u-x)*i/n,y+(v-y)*i/n,w,w);
    }
    function path(c,w,...p) {
      for (let i=2;i<p.length;i+=2) line(c,p[i-2],p[i-1],p[i],p[i+1],w);
    }
    function poly(c,...p) {
      const heights=p.filter((_,i)=>i%2);
      for(let y=Math.min(...heights);y<max(...heights);y++){
        const cuts=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const a=p[j+1], b=p[i+1];
          if((a>y)!==(b>y)) cuts.push(round(p[i]+(p[j]-p[i])*(y-b)/(a-b)));
        }
        cuts.sort((a,b)=>a-b);
        for(let i=1;i<cuts.length;i+=2) rect(c,cuts[i-1],y,cuts[i]-cuts[i-1]);
      }
    }
    // A pair of integer shears lets the controller and label rotate without soft edges.
    function plane(x,y,tilt,lean=0) {
      return (c,u,v,w=1,h=1)=>{
        for(let i=u;i<u+w;i++){
          const t=round(i*tilt);
          for(let j=v;j<v+h;j++) rect(c,x+i+round((j+t)*lean),y+j+t);
        }
      };
    }
    function disk(draw,c,x,y,r,h=r) {
      for(let i=-h;i<=h;i++){
        const d=round(r*Math.sqrt(1-i*i/(h*h)));
        draw(c,x-d,y+i,d*2+1);
      }
    }
    // Sunlight falls across the desk behind the product.
    rect('#f6d497',0,0,192,108);
    poly('#ffe8bb',0,0,115,0,0,62);
    poly('#ffe8bb',134,0,172,0,0,94,0,72);
    poly('#efbd80',0,86,136,33,192,44,192,108,0,108);
    poly('#d79b6d',10,78,55,45,151,55,161,69,120,95,65,91);
    poly('#a46c5a',13,77,45,64,146,56,112,91);
    // A single cable runs behind the pad and loops back to the front port.
    const wire=[36,73,36,85,41,91,57,94,86,94,106,96,132,91,166,86,181,80,
      185,77,185,59,180,52,171,47,161,47,154,50,145,59,141,66];
    path('#c38662',4,...wire.map((n,i)=>n+(i%2?3:1)));
    path(ink,4,...wire);
    path(steel,1,...wire.map(n=>n+1));
    const front = plane(12,60,1/8);
    function ember() {
      // Walnut cabinet, black ribbed deck and rocker switches.
      poly(ink,9,58,46,27,150,40,150,60,113,89,9,76);
      poly('#754434',112,71,148,42,148,58,112,86);
      poly('#a05933',116,71,147,46,147,54,116,79);
      for(let i=0;i<3;i++) line('#512f30',120+i*4,75+i,144,56+i*3);
      front('#8d4734',-1,-1,102,15);
      front('#dd8842',0,1,100,10);
      front('#ffbc61',0,1,100);
      for(let i=0;i<11;i++){
        front('#bb6032',i*9,3+(i*3)%7,8);
        front('#ed9e48',i*9+3,4+(i*5)%6,6);
      }
      poly('#f5b165',11,58,47,29,147,41,112,71);
      poly(black,17,59,51,30,141,41,107,70);
      for(let i=0;i<9;i++) {
        line(steel,51-i*3,31+i*2,138-i*3,42+i*2);
        line(ink,50-i*3,32+i*2,137-i*3,43+i*2);
      }
      line(orange,25,54,111,65,2);
      line(gold,24,56,110,67);
      line('#704036',15,58,48,31);
      line('#704036',109,70,143,42);
      line(cream,12,58,46,30);
      line(cream,112,70,146,42);
      front(black,4,3,13,6);
      front(ruby,7,4,6,3);
      front('#ffb97a',8,4,4);
      front(ink,75,2,22,9);
      for(const x of [78,87]){
        front('#b9c0be',x,4,7,5);
        front(white,x,3,7,2);
        front(steel,x,7,7,2);
      }
      for(let i=0;i<3;i++) front(i===1?gold:orange,58+i*4,3,2,6);
    }
    function vista16() {
      // Low bevelled shell with a recessed green band.
      poly(ink,9,56,41,29,50,27,143,39,151,45,151,57,117,84,104,88,17,77,9,70);
      poly('#66738b',103,72,149,44,149,56,116,82,103,86);
      poly(teal,110,74,149,48,149,53,114,81);
      poly('#c5bcae',11,58,106,68,119,67,119,80,104,85,18,74,11,69);
      front(teal,2,3,96,5);
      front('#064d60',2,3,96);
      front(mint,68,5,22);
      front(white,0,-1,92,3);
      poly(white,11,57,42,31,51,29,142,41,149,45,118,69,104,73,18,62);
      poly('#f6e6d0',13,56,44,31,139,43,113,67,103,70,18,60);
      poly('#b7afa4',23,50,41,35,140,47,123,63);
      poly(teal,23,49,40,35,139,47,122,61);
      line(mint,24,49,120,61);
      for(let i=0;i<5;i++) line(ink,116+i*4,47+i%2,106+i*4,55+i%2,2);
      for(let i=0;i<3;i++) line(white,34+i*4,45,39+i*4,41,2);
      for(const [x,y,c,d] of [[26,55,teal,mint],[95,63,ruby,orange]]){
        poly(ink,x,y+3,x+5,y-1,x+17,y,x+12,y+6);
        line(c,x+2,y+1,x+11,y+2,3);
        line(d,x+5,y-1,x+13,y,3);
        line(white,x+4,y-1,x+10,y);
      }
    }
    if(vista) vista16(); else ember();
    // Controller sockets and strain relief.
    for(const x of [20,37]){
      front(ink,x,2,14,9);
      front(steel,x+1,3,12);
      for(let i=0;i<4;i++) front(ice,x+2+i*3,6);
    }
    front(black,19,5,13,9);
    front(steel,19,5,13,2);
    front(ice,20,5,8);
    front(ink,22,13,7,4);

    function label(draw) {
      const [night,far,pop,hot,sun,cool,light]=labels[palette] || labels[0];
      draw(night,0,0,39,27);
      for(const [x,y] of [[4,6],[10,3],[15,9],[26,2],[35,8],[31,17],[7,21],[22,23]]){
        draw(white,x,y);
        if(x%2) { draw(light,x-1,y,3); draw(light,x,y-1,1,3); }
      }
      if(genre==='racer') {
        disk(draw,sun,19,10,9);
        for(let i=0;i<4;i++) draw(i<2?hot:pop,11,8+i*2,17,i<2?1:2);
        for(let i=0;i<39;i++) {
          const h=abs(i-19);
          draw(far,i,15-round(h/3)-i%3,1,10);
          draw(night,i,17-round(h/4),1,10);
          if(h<16) draw(cool,i,15+round(h*.65),1,12-round(h*.65));
          if(h>4) draw(white,i,14+round(h*.65),1,2);
        }
        draw(night,9,17,21,9);
        draw(night,12,13,15,5);
        draw(hot,13,14,13,3);
        draw(night,14,15,11,3);
        draw(light,15,15,7);
        draw(pop,10,18,19,5);
        draw(hot,10,18,19,2);
        draw(white,11,19,5,2); draw(white,23,19,5,2);
        draw(night,16,20,7,3); draw(sun,17,22,5);
      } else if(genre==='puzzle') {
        for(const [x,y,r,a,b,c] of [[7,17,6,pop,hot,sun],[31,17,6,hot,sun,white],[19,11,9,far,cool,light]]){
          for(let i=0;i<=r;i++){
            const w=r-i;
            draw(a,x-w,y+i,w*2+1);
            draw(b,x-w,y+i,w);
            draw(c,x-round(w/2),y+i,w);
            if(i<r*.55) draw(b,x-r+i,y-i,2*w+1);
          }
          draw(c,x-r+1,y,2*r-1);
          draw(white,x-3,y-3,5); draw(white,x-1,y-5,1,6);
        }
      } else {
        disk(draw,pop,10,10,6);
        disk(draw,hot,9,8,5);
        for(let i=0;i<20;i++) draw(sun,i,14-round(i*.4),1,2);
        for(let i=0;i<16;i++){
          draw(cool,4+i,26-round(i*.74),3,1+round(i*.22));
          draw(light,7+i,26-round(i*.72),2,2);
          draw(sun,11+i,25-round(i*.75),1,1);
        }
        for(let i=0;i<9;i++){
          draw(cool,15+i,10,1,i+1);
          draw(light,15+i,10,1,1);
          draw(cool,24+i,10,1,13-i);
          draw(light,24+i,22-i,1,1);
        }
        for(let i=0;i<17;i++){
          const y=16-round(i*.75);
          draw(white,17+i,y,1,1+round((16-i)*.3));
          draw(hot,17+i,y+round((16-i)*.3),1,1);
        }
        draw(cool,24,13,4); draw(light,26,12,3); draw(hot,15,15,2,3);
      }
    }

    // Inserted game cartridge casts a short shadow over the vents.
    poly(ink,47,47,56,39,119,47,109,55);
    line(vista?mint:ice,46,47,108,55);
    const cart=plane(55,9,1/8);
    cart(ink,0,0,51,38);
    cart(ink,4,-2,46,3);
    cart(ink,51,0,3,35);
    cart(vista?teal:steel,2,0,49,35);
    cart(vista?mint:ice,3,0,47,1);
    cart(vista?'#124556':black,1,2,48,35);
    cart(vista?teal:'#39485d',2,3,46,33);
    cart(ink,4,4,42,30);
    for(let i=0;i<3;i++) cart(vista?mint:gold,8+i*4,35,3);
    label(plane(61,15,1/8));
    cart(vista?mint:orange,47,8,1,19);

    // Separate wired pad. Buttons are offset so both colours stay legible at thumbnail size.
    const pad=plane(103,73,-.24,.29);
    function shell(c,x,y,w,h,r) {
      for(let i=0;i<h;i++) {
        const cut=max(0,r-i,i-h+1+r);
        pad(c,x+cut,y+i,w-cut*2);
      }
    }
    const corner=vista?9:4;
    shell('#a96e56',1,6,72,28,corner);
    shell(ink,-1,-1,73,33,corner);
    shell(vista?'#8c999f':steel,0,1,71,29,corner);
    shell(vista?cream:black,0,0,71,27,corner);
    shell(vista?white:orange,1,1,69,24,corner-1);
    shell(vista?'#d8ded6':'#354156',2,3,67,21,corner-1);
    pad(ink,7,10,19,7);pad(ink,13,5,7,17);
    const dpad=vista?teal:'#738093';
    pad(dpad,8,10,17,5);pad(dpad,14,5,5,15);
    pad(vista?mint:ice,14,5,5);pad(vista?mint:ice,8,10,5);
    pad(black,15,11,3,3);
    for(const x of [30,38]){
      pad(ink,x,15,6,4);
      pad(vista?steel:cream,x,15,6,2);
    }
    for(const [x,y,c,h] of vista?[[52,16,teal,mint],[61,10,ruby,orange]]:[[56,13,ruby,'#ff7751']]){
      const r=vista?5:7;
      disk(pad,ink,x,y+1,r+1,r);
      disk(pad,c,x,y,r,r-1);
      disk(pad,h,x,y-2,r-1,r-3);
      pad(white,x-2,y-3,3);
    }
    const url=canvas.toDataURL('image/png');
    images.set(key,url);
    return url;
  };
})();
