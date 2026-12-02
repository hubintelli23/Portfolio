# WORKS & PORTFOLIO

> README v1.12 (2026-12-02)

게임 디자인 · 시나리오 · VFX 작업물을 모아 둔 개인 포트폴리오 사이트예요.
GitHub Pages로 배포하며, 각 프로젝트 페이지(hubintelli23.github.io)로 바로 이동할 수 있어요.

## 화면 구성

맨 위 메뉴에서 각 섹션으로 바로 이동할 수 있어요. 섹션은 이 순서로 나와요.

| 순서 | 섹션 | 내용 |
| --- | --- | --- |
| 1 | **라이브러리** (LIBRARY) | 모델링 · 이펙트 영상 · 블렌더 파일 보관함. 파일마다 사용 프로그램(Blender 등)이 표시돼요. 방문자는 목록과 미리보기만, 관리자는 업로드 · 다운로드 · 수정 · 삭제를 할 수 있어요. |
| 2 | **게임 플레이** (PLAY) | 로고 아이콘을 누르면 각 게임 페이지가 새 탭으로 열려요. 최근 7일 안에 업데이트가 있으면 NEW, 마지막 업데이트 시각을 표시해요. |
| 3 | **게임 세계관 정리** (WORLDS) | 프로젝트별 개요와 설명. 검색, 분류(Game Design · Scenario · VFX & Art · App & Web) 필터, 상세 보기를 지원해요. |
| 4 | **업데이트 로그** (UPDATES) | 포트폴리오와 각 프로젝트의 업데이트를 최신순으로 보여줘요. 처음엔 3개, 「더 보기」로 더 펼쳐요. |

다크 / 라이트 테마를 지원하고, 휴대폰 화면에도 맞춰져 있어요.

## 프로젝트 목록

