import {cpSync,mkdirSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
const base='https://futurereadycampus.github.io/site-futurereadycampus/';
rmSync('_site',{recursive:true,force:true});mkdirSync('_site');cpSync('public','_site',{recursive:true});
for(const file of [...readdirSync('_site').filter(f=>f.endsWith('.html')),'sitemap.xml','robots.txt']){const s=readFileSync(`_site/${file}`,'utf8').replaceAll('https://futurereadycampus.com/',base);writeFileSync(`_site/${file}`,s)}
writeFileSync('_site/.nojekyll','');console.log(`Pages 정적 산출물 생성: ${base}`);
