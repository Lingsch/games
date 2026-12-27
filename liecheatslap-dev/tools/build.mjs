// node tools/build.mjs           -> dist/index.html, one file with everything in it
// node tools/build.mjs --site    -> dist/site/, the folder that goes on the games site: page, icons, manifest, offline worker
// node tools/build.mjs --portable -> dist/portable/, installable on any static host, without games-site save sync
import * as esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..'), read = f => fs.readFileSync(path.join(root, f)), portable = process.argv.includes('--portable'), site = portable || process.argv.includes('--site');
const font = f => read('tools/font/' + f).toString('base64'); const version = JSON.parse(read('package.json')).version;
const qa = process.argv.includes('--qa'), dev = qa || process.argv.includes('--dev');
if (site && dev) throw new Error('Developer tools are restricted to local builds.');
const js = await esbuild.build({ entryPoints: [path.join(root, 'src/ui/main.js')], bundle: true, write: false, format: 'iife', minify: !process.argv.includes('--dev'), target: ['safari15', 'chrome100'], logLevel: 'error', define: { VERSION: JSON.stringify(version), __DEV__: String(dev), __SYNC__: String(site && !portable) } });
const css = await esbuild.transform(['style','cheat','market','honors','title','recap','polish','practice','cast','runbook','results','score-effects','presentation','table-order','deck-browser','access'].map(name => read('src/ui/'+name+'.css').toString()).join('\n'), { loader: 'css', minify: true, target: ['safari15'] });
const faces = `@font-face{font-family:Lintel;src:url(data:font/woff2;base64,${font('Lintel.woff2')}) format("woff2")}@font-face{font-family:Lintel;font-weight:900;src:url(data:font/woff2;base64,${font('Lintel-Heavy.woff2')}) format("woff2")}`;
const code = js.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), put = (s, k, v) => s.replace(k, () => v);
let html = read('src/index.html').toString(); html = put(html, '<!--HEAD-->', `<style>${faces}${css.code}</style>`); html = put(html, '<!--BODY-->', `<script>${code}</script>`);
// Changing artwork should invalidate launcher and favicon URLs without changing the app identity.
const rev = crypto.createHash('sha256').update(read('src/icon-512.png')).digest('hex').slice(0,10);
const art = n => 'icon-'+n+'.png?v='+rev;
const links = site ? [
  '<link rel="manifest" href="manifest.webmanifest?v='+rev+'">',
  '<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">',
  '<link rel="icon" type="image/png" sizes="180x180" href="'+art(180)+'">',
  '<link rel="icon" type="image/png" sizes="192x192" href="'+art(192)+'">'
] : ['<link rel="icon" type="image/png" href="data:image/png;base64,'+read('src/icon-180.png').toString('base64')+'">'];
html = put(html, '<!--SITE-->\n', links.join('\n')+'\n');
html = put(html, '<!--SYNC-->\n', site ? '<script>window.SITE_BUILD=1</script>\n' : '');
if (!dev && /window\.game\s*=|Test panel|\.has\(["']table["']\)/.test(code)) throw new Error('Developer controls in player build');
const out = path.join(root, portable ? 'dist/portable' : site ? 'dist/site' : qa ? 'dist/qa' : 'dist'); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), html); console.log(path.relative(root, out) + '/index.html', Math.round(html.length / 1024) + ' KB', 'v' + version);
if (site) {
  const icon = (n, more = {}) => ({ src: art(n), sizes: `${n}x${n}`, type: 'image/png', ...more });
  const man = JSON.stringify({ name: 'Lie, Cheat and Slap', short_name: 'Lie Cheat Slap', id: './', start_url: './', scope: './', display: 'fullscreen', orientation: 'any', background_color: '#14110e', theme_color: '#14110e', icons: [icon(192), icon(512), icon(512, {src:art('maskable'), purpose:'maskable'})] }, null, 1);
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), man); for (const n of [180, 192, 512, 'maskable']) fs.copyFileSync(path.join(root, `src/icon-${n}.png`), path.join(out, `icon-${n}.png`));
  // Give the iOS installer a dedicated URL, independent of older cached icon-N links.
  fs.copyFileSync(path.join(root, 'src/icon-180.png'),path.join(out, 'apple-touch-icon.png'));
  const mark = crypto.createHash('sha256').update(html).digest('hex').slice(0, 12);
  const sw = put(read('src/sw.js').toString(), '__MARK__', mark);
  fs.writeFileSync(path.join(out, 'sw.js'), put(sw, '__SYNC_PATH__', portable ? '' : '../sync.js')); console.log('worker', mark);
}
