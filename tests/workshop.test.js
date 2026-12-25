import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { workshop } from '../scripts/workshop.mjs';
const html = readFileSync('public/programs.html','utf8');
const sample = {
  approved:true, title:'<연습용> 특강', audience:'개발자', prerequisites:'없음', practice:'함수 작성', outcome:'코드',
  schedule:'예시 일정', location:'온라인', format:'화상', capacity:'한 명', fee:'무료', instructions:'설문 제출',
  closes:'2031-02-01T18:00:00+09:00', apply:'https://example.org/apply'
};
test('모집 전과 마감 후에는 원본 유지',()=>{
  assert.equal(workshop(html,null),html);
  assert.equal(workshop(html,sample,Date.parse(sample.closes)),html);
});
test('누락 항목, 승인 전, 비보안 주소를 거부',()=>{
  for(const patch of [{fee:''},{approved:false},{apply:'http://example.org'}])
    assert.throws(()=>workshop(html,{...sample,...patch},0));
});
test('승인 정보만 이스케이프해서 출력',()=>{
  const page=workshop(html,sample,0);
  assert.match(page,/&lt;연습용&gt;/);
  assert.match(page,/href="https:\/\/example.org\/apply"/);
  assert.ok(!page.includes('모집 공지 전'));
});
