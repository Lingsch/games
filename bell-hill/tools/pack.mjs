// Build a single offline page. All module references here are local static imports.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const text=p=>readFileSync(p,'utf8');
const known=new Map(),parts=[];
function pack(path){
  if(known.has(path))return known.get(path);
  const id='module'+known.size;known.set(path,id);
  const keys=[];
  let source=text(path);
  source=source.replace(/^import\s+(.*?)\s+from\s+['"](.+?)['"];?\s*$/gm,(_,items,rel)=>{
    const dep=pack(resolve(dirname(path),rel));return 'const '+items.replace(/^\* as /,'')+'='+dep+';';
  });
  source=source.replace(/\bexport\s+(function|class|const|let)\s+(\w+)/g,(_,type,name)=>{keys.push(name);return type+' '+name});
  source=source.replace(/\bexport\s*\{([^}]+)\};?/g,(_,list)=>{
    for(const entry of list.split(',')){const [local,pub]=entry.trim().split(/\s+as\s+/);keys.push(pub?pub+':'+local:local)}return '';
  });
  parts.push('const '+id+'=(()=>{\n'+source+'\nreturn {'+keys.join(',')+'};})();');
  return id;
}
pack(resolve(dir,'main.js'));
const license=text(resolve(dir,'vendor/THREE-LICENSE.txt'));
const script='/*\n'+license+'*/\n"use strict";\n'+parts.join('\n');
const html=text(resolve(dir,'index.html')).replace(/<!-- hosted -->[\s\S]*?<!-- \/hosted -->/g,'').replace('<script type="module" src="main.js"></script>',()=>'<script>\n'+script.replace(/<\/script/gi,'<\\/script')+'\n</script>');
const file=process.argv[2]||resolve(dir,'Bell-Hill-Brawl-0.2.html');
writeFileSync(file,html);console.log(known.size+' modules bundled to '+file);
