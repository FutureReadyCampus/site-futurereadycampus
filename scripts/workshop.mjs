const labels = {
  audience:'교육 대상', prerequisites:'선수 지식', practice:'실습 내용', outcome:'결과물',
  schedule:'일정', location:'장소', format:'수업 방식', capacity:'정원', fee:'수강료', instructions:'신청 안내'
};
function text(value) {
  if (typeof value !== 'string' || !value.trim()) throw Error('비어 있는 모집 항목');
  return value.trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

export function workshop(html, offer, now=Date.now()) {
  if (!offer) return html;
  const deadline = Date.parse(offer.closes);
  if (!Number.isFinite(deadline) || !/(Z|[+-]\d\d:\d\d)$/.test(offer.closes)) throw Error('마감 시간대 확인');
  if (deadline <= now) return html;
  const url = new URL(offer.apply);
  if (url.protocol !== 'https:' || url.username || url.password || offer.approved !== true) throw Error('모집 승인 및 신청 주소 확인');
  const details = Object.entries(labels).map(([key,label]) =>
    '<li><strong>'+label+'</strong> · '+text(offer[key])+'</li>').join('');
  const marker = /<section class="section workshop-status">[\s\S]*?<\/section>/;
  if (!marker.test(html)) throw Error('특강 영역 누락');
  return html.replace(marker, () => '<section class="section workshop-status"><h2>'+text(offer.title)+'</h2><ul>'+details+
    '</ul><p>신청 마감 · '+text(offer.closes)+'</p><a class="text-link" href="'+text(url.href)+'">특강 신청 ↗</a></section>');
}
