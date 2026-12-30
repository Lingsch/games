// The opening boat trip, photograph and bell are shared with t473.
import assert from 'node:assert/strict';
export async function explore({S,X,Q,talk,walk,step,spot,witness,checkpoint}){
 assert.equal(X.playerLand(),'south');
 talk('kaya','I came down the river','Thank you, Warden.');
 step();
 assert.deepEqual([Q.st('south1'),Q.st('south2'),S.track],[100,100,'south3']);
 checkpoint('Kaya at the Landing');
 for(const place of ['stockade','itzala','moontemple','throne'])walk(spot(place),12);
 witness('aldous');
}
