/* Portfolio library-config.js v1.26.2 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.26.1 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.26 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.25 (2026-12-03) : 변경 없음 (버전 맞춤) — Supabase 주소·Publishable 키 입력 완료
   라이브러리(Supabase) 연결 설정 — Supabase 프로젝트를 만든 뒤 아래 두 값을 채워 주세요.
   - SUPABASE_URL : Project Settings → API (또는 Data API)의 Project URL
   - SUPABASE_KEY : 같은 화면의 anon public 키 또는 Publishable 키 (sb_publishable_…)
   이 키는 공개용이라 사이트에 넣어도 괜찮아요. 실제 권한은 Supabase의 보안 규칙(RLS)이 막아 줍니다.
   ※ service_role 키나 Secret 키는 절대 넣지 마세요. */
window.LIBRARY_CONFIG = {
    SUPABASE_URL: 'https://ijjmaufgebtiejhpcnvc.supabase.co',
    SUPABASE_KEY: 'sb_publishable_kjB969Os_3FywSXs_nBDbQ_H7XNXJFQ',   // Publishable 키 (공개용)

    // 관리자 계정 이메일 — 로그인 창에는 비밀번호만 입력하고, 이 주소로 로그인해요.
    // 사이트 코드에 그대로 보이니 실제 메일 말고 아래 같은 가짜 주소를 쓰는 걸 권해요.
    // (supabase-setup.sql과 Supabase 관리자 계정의 이메일도 똑같이 맞춰 주세요)
    ADMIN_EMAIL: 'admin@portfolio.local',

    // 저장 공간 이름 (supabase-setup.sql과 같아야 함)
    FILE_BUCKET: 'library-files',        // 원본 파일 (비공개, 관리자만 다운로드)
    PREVIEW_BUCKET: 'library-previews',  // 썸네일·미리보기 영상 (공개)
    TABLE: 'library_items',

    // Supabase 무료 플랜의 파일당 최대 크기 (MB). 유료 플랜으로 올리면 늘려도 돼요.
    MAX_FILE_MB: 50
};
