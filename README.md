# 서월빛 포트폴리오

> README v1.21 (2026-12-03)

게임 디자인 · 시나리오 · VFX 작업물을 모아 둔 개인 포트폴리오 사이트예요.
GitHub Pages로 배포하며, 각 프로젝트 페이지(hubintelli23.github.io)로 바로 이동할 수 있어요.

## 화면 구성

맨 위 메뉴에서 각 섹션으로 바로 이동할 수 있어요.

| 순서 | 섹션 | 내용 |
| --- | --- | --- |
| 0 | **제목 화면** | 이름(VFX 아티스트), 작업에 대한 한마디, 작업 방식, 연락처. 라이브러리에 미리보기 영상이 있으면 가장 최근 것이 옆에 자동 재생돼요. 글은 `index.html`의 `hero` 부분에서 고쳐요. |
| 1 | **라이브러리** | Blender로 만든 이펙트·모델링 갤러리. 영상은 마우스를 올리면 재생되고, 누르면 화면 가득 크게 볼 수 있어요(← → 키나 좌우로 밀어서 넘기기). 관리자는 업로드 · 다운로드 · 수정 · 삭제. |
| 2 | **게임 플레이** | 대표작은 크게, 나머지는 「다른 프로젝트 보기」 안에 접혀 있어요. 로고를 누르면 각 게임 페이지가 새 탭으로 열려요. 최근 7일 안에 업데이트가 있으면 작품 색 점, 마지막 업데이트 시각을 표시해요. |
| 3 | **게임 세계관 정리** | 대표작을 먼저 크게, 나머지는 「다른 작업 보기」에 접어 둬요. 검색·분류 중에는 전부 펼쳐져요. 검색과 분류 필터, 누르면 상세 보기. |
| ※ | **버추얼 Live2D · 에셋 판매** | 기본은 숨김. `data/extras.json`에서 켜야 방문자에게 보여요. |
| 4 | **업데이트 로그** | 포트폴리오와 각 프로젝트의 업데이트. 처음엔 3개, 「이전 기록 더 보기」로 펼쳐요. |
| 5 | **소개** | 짧은 소개, 사용 프로그램(라이브러리와 연동), 이메일 · X · 블로그 · GitHub. |

색은 사이트 전체 포인트 색 대신 **작품마다 고유 색**을 써요. `data/links.json`의 `color`에서 바꿀 수 있어요.
서체는 제목 Hahmlet, 본문 IBM Plex Sans KR(Google Fonts)이에요. 밝게/어둡게 보기를 지원하고, 휴대폰 화면에도 맞춰져 있어요.

## 프로젝트 링크 열기·닫기

