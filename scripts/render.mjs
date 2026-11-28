import {readFileSync,writeFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync('content/catalog.json','utf8'));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rows=catalog.cases.map(c=>`<article class="case"><div class="case-org">${esc(c.organization)}<span class="case-date">${esc(c.date)}</span></div><div class="case-body"><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><p class="role">${esc(c.role)}</p></div><a class="text-link" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.linkLabel)}</a></article>`).join('\n');
let html=readFileSync('public/index.html','utf8');
html=html.replace(/<div id="case-list" class="case-list">[\s\S]*?<\/div><!-- cases-end -->/,`<div id="case-list" class="case-list">${rows}</div><!-- cases-end -->`);
writeFileSync('public/index.html',html);writeFileSync('public/catalog.json',JSON.stringify(catalog,null,2)+'\n');writeFileSync('content/catalog.json',JSON.stringify(catalog,null,2)+'\n');
