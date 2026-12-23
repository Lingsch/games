// Writes the build number into index.html: the style sheet, the first script, and a map that gives every module its ?v=.
// Browsers keep GitHub's files for ten minutes, so without this an update could run new files beside old ones.
// node stamp.mjs          (run it after changing BUILD in js/save.js)     node stamp.mjs check
import { readFileSync, writeFileSync, readdirSync } from 'fs';
const D = new URL('../fourfold/', import.meta.url), P = new URL('index.html', D), v = /BUILD = '([^']+)'/.exec(readFileSync(new URL('js/save.js', D), 'utf8'))[1];
const list = [...readdirSync(new URL('js/', D)).filter(f => f.endsWith('.js')).map(f => 'js/' + f), ...readdirSync(new URL('js/tree/', D)).map(f => 'js/tree/' + f)].sort();
const map = '{"imports":{' + list.map(f => `"./${f}":"./${f}?v=${v}"`).join(',') + '}}';
const old = readFileSync(P, 'utf8'), s = old.replace(/style\.css\?v=[^"]*/, 'style.css?v=' + v).replace(/js\/main\.js\?v=[^"]*(?=" onerror)/, 'js/main.js?v=' + v).replace(/(<script type="importmap">).*?(<\/script>)/s, (_, a, b) => a + map + b);
if (process.argv[2] === 'check') { console.log(s === old ? 'index.html is stamped ' + v : 'index.html is OUT OF DATE: run node stamp.mjs'); process.exit(s === old ? 0 : 1); }
writeFileSync(P, s); console.log('stamped', v, list.length, 'modules');
