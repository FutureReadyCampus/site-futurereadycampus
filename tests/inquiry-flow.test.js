import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.js';

test('두 담당자 중 실패한 한 건만 재시도하고 중복 저장하지 않는다',async t=>{
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec(readFileSync('migrations/0001_inquiries.sql','utf8'));
  const DB={
    prepare(sql) {
      const stmt=db.prepare(sql);
      return {bind:(...args)=>({
        first:()=>stmt.get(...args),
        run:()=>stmt.run(...args),
        all:()=>({results:stmt.all(...args)})
      })};
    },
    batch(items) {
      db.exec('BEGIN');
      try { items.forEach(i=>i.run()); db.exec('COMMIT'); }
      catch(err){db.exec('ROLLBACK');throw err;}
    }
  };
  const env={DB,INQUIRIES_ENABLED:'true',FROM_EMAIL:'demo@example.org',
    RESEND_API_KEY:'test',TURNSTILE_SECRET:'test',TURNSTILE_SITE_KEY:'test',ALLOWED_ORIGIN:'https://example.org'};
  const calls=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    if(url.includes('siteverify'))return Response.json({success:true,hostname:'example.org'});
    assert.equal(url,'https://api.resend.com/emails');
    calls.push(options.headers['Idempotency-Key']);
    if(calls.length===2)return new Response(null,{status:503});
    return Response.json({id:'demo-'+calls.length});
  });
  const pending=[];
  const submit=(patch={})=>worker.fetch(new Request(env.ALLOWED_ORIGIN+'/api/inquiries',{
    method:'POST',headers:{'Content-Type':'application/json',Origin:env.ALLOWED_ORIGIN,
      'Idempotency-Key':'00000000-0000-4000-8000-000000000001'},
    body: JSON.stringify({name:'예시',organization:'가상 기관',email:'demo@example.org',
      program:'실습',message:'자동 시험을 위한 가상 문의입니다.',consent:true,token:'demo',...patch})
  }),env,{waitUntil:p=>pending.push(p)});
  assert.equal((await submit({consent:false})).status,400);
  assert.equal((await submit({website:'spam'})).status,400);
  assert.equal((await submit()).status,201);
  await Promise.all(pending);
  assert.equal((await submit()).status,200);
  assert.equal((await submit({name:'다른 이름'})).status,409);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM inquiries').get().n,1);
  const status=()=>db.prepare('SELECT status FROM deliveries ORDER BY status').all().map(x=>x.status);
  assert.deepEqual(status(),['pending','sent']);
  assert.equal(new Set(calls).size,2);
  db.exec("UPDATE deliveries SET next_attempt=0 WHERE status='pending'");
  await worker.scheduled({},env);
  assert.deepEqual(status(),['sent','sent']);
  assert.equal(calls.length,3);
  assert.equal(calls[2],calls[1]);
});
