// three.js 0.160 from the shared vendor folder. Since Build 13 colours are used as written (no colour management), as in Wayfarer:
// what the shader works out is what the screen shows.
import { ColorManagement } from '../../vendor/three.module.min.js';
ColorManagement.enabled = false;
export * from '../../vendor/three.module.min.js';
