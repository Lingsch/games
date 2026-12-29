/* Original cover illustrations. Every edge snaps to the 160 × 120 pixel grid. */
(() => {
  'use strict';
  const covers = new Map();
  const colors = [
    '100e31 29205e 583188 9c4699 f23288 ff735e ffc54d fffda7 1347a5 168ddd 17edec b9fff9 fff8e9',
    '0d1631 18344a 174c59 3c746a ff871e ffac25 ffde52 fffda9 126154 00ae78 35efac c9fff1 fffff0',
    '0d0b26 1f1757 423498 6848cb c1104c fe313d ff873c ffd57b 2d35ae 655cff 8996ff c2edff fff8ea'
  ].map(row => row.split(' ').map(color => '#' + color));

  window.poster = function poster(genre = 'shooter', palette = 0) {
    const key = genre + palette;
    if (covers.has(key)) return covers.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    const col = colors[palette] || colors[0];
    let seed = 129;
    const rand = count => ((seed = (seed * 16807) % 2147483647) % count);
    function box(c, x, y, w = 1, h = 1) {
      ctx.fillStyle = col[c] || c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line(c, x, y, a, b, width = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b))));
      const r = Math.floor(width / 2);
      for (let i = 0; i <= n; i++) box(c, x - r + (a - x) * i / n, y - r + (b - y) * i / n, width, width);
    }
    function poly(c, ...points) {
      const ys = points.filter((_, i) => i % 2);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const xs = [];
        for (let j = points.length - 2, i = 0; i < points.length; j = i, i += 2) {
          const a = points[j + 1], b = points[i + 1];
          if ((a > y) !== (b > y)) xs.push(Math.round(points[i] + (points[j] - points[i]) * (y - b) / (a - b)));
        }
        xs.sort((a, b) => a - b);
        for (let i = 1; i < xs.length; i += 2) box(c, xs[i - 1], y, xs[i] - xs[i - 1]);
      }
    }
    function disk(c, x, y, r, h = r) {
      for (let i = -h; i <= h; i++) {
        const dx = Math.round(r * Math.sqrt(1 - i * i / (h * h)));
        box(c, x - dx, y + i, dx * 2 + 1);
      }
    }
    function sparkle(x, y, r = 3, c = 7) {
      line(c, x - r, y, x + r, y);
      line(c, x, y - r - 1, x, y + r + 1);
      if (r > 3) box(c, x - 1, y - 1, 3, 3);
      box(12, x, y);
    }
    function stripes(steps) {
      let start = 0;
      for (const [y, c] of steps) {
        box(c, 0, start, 160, y - start);
        start = y;
      }
    }
    function space() {
      stripes([[43,0],[71,1],[95,2],[120,3]]);
      for (let i = 0; i < 100; i++) {
        const x = rand(170), y = 116 - x * 0.41 - rand(28);
        disk(2 + rand(2), x, y, 3 + rand(15), 2 + rand(5));
      }
      for (let i = 0; i < 145; i++) box([2,3,9,11,12][rand(5)], rand(160), rand(120), rand(9) ? 1 : 2);
      // A striped gas giant and its tilted ring.
      disk(3, 24, 28, 25);
      for (let y = -24; y <= 24; y++) {
        const d = Math.round(Math.sqrt(576 - y*y));
        const c = y < -16 ? 7 : y < -12 || y === -7 ? 6 : y < 2 ? 5 : y < 5 || y > 17 ? 3 : 4;
        box(c, 24 - d, 28 + y, 2*d + 1);
        const shadow = Math.round(d * (y + 24) / 41);
        box(y < 0 ? 4 : 2, 25 - d, 28 + y, shadow);
      }
      for (let x = -39; x <= 39; x++) {
        const y = 27 - x * .33 + Math.sqrt(39*39 - x*x) / 4;
        box(1, 24 + x, y, 1, 4);
        box(6, 24 + x, y - 2, 1, 3);
        box(7, 24 + x, y - 2);
        box(4, 24 + x, y + 4);
      }
      disk(8, 148, 95, 16); disk(9, 151, 93, 13); disk(10, 154, 89, 9);
      for (const [x,y] of [[53,6],[75,25],[16,65],[124,90],[152,11],[140,110]]) sparkle(x,y,2,11);
      for (let i = 0; i < 17; i++) {
        let x = rand(115), y = 86 + rand(44);
        line(i%2 ? 4 : 6, x, y, x + 12, y - 13);
      }
      // Shot from the fighter banks off a deflector into the drone.
      line(0, 151, 43, 142, 80, 6);
      line(9, 151, 43, 142, 80, 4);
      line(11, 149, 44, 140, 79, 2);
      for (const [c, w] of [[4,7],[5,5],[7,3],[12,1]]) {
        line(c, 82, 43, 145, 60, w);
        line(c, 145, 60, 112, 22, w);
      }
      for (let i = 0; i < 14; i++) line(i%2 ? 6 : 12, 145,60,134+rand(22),46+rand(26));
      sparkle(145,60,8);
      const shape = (x, y, dx, dy, sign, c, ...p) => {
        let out = [];
        for (let i = 0; i < p.length; i += 2) {
          const a = p[i] * sign, b = p[i+1];
          out.push(Math.round(x + a*dx - b*dy), Math.round(y + a*dy + b*dx));
        }
        poly(c,...out);
      };
      for (const sign of [-1,1]) {
        const drone = (c,...p) => shape(111,23,.97,-.23,sign,c,...p);
        drone(0,-1,-7,10,-8,23,-14,21,-1,12,8,18,13,6,12,0,7);
        drone(4,-1,-5,10,-6,21,-11,19,-2,10,5,6,10,-1,5);
        drone(5,4,-4,20,-10,13,-3,10,1);
        drone(6,10,-5,20,-10,15,-5);
        drone(2,7,4,18,0,13,5,8,7);
      }
      disk(0,111,23,10,9); disk(4,111,22,8,6); disk(6,112,23,6,4); disk(12,113,23,3);
      // Broad swept wings, twin engine plumes and dark glass canopy.
      for (const sign of [-1,1]) {
        const ship = (c,...p) => shape(61,70,.8,.6,sign,c,...p);
        ship(4,5,13,20,12,11,61);
        ship(6,7,16,18,12,11,52);
        ship(12,10,15,16,16,12,36);
        ship(0,-1,-39,5,-25,10,-7,28,7,36,-3,40,24,15,19,13,25,-1,19);
        ship(8,3,-9,30,10,35,2,38,21,15,16,4,12);
        ship(9,6,-6,30,10,34,4,36,16,25,12,14,10);
        ship(11,6,-7,30,10,26,10,10,2);
        ship(12,33,7,35,3,36,14);
        ship(5,30,13,36,15,37,19,31,18);
        ship(0,6,-9,13,-10,19,10,17,23,6,23);
        ship(9,8,-6,12,-8,17,10,15,20,7,20);
        ship(11,10,-6,12,-8,14,8,10,10);
        ship(8,9,13,17,9,15,18,7,18);
        ship(10,8,18,16,17,15,20,8,21);
        ship(sign === 1 ? 10 : 12,-1,-35,4,-23,10,5,7,16,-1,21);
        ship(9,3,-19,9,8,5,14,3,10);
        ship(0,-1,-19,5,-8,6,4,-1,10);
        ship(8,-1,-16,3,-9,4,4,-1,7);
        ship(5,-1,9,6,12,0,20);
      }
      line(10,65,59,59,66,2);line(12,65,59,63,61);
      sparkle(85,40,5,11);
    }
    function race() {
      stripes([[8,1],[17,2],[26,3],[42,4],[57,5],[65,6],[120,0]]);
      for (let i = 0; i < 38; i++) box(rand(2) ? 4 : 3, rand(160),rand(27),2 + rand(19));
      disk(7,88,39,35);
      for (let i = 0; i < 8; i++) box(4,52,27+i*5,72,1+Math.floor(i/3));
      for (let j = 0; j < 2; j++) {
        for (let x = -3; x < 160; ) {
          const y = Math.round(27 + Math.min(x, 160-x)*.38 + rand(16) - rand(8));
          const w = 6 + rand(10);
          const c = j ? 0 : 2;
          box(c,x,y,w,66-y);
          box(j ? 8 : 3,x+w-2,y,2,66-y);
          if (y<41) {
            box(c,x+3,y-5,w-5,5);
            box(c,x+4,y-17,1,14);
            box(5,x+4,y-18,1,2);
          }
          for(let k = y+2; k<64;k+=4)
            for(let a=x+1;a<x+w-2;a+=3) if(rand(3)) box(rand(3)?9:6,a,k,2,1);
          x+=w+1;
        }
      }
      box(9,0,65,160,2);
      for(let i=0;i<17;i++) {
        const x=i*16-50;
        line(i%2?2:3,79,64,2*x,120);
      }
      for(let i = 0;i<8;i++) box(2,0,67+i*i,160,1);
      for(let y=68;y<120;y++) {
        const d=y-66;
        for (const sign of [-1,1]){
          let x = 80 + sign*d*1.25;
          let step = 1 + d * .14;
          for (let s = 0;s<4;s++)
            box((Math.floor(Math.sqrt(d)*2)+s)%2 ? 12:0,x+sign*s*step,y,Math.ceil(step));
          box(4,x - sign*step,y, Math.ceil(step*.65));
        }
      }
      for (let i=0;i<14;i++) box([4,6,10][rand(3)],rand(44)-19,62+rand(37),26+rand(45),1+rand(2));
      disk(0,78,97,64,8);
      // Low sports coupé, viewed just above the front bumper.
      function wheel(x,y,r) {
        disk(0,x,y,r,r+2); disk(8,x,y,r-3,r-1);disk(0,x,y,r-4,r-2);
        disk(9,x,y,r-6,r-3);
        for(let i=0;i<5;i++){
          const a= i*1.257;
          line(11,x,y,x+(r-5)*Math.sin(a),y+(r-3)*Math.cos(a),2);
        }
        disk(0,x,y,2);
      }
      wheel(119,91,10);
      poly(0,19,63,38,59,61,44,93,43,111,60,140,71,143,90,138,98,78,104,19,88);
      poly(4,21,64,39,60,61,46,92,45,108,61,138,72,140,90,79,99,22,85);
      poly(5,21,64,43,59,70,65,79,80,22,71);
      poly(6,22,64,43,59,69,66,68,68,41,62);
      poly(6,40,60,61,45,92,44,109,61,106,62,90,47,63,48,45,61);
      poly(0,45,60,62,48,91,47,106,62,69,66);
      poly(8,50,59,61,50,59,61);
      poly(9,65,50,90,48,102,60,70,63);
      poly(10,65,50,90,48,96,54,75,56);
      poly(12,67,50,89,48,78,51);
      poly(8,76,62,96,55,101,60);
      poly(5,69,66,108,62,138,72,78,79);
      poly(6,69,66,108,62,117,65,74,69);
      poly(4,84,69,110,66,121,70,96,72);
      poly(0,79,79,139,72,140,81,80,89);
      poly(6,80,89,140,81,140,84,80,92);
      poly(0,85,93,137,86,136,92,85,98);
      poly(2,22,75,78,87,78,94,22,82);
      line(6,22,71,76,82,2);line(10,82,100,139,93);
      for(const x of [82,122]) {
        const y=x===82 ? 81:76;
        poly(7,x,y,x+15,y-2,x+16,y+3,x+1,y+5);
        line(12,x+2,y+2,x+14,y,3);
      }
      for(let i = 0;i<3;i++)line(8,100,81+i*2,119,79+i*2);
      box(7,20,69,4,4);
      wheel(35,83,9);wheel(64,91,13);
      line(0,27,60,27,53,3);line(0,16,53,40,56,4);line(6,16,51,40,54);
      line(0,65,67,69,68,4);box(4,60,64,8,4);
      sparkle(91,81,7,7);sparkle(133,77,4,7);sparkle(50,19,3);
    }
    function jungle() {
      stripes([[10,1],[23,2],[50,8],[95,9],[120,0]]);
      disk(10,80,52,41);disk(11,80,52,33);
      for(let x=4;x<160;x+=14){
        const y=rand(22)+8;
        box(8,x,y,6,74);
        for(let j=0;j<8;j++)disk(8,x+rand(14)-6,y+rand(15),9,7);
      }
      disk(10,80,50,35); disk(11,80,54,26);
      for (let i=0;i<15;i++){
        const a=i*.419;
        poly(7,80,52,Math.round(80+Math.sin(a)*38),Math.round(52+Math.cos(a)*38),
          Math.round(80+Math.sin(a+.08)*38),Math.round(52+Math.cos(a+.08)*38));
      }
      // Stairs and ancient masonry.
      box(1,0,81,160,39);
      for(let i=0;i<8;i++) {
        let w=15+i*4;
        box(2,80-w,81+i*5,w*2,5);
        box(9,80-w,81+i*5,w*2,2);
        box(10,80-w+rand(7),81+i*5,w,1);
      }
      for(const side of [-1,1]) {
        const x=80+side*54;
        for(let i=0;i<7;i++){
          box(0,x-13,9+14*i,26,15);
          box(2,x-11,10+14*i,22,12);
          box(8,x-9,10+14*i,17,12);
          box(9,x+side*-8,10+14*i,3,11);
          box(1,x-4,13+14*i,8,5);
        }
        for(let i=0;i<3;i++){
          box(0,x-17-i*4,23-i*7,34+i*8,8);
          box(2,x-16-i*4,23-i*7,32+i*8,5);
          box(9,x-16-i*4,23-i*7,32+i*8,2);
        }
        for(let i=0;i<6;i++) {
          let a=80+side*(31+i*6);
          box(0,a-10,80+i*7,20,9);box(8,a-9,80+i*7,18,5);
          box(10,a-9,80+i*7,18,2);
        }
      }
      box(0,0,0,160,10);box(2,0,7,160,6);
      for(let x=0;x<160;x+=13){
        box(0,x,1,14,9);box(8,x,1,12,6);box(10,x+1,6,10,1);
        const h=7+rand(19);
        box(0,x,0,1,h);
        for(let y=4;y<h;y+=3) {
          const side=rand(2)?-1:1;
          line(1,x,y,x+side*4,y+3,3);line(9,x,y,x+side*3,y+2);
        }
      }
      function leaf(x,y,sign,scale){
        poly(0,x,y,x+sign*5,y-scale,x+sign*19,y-scale-4,x+sign*11,y-7,x+sign*14,y-2);
        line(8,x,y,x+sign*15,y-scale,2);
        line(9,x,y,x+sign*8,y-scale/2);
      }
      for(let y=20;y<=120;y+=7) {
        leaf(rand(7)-3,y,1,7+rand(11));leaf(160-rand(7),y,-1,7+rand(11));
      }
      for(let x=0;x<=55;x+=7) {
        leaf(x,121,1,rand(20)+5);leaf(160-x,121,-1,rand(20)+5);
      }
      // Each gem has a bright bevel and a deep, asymmetric facet.
      function gem(x,y,s,a,b,c,d){
        function face(color,...coords){
          poly(color,...coords.map((n,i)=>Math.round(n*s/20)+(i%2?y:x)));
        }
        face(0,-23,-8,-12,-21,12,-21,23,-8,22,0,0,25,-22,0);
        face(c,-21,-8,-11,-19,11,-19,21,-8,20,-1,0,22,-20,-1);
        face(d,-20,-7,-10,-18,0,-18,-9,-6);
        face(b,-9,-6,0,-18,9,-6);
        face(d,0,-18,10,-18,9,-6);
        face(a,10,-18,20,-7,9,-6);
        face(d,-20,-6,9,-6,20,-7,20,-4,-20,-3);
        face(b,-20,-3,-9,-3,0,21);
        face(a,9,-4,20,-4,0,21);
        face(c,-9,-3,9,-4,0,19);
        face(b,9,-4,0,19,0,1);
        face(12,-9,-3,0,-3,-6,0);
        sparkle(x-Math.round(s/2),y-Math.round(s*.87),Math.round(s*.25),12);
      }
      for (const [x,y] of [[43,81],[116,82],[80,89]]) {
        box(0,x-13,y,26,9);box(5,x-12,y,24,4);box(7,x-11,y,22,1);
      }
      gem(41,61,14,3,4,5,7);gem(119,61,14,4,5,6,7);
      gem(80,45,27,8,9,10,11);
      for (const [x,y] of [[19,44],[56,77],[103,35],[84,81],[137,79],[62,32]])sparkle(x,y,3);
    }
    if (genre === 'puzzle') jungle();
    else if (genre === 'racer') race();
    else space();
    const png = canvas.toDataURL('image/png');
    covers.set(key,png);
    return png;
  };
})();
