import {end} from './engine.js?v=140';
import {typeOf} from './mix.js';

// Enamel, lamp glass, bright metal and shadow. Four production runs of each
// machine, with the first specimen in the original colors.
const paints={
 reels:     'a72527 ffbf39 ffe8a0 2d0713',
 pachinko:  '098374 79ffcf f1c469 032831',
 pusher:    '633399 e0abff eeb953 200c35',
 wheel:     '981448 ff537b e0b4ff 2f0735',
 spinner:   '0a5069 74e9ff ebbe68 071624',
 craps:     'c83217 ff962b fff2bf 38080c',
 loteria:   '007983 ffc53e ffd57c 072533',
 football:  '1e4695 a6dcff ffc561 061934',
 video:     '8424ac ff48e3 52f6ff 10072e',
 claw:      '0088a4 79fffe ffadc7 0d214c',
 pachislot: 'c52227 ffcc47 ffe0a0 2b0809',
 fruit:     'd72d47 99ffd6 fff0bd 551525',
 hold:      '592592 ffd85d fff0bc 260942',
 roulette:  '076a4e 93ffc7 eec268 031d18',
 ladder:    'bf440f ffc44c fff7b3 440902',
 pinball:   '163b9e 5dd4ff c9f4ff 0b153a'
};
const palettes=Object.keys(paints),look=[];
function color(hex,shift){
 const n=parseInt(hex,16),r=n>>16,g=n>>8&255,b=n&255;
 if(!shift)return '#'+hex;
 const c=[r,g,b],f=shift/120,step=Math.floor(f),mix=f-step;
 return '#'+c.map((_,i)=>Math.round(c[(i+3-step)%3]*(1-mix)+c[(i+2-step)%3]*mix).toString(16).padStart(2,'0')).join('')
}
const seen={};
for(let id=1;id<=666;id++){
 const type=typeOf(id),n=seen[type]||0;
 seen[type]=n+1;
 const style=id===666?3:n%4;
 const shift=id===666?346:n?(n*137+Math.floor(id/18)*31)%360:0;
 const [body,light,trim,dark]=paints[type].split(' ').map((v,i)=>color(v,i===2?shift*.23:shift));
 const boss=end.indexOf(id);
 const crest=boss>0?15+boss+(boss>15?1:0):
    type==='reels'&&n?[0,31,47][n%3]:palettes.indexOf(type);
 look[id]={type,body,light,trim,dark,style,crest,id,boss:boss>0}
}
export const livery=id=>look[id]||look[1];