- 아직 배포하지 않은 프로젝트는 링크를 닫아 둘 수 있어요. 닫힌 프로젝트는 게임 플레이에서 흐리게 「준비 중」으로 보이고 누를 수 없어요. 세계관 상세 창의 「플레이 페이지 열기」와 업데이트 로그의 링크도 함께 막혀요.
- **바꾸는 법:** 관리자 모드(` 또는 F2)에서 게임 플레이의 각 프로젝트 아래 「링크 열기」/「링크 닫기」를 눌러요. 바꾼 상태는 Supabase(`library_settings`)에 저장돼서 모든 방문자에게 바로 적용돼요. 저장 결과는 게임 플레이 목록 위에 안내 문구로 나와요. 실패하면 이유를 알려 주고 원래 상태로 되돌려요.
- **닫힌 링크:** 그 프로젝트 주소로 직접 들어가는 건 막지 않아요. 이 포트폴리오 안의 바로가기(게임 플레이, 세계관 상세 창, 업데이트 로그)만 막혀요.
- **기본값:** `data/links.json`의 `"open"` 값이에요. 지금은 Project KC와 코어 시드(AOM)만 `false`(닫힘)예요. 관리자 모드에서 한 번이라도 바꾼 프로젝트는 저장된 값이 우선해요.

## 대표작 바꾸기

`data/links.json`(게임 플레이)과 `data/projects.json`(세계관 정리)에서 `"featured": true`가 붙은 항목이 대표작이에요. 파일 안의 순서가 화면 순서예요.

## 사용 프로그램 (소개 ↔ 라이브러리 연동)

- 라이브러리에 작업을 올릴 때 고른 프로그램이 소개의 「사용 프로그램」에 자동으로 모여요. 예: `Blender  이펙트 영상 3개, 모델링 1개`
- 소개에서 프로그램 이름을 누르면 라이브러리로 올라가서 그 프로그램으로 만든 작업만 보여줘요. 「…로 만든 작업만 보는 중 ×」를 누르면 해제돼요.
- 라이브러리에 작업이 없는 프로그램(예: Unity)은 관리자 모드에서 소개 아래의 칸에 이름과 쓰는 곳을 적고 「추가」를 누르면 돼요.
- 관리자 모드에서는 모든 프로그램에 「수정」「빼기」가 있어요.
  - **수정:** 이름과 쓰는 곳을 고쳐요. 라이브러리 작업에 붙은 이름도 같이 바뀌어요. 예를 들어 Blender를 Blender 4.2로 바꾸면 Blender가 붙은 작업 전부가 바뀌어요.
  - **빼기:** 소개에서 지워요. 라이브러리 작업에 붙어 있던 표시도 함께 지워져요(지우기 전에 몇 개가 바뀌는지 물어봐요).
- 직접 추가한 프로그램은 라이브러리 업로드·수정 창의 프로그램 칩에도 나와요.
- 이 기능은 Supabase에 `library_settings` 표가 있어야 저장돼요. `supabase-setup.sql`을 SQL Editor에서 다시 실행하세요(기존 데이터는 그대로예요).

## 숨김 섹션 켜기 (버추얼 Live2D · 에셋 판매)

`data/extras.json`에서 `"enabled": false`를 `true`로 바꾸면 방문자에게 보여요. 꺼져 있을 때는 관리자 모드에서만 「비공개」 표시와 함께 미리 보여요.

```json
"shop": {
  "enabled": true,
  "title": "에셋 판매",
  "desc": "게임과 방송에 쓸 수 있는 이펙트, 모델, Live2D 에셋.",
  "items": [
    {
      "name": "베기 이펙트 팩",
      "image": "images/shop/slash-pack.png",
      "price": "5,000원",
      "desc": "Blender 원본, 영상 미리보기 포함",
      "link": "https://판매하는-곳-주소"
    }
  ]
}
```
- 결제는 사이트가 직접 하지 않고, `link`로 판매처(부스, 크몽, 스마트스토어 등)에 연결해요.
- 꺼져 있어도 내용은 사이트 파일에 들어 있어서, 페이지 소스를 열면 볼 수 있어요. 공개 전까지 비밀이어야 하는 정보는 넣지 마세요.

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
  (data/extras.json     버추얼 Live2D · 에셋 판매 섹션 내용과 켜기/끄기)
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
- **세계관별로 보기·검색:** 라이브러리 위의 「세계관」 줄에서 세계관을 고르면 그 세계관 작업만 보여요(작업이 있는 세계관만 나오고, 옆에 개수가 붙어요). 검색창은 고른 세계관·분류 안에서 제목, 설명, 사용 프로그램으로 찾아요. 세계관은 작업을 올리거나 「수정」할 때 고르는 「프로젝트」 칸으로 정해져요.
- 세계관 정리에서 작품을 열면 「이 세계관의 VFX 작업 보기」 버튼이 있어서 그 세계관 작업만 걸러진 라이브러리로 바로 이동해요.
- **첫 화면 대표 영상 바꾸기:** 관리자 모드에서 원하는 작업의 「첫 화면에 걸기」를 누르면 첫 화면 영상이 그걸로 바뀌어요(한 번에 하나). 「첫 화면에서 내리기」를 누르면 가장 최근 미리보기 영상으로 돌아가요. 미리보기(영상·이미지)가 있는 작업만 걸 수 있어요.
  - 이 기능은 Supabase에 `hero` 칸이 있어야 해요. SQL Editor에서 아래 한 줄을 실행하세요.
    `alter table public.library_items add column if not exists hero boolean not null default false;`
- 파일을 **여러 개 한 번에** 고르면 파일마다 따로 등록돼요. 제목은 파일 이름, 분류는 확장자로 자동으로 정해지고, 프로젝트·설명은 모두에 똑같이 들어가요.
- Supabase 무료 플랜은 파일당 50MB, 전체 1GB까지예요.
- `js/library-config.js`에는 공개용 키만 넣어요. service_role / Secret 키는 절대 넣지 마세요.

## 버전 기록

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| v1.20 | 2026-12-03 | 프로젝트 링크 열림/닫힘 (KC·AOM 기본 닫힘, 관리자 모드에서 켜고 끔) |
| v1.21 | 2026-12-03 | 링크 열기·닫기 수정 (즉시 반영, 저장 결과 안내, 실패 시 되돌림, 어디서든 클릭 차단) |
| v1.19 | 2026-12-03 | 라이브러리 세계관별 거르기·검색, 세계관 상세 창 연동 |
| v1.18 | 2026-12-03 | 사용 프로그램 이름·설명 수정, 모든 프로그램 빼기 |
| v1.17 | 2026-12-02 | 소개의 사용 프로그램을 라이브러리와 연동, 관리자 직접 추가 |
| v1.16.1 | 2026-12-02 | 제목 화면 연락처를 이름표+값 2×2 칸으로 정리 |
| v1.16 | 2026-12-02 | 라이브러리 크게 보기(뷰어) |
| v1.15 | 2026-12-02 | 첫 화면 대표 영상을 라이브러리에서 직접 지정 |
| v1.14 | 2026-12-02 | VFX 아티스트 중심 재정리(대표 이펙트 영상, 대표작 강조·나머지 접기), 가독성 개선 |
| v1.13 | 2026-12-02 | 디자인 개편(제목 화면, 작품별 색, 목록·갤러리형), 소개·연락처, 숨김 섹션(Live2D · 에셋 판매) |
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
