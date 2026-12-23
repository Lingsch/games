import { R, beast } from './recipes.js';
for (const n of ['wolf','dog','fox','cat','boar','deer','stag','sheep','bear','jaguar','ape','rat','chicken','crow','wasp','sapling','treant','hydra','hydrahead','spider','scorpion','crab','magma','spirit']) R[n] = async () => ({ m: await beast(n), o: {}, tris: [2600] });
for (const z of ['frost','storm','isles','plains','sands','canyon','jungle','river','fen','peaks','fire','sky','elder','dead','machine','under','shire','empire','giant','bright','market','dream','godbones','hive']) for (const w of 'abm') R[z + '_' + w] = async () => ({ m: await beast('fz_' + z + '_' + w), o: {}, tris: [2600] });
window.allNames = Object.keys(R);
