// Every age's models, in one place.
import * as caves from './caves-art.js'; import * as sumerArt from './sumer-art.js'; import * as sumerView from './sumer-view.js';
export const ART = { caves, sumer: { ...sumerArt, ...sumerView } };
