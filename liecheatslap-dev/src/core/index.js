// Three games share run, shop and record keeping.
import { CHEAT } from './cheat/game.js';
import { SLAP } from './slap/game.js';
import { LIE } from './lie/game.js';
import { Run, GAME_LIST } from './run.js';
import { Profile } from './profile.js';

GAME_LIST.slap = SLAP;
GAME_LIST.lie = LIE;
GAME_LIST.cheat = CHEAT;

export const GAMES = GAME_LIST;
export { SLAP, LIE, CHEAT, Run, Profile };
export { cardName, cardShort, chipsOf, isCourt, isHigh } from './cards.js';
