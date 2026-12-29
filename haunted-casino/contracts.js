import {typeOf} from './mix.js';

// Ordinary cash, a tell that opens the puzzle, and a miss are mutually
// exclusive. The free game and progressive pot are separate draws.
const cards={
 //                            tell %, cash %, pays, hit, miss, what gave the house away
 pachinko: [16, 10, 2, 'Skull gate', 'Ball drained', 'A pin slips out'],
 pusher:   [18, 17, 1.5, 'Tray cleared', 'Tray held', 'A hand in the tray'],
 wheel:    [14,  8, 2.25, 'Prize wedge', 'Skull wedge', 'The wheel jumps'],
 spinner:  [18, 11, 2, 'On the hour', 'Out of time', 'The hand skips'],
 craps:    [17,  8, 2.25, 'Point made', 'Seven out', 'The dice twitch'],
 loteria:  [16, 10, 2, '¡Lotería!', 'No cover', 'A second stamp'],
 football: [20,  7, 2.25, 'Touchdown', 'Inches short', 'The line moves'],
 video:    [16,  8, 2.25, 'Five in line', 'No line', 'Last reel slips'],
 claw:     [18,  9, 2, 'Prize caught', 'Prize dropped', 'The claw unlocks'],
 pachislot:[14, 13, 1.75, 'Three in line', 'No match', 'The brake sticks'],
 fruit:    [18, 12, 1.75, 'Three fruit', 'Nudge missed', 'The drum kicks'],
 hold:     [16,  7, 2.25, 'Full board', 'One coin short', 'A coin vanishes'],
 roulette: [14,  5, 2.25, 'Straight up', 'Missed pocket', 'The ball jumps'],
 ladder:   [20, 17, 1.5, 'Banked', 'Back to zero', 'The rung gives'],
 pinball:  [18, 10, 2, 'Ramp hit', 'Ball drained', 'Gate slams shut'],
 reels:    [21, 20, 1, 'Split pair', 'No match', 'Last reel slips']
};
export const aimPoints=8;
export function terms(id,aimed=false){
 const type=typeOf(id);
 const [chance,hit,multiplier,win,loss,tell]=cards[type];
 const rig=id===666?100:chance+(aimed&&type!=='reels'?aimPoints:0);
 return {type,rig,hit:id===666?0:hit,multiplier,win,loss,tell}
}
