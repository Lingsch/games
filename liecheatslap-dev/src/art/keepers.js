// Painted on the transparent space above each counter. Coordinates are for a
// 162 by 110 plate with the lower edge resting on the shop's own counter.
import { Brush, canvas } from './kit.js';

const ink='#251923', ivory='#fff1cb', cream='#fff9e8', honey='#f3b74e', glint='#ffe291',
  brass='#b5632d', shade='#925234', scarlet='#e3422d', wine='#9c2930', teal='#229888', navy='#243551';

function gleam(a,x,y,s=1) {
  a.at(x,y,s,0,b=>b.p('M0 -7 Q.8 -1 5 0 Q1 1 0 7 Q-1 1 -5 0 Q-.8 -1 0 -7',glint,0));
}
function rim(a,x,y,shape) {
  const c=a.c, light=c.createRadialGradient(x,y,0,x,y,69);
  light.addColorStop(0,'#ffc76177'); light.addColorStop(.68,'#ffc76122'); light.addColorStop(1,'#ffc76100');
  a.o(x,y,69,light,0);
  a.at(0,0,1,0,b=>{
    b.c.globalAlpha=.56;
    b.arc(x,y,45,201,250,.5,glint).arc(x,y,45,309,351,.5,glint);
    for(let i=0;i<19;i++){
      const angle=172+i*11;
      b.at(x,y,1,angle,t=>t.l('47,0 '+(i%2 ? 54 : 50)+',0',.7,honey));
    }
  });
  a.p(shape,'#ffce69',2.8,'#f4b144');
}

function apple(a,x,y,red) {
  a.at(x,y,1,0,b=>{
    b.p('M0 -6 C-10 -12 -12 -1 -6 5 Q-4 8 0 6 Q6 9 8 1 C11 -7 5 -10 0 -6Z',red,.9);
    b.p('M0 -5 Q0 -11 3 -12',null,.8).p('M0 -8 Q-7 -8 -8 -14 Q-1 -15 0 -8Z','#a7c74c',.6);
    b.e(-4,-3,1.2,2.4,ivory,0,null,28);
  });
}

function hen(a) {
  const silhouette='M39 116 Q37 80 59 69 L54 57 Q49 38 65 29 C55 15 64 8 72 19 C74 3 91 4 90 20 C101 13 108 21 98 33 Q112 49 101 69 Q128 77 125 117Z';
  rim(a,80,60,silhouette);
  gleam(a,43,26,.8); gleam(a,128,38,.65);
  // Smock, broad shoulders and woven apron.
  a.p('M39 117 Q36 80 60 67 L97 66 Q128 72 125 117Z','#f2c578');
  a.p('M41 105 Q38 85 59 74 L56 92Z',cream,0);
  a.p('M56 115 L61 68 L68 72 L69 88 L95 88 L96 72 L103 73 L109 115Z','#247662');
  for(let i=0;i<4;i++) a.r(62+i*12,89,5,25,'#4da279',0);
  a.r(61,94,44,6,'#b1de9a66',0);
  for(const x of [65,99]) a.o(x,90,2.4,honey,.7);
  a.p('M77 102 H90 Q90 111 84 113 Q77 110 77 102Z','#124d46',.7);
  a.l('80,104 87,104',.7,'#fff1cb');
  // Comb, face and feathers.
  a.p('M66 32 C54 17 63 9 72 19 C74 3 91 4 90 20 C102 12 108 22 96 34Z',scarlet);
  a.p('M77 17 Q79 9 85 12',null,1,'#ff9270');
  a.p('M54 56 C47 13 109 14 106 53 Q105 64 114 71 Q109 76 101 73 Q104 82 91 78 Q84 90 74 79 Q58 86 60 76 Q51 79 49 71 Q56 68 54 56Z',ivory);
  a.p('M54 54 C47 17 98 17 103 44 C97 34 94 36 90 40 Q83 34 76 39 C64 35 63 46 54 54Z',cream,0);
  a.p('M100 44 Q104 64 109 70 L100 68 Q98 77 91 74 Q84 83 80 80 Q88 72 90 62Z','#edc589',0);
  a.p('M57 42 Q60 37 65 38 M81 34 Q87 32 90 37',null,1.3);
  a.e(59,59,4.3,2.8,'#fd9a77',0).e(93,58,5.6,3.4,'#fd9a77',0);
  // Tiny pince-nez, raised to meet the visitor.
  a.l('51,47 55,48',1.5).l('91,47 102,43',1.6);
  a.p('M71 49 Q74 46 76 49',null,1.5);
  for(const [x,y] of [[63,50],[84,49]]){
    a.o(x,y,9,'#fffae9',1.4).o(x,y,7.5,null,.7,honey);
    a.e(x-1,y-.5,3.2,4.6,ink,0).o(x-1.5,y-2.3,1.15,cream,0);
    a.l((x+3)+','+(y-5)+' '+(x+5)+','+(y-2),.95,'#a9d0d3');
  }
  a.p('M72 59 C61 72 72 79 76 69 Q88 75 82 60Z',scarlet,.95);
  a.p('M64 58 Q72 51 82 58 Q78 69 69 66Z','#ec8d29',.95);
  a.p('M62 60 Q70 50 81 58 Q76 62 62 60Z',honey,.95);
  a.p('M69 57 L74 56',null,.7,glint);
  // Gavel in the wing.
  a.at(128,58,1,27,b=>{
    b.r(-3,0,6,48,'#b66b36',1,ink,2).l('-1,5 -1,42',.65,honey);
    b.r(-14,-7,28,14,'#a05c35',1,ink,3).r(-10,-6,19,3,'#edaa55',0);
    b.r(-5,-7,10,14,honey,.85).r(-3,-5,6,3,glint,0);
    for(const x of [-16,11]) b.r(x,-9,6,18,'#c6753b',1,ink,1.8).r(x+1.3,-7,3,4,glint,0);
  });
  a.p('M99 112 Q95 100 109 88 Q103 83 109 79 Q109 73 117 75 Q128 78 125 86 L118 94 Q119 109 105 116Z',ivory);
  a.p('M109 79 Q114 79 116 83 M109 87 Q112 85 116 89 M118 94 Q114 96 110 95',null,.75);
  a.p('M105 109 Q112 106 114 99',null,1.8,'#d39957');
  // Bent willow basket overflowing with fruit.
  a.p('M19 99 C13 65 53 61 55 97',null,3.5).p('M19 99 C13 65 53 61 55 97',null,1.6,honey);
  apple(a,35,85,wine); apple(a,22,93,scarlet); apple(a,50,90,'#99ae3e'); apple(a,37,95,'#fa6444');
  a.p('M15 98 H60 L55 115 H20Z','#c78338');
  for(const x of [25,37,49]) a.l(x+',100 '+x+',112',1.5,shade);
  a.l('18,107 56,107',1,glint).r(13,96,49,6,honey,1,ink,3).l('17,98 56,98',.6,glint);
}