| 코드 | 제목 | 페이지 |
| --- | --- | --- |
| ATS | 《액팅소울》 시즌 1 - 0의 시대 | [project-ATS-0](https://hubintelli23.github.io/project-ATS-0/) |
| ATS | 《액팅소울》 시즌 2 - 신들의 종언 | [project-ATS-2](https://hubintelli23.github.io/project-ATS-2/) |
| Y | 『우리들의 시간』 | [project_Y_Test](https://hubintelli23.github.io/project_Y_Test/) |
| FD | Fade – Days | [Fade-Days](https://hubintelli23.github.io/Fade-Days/) |
| OO | 『오버랩 포스 웨이브』 | [project-OO](https://hubintelli23.github.io/project-OO/) |
| KL | Project KL (아카데미 이클립스) | [Project-KL](https://hubintelli23.github.io/Project-KL/) |
| KC | Project KC (Korea Culture) | [Project-KC](https://hubintelli23.github.io/Project-KC/) |
| GL | 『이클립스 세븐』 | [project-GL](https://hubintelli23.github.io/project-GL/) |
| XF | 『신스에테르』 | [project-XF](https://hubintelli23.github.io/project-XF/) |
| MFT | 『블루잉크 : 천년청묵』 | [project-MFT](https://hubintelli23.github.io/project-MFT/) |
| AOM | 『코어 시드 : 테라 휴마나』 (통합 본편) | [project-AOM](https://hubintelli23.github.io/project-AOM/) |

## 폴더 구조

```
index.html              페이지 본체
js/
  app.js                바로가기 · 업데이트 로그 · 작업물 아카이브 · 테마
  library.js            라이브러리 · 관리자 모드
  library-config.js     라이브러리(Supabase) 연결 설정
data/
  style.css             전체 디자인
  links.json            PLAY 바로가기 목록
  projects.json         WORKS 작업물 설명
  updates.json          포트폴리오 업데이트 기록
images/
  logos/                프로젝트 로고 (ats-s1, ats-s2, y, fd, oo, gl, xf, mft)
```

## 내용 고치는 법

코드는 건드리지 않고 `data/` 안의 JSON 파일만 고치면 돼요.

### 바로가기 추가 — `data/links.json`
```json
{
  "id": "KL",
  "code": "KL",
  "title": "Project KL",
  "subtitle": "아카데미 이클립스",
  "subtitleEn": "Season 1 Combat Prototype",
  "url": "https://hubintelli23.github.io/Project-KL/",
  "logo": "images/logos/kl.png",
  "logoBg": "dark"
}
```
- `logo`를 비워 두면 코드명 아이콘이 대신 나와요.
- `logoBg`: 밝은 색 로고는 `"dark"`, 진한 색 로고는 `"light"`.

### 작업물 추가 — `data/projects.json`
```json
{
  "id": 12,
  "code": "KL",
  "title": "Project KL (아카데미 이클립스)",
  "category": "Game Design",
  "summary": "한 줄 개요",
  "description": "본문 설명. 줄을 바꾸려면 \n 을 넣어요.",
  "thumbnail": "images/logos/kl.png",
  "thumbnailFit": "contain",
  "thumbnailBg": "dark",
  "youtubeId": "",
  "gallery": [],
  "date": "2026.11",
  "tags": ["Action JRPG", "IF World"]
}
```
- `category`: `Game Design` · `Scenario` · `VFX & Art` · `App & Web`
- 스크린샷을 썸네일로 쓸 때는 `thumbnailFit`을 `"cover"`로 바꿔요.
- `youtubeId`에 영상 ID를 넣으면 상세 보기에 영상이 나와요.

### 업데이트 기록 — `data/updates.json`
```json
{
  "date": "2026-12-01",
  "time": "00:31",
  "project": "PORTFOLIO",
  "version": "v1.9",
  "type": "기능",
  "title": "업데이트 제목",
  "items": ["바뀐 내용 1", "바뀐 내용 2"]
}
```
- `project`: `links.json`의 `id`(ATS-0, Y, OO …) 또는 `PORTFOLIO`
- `type`: `기능` · `수정` · `콘텐츠` · `디자인`
- `time`은 빼도 돼요. 날짜와 시간 순으로 자동 정렬돼요.

### 다른 프로젝트의 업데이트
다른 프로젝트 업데이트는 자동으로 모여요.
1. 프로젝트 저장소에 `updates.json`이 있으면 그 기록을 보여줘요. 위와 같은 형식이고 `project` 칸은 빼도 돼요.
2. 없으면 그 저장소의 GitHub 커밋 기록을 날짜별로 묶어 보여줘요.

## 라이브러리 (관리자 모드)

파일은 Supabase에 보관해요. 처음 설정 방법은 `LIBRARY-SETUP.md`를 보세요.

- 키보드의 **`** (숫자 1 왼쪽 키) 또는 **F2**를 누르면 비밀번호 입력창이 열려요. 비밀번호를 입력하면 관리자 모드로 들어가요.
  - 휴대폰에서는 **LIBRARY 제목을 2초 안에 5번** 탭해요.
  - 관리자 모드에서 다시 누르면 나갈지 물어봐요. 로그아웃하기 전까지는 유지돼요.
- 원본 파일은 비공개로 보관돼서 관리자만 받을 수 있어요. 미리보기(이미지 · 영상)는 공개돼요.
- 올릴 때 **사용 프로그램**을 고를 수 있어요(Blender, Unity, Maya, After Effects 등). 목록에 없는 건 직접 입력하고, .blend · .psd · .aep처럼 확장자로 알 수 있는 건 자동으로 체크돼요.
  - 이 기능은 Supabase에 `tools` 칸이 있어야 저장돼요. `supabase-setup.sql`을 다시 실행하거나 아래 한 줄을 SQL Editor에서 실행하세요.
    `alter table public.library_items add column if not exists tools text[] not null default '{}';`
- 파일을 **여러 개 한 번에** 고르면 파일마다 따로 등록돼요. 제목은 파일 이름, 분류는 확장자로 자동으로 정해지고, 프로젝트·설명은 모두에 똑같이 들어가요.
- Supabase 무료 플랜은 파일당 50MB, 전체 1GB까지예요.
- `js/library-config.js`에는 공개용 키만 넣어요. service_role / Secret 키는 절대 넣지 마세요.

## 버전 기록

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| v1.12 | 2026-12-02 | 레이아웃 정리(라이브러리 → 게임 플레이 → 세계관 → 업데이트 로그), 섹션 메뉴, 사용 프로그램 표시 |
| v1.11.1 | 2026-12-01 | 업로드 실패 원인 표시, 연속 실패 시 중단 |
| v1.11 | 2026-12-01 | 라이브러리 일괄 업로드, Supabase 연결, 연결 실패 원인 표시 |
| v1.10 | 2026-12-01 | 관리자 모드 단축키(` · F2) 진입, 휴대폰은 LIBRARY 제목 5번 탭 |
| v1.9.1 | 2026-12-01 | 폴더 정리에 맞춰 경로 수정 (CSS → data/, JS → js/) |
| v1.9 | 2026-12-01 | 라이브러리 파일 수정, 관리자 모드 비밀번호 로그인 |
| v1.8 | 2026-12-01 | 라이브러리 · 관리자 모드, 작업물 설명 보강, App & Web 분류, Project KC |
| v1.7.1 | 2026-11-20 | Project KL 바로가기 |
| v1.7 | 2026-11-16 | 업데이트 로그 즉시 갱신 |
| v1.6 | 2026-11-16 | 업데이트 시간 표시 |
| v1.5 | 2026-11-16 | 다른 프로젝트 업데이트 자동 수집 |
| v1.4 | 2026-11-16 | 업데이트 로그 |
| v1.3 | 2026-11-16 | 작업물 썸네일 수정 |
| v1.2 | 2026-11-16 | 프로젝트 임시 로고 6종 |
| v1.1 | 2026-11-16 | 프로젝트 바로가기 |
| v1.0 | 2026-11-14 | 레이아웃 복구 |
