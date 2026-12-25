// The badge stays below the left index so it is visible even in a fanned hand.
// Reuse the painted tomb symbols in Slap and the device's color emoji in Lie.
import { MARKS, SLAP_MARKS, CHEAT_MARKS } from '../core/marks.js';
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
  a.o(0, 0, 47.5, C.gold, 1.3);
  a.o(0, 0, 40, glyph ? '#cceee8' : '#fff2cc', 1, glyph ? C.lapis : C.wine);
  if (CHEAT_MARKS[id]) {
    a.o(0,0,38,'#522a20',2,'#e0b35a');
    a.o(0,0,33,'#8a3625',1.4,'#edcb7d');
    ctx.font = '900 '+(id==='twentyone'? '39':'48')+'px Georgia, serif';
    ctx.fillStyle='#ffebaa';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(mark.icon,0,3,56);
  } else if (glyph) {
    a.lw = ['wedjat', 'waves'].includes(mark.icon) ? 1.4 : 2.5;
    const scale = { pyramid: .62, scroll: .69, scales: .66, moon: 1.02, star: .83, flame: .81, boat: .69 }[mark.icon] || .76;
    a.at(0, 0, scale, mark.icon === 'feather' ? 23 : 0, b => P[mark.icon](b, { rays: true }));
  } else {
    ctx.font = '60px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    // Emoji fonts have different bearings and baselines across platforms.
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const m = ctx.measureText(mark.icon);
    const dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
    const dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ctx.fillText(mark.icon, dx || 0, dy || 0);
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