function lantern(a) {
  const c=a.c, flame=c.createRadialGradient(28,85,1,28,85,29);
  flame.addColorStop(0,'#ff992fcd'); flame.addColorStop(1,'#ffaf2900');
  a.o(28,85,29,flame,0);
  a.p('M16 83 Q14 53 28 53 Q42 53 40 83',null,2.6);
  a.p('M16 83 Q14 53 28 53 Q42 53 40 83',null,.95,honey);
  a.p('M16 109 L19 99 Q11 94 17 72 H39 Q45 94 37 100 L41 110Z','#9e4740');
  a.p('M20 72 H36 Q42 89 35 101 H21 Q14 93 20 72Z','#ffc042');
  a.p('M29 77 Q36 89 33 94 Q29 99 24 95 Q20 92 23 84 L25 87Z',cream,0);
  a.p('M18 75 L37 99 M38 75 L19 99',null,.65,shade);
  a.r(24,63,8,6,brass,.85,ink,1.5).p('M15 74 Q21 70 21 66 H35 Q36 69 41 74Z','#9e4740');
  a.l('19,72 36,72',.95,honey).r(17,99,22,5,honey,1,ink,2);
  a.p('M13 114 L16 104 H40 L43 114Z',navy).o(28,107,2,honey,.6);
}

