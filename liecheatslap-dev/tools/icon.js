// Regenerate the app sizes with ImageMagick 7 after replacing the square master.
// Keep the entire fan inside the central 80% for launchers that apply a mask.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const path = id=>fileURLToPath(new URL('../src/icon-'+id+'.png',import.meta.url));
for (const id of [180,192,'maskable']) {
  const mask = id==='maskable', size = mask ? 392 : id;
  execFileSync('magick',[path(512), '-alpha','off','-filter','Lanczos','-resize',size+'x'+size,
    ...(mask ? ['-background','#031c30','-gravity','center','-extent','512x512'] : []),
    '-strip','PNG24:'+path(id)]);
}
