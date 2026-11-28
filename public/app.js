// Preserve links shared before the site was split into top-level pages.
function resolveLegacyHomeLink() {
 if (!location.pathname.endsWith('/') && !location.pathname.endsWith('/index.html')) return;
 const destinations = {
  programs: './programs.html', guide: './guide.html', about: './about.html',
  experience: './about.html', cases: './about.html#shared-teaching',
  'shared-teaching': './about.html#shared-teaching',
  jungmin: './about.html#jungmin', gichan: './about.html#gichan',
  automation: './programs.html', coding: './programs.html', data: './programs.html'
 };
 const target = destinations[location.hash.slice(1)];
 if (target) location.replace(target);
}
resolveLegacyHomeLink();
window.addEventListener('hashchange', resolveLegacyHomeLink);

const $=s=>document.querySelector(s);
if($('#year')) $('#year').textContent=new Date().getFullYear();
const emailMode=window.FRC_CONFIG?.inquiryMode!=='server';
let challengeToken='',widget,requestKey=crypto.randomUUID();
function composeEmail(values){
 const subject=`[교육 상담] ${values.organization} · ${values.name}`;
 const body=`이름: ${values.name}\n회사·기관: ${values.organization}\n답변 이메일: ${values.email}\n전화: ${values.phone||'미입력'}\n관심 교육: ${values.program}\n\n교육 대상·목표:\n${values.message}`;
 window.location.href=`mailto:jungmin@futurereadycampus.com,gichan@futurereadycampus.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
 $('#form-result').textContent='이메일 앱에서 내용을 확인하고 보내기를 눌러주세요. 아직 이 페이지에서 접수된 것은 아닙니다. 이메일 앱이 열리지 않으면 두 주소로 직접 보내주세요.';
 $('#form-result').focus();
}
async function setupForm(){
 if(emailMode){$('#form-fields').disabled=false;return;}
 try{const r=await fetch('/api/config');if(!r.ok)throw Error();const config=await r.json();if(!config.acceptingInquiries||!config.turnstileSiteKey)throw Error();
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
 script.onload=()=>{widget=window.turnstile.render('#challenge',{sitekey:config.turnstileSiteKey,callback:token=>{challengeToken=token},'expired-callback':()=>{challengeToken=''},'error-callback':()=>{challengeToken=''}});$('#form-fields').disabled=false;$('#form-availability').hidden=true;$('.submit').textContent='상담 신청 보내기';$('.form-intro').textContent='보내주신 내용은 두 공동창업자가 함께 확인합니다.'};
 script.onerror=()=>{$('#form-availability').textContent='접수 보안 확인을 불러오지 못했습니다. 이메일로 문의해 주세요.'};document.head.append(script);
 }catch{$('#form-availability').textContent='온라인 상담 폼을 준비하고 있습니다. 이메일 문의를 이용해 주세요.';}
}
$('#inquiry-form')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;const result=$('#form-result');const values=Object.fromEntries(new FormData(form));values.consent=form.elements.consent.checked;
 if(emailMode){composeEmail(values);return;}
 if(!challengeToken){result.textContent='보안 확인을 완료해 주세요.';return;}values.token=challengeToken;
 const submit=form.querySelector('button[type=submit]');submit.disabled=true;submit.textContent='접수 중…';result.textContent='';
 try{const r=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':requestKey},body:JSON.stringify(values)});const data=await r.json();if(!r.ok)throw Error(data.error||'접수하지 못했습니다. 잠시 후 다시 시도하거나 이메일로 문의해 주세요.');result.textContent=`상담 신청을 접수했습니다. 접수 번호: ${data.id.slice(0,8)}. 보내주신 내용은 공동창업자가 함께 확인합니다.`;form.reset();requestKey=crypto.randomUUID();result.focus();}
 catch(error){result.textContent=error.message;result.focus();}
 finally{submit.disabled=false;submit.textContent='상담 신청 보내기';challengeToken='';if(window.turnstile&&widget!==undefined)window.turnstile.reset(widget);}
});if($('#inquiry-form')) setupForm();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.program-diagram').forEach(figure => {
 const svg = figure.querySelector('svg');
 const button = figure.querySelector('.motion-toggle');
 function setPaused(paused) {
  figure.classList.toggle('is-paused', paused);
  if (paused) svg.pauseAnimations(); else svg.unpauseAnimations();
  button.setAttribute('aria-pressed', String(paused));
  button.textContent = paused ? '움직임 재생' : '움직임 일시정지';
 }
 setPaused(reducedMotion.matches);
 button.addEventListener('click', () => setPaused(!figure.classList.contains('is-paused')));
 reducedMotion.addEventListener('change', event => setPaused(event.matches));
});

// Reveal the inline notice when its same-page link is followed.
document.querySelectorAll('a[href="#privacy"]').forEach(link => link.addEventListener('click', () => {
 const notice = document.querySelector('#privacy details');
 if (notice) notice.open = true;
}));

// Load only the viewport-appropriate film; respect reduced motion and explicit pause.
const heroVideo = document.querySelector('#hero-motion');
if (heroVideo) {
 const toggle = document.querySelector('.hero-motion-toggle');
 toggle.hidden = false;
 const mobileFilm = matchMedia('(max-width: 650px)');
 let wanted = !reducedMotion.matches, visible = false;
 const updateButton = () => {
  toggle.textContent = heroVideo.paused ? '영상 재생' : '영상 일시정지';
  toggle.setAttribute('aria-label', heroVideo.paused ? '소개 영상 재생' : '소개 영상 일시정지');
 };
 function selectFilm() {
  heroVideo.pause();
  heroVideo.removeAttribute('src');
  heroVideo.poster = mobileFilm.matches ? heroVideo.dataset.mobilePoster : heroVideo.dataset.desktopPoster;
  heroVideo.load();
  reconcile();
 }
 function reconcile() {
  if (!wanted || !visible || document.hidden) { heroVideo.pause(); updateButton(); return; }
  if (!heroVideo.getAttribute('src')) heroVideo.src = mobileFilm.matches ? heroVideo.dataset.mobileSrc : heroVideo.dataset.desktopSrc;
  heroVideo.muted = true;
  heroVideo.play().catch(updateButton);
 }
 toggle.addEventListener('click', () => { wanted = heroVideo.paused; reconcile(); });
 heroVideo.addEventListener('play', updateButton);
 heroVideo.addEventListener('pause', updateButton);
 heroVideo.addEventListener('error', () => { wanted = false; updateButton(); });
 reducedMotion.addEventListener('change', e => { wanted = !e.matches; reconcile(); });
 mobileFilm.addEventListener('change', selectFilm);
 document.addEventListener('visibilitychange', reconcile);
 selectFilm();
 new IntersectionObserver(entries => { visible = entries[0].isIntersecting; reconcile(); }, {threshold: 0.15}).observe(heroVideo);
}
