// Three games share run, shop and record keeping.
import { themeCast } from "./cast.js";
import { CHEAT } from './cheat/game.js';
import { SLAP } from './slap/game.js';
import { LIE } from './lie/game.js';
import { Run, GAME_LIST } from './run.js';
import { Profile } from './profile.js';

GAME_LIST.slap = themeCast(SLAP);
GAME_LIST.lie = themeCast(LIE);
GAME_LIST.cheat = themeCast(CHEAT);

export const GAMES = GAME_LIST;
export { SLAP, LIE, CHEAT, Run, Profile };
export { cardName, cardShort, chipsOf, isCourt, isHigh } from './cards.js';
