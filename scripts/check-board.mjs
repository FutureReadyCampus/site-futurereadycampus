import fs from 'node:fs';
const issues=JSON.parse(fs.readFileSync(0,'utf8'));
const board=issues.find(i=>i.number===8);
if(!board) throw Error('관리 보드 #8 누락');
const block=board.body.split('## 작업 목록')[1]?.split('## ')[0]||'';
const listed=new Map();
for(const [,tick,id] of block.matchAll(/^- \[([ xX])\] #(\d+)\b/gm)){
  if(listed.has(+id)) throw Error('중복 번호 #'+id);
  listed.set(+id,tick!==' ');
}
if(!listed.size) throw Error('작업 목록을 읽지 못했습니다.');
let errors=0;
for(const issue of issues.filter(x=>x.number!==8).sort((a,b)=>a.number-b.number)){
  const id=issue.number;
  if(!listed.has(id)||listed.get(id)!==(issue.state==='CLOSED')){
    console.log('#'+id,listed.has(id)?'완료 표시 불일치':'목록 누락',issue.state);
    errors++;
  }
  listed.delete(id);
}
for(const id of listed.keys()){console.log('#'+id,'이슈 조회 누락');errors++;}
console.log(issues.length-1,'건 확인 · 대조 필요',errors,'건');
process.exitCode=errors?1:0;
