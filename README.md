# Future Ready Campus

기업·기관을 위한 AI 실무 교육 회사 소개 사이트. 공동창업자 홍정민·이기찬의 경력과 교육 사례를 근거와 함께 소개하고 상담 문의를 두 사람에게 전달합니다.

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

홈, 교육 프로그램, 교육 사례, 회사 소개, 공동창업자별 상세 이력, 교육 문의로 구성합니다. 첫 화면 소제목은 미정으로 비워 두었습니다. 제목은 마루 부리, 본문은 SUIT를 로컬 웹폰트로 제공합니다. 라이선스·출처는 public/assets/fonts/에 보관합니다.

E2-G 승인 시안은 public/assets/frc-approved.png이며, 웹용 모노그램은 public/assets/mark.svg입니다. 주홍·골드·초록과 크림색을 사용합니다. 교육 사례 생성 대상은 public/cases.html입니다.