function coyote(a) {
  rim(a,82,62,'M43 116 Q41 88 64 77 L53 68 L55 56 L58 36 L73 26 L100 29 L111 55 L112 67 L105 77 Q128 89 127 116Z');
  gleam(a,32,39,.8); gleam(a,134,51,.67);
  // Sunday waistcoat with a bolo.
  a.p('M39 117 Q43 80 65 74 H101 Q123 79 130 117Z',wine);
  a.p('M42 108 Q46 87 58 84 L51 106 M124 102 L103 78 Q119 81 124 102',scarlet,0);
  a.p('M64 76 L84 115 L103 78Z',ivory);
  a.p('M61 76 L52 89 L64 87 L59 95 L82 113Z M103 77 L114 87 L103 87 L109 96 L85 114Z',navy,.95);
  a.p('M57 86 L60 81 M104 82 L109 85',null,.9,honey);
  a.p('M83 92 L79 110 M84 91 L89 110',null,1.5);
  a.p('M82 84 L90 92 L83 101 L75 94Z',honey).p('M82 88 L86 92 L83 97 L79 93Z','#35b9af',.65);
  // Tall ears peeking out from behind the hat.
  a.p('M57 56 Q35 41 38 19 Q52 21 65 40 M95 40 Q109 21 127 17 Q123 43 108 56Z','#d98a49');
  a.p('M45 27 L56 38 L48 38Z M112 38 L122 25 L118 42Z','#943f37',.7);
  // Face and side whiskers above the cravat.
  a.p('M56 36 Q76 17 107 34 L111 55 L121 62 L112 64 L117 71 L105 72 L107 77 Q92 77 83 90 L79 84 L74 87 Q70 80 58 77 L61 74 L49 70 L56 66 L48 62 L54 56Z','#d78241');
  a.p('M54 43 Q72 56 71 66 L78 68 Q90 46 109 48 L107 37 L62 33Z','#a54e31',0);
  a.p('M54 63 L62 60 L71 70 L81 65 Q94 56 112 62 L105 64 L112 68 L102 68 L102 73 Q89 74 83 86 L78 80 L75 83 L65 74 L67 71 L56 69 L62 66Z',ivory,0);
  // Two knowing eyes below the brim.
  a.p('M56 51 Q62 50 70 54 Q62 64 56 51Z M82 53 Q91 47 101 49 Q94 60 82 53Z',cream,.88);
  a.e(62,54,2.55,2.9,ink,0).e(90,52,2.9,3.35,ink,0).o(61,53,.78,cream,0).o(89,51,.8,cream,0);
  a.p('M56 46 L68 50 M83 48 Q91 42 97 44',null,1.6);
  a.p('M69 53 L57 65 Q56 71 66 73 Q72 82 88 68 Q92 64 97 66',ivory,.9);
  a.p('M64 67 Q65 76 84 68 M93 69 L96 72',null,.85);
  a.p('M55 63 Q56 58 70 62 Q71 67 65 70 Q58 70 55 63Z',ink,.7).l('59,63 64,63',.9,'#9e8080');
  for(const x of [74,79,84])a.o(x,x===79?63:65,.85,shade,0);
  // Slouch hat, double-creased, with a beaded band.
  a.at(82,32,1,-5,b=>{
    const crown='M-27 2 L-21 -16 Q-19 -24 -8 -21 L0 -19 Q22 -28 24 -13 L29 4Z';
    b.p(crown,null,2.75,honey).p(crown,'#303550');
    b.p('M-24 -5 Q-21 -24 -12 -20 L-5 -18 Q-15 -18 -17 -5Z','#64516a',0);
    b.p('M1 -15 L9 -17 Q17 -19 17 -15',null,1.1,'#16182d');
    b.p('M-24 -8 Q-3 -2 26 -9 L29 2 H-27Z','#bc3726');
    b.l('-20,-5 0,-3 25,-6',.7,'#ff9341');
    b.p('M-41 -3 C-36 7 -23 -4 -9 0 Q17 6 40 -6 Q49 -7 38 4 Q31 11 15 10 Q-20 6 -30 10 Q-40 11 -44 1 Q-45 -4 -41 -3Z',navy,1.2);
    b.p('M-42 0 Q-41 7 -29 5 Q-22 4 -11 5 M12 5 Q34 3 42 -4',null,.9,honey);
    b.o(15,-3,5,honey,.85).o(15,-3,2.4,teal,.65);
    b.o(5,-2,1.4,honey,.45).o(24,-4,1.4,honey,.45);
  });
  lantern(a);
  // Several well-used silver dollars, one leaning against the pile.
  for(let i=0;i<5;i++)a.r(118+i%2,105-i*4,23,6,'#a09b9b',.8,ink,2.5).l('121,'+(107-4*i)+' 126,'+(107-4*i),.8,cream);
  a.e(130,90,11,2.5,ivory,.7).o(116,102,10.6,'#b9cbd2',1.1).o(116,102,7.9,null,.72,navy);
  a.p('M116 96 L118 100 L122 100 L119 103 L120 107 L116 105 L112 107 L113 103 L110 100 L114 100Z',navy,0);
  gleam(a,139,86,.7);
}

