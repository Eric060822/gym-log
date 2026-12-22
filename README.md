# 운동 기록: 내 웹앱 버전

Claude 밖에서 돌아가는 버전이야. 누구나 자기 계정(Google 또는 이메일)으로 로그인할 수 있고, 기록은 각자 계정에만 저장돼.

- **호스팅:** GitHub Pages (무료)
- **로그인 + 데이터베이스:** Firebase Authentication + Cloud Firestore (무료 Spark 요금제)
- **오프라인:** 인터넷이 끊겨도 기록할 수 있고, 다시 연결되면 자동으로 저장돼.

> ⚠️ AI 기능(스크린샷이나 체중계 사진 읽기, 친구 스크린샷 비교)은 이 버전에서 꺼져 있어. 그건 Claude가 무료로 해주던 기능이라, 밖에서 쓰려면 유료 API가 필요해. 나머지 기능은 전부 똑같이 돼.

---

## 1. GitHub에 올리기 (약 5분)

1. https://github.com 에서 가입하거나 로그인해.
2. 오른쪽 위 **+** → **New repository**를 눌러.
   - Repository name: `gym-log` (원하는 이름으로 해도 돼)
   - **Public**으로 둬. 무료 GitHub Pages는 Public 저장소만 돼.
   - **Create repository**를 눌러.
3. **uploading an existing file** 링크를 누르고, 이 폴더의 파일을 **전부** 끌어다 놔.
   `index.html`, `shim.js`, `firebase-config.js`, `firestore.rules`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `.nojekyll`, `README.md`
   (`.nojekyll`이 숨김 파일이라 안 보이면 없어도 괜찮아.)
4. **Commit changes**를 눌러.
5. 저장소에서 **Settings → Pages**로 가.
   - Source: **Deploy from a branch**
   - Branch: **main** / **/(root)** → **Save**
6. 1~2분 기다리면 위쪽에 주소가 떠: `https://내아이디.github.io/gym-log/`

지금 들어가면 "firebase-config.js 설정이 비어 있어"라고 나와. 정상이야. 다음 단계에서 채울 거야.

## 2. Firebase 만들기 (약 10분)

1. https://console.firebase.google.com 에 Google 계정으로 들어가.
2. **프로젝트 추가** → 이름 `gym-log` → Google 애널리틱스는 **꺼도 돼** → 만들기.
3. 프로젝트 홈에서 **웹 아이콘 `</>`**을 눌러 앱을 등록해. 닉네임은 `gym-log-web`으로 하고, Hosting 체크는 안 해도 돼.
4. 화면에 나오는 `const firebaseConfig = { ... }` 안의 값을 복사해.
5. GitHub에서 `firebase-config.js`를 열고 연필 아이콘(편집)을 눌러. `REPLACE_ME` 자리에 그 값을 넣고 **Commit changes**를 눌러.

### 로그인 켜기
6. 왼쪽 메뉴 **빌드 → Authentication → 시작하기**로 가.
7. **로그인 방법** 탭에서:
   - **Google** → 사용 설정 → 지원 이메일 선택 → 저장
   - **이메일/비밀번호** → 사용 설정 → 저장
8. **설정 → 승인된 도메인 → 도메인 추가**에서 `내아이디.github.io`를 넣어. ← 이걸 안 하면 Google 로그인이 막혀.

### 데이터베이스 켜기
9. **빌드 → Firestore Database → 데이터베이스 만들기**로 가.
   - 위치: **europe-west3 (Frankfurt)**. 독일에서 제일 빠르고, 데이터가 EU 안에 있어.
   - **프로덕션 모드**로 시작해.
10. **규칙** 탭을 열고, 내용을 이 폴더의 `firestore.rules` 내용으로 **통째로 바꾼 다음 게시**해.
    이 규칙 덕분에 각자 자기 기록만 볼 수 있어. 꼭 해야 해!

## 3. 써보기

- `https://내아이디.github.io/gym-log/`를 열고 로그인해.
- **아이폰:** 사파리에서 열고 **공유 → 홈 화면에 추가**를 누르면 앱 아이콘이 생겨.
- **안드로이드:** 크롬 메뉴에서 **앱 설치**를 눌러.
- 친구한테는 주소만 보내주면 돼. 친구는 자기 계정으로 가입하고 자기 기록만 보게 돼.

## 기존 기록 옮기기

Claude 버전에 있는 기록은 자동으로 넘어오지 않아.
- 몸무게: 몸무게 탭의 **CSV 가져오기**를 쓰면 돼. Happy Scale CSV도 그대로 돼.
- 운동 기록: StrengthLog CSV를 다시 가져오거나, Claude한테 "운동 기록 CSV로 내보내줘"라고 하면 돼.

## 업데이트할 때

Claude한테 고친 `index.html`을 받으면, GitHub에서 같은 이름으로 다시 업로드(덮어쓰기)하면 끝이야. 1~2분 뒤에 반영돼.

## 비용

- GitHub Pages: 무료
- Firebase Spark: 무료 (하루 읽기 5만 회, 쓰기 2만 회까지). 친구 몇 명이 쓰는 정도면 절대 안 넘어.

## 공개 범위에 대한 메모

친구끼리만 쓰면 괜찮아. 대신 모르는 사람한테 널리 공개할 거면, 독일에서는 **Impressum**(운영자 정보)과 **Datenschutzerklärung**(개인정보처리방침) 페이지가 필요해.
