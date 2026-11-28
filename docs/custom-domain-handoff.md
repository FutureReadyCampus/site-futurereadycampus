# futurereadycampus.com 연결 검토

관련 이슈: #7. 현재 GitHub Pages는 정상 운영 중이며 이 PR 자체는 DNS나 Pages custom domain을 변경하지 않습니다. 기찬님(@bookseal)이 DNS와 설정을 검토한 뒤 연결하는 작업입니다.

## 현재 확인한 상태

- Pages 배포: GitHub Actions, custom domain 미설정(cname=null).
- 현재 주소: https://futurereadycampus.github.io/site-futurereadycampus/
- 도메인 A/CNAME 조회는 응답 레코드가 없었습니다. 기존 DNS 전체를 확인한 후 필요한 호스트만 변경하세요.
- studio, gichan 등 기존 서브도메인과 MX/TXT 메일 설정은 유지합니다.

## 연결 절차

1. GitHub 조직 설정에서 도메인 소유권 검증용 TXT 값을 발급받아 DNS에 등록·검증합니다. 발급 값은 GitHub 화면의 실제 값을 사용합니다.
2. 저장소 Settings → Pages → Custom domain에 `futurereadycampus.com`을 등록합니다. DNS보다 먼저 GitHub에 등록합니다.
3. DNS의 apex(@)에 GitHub 공식 A 레코드 네 개를 등록합니다: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. 기존 apex 용도를 먼저 확인하고 충돌 레코드만 정리합니다. www도 사용할 경우 CNAME의 값은 `futurereadycampus.github.io`이며 저장소 경로를 넣지 않습니다.
4. DNS 전파와 인증서 발급이 끝나면 Pages의 Enforce HTTPS를 확인합니다.
5. 저장소 Settings → Secrets and variables → Actions → Variables에 `SITE_URL=https://futurereadycampus.com/`을 등록한 뒤 Deploy GitHub Pages를 다시 실행합니다. 변수 미설정 시 기존 Pages 주소를 유지합니다.
6. 홈·특강 안내·강사 이력·수강 안내, 상대 자산 경로, 기존 Pages 주소의 이동, canonical·sitemap·robots, 문의 폼을 확인합니다. 교육 문의의 서버 자동 접수 연결은 별도 #5이며 도메인 연결만으로 바뀌지 않습니다.
7. 실제 HTTPS 공개 검증 결과를 #7에 남긴 후 완료 처리합니다.

## 되돌리기

도메인 공개 전 문제가 있으면 Pages custom domain을 해제하고 SITE_URL 변수를 삭제한 뒤 재배포해 기존 Pages 주소를 복구합니다. DNS 변경은 기록한 이전 값으로 복구하며 다른 서브도메인·메일 설정은 변경하지 않습니다.

## 공식 근거

- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https

GitHub Actions 배포에서는 소스 CNAME 파일만 추가한다고 저장소의 custom domain 설정이 활성화되지 않습니다. DNS와 Pages 설정은 별도로 수행합니다.
