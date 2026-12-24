// How rivals slap. The people themselves are in src/content; this turns their numbers into behavior.
import { RIVALS as PEOPLE } from '../../content/shared.js';
import { BOSSES } from '../../content/slap.js';

const byId = list => Object.fromEntries(list.map(x => [x.id, x]));
export const RIVALS = byId(PEOPLE);

// Gatekeepers: speed below 1 is faster, like the regulars
const KEEPERS = {
  sobek:     { speed: 0.95, loves: ['double'], slow: ['ten'], sloppy: 0.02, fake: 0.03, sure: ['double'], tell: 'stiff' },
  bastet:    { speed: 0.95, loves: ['sandwich'], slow: [], sloppy: 0.02, fake: 0.08, tell: 'eyes' },
  khepri:    { speed: 1.0, loves: ['topbottom'], slow: [], sloppy: 0.02, fake: 0.03, tell: 'rush' },
  taweret:   { speed: 1.0, loves: ['marriage'], slow: [], sloppy: 0.02, fake: 0.12, tell: 'tap' },
  serket:    { speed: 0.92, loves: ['sixnine', 'ten'], slow: [], sloppy: 0.02, fake: 0.06, tell: 'touch' },
  wepwawet:  { speed: 0.95, loves: ['run', 'climb', 'fall'], slow: [], sloppy: 0.02, fake: 0.04, tell: 'pause' },
  babi:      { speed: 0.68, loves: [], slow: [], sloppy: 0.24, fake: 0, tell: 'rush' },
  heket:     { speed: 0.92, loves: ['double'], slow: [], sloppy: 0.03, fake: 0.06, tell: 'stiff' },
  khnum:     { speed: 0.94, loves: ['ten'], slow: ['marriage'], sloppy: 0.01, fake: 0.04, tell: 'touch' },
  nephthys:  { speed: 0.92, loves: ['mirror', 'sandwich', 'double'], slow: [], sloppy: 0.01, fake: 0.06, tell: 'smile' },
  sekhmet:   { speed: 1.02, loves: ['double'], slow: [], sloppy: 0.03, fake: 0.04, tell: 'stiff' },
  set:       { speed: 0.88, loves: ['topbottom'], slow: [], sloppy: 0.03, fake: 0.12, tell: 'smile' },
  medjed:    { speed: 0.88, loves: ['ten', 'topbottom'], slow: [], sloppy: 0.01, fake: 0.08, tell: 'eyes' },
  geb:       { speed: 0.96, loves: ['marriage', 'sandwich'], slow: [], sloppy: 0.02, fake: 0.04, tell: 'pause' },
  apep:      { speed: 0.88, loves: ['topbottom', 'mirror'], slow: [], sloppy: 0.01, fake: 0.08, tell: 'stiff' },
  ammit:     { speed: 0.88, loves: ['sandwich', 'double'], slow: [], sloppy: 0.02, fake: 0.08, tell: 'tap' },
  osiris_boss: { speed: 0.88, loves: ['run', 'ten', 'climb', 'fall'], slow: [], sloppy: 0.01, fake: 0.06, tell: 'pause' },
};
export const GATEKEEPERS = byId(BOSSES);

const PLAIN = { speed: 1, loves: [], slow: [], sloppy: 0.03, fake: 0.04 };

// Everything the table needs to know about how somebody plays
export function styleOf(id) {
  const boss = KEEPERS[id], person = RIVALS[id];
  const raw = boss || (person && person.slap) || PLAIN;
  return {
    id, boss: !!boss,
    name: boss ? GATEKEEPERS[id].name : person ? person.name : 'Rival',
    tell: boss ? boss.tell : person ? person.tell : 'eyes',
    speed: raw.speed,
    spread: raw.sloppy > 0.08 ? 0.28 : raw.sloppy < 0.015 ? 0.15 : 0.21,   // careful people are also even
    loves: new Set(raw.loves), slow: new Set(raw.slow), sure: new Set(raw.sure || []),
    slip: 0.007 + raw.sloppy * 0.55, // wrong slaps, per card nobody can slap
    fake: raw.fake * 0.75,           // bluffs, per card nobody can slap
    lapse: raw.lapse || 0,           // how often they are just not looking
    patient: raw.patient || 0,       // cards they like to see on the pile first
    nerve: Math.min(0.65, 0.16 + raw.sloppy * 3.2),      // how easily your fakes catch them
  };
}
