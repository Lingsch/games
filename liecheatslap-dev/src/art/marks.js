// The badge stays below the left index so it is visible even in a fanned hand.
// Reuse the painted tomb symbols in Slap and the device's color emoji in Lie.
import { MARKS, SLAP_MARKS } from '../core/marks.js';
import { Brush, canvas, C } from './kit.js';
import { P } from './props.js';

export function drawMark(ctx, id, x, y, size) {
  const mark = MARKS[id];
  if (!mark) return;
  const glyph = SLAP_MARKS[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  const a = new Brush(ctx, 3.5);
  a.o(0, 0, 48, C.gold, 1.1);
  a.o(0, 0, 41, glyph ? '#cae6df' : '#fff3d5', .8, glyph ? C.lapis : C.wine);
  if (glyph) {
    a.lw = ['wedjat', 'waves'].includes(mark.icon) ? 1.05 : 1.9;
    a.at(0, 0, .72, 0, b => P[mark.icon](b, { rays: true }));
  } else {
    ctx.font = '60px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(mark.icon, 0, 4);
  }
  ctx.restore();
}
export function badge(id, size = 44) {
  const c = canvas(size * 3, size * 3);
  c.style.width = c.style.height = size + 'px';
  c.setAttribute('aria-hidden', 'true');
  drawMark(c.getContext('2d'), id, c.width / 2, c.width / 2, c.width * .98);
  return c;
}
