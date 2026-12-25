# 운영 / 배포

## 추후 Cloudflare 전환 시 구성
- Cloudflare Worker가 public/ 정적 파일과 /api/*를 제공한다.
- POST /api/inquiries: Turnstile 검증 → D1 원자적 저장 → 수신자별 이메일.
- 5분마다 미전송 재시도. 8회 실패 시 failed 상태와 구조화 오류 로그. 재시도는 24시간 이내로 유지해 이메일 제공자 중복 방지 키를 활용한다.
- 문의 기록은 180일 후 삭제한다. 이메일 사본의 보존기간 관리는 운영자 책임이다.
- 자동 재시도 한도 초과는 Cloudflare 로그 경보를 운영자 수신처로 연결해야 한다. 전송 성공은 메일 서비스 접수 상태이며 받은편지함 도착 보장은 아니다. 출시 전 실제 수신 확인 필수.

## 로컬
npm install
npm test
npm run check
npm run dev

## Cloudflare 최초 설정
1. npx wrangler login
2. npx wrangler d1 create frc-inquiries
3. 반환된 database_id로 wrangler.jsonc의 d1_databases에 binding DB, database_name frc-inquiries, migrations_dir migrations 등록.
4. npx wrangler d1 migrations apply frc-inquiries --remote
5. Cloudflare Turnstile에서 futurereadycampus.com 등록. TURNSTILE_SITE_KEY는 vars, TURNSTILE_SECRET은 wrangler secret put으로 입력.
6. Resend에서 발신 도메인 인증 후 RESEND_API_KEY를 wrangler secret put으로 입력. API 키는 GitHub/문서/로그에 저장하지 않는다.
7. 실제 운영 주체·처리업체 정보를 privacy.html에 확정하고 두 사람에게 테스트 발송 후 INQUIRIES_ENABLED=true로 변경.
8. wrangler.jsonc에 futurereadycampus.com custom_domain route를 등록하고 배포. 기존 DNS 레코드가 있으면 소유·용도 확인 후 변경.

## 배포
npm test && npm run check
npx wrangler deploy --dry-run
npx wrangler deploy
실제 공개 URL에서 GET /api/config, 모바일 레이아웃과 링크, 두 사람 수신 여부를 확인한다. 개인정보 또는 비밀값이 public/에 포함되지 않는지 검사한다.

## 월별 검토
예약 설정의 목표는 매월 1일 09:17 KST에 공개 출처를 수집해 research/reviews/와 검토 Issue를 만드는 것이다. 2026-11-28 검증 결과 로컬 설정 파일은 있지만 원격 비공개 저장소에 등록된 워크플로는 0개이며 현재 계정 권한은 READ다. 따라서 현재 예약 수집은 운영 중이 아니다. 쓰기 권한이 있는 관리자가 워크플로를 등록하고 수동 실행·예약 실행 결과를 확인해야 한다. 수집이 활성화되더라도 이는 초안 수집이며 공개 catalog를 자동 변경하지 않는다.
현재 내부 Studio 원본은 로컬에서 다음 명령으로 수집한다:
비공개 branding 저장소에서:
python3 discussion/wiki/frc-site/scripts/collect_sources.py --workspace /Users/hong/workspaces/org_physical-spark
내부 자료 자동 수집에는 별도 read-only repository access 또는 기존 Studio 서버의 예약 작업 연결이 필요하다. 미연결 출처는 보고서에 명시한다.
Studio Discussion에 검토안을 올릴 때 course-studio 규칙을 따르고 사람별 답변·공개 승인 상태를 확인한다. 게시할 catalog와 해당 승인 판본의 해시를 기록한 뒤 content/catalog.json을 수정하고 public/catalog.json에 동기화한다.
자동 수집만 완료된 것을 월별 자동 게시가 완료되었다고 표현하지 않는다.

## GitHub Pages 우선 공개 (현재)
현재 사이트는 GitHub Pages로 공개하고, public/site-config.js의 inquiryMode=email을 사용한다. 상담 입력값은 브라우저에서 이메일 본문으로 만들며 서버에 전송하거나 저장하지 않는다. 사용자가 메일 앱에서 보내기를 눌러야 전달된다.
정적 생성: npm run build:pages. 공개 경로는 /site-futurereadycampus/이며 파일 링크는 상대 경로다. Pages 워크플로가 _site/만 업로드한다.
Cloudflare 도메인·서버 권한은 동료가 보유한다. 동료와 연결할 때는 위 최초 설정을 완료하고 개인정보 안내를 서버 처리에 맞게 확정한 뒤 inquiryMode=server로 전환한다. 현재 이메일 모드에서 API 키는 필요 없다.
내부 조사 스크립트·월별 수집 워크플로는 비공개 branding 저장소 discussion/wiki/frc-site/ 및 .github/workflows/frc-monthly.yml에 보관한다.

## 공개 자료 점검 예약안

기본 브랜치에 병합한 뒤 Monthly public teaching record check를 수동 실행해 공개 JSON과 강의 이력 페이지가 재생성되는지 확인한다. 매월 1일 09:17 KST 예약 결과도 별도로 확인한다. 워크플로는 읽기 전용이며 변경을 게시하지 않는다.

Actions 요약의 증빙 누락 ID를 비공개 담당자에게 전달한다. 기관·직무·시기와 출처를 두 강사가 검토한 뒤 공개 가능한 문구만 content/catalog.json에 반영하고 reviewedAt을 갱신한다. npm run build:pages로 결과를 비교해 별도 PR을 만든다. 실패한 달은 재실행 링크와 조치 결과를 남긴다. 원자료는 공개 저장소로 가져오지 않는다.
