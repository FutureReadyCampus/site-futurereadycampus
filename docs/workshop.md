# 특강 정보 게시 절차

기본값은 content/workshop.json의 null이다. 승인 후 tests/workshop.test.js의 sample 구조대로 실제 정보를 입력한다. 금액과 정원은 단위를 붙인 문자열로, closes는 시간대까지 포함한 ISO 8601 형식으로 기록한다. 신청은 담당자가 소유한 HTTPS 폼 주소를 사용한다.

1. 담당자가 정보와 폼의 개인정보 안내를 확인한 뒤 approved를 true로 설정한다.
2. npm test와 npm run build:pages를 실행하고 _site/programs.html에서 데스크톱과 모바일의 신청 링크를 확인한다.
3. 게시 후에는 신청 폼 자체에 자동 마감을 설정한다. 정적 페이지의 안내는 다음 빌드에서 돌아오므로 마감 직후 null로 되돌려 재게시한다.

예제 데이터는 테스트 전용이다. 원본 public 페이지 및 메뉴는 그대로 둔다.
