// Player settings: camera and touch, interface and text size, graphics quality. Kept on this device.
import * as R from './render.js';
import { G } from '../look/core.js';
const KEY = 'stars-settings';
export const SET = { camSpeed: 1, joySize: 1, tapSens: 1, ui: 1, text: 1, gfx: 'auto', loot: 'roll', helm: 'on' };
try { Object.assign(SET, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
export const OPTS = {
  loot: ['Gear from bodies you open', [['Need or greed', 'roll'], ['I hand it out', 'master']]],
  camSpeed: ['Camera speed', [['Slow', .6], ['Normal', 1], ['Fast', 1.5], ['Very fast', 2.1]]],
  joySize: ['Joystick size', [['Small', .8], ['Normal', 1], ['Large', 1.25], ['Huge', 1.5]]],
  tapSens: ['Tap sensitivity', [['Precise', .75], ['Normal', 1], ['Forgiving', 1.4]]],
  ui: ['Interface size', [['Small', .85], ['Normal', 1], ['Large', 1.15], ['Huge', 1.3]]],
  text: ['Text size', [['Small', .9], ['Normal', 1], ['Large', 1.2], ['Huge', 1.4]]],
  helm: ['Your helmet', [['Shown', 'on'], ['Hidden', 'off']]],
  gfx: ['Graphics quality', [['Auto', 'auto'], ['Low', 'low'], ['Medium', 'medium'], ['High', 'high']]],
};
// Auto starts high (medium on a phone) and steps down by itself if the picture cannot keep up
const START = G.touch ? 'medium' : 'high', STEPS = ['high', 'medium', 'low']; let slow = 0, seen = 0;
export const level = () => SET.gfx === 'auto' ? SET.auto || START : SET.gfx;
export function watch(fps, dt) { if (SET.gfx !== 'auto' || document.hidden) { slow = 0; return null; } if ((seen += dt) < 12) return null; slow = fps && fps < 27 ? slow + dt : Math.max(0, slow - dt * 1.5); if (slow < 7) return null; slow = 0; seen = 0; const i = STEPS.indexOf(level()); if (i >= 2) return null; SET.auto = STEPS[i + 1]; try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (e) { } apply(); return SET.auto; }
export function setOpt(k, v) { SET[k] = v; if (k === 'gfx') SET.auto = null; try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (e) { } apply(); }
export function apply() {
  const r = document.documentElement.style;
  r.setProperty('--ui', SET.ui); r.setProperty('--txt', SET.text); r.setProperty('--joy', SET.joySize);
  const q = level(), pr = { low: .85, medium: 1.25, high: 1.75 }[q] || 1.75; G.quality = { low: .4, medium: .8, high: 1 }[q] ?? 1;
  R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, pr));
  R.cam.far = q === 'low' ? 320 : 1200; R.cam.updateProjectionMatrix();
  dispatchEvent(new Event('resize'));
}
