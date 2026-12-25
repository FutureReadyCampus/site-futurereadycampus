# Future Ready Campus

개인 대상 AI 실습 특강과 기업·기관 교육을 소개하는 사이트. 공동창업자 홍정민·이기찬의 경력과 교육 사례를 근거와 함께 소개하고 상담 문의를 두 사람에게 전달합니다.

- 예정 공개 주소: https://futurereadycampus.com/
- 소스: 공개 GitHub 저장소. 내부 조사 자료는 별도 비공개 branding 저장소에 보관합니다.
- 우선 공개: https://futurereadycampus.github.io/site-futurereadycampus/ (GitHub Pages)
- 현재 문의 방식: 이메일 앱에서 두 공동창업자에게 상담 내용을 작성합니다. 서버에 접수되었다고 표시하지 않습니다.
- 정적 사이트: `public/`; 문의 API: Cloudflare Worker + D1 + Resend.
- `npm install`, `npm test`, `npm run build:pages`, `npm run dev`로 개발·검증합니다.
- 배포 및 계정 설정: [운영 안내](docs/operations.md)
- 내부 설계·증빙: 비공개 branding 저장소의 discussion/wiki/frc-site/

## 공개 문구 원칙

회사명은 실명으로 표시하되 재직·주강사·보조강사·제작 참여 역할을 구분합니다. 재직 기간은 메인 소개에서 생략합니다. 교육 시기는 연도·연월 중심이며 예정/진행/완료 상태를 구별합니다. 후기·만족도·수료 인원·고객사를 만들어 넣지 않습니다.

## 페이지와 디자인

홈에는 대표 문구·주요 기관 로고·하단 문의 폼을 둡니다. 상단 메뉴는 강사·교육 이력(about.html), 수강 안내(guide.html)의 독립 페이지로 이동합니다. 특강 안내(programs.html)는 모집 확정 전까지 상단 메뉴에서 숨깁니다. 각 페이지에 해당 내용을 모두 표시하며 추가 상세 페이지를 만들지 않습니다. 상단에 교육 문의 버튼을 두지 않습니다. 첫 화면 소제목은 미정으로 비워 두었습니다. 제목은 마루 부리, 본문은 SUIT를 로컬 웹폰트로 제공합니다. 라이선스·출처는 public/assets/fonts/에 보관합니다.

기존 E2-G 승인 시안은 public/assets/frc-approved.png에 보관합니다. 현재 사이트 로고는 public/assets/frc-wordmark.png입니다. 남색 배경과 투명 배경 원본은 brand-assets/에 보관합니다. 주홍·골드·초록과 크림색을 사용합니다. 공동 교육 이력 생성 대상은 public/about.html입니다. 기존 상세 페이지와 홈 해시 주소는 해당 페이지로 연결합니다.

## 요청 관리

[요청 관리 보드 #8](https://github.com/FutureReadyCampus/site-futurereadycampus/issues/8)에서 요청별 완료 조건과 상태를 관리합니다. 코드 변경만으로 완료 처리하지 않고, 배포와 공개 사이트 검증 결과를 확인한 뒤 닫습니다. 시안 검토 대기와 외부 조건 대기는 열린 상태로 유지합니다.

## 관리 보드 대조

아래 명령은 열린 요청과 닫힌 요청을 #8의 작업 목록과 대조한다. 요청 순서는 이슈 번호 순서로 출력하며 보드를 수정하지 않는다.

```sh
gh issue list --state all --limit 1000 --json number,state,body | node scripts/check-board.mjs
```

누락 또는 불일치가 있으면 종료 코드 1을 반환한다. 검토자는 해당 이슈의 배포와 공개 검증 근거를 확인한 뒤에만 체크 표시를 바꾼다.
