# 라이브러리 설정 방법 (v1.9)

라이브러리는 파일을 Supabase에 보관해요. 처음 한 번만 아래 순서대로 설정하면 돼요. (약 10분)

## 1. Supabase 프로젝트 만들기
1. https://supabase.com 에 가입하고 **New project**를 눌러요.
2. 이름(예: portfolio-library), 데이터베이스 비밀번호, 지역(Northeast Asia (Seoul))을 정하고 만들어요.

## 2. 설정 SQL 실행
1. Supabase 왼쪽 메뉴 **SQL Editor**에 `supabase-setup.sql` 내용을 통째로 붙여 넣고 **Run**을 눌러요.
   - 목록 테이블, 원본 보관함(비공개), 미리보기 보관함(공개), 보안 규칙이 한 번에 만들어져요.

## 3. 관리자 계정 만들기
1. 왼쪽 메뉴 **Authentication → Users → Add user → Create new user**
2. 이메일은 **admin@portfolio.local**, 비밀번호는 관리자 모드에 쓸 비밀번호를 넣고, **Auto Confirm User**를 켠 채로 만들어요.
   - 사이트에서는 이 비밀번호만 입력하면 관리자 모드로 들어가요.
   - 이메일은 사이트 코드에 보이기 때문에 실제 메일 대신 가짜 주소를 써요. Supabase가 이 주소를 받아 주지 않으면 실제 메일을 쓰고, `library-config.js`의 `ADMIN_EMAIL`과 `supabase-setup.sql`의 주소를 같은 메일로 바꿔 다시 Run 해 주세요. 이때는 그 메일이 사이트 코드에 보여요.
   - 비밀번호는 다른 곳에서 쓰지 않는 길고 새로운 걸로 정해 주세요. 이 비밀번호 하나로 원본을 받을 수 있어요.
3. **Authentication → Sign In / Providers**(또는 Settings)에서 **Allow new users to sign up**을 꺼요.
   - 다른 사람이 가입하지 못하게 막는 거예요. (가입하더라도 관리자 이메일이 아니면 아무 권한이 없지만, 꺼 두는 게 깔끔해요.)

## 4. 사이트에 연결
1. 왼쪽 메뉴 **Project Settings → API**(또는 Data API / API Keys)에서 두 값을 복사해요.
   - **Project URL** (https://xxxx.supabase.co)
   - **anon public** 키 또는 **Publishable** 키 (sb_publishable_…)
2. `library-config.js`의 `SUPABASE_URL`, `SUPABASE_KEY`에 붙여 넣고 저장소에 올려요.
   - 이 두 값은 공개용이라 사이트에 있어도 괜찮아요.
   - **service_role 키나 Secret 키는 절대 넣지 마세요.** (모든 권한이 열려요)

## 5. 사용하기
- 사이트의 LIBRARY 섹션에서 **관리자** 버튼 → 3번에서 정한 비밀번호 입력
- 로그인하면 **파일 올리기** 칸과 각 파일의 **다운로드·수정·삭제** 버튼이 나타나요.
- 한 번 로그인한 기기는 **로그아웃할 때까지** 관리자 모드가 유지돼요. 다른 사람과 같이 쓰는 컴퓨터에서는 꼭 로그아웃해 주세요.
- **수정**에서는 제목·분류·프로젝트·설명을 고치거나, 원본·미리보기 파일을 새 파일로 바꾸거나, 미리보기를 지울 수 있어요.
- 방문자는 목록, 설명, 미리보기(이미지·영상)만 볼 수 있고 원본은 받을 수 없어요.

## 알아두기
- 무료 플랜은 **파일당 50MB, 전체 1GB**까지예요. 큰 .blend는 압축(zip)하거나, 텍스처를 빼서 올리면 줄어들어요.
- 무료 플랜 프로젝트는 **일주일 동안 아무 요청이 없으면 일시 정지**돼요. 대시보드에서 Restore를 누르면 다시 켜져요.
- 이펙트 영상은 원본을 올릴 때 "이 파일을 미리보기로도 공개"를 켜면 방문자가 바로 재생할 수 있어요.
