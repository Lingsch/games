// The engine: two games, one run layer, one profile. See CONTRACT.md.
import { SLAP } from './slap/game.js';
import { LIE } from './lie/game.js';
import { Run, GAME_LIST } from './run.js';
import { Profile } from './profile.js';

GAME_LIST.slap = SLAP;
GAME_LIST.lie = LIE;

export const GAMES = GAME_LIST;
export { SLAP, LIE, Run, Profile };
export { cardName, cardShort, chipsOf, isCourt, isHigh } from './cards.js';
