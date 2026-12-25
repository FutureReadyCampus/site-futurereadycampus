import {cpSync,mkdirSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
const defaultBase='https://futurereadycampus.github.io/site-futurereadycampus/';
const configuredBase=process.env.SITE_URL?.trim()||defaultBase;
const siteURL=new URL(configuredBase);
if(siteURL.protocol!=='https:'||siteURL.username||siteURL.password||siteURL.search||siteURL.hash)throw new Error('SITE_URL must be an HTTPS URL without credentials, query, or fragment');
const base=siteURL.href.endsWith('/')?siteURL.href:siteURL.href+'/';
rmSync('_site',{recursive:true,force:true});mkdirSync('_site');cpSync('public','_site',{recursive:true});
const offer=JSON.parse(readFileSync('content/workshop.json','utf8'));
const {workshop}=await import('./workshop.mjs');
const page='_site/programs.html';
writeFileSync(page,workshop(readFileSync(page,'utf8'),offer));
for(const file of [...readdirSync('_site').filter(f=>f.endsWith('.html')),'sitemap.xml','robots.txt']){const s=readFileSync(`_site/${file}`,'utf8').replaceAll('https://futurereadycampus.com/',base);writeFileSync(`_site/${file}`,s)}
writeFileSync('_site/.nojekyll','');console.log(`Pages 정적 산출물 생성: ${base}`);
