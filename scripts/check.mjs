import {readFileSync,readdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const catalog=JSON.parse(readFileSync('content/catalog.json'));assert.equal(readFileSync('content/catalog.json','utf8'),readFileSync('public/catalog.json','utf8'),'공개 catalog가 정본과 다릅니다.');
const ids=new Set();for(const c of catalog.cases){assert(!ids.has(c.id));ids.add(c.id);for(const key of ['organization','date','title','description','role','url','sources'])assert(c[key]);assert.equal(new URL(c.url).protocol,'https:');}
for(const file of readdirSync('public').filter(f=>f.endsWith('.html'))){const html=readFileSync(`public/${file}`,'utf8');for(const [,path] of html.matchAll(/(?:src|href)="(\.[\/][^"?#]+)"/g)){assert(existsSync(`public/${path.slice(2)}`),`${file}: 누락 파일 ${path}`)}assert(!html.includes('만족도'));}
for(const file of readdirSync('public'))assert(!['research','docs','.env','.dev.vars'].includes(file));
console.log(`정본·정적 파일·내부 자료 분리 검사 통과 (${catalog.cases.length}개 교육 사례)`);
