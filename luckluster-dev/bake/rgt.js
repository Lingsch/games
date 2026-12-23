import { R, beast } from './kit.js';
const L = []; for (const z of ['jungle','river','isles','shire','plains','hive','elder','dream','fire','godbones','machine','dead','storm','peaks']) for (const k of ['a','b','m']) L.push('fz_' + z + '_' + k);
for (const k of [...L, 'boar', 'ape', 'crab', 'scorpion', 'treant', 'deer', 'fox', 'cow', 'jaguar', 'greymane', 'bristle', 'magma']) R['t_' + k] = async () => ({ m: await beast(k), tris: [2600] });
