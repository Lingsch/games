// Shared unlock slots with their Crooked 21 names and shades of felt.
const felts = {
  limestone: ['Riverboat', '#205d51', '#11483f', '#092721'],
  reed: ['Saddle Leather', '#885734', '#5d3924', '#341c14'],
  ochre: ['Red Canyon', '#963d2c', '#73251b', '#3e120f'],
  lapis: ['Railroad Blue', '#365c84', '#24456a', '#0e2137'],
  malachite: ['Ponderosa', '#465d33', '#344624', '#172515'],
  papyrus: ['Buckskin', '#896733', '#654b20', '#372713'],
  river: ['Mississippi Night', '#1a4f64', '#12394f', '#061d2c'],
  granite: ['Coal Dust', '#414449', '#282929', '#101112'],
  carnelian: ['Burgundy', '#89364e', '#601d36', '#2a101c'],
  stars: ['Midnight Sky', '#45366e', '#2c244a', '#141128'],
  temple: ['Copper Mine', '#714037', '#51271e', '#2d1513'],
  goldleaf: ['Gold Rush', '#876825', '#684809', '#3d2603'],
};
export const WEST_BOARDS = Object.fromEntries(Object.entries(felts).map(([id, spec]) => [id, spec[0]]));

// A wool baize inset and an old walnut rail. Only the viewport-sized layer
// is retained. Repaint on rotation rather than allocating a canvas per hand.
export function saloonBoard(c, id = 'limestone', w = c.clientWidth, h = c.clientHeight) {
  const key = [w, h, id].join('/');
  if (!w || !h || c._size === key) return c;
  c._size = key;
  const k = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1600000 / (w * h)));
  c.width = Math.round(k * w);
  c.height = Math.round(k * h);
  const x = c.getContext('2d');
  x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
  const unit = Math.max(.12, Math.min(w, h) / 495), rail = 9 * unit;
  let seed = 21867;
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  const inset = (m, r) => {
    x.beginPath();
    x.moveTo(m + r, m);
    x.arcTo(w - m, m, w - m, h - m, r);
    x.arcTo(w - m, h - m, m, h - m, r);
    x.arcTo(m, h - m, m, m, r);
    x.arcTo(m, m, w - m, m, r);
    x.closePath();
  };
  x.fillStyle = '#532c22';
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < w * .65; i++) {
    const a = w * rand();
    x.beginPath();
    x.moveTo(a, 0);
    x.bezierCurveTo(a + rand() * 13, h * .45, a - rand() * 17, h * .71, a + 3, h);
    x.lineWidth = .75 + rand() * 3;
    x.strokeStyle = rand() > .5 ? '#cd7d4233' : '#19070855';
    x.stroke();
  }
  const f = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) * .55);
  const [, light, mid, dark] = felts[id] || felts.limestone;
  f.addColorStop(0, light); f.addColorStop(.52, mid); f.addColorStop(1, dark);
  inset(rail, 23 * unit);
  x.fillStyle = f; x.fill();
  x.lineWidth = 5 * unit;
  x.strokeStyle = '#211512'; x.stroke();
  x.lineWidth = 2 * unit;
  x.strokeStyle = '#b98348'; x.stroke();
  x.save(); x.clip();
  // Fine, repeating fibres over a larger pattern of wear.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 192;
  const ctx = tile.getContext('2d'), tex = ctx.createImageData(192, 192);
  for (let i = 0; i < tex.data.length; i += 4) {
    tex.data[i] = tex.data[i + 1] = tex.data[i + 2] = rand() > .7 ? 255 : 0;
    tex.data[i + 3] = 20 * rand();
  }
  ctx.putImageData(tex, 0, 0);
  x.fillStyle = x.createPattern(tile, 'repeat');
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 400; i++) {
    x.fillStyle = rand() > .66 ? '#efe2a811' : '#00000010';
    x.fillRect(w * rand(), h * rand(), rand() * 2 + .5, rand() + .4);
  }
  x.restore();
  x.lineWidth = unit; x.strokeStyle = '#efd38f7a';
  inset(rail + 5 * unit, 18 * unit); x.stroke();
  x.setLineDash([4 * unit, 5 * unit]);
  inset(rail + 8 * unit, 15 * unit); x.stroke(); x.setLineDash([]);
  for (const a of [1, -1]) for (const b of [1, -1]) {
    x.save();
    x.translate(a === 1 ? 0 : w, b === 1 ? 0 : h);
    x.scale(a * unit, b * unit);
    x.fillStyle = '#dda85c'; x.strokeStyle = '#24180f'; x.lineWidth = 1.5;
    x.beginPath(); x.arc(8.5, 8.5, 4, 0, Math.PI * 2); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(7, 10); x.lineTo(10, 7); x.stroke();
    x.restore();
  }
  return c;
}

// Paint the curved house mark once. Font loading can finish after a restored
// table appears, so the caller repeats this after document.fonts.ready.
export function stamp(c) {
  c.width = 384; c.height = 168;
  const x = c.getContext('2d');
  x.translate(192, 84);
  x.fillStyle = x.strokeStyle = '#ffe8a4';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 50px Lintel, serif';
  [...'CROOKED'].forEach((letter, i) => {
    x.save(); x.translate(0, 265); x.rotate((i - 3) * .13);
    x.fillText(letter, 0, -303); x.restore();
  });
  x.font = '900 101px Lintel, serif'; x.fillText('21', 0, 33);
  for (const side of [1, -1]) {
    x.save(); x.scale(side, 1);
    x.beginPath();
    x.moveTo(59, 18); x.quadraticCurveTo(131, 25, 178, 3);
    x.quadraticCurveTo(134, 32, 59, 24); x.fill();
    x.beginPath();
    x.moveTo(62, 38); x.quadraticCurveTo(112, 45, 161, 23);
    x.quadraticCurveTo(118, 48, 62, 43); x.fill();
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * i / 5, r = i % 2 ? 6 : 16;
      x.lineTo(73 + Math.sin(a) * r, -5 - Math.cos(a) * r);
    }
    x.fill(); x.restore();
  }
}
