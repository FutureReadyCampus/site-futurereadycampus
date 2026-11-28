const RECIPIENTS=['jungmin@futurereadycampus.com','gichan@futurereadycampus.com'];
const CONSENT_VERSION='2026-11';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function validate(body){
 if(!body||typeof body!=='object'||Array.isArray(body))return '입력 내용을 확인해 주세요.';
 const bounds={name:[1,80],organization:[1,160],email:[3,254],message:[10,4000],phone:[0,30],program:[1,100]};
 for(const [key,[min,max]]of Object.entries(bounds)){const value=body[key]??(key==='phone'?'':null);if(typeof value!=='string'||value.trim().length<min||value.length>max)return '이름·기관·이메일과 10자 이상의 교육 목표를 입력해 주세요.';}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)||/[\r\n]/.test(body.email))return '이메일 주소를 확인해 주세요.';
 if(body.consent!==true)return '개인정보 수집·이용에 동의해 주세요.';
 return null;
}
const ready=env=>env.INQUIRIES_ENABLED==='true'&&!!env.DB&&!!env.RESEND_API_KEY&&!!env.TURNSTILE_SECRET&&!!env.TURNSTILE_SITE_KEY;
async function digest(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))].map(v=>v.toString(16).padStart(2,'0')).join('');}
export async function deliver(env,id,recipient){
 const now=Date.now();
 const claimed=await env.DB.prepare("UPDATE deliveries SET lease_until=?,attempts=attempts+1 WHERE inquiry_id=? AND recipient=? AND status='pending' AND next_attempt<=? AND lease_until<? RETURNING attempts").bind(now+120000,id,recipient,now,now).first();
 if(!claimed)return;
 const row=await env.DB.prepare('SELECT * FROM inquiries WHERE id=?').bind(id).first();if(!row)return;
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':`${id}:${recipient}`},body:JSON.stringify({from:env.FROM_EMAIL,to:[recipient],reply_to:row.email,subject:`[퓨레캠 교육 문의] ${row.organization.replace(/[\r\n]/g,' ')} · ${row.name.replace(/[\r\n]/g,' ')}`,text:`접수 번호: ${id}\n이름: ${row.name}\n회사·기관: ${row.organization}\n이메일: ${row.email}\n전화: ${row.phone||'미입력'}\n관심 교육: ${row.program}\n\n${row.message}`}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error(`provider:${response.status}`);const data=await response.json();if(!data.id)throw Error('provider:no_id');
  await env.DB.prepare("UPDATE deliveries SET status='sent',provider_id=?,lease_until=0 WHERE inquiry_id=? AND recipient=?").bind(data.id,id,recipient).run();
 }catch{
  const exhausted=claimed.attempts>=8;const next=now+Math.min(5*60000*2**(claimed.attempts-1),6*3600000);
  await env.DB.prepare('UPDATE deliveries SET status=?,next_attempt=?,lease_until=0 WHERE inquiry_id=? AND recipient=?').bind(exhausted?'failed':'pending',next,id,recipient).run();
  console.error(JSON.stringify({event:'inquiry_delivery_failed',id,attempt:claimed.attempts,exhausted}));
 }
}
async function submit(request,env,ctx){
 if(!ready(env))return json({error:'온라인 접수 준비 중입니다. 이메일로 문의해 주세요.'},503);
 if(request.headers.get('Origin')!==env.ALLOWED_ORIGIN)return json({error:'허용되지 않은 요청입니다.'},403);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'잘못된 요청 형식입니다.'},415);
 const input=await request.text();if(input.length>12000)return json({error:'입력 내용이 너무 깁니다.'},413);
 let body;try{body=JSON.parse(input)}catch{return json({error:'입력 내용을 확인해 주세요.'},400)}
 const problem=validate(body);if(problem)return json({error:problem},400);
 if(body.website)return json({error:'접수 요청을 확인할 수 없습니다.'},400);
 const id=request.headers.get('Idempotency-Key');if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id||''))return json({error:'페이지를 새로고침한 뒤 다시 시도해 주세요.'},400);
 const fields=Object.fromEntries(['name','organization','email','phone','program','message'].map(k=>[k,(body[k]||'').trim()]));const hash=await digest(JSON.stringify(fields));
 if(typeof body.token!=='string'||body.token.length>4096)return json({error:'보안 확인을 다시 완료해 주세요.'},400);
 const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:body.token,remoteip:request.headers.get('CF-Connecting-IP')||''}),signal:AbortSignal.timeout(10000)});
 const verification=await verify.json();if(!verification.success||verification.hostname!==new URL(env.ALLOWED_ORIGIN).hostname)return json({error:'보안 확인을 다시 완료해 주세요.'},400);
 const existing=await env.DB.prepare('SELECT id,request_hash FROM inquiries WHERE id=?').bind(id).first();if(existing)return existing.request_hash===hash?json({id}):json({error:'이미 사용된 접수 번호입니다. 새로고침 후 다시 시도해 주세요.'},409);
 await env.DB.batch([
  env.DB.prepare('INSERT INTO inquiries(id,created_at,name,organization,email,phone,program,message,consent_version,request_hash) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,Date.now(),fields.name,fields.organization,fields.email,fields.phone,fields.program,fields.message,CONSENT_VERSION,hash),
  ...RECIPIENTS.map(recipient=>env.DB.prepare('INSERT INTO deliveries(inquiry_id,recipient) VALUES(?,?)').bind(id,recipient))
 ]);
 ctx.waitUntil(Promise.allSettled(RECIPIENTS.map(recipient=>deliver(env,id,recipient))));return json({id},201);
}
export default {
 async fetch(request,env,ctx){
  const path=new URL(request.url).pathname;
  try{
   if(path==='/api/config'&&request.method==='GET')return json({acceptingInquiries:ready(env),turnstileSiteKey:ready(env)?env.TURNSTILE_SITE_KEY:null});
   if(path==='/api/inquiries'){if(request.method!=='POST')return json({error:'POST 요청만 지원합니다.'},405);return await submit(request,env,ctx);}
   if(path.startsWith('/api/'))return json({error:'찾을 수 없습니다.'},404);
   const response=await env.ASSETS.fetch(request);const headers=new Headers(response.headers);headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','strict-origin-when-cross-origin');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");return new Response(response.body,{status:response.status,headers});
  }catch{console.error(JSON.stringify({event:'inquiry_request_failed'}));return json({error:'처리 중 문제가 발생했습니다. 잠시 후 다시 시도하거나 이메일로 문의해 주세요.'},503)}
 },
 async scheduled(_event,env){
  if(!env.DB)return;
  const cutoff=Date.now()-180*24*3600000;
  await env.DB.batch([env.DB.prepare('DELETE FROM deliveries WHERE inquiry_id IN (SELECT id FROM inquiries WHERE created_at<?)').bind(cutoff),env.DB.prepare('DELETE FROM inquiries WHERE created_at<?').bind(cutoff)]);
  if(!ready(env))return;
  const rows=await env.DB.prepare("SELECT inquiry_id,recipient FROM deliveries WHERE status='pending' AND next_attempt<=? AND lease_until<? LIMIT 30").bind(Date.now(),Date.now()).all();
  await Promise.allSettled(rows.results.map(row=>deliver(env,row.inquiry_id,row.recipient)));
 }
};
