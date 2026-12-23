import { ST } from './still.js'; import * as PR from '/games/wayfarer/js/props.js'; import * as PP from '/games/wayfarer/js/propart.js';
for (const f of ['forts', 'vale', 'south', 'east', 'west', 'fall', 'coast', 'far', 'wild', 'deep', 'props']) await PR.loadProps(f);
window.propNames = PR.propNames ? PR.propNames() : null; window.PRk = Object.keys(PR);
