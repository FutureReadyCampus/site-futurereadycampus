import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const current=read('content/catalog.json');
const old=read('public/catalog.json');
const {cases,reviewedAt}=current;
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt));
assert.equal(new Set(cases.map(x=>x.id)).size,cases.length);
console.log('## 강의 이력 검토',new Date().toISOString().slice(0,10));
console.log('최종 검토', reviewedAt,'·', cases.length,'건');
const pending=cases.filter(x=>!x.sources?.length||!x.role||!x.organization||!x.url?.startsWith('https://'));
console.log('근거 또는 역할 추가 검토',pending.map(x=>x.id).join(', ')||'없음');
for(const name of ['홍정민','이기찬']){
  const selected=cases.filter(x=>x.role?.includes(name));
  console.log(name,selected.length,'건');
  assert.ok(selected.length>0,'수록 이력 확인 필요');
}
try {assert.deepEqual(current,old);console.log('공개 JSON과 일치 · 게시 차이 없음');}
catch {throw Error('공개 JSON과 다릅니다. 근거 검토 후 재빌드 필요');}
console.log('비공개 출처 검토와 수신 확인은 별도 진행');
