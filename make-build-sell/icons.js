// The sprites use the same 16-pixel grid at all display sizes.
(() => {
  const colors = {
    '#': 'currentColor', D: '#0b1c35', N: '#374868', K: '#88452d', O: '#d57d24',
    Y: '#ffbf34', L: '#ffec82', W: '#fffcef', C: '#ffe1a3', P: '#ffa469',
    H: '#ff9784', R: '#f4534c', M: '#ab323f', F: '#704131', A: '#db793f',
    S: '#c6d9e7', G: '#849bb6', B: '#4aa8dc', T: '#9cecf5', E: '#3fc3a1'
  };
  const sprites = {
    studio: [
      '.......DD.......',
      '.....DDRRDD.DDD.',
      '...DDRHHRRRDRMD.',
      '.DDRHHRRRRRRRMD.',
      'DRHHRRMMMMRRRRRD',
      'DRRRMMCCCCMMRRMD',
      '.DMMCCWWWWCCMMD.',
      '.DCCDDDDDDDDCCD.',
      '.DWWDSSSSSSDWWD.',
      '.DCWDGGGGGGDWCD.',
      '.DCWDSSSSSSDWCD.',
      '.DCWDGGGGGGDWCD.',
      '.DCWDSSDDSSDWCD.',
      '.DOODNNNNNNDOOD.',
      '.DDDDDDDDDDDDDD.',
      '................'
    ],
    build: [
      '......DDDD......',
      '....DDWWWSD.....',
      '...DWWSSSSSD....',
      '...DDSGGSSSSD...',
      '.....DGSSSSGDDD.',
      '.....DDSSSGDSWD.',
      '....DYYDGGDSSSSD',
      '...DYYOODDSSSSGD',
      '..DYYOOD..DGGGD.',
      '.DYYOOD....DDD..',
      'DLYOOD..........',
      'DYYOD...........',
      'DOOD............',
      '.DD.............'
    ],
    market: [
      '...DDDDDDDDDD...',
      '..DWWLLLLLLWWD..',
      '..DYYYYYYYYYYD..',
      '.DDDDDDDDDDDDD..',
      '.DHHWWWHHWWWHHD.',
      'DRRRWWWRRWWWRRRD',
      'DRRRWWWRRWWWRRRD',
      'DMMRSSRMMRSSRMMD',
      '.DDDDDDDDDDDDDD.',
      '.DCTTTTCDTTTWCD.',
      '.DCTTBTCDTWTBCD.',
      '.DCBBBBCDWBBBPD.',
      '.DWWWWWWDBYBBCD.',
      '.DYYYYYYDBBBBYD.',
      '.DDDDDDDDDDDDDD.'
    ],
    games: [
      '...........DDDD.',
      '..........DSGGD.',
      '.......DDDSD....',
      '..DDDDDSSDDDDD..',
      '.DWWWWWWWWWWWWD.',
      '.DWSSSSSSSSSSSD.',
      'DWSSDSSSSSSYYSSD',
      'DWSDDDSSSSSYYRSD',
      'DWSSDSSNNSSSRRSD',
      'DWSSSSSSSSSSSSSD',
      'DSSSSGGGGGGSSSGD',
      'DGSGGDDDDDDGGSGD',
      'DGGGD......DGGGD',
      '.DDD........DDD.'
    ],
    cash: [
      '.....DDDDDD.....',
      '...DDLLLLLLDD...',
      '..DLWYYYYYYYOD..',
      '.DLWYYOOOOYYYOD.',
      '.DWYYOYYYYOYLOD.',
      'DLWYOYYLLYYOYLOD',
      'DLYYOYLLLYYOYYOD',
      'DLYYOYYLLYYOYYOD',
      'DLYYOYYLLYYOYYOD',
      'DLYYOYLLLLYOYYOD',
      'DLYYOYYYYYYOYYOD',
      '.DLYYOOOOOOYYOD.',
      '.DOYYYYYYYYYOOD.',
      '..DOOYYYYYYOOD..',
      '...DDOOOOOODD...',
      '.....DDDDDD.....'
    ],
    heart: [
      '..DDDD....DDDD..',
      '.DHHHRD..DHHHRD.',
      'DHHWWHRDDHHRRRRD',
      'DHWWHRRRRRRRRRMD',
      'DHWHRRRRRRRRRRMD',
      'DHRRRRRRRRRRRRMD',
      '.DRRRRRRRRRRRMD.',
      '.DMRRRRRRRRRMMD.',
      '..DMRRRRRRRMMD..',
      '...DMRRRRRMMD...',
      '....DMRRRMMD....',
      '.....DMRMMD.....',
      '......DMMD......',
      '.......DD.......'
    ],
    date: [
      '....DD....DD....',
      '....DW....DW....',
      '..DDDSDDDDSDDD..',
      '.DRRDSDRRDSDRRD.',
      '.DRRDDDRRDDDRRD.',
      '.DMMMMMMMMMMMMD.',
      '.DWWWWWWWWWWWWD.',
      '.DWWWWWWWWWWWWD.',
      '.DWWNNWNNWNNWWD.',
      '.DWWNNWNNWNNWWD.',
      '.DWWWWWWWWWWWWD.',
      '.DWWNNWNNWRRWWD.',
      '.DWWNNWNNWRRWWD.',
      '.DWWWWWWWWWWWSD.',
      '.DSSSSSSSSSSSSD.',
      '..DDDDDDDDDDDD..'
    ],
    person: [
      '......DDDDD.....',
      '....DDYYYYYDD...',
      '...DYLLLLLYYYD..',
      '...DYYYYYYYYOD..',
      '..DYYYYOOOOOOOD.',
      '..DDDDDDDDDDDDD.',
      '..DFKFCCCCCCFD..',
      '..DPFCCDCCCDCD..',
      '..DPPCCDCCCDCD..',
      '...DFPCCCCCCPD..',
      '....DDPPPPPDD...',
      '...DBBDCCPDBBD..',
      '..DTBBBDPDBBBBD.',
      '..DBBDBBDBBDYBD.',
      '..DNBDNNDNNDNND.',
      '..DDDDDDDDDDDDD.'
    ],
    star: [
      '.......DD.......',
      '......DLLD......',
      '......DLYD......',
      '.....DLYYYD.....',
      '.....DLYYYD.....',
      'DDDDDLLYYYODDDDD',
      'DLLLLLLYYYYYYYOD',
      '.DLYYYYYYYYYYOD.',
      '..DOYYYYYYYYOD..',
      '...DOYYYYYYOD...',
      '...DYYYYYYYOD...',
      '..DLYYYYYYYYOD..',
      '..DLYYYOOYYYOD..',
      '..DYYOODDOOYOD..',
      '.DOODDD..DDDOOD.',
      '.DDD........DDD.'
    ],
    clock: [
      '.....DDDDDD.....',
      '...DDTTTTTTDD...',
      '..DTTWWWWWWTBD..',
      '.DTWWWWWWWWWWBD.',
      '.DTWWWWDDWWWWBD.',
      'DTWWWWWDDWWWWWBD',
      'DTWWWWWDDWWWWWBD',
      'DTWWWWWDDDDDDWBD',
      'DTWWWWWDDDDDDWBD',
      'DBWWWWWWWWWWWWBD',
      'DBWWWWWWWWWWWSBD',
      '.DBWWWWWWWWWSSD.',
      '.DBBWWWWWWWSSBD.',
      '..DBBSSSSSSBBD..',
      '...DDBBBBBBDD...',
      '.....DDDDDD.....'
    ]
  };
  const paths = {
    menu: 'M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z',
    plus: 'M7 1h2v6h6v2H9v6H7V9H1V7h6z',
    sound: 'M9 5h2v1h1v4h-1v1H9V9h1V7H9zM11 2h2v1h1v1h1v8h-1v1h-1v1h-2v-2h1v-1h1V5h-1V4h-1z',
    muted: 'M9 5h2v1h1v1h1V6h1V5h2v2h-1v2h1v2h-2v-1h-1V9h-1v1h-1v1H9V9h1V7H9z'
  };
  const speaker = 'M0 5h3V4h1V3h1V2h1V1h2v14H6v-1H5v-1H4v-1H3v-1H0z';
  const icons = Object.create(null);
  const svg = content => '<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' + content + '</svg>';
  for (const [name, rows] of Object.entries(sprites)) {
    // Combine horizontal runs into one path for each color.
    const paint = {};
    const offset = Math.floor((16 - rows.length) / 2);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const start = x, color = row[x++];
        while (row[x] === color) x++;
        if (color !== '.') {
          paint[color] = (paint[color] || '') + 'M' + start + ' ' + (y + offset) + 'h' + (x - start) + 'v1H' + start + 'z';
        }
      }
    });
    icons[name] = svg(Object.entries(paint).map(([color, path]) => '<path fill="' + colors[color] + '" d="' + path + '"/>').join(''));
  }
  for (const [name, path] of Object.entries(paths)) {
    const base = name === 'sound' || name === 'muted' ? speaker : '';
    icons[name] = svg('<path fill="currentColor" d="' + base + path + '"/>');
  }
  window.icon = name => icons[name] || '';
})();