function ibis(a) {
  const blue='#264a95', aqua='#46c8ba', blueblack='#202234';
  rim(a,82,57,'M42 116 Q42 91 66 77 L69 63 Q46 49 65 29 L73 24 L85 12 L98 25 Q112 29 112 49 L112 71 L119 83 Q130 94 130 116Z');
  gleam(a,31,45,.8); gleam(a,120,26,.7);
  // Linen robe, folded lapis headdress.
  a.p('M42 115 Q44 88 67 75 L100 75 Q131 88 130 115Z',ivory);
  a.p('M49 109 Q53 96 61 92 L55 108 M101 81 Q120 94 115 112 L122 112 Q126 96 101 81',honey,0);
  a.p('M82 26 Q108 17 114 41 Q115 66 122 78 L108 88 L96 81 L88 39Z',blue);
  a.p('M105 38 Q114 56 111 69 L116 81 M99 41 Q105 55 104 74 L109 85',null,1.65,honey);
  // Sweeping neck and black face.
  a.p('M62 77 Q78 65 63 55 L75 35 L102 42 Q90 65 106 78 Q86 108 62 77Z',ivory);
  a.p('M71 66 Q83 65 89 55 Q85 73 99 81 L104 78 Q94 66 99 51 L73 57Z','#d1ae72',0);
  a.p('M57 42 Q62 19 88 27 L103 40 Q102 64 74 65 Q55 63 57 42Z',blueblack);
  // Broad beaded collar with a scarab clasp.
  a.p('M58 79 L67 73 Q81 92 102 71 L113 80 Q88 131 53 85Z',honey,1.15);
  a.p('M60 81 Q81 111 108 78',null,4.3,ink).p('M60 81 Q81 111 108 78',null,2.7,aqua);
  a.p('M59 88 Q85 118 109 83',null,1.8,blue);
  for(let i=0;i<7;i++)a.at(83,70,1,42-i*14,b=>b.l('0,25 0,32',.74,ink));
  a.e(85,96,6.8,8,honey,1).e(85,96,4.6,5.6,teal,.78).l('85,96 85,101',.65);
  a.p('M81 94 H89',null,.65);
  // Long hooked bill. Eye and painted kohl point to the counter.
  a.p('M67 43 Q29 41 20 79 Q35 57 72 57Z',blueblack,1.2);
  a.p('M24 71 Q34 47 60 47',null,.95,'#7394af');
  a.p('M31 64 Q49 50 66 54',null,.72,'#070f1a');
  a.p('M65 46 Q75 33 88 42 L97 39 L85 50 Q72 55 65 46Z',honey,.6);
  a.p('M67 46 Q74 37 86 43 Q76 55 67 46Z',cream,.8);
  a.o(74,44.5,4,ink,0).o(73,43,1.25,cream,0);
  a.p('M67 51 Q79 60 92 48',null,1.15,aqua);
  a.o(99,55,5,honey,.9).o(99,55,2.3,scarlet,.6).p('M99 59 L95 69 L100 74 L104 69Z',aqua,.85);
  // Sun disk and a winged diadem.
  a.o(81,21,13.4,honey).o(81,21,10,scarlet,.8).p('M74 19 Q75 14 81 14',null,1.15,glint);
  a.p('M56 35 Q81 16 108 30 L105 42 Q83 31 57 43Z',honey);
  a.p('M59 36 Q82 21 106 32',null,1.5,blue).p('M60 40 Q81 28 104 37',null,.75,brass);
  a.p('M75 29 L83 21 L92 30 L84 38Z',honey,.8).p('M79 29 L83 25 L88 30 L84 34Z',aqua,.65);
  // Reed pen in its vessel, with a feather to brush loose pigment away.
  a.p('M130 93 Q101 53 146 26 Q149 41 144 49 L138 53 L145 52 Q141 73 131 75Z',aqua,1.08);
  a.p('M122 66 Q119 50 142 31 L134 47 L126 53 L132 52Z','#a6eeee',0);
  a.p('M130 61 L139 57 M128 68 L136 64',null,.72,'#197974');
  a.p('M127 90 Q128 56 143 35',null,1.38);
  a.l('127,86 119,54',2.65).l('127,86 119,54',1,honey);
  a.p('M115 83 H140 Q142 87 136 90 L143 100 L138 114 H116 L110 102 L119 90 Q113 87 115 83Z',blue);
  a.r(114,83,27,5,honey,.9,ink,2.4).p('M115 97 Q128 102 139 97',null,2,honey);
  a.p('M110 102 Q126 110 143 102',null,1.95,aqua);
  // Burning incense.
  a.p('M18 72 C6 64 25 63 14 53 M32 81 C36 72 50 76 42 64',null,1,'#fef1bc9c');
  a.p('M22 114 Q36 103 28 95 H42 Q34 103 48 114Z',honey);
  a.p('M16 87 Q18 98 35 99 Q51 98 54 87Z',brass);
  a.p('M16 87 H54 M22 93 Q35 97 47 93',null,1.9,glint);
  for (let i=0;i<4;i++)a.o(23+i*8,i%2?84:85,4,i%2?scarlet:wine,.85);
  a.r(15,86,39,4,honey,1,ink,2);
  gleam(a,42,76,.52);
}

export function keeperScene(game,width,height,dpr=2) {
  const c=canvas(width*dpr,height*dpr), ctx=c.getContext('2d');
  c.style.width=width+'px';
  c.style.height=height+'px';
  c.setAttribute('aria-hidden','true');
  const scale=Math.min(c.width/162,c.height/110);
  ctx.translate((c.width-162*scale)/2,c.height-110*scale);
  ctx.scale(scale,scale);
  const a=new Brush(ctx,1.8);
  a.ink=ink;
  (game==='lie'?hen:game==='cheat'?coyote:ibis)(a);
  return c;
}
