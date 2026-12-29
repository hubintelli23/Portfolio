/* Portfolio library.js v1.26.3 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.26.1 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.26 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.25 (2026-12-03) : 작업 목록 접기·펼치기 (이 브라우저에 기억)
   v1.24 (2026-12-03) : 세계관 정리에 VFX 보이기 — 관리자가 이펙트 작업을 「세계관에 걸기」로 고름 (visibility.worldVfxIds)
   v1.23 (2026-12-03) : 게임 플레이 「위에 보이기 / 접어 두기」 저장 (library_settings 'featured')
   v1.22 (2026-12-03) : 방문자에게 숨기기 — 분류 통째로(블렌더 파일 등) 또는 작업 하나씩 (library_settings 'visibility')
   v1.21 : 링크 열기/닫기 저장 결과를 확실히 알려 주고, 불러오기 전에 누른 경우도 처리
   v1.20 : 프로젝트 링크 열림/닫힘 저장 (library_settings 'links'), 관리자 모드에서만 바꾸기
   v1.19 (2026-12-03) : 세계관별로 거르기 + 라이브러리 검색, 세계관 상세 창과 연동
   v1.18 (2026-12-03) : 사용 프로그램 이름·설명 수정, 모든 프로그램 빼기 (라이브러리 작업에도 함께 반영)
   v1.17 (2026-12-02) : 소개의 「사용 프로그램」을 라이브러리와 연동 (자동 집계 + 관리자 직접 추가), 프로그램별로 라이브러리 걸러 보기
   v1.16 (2026-12-02) : 미리보기 크게 보기(뷰어) — 누르면 화면 가득, 좌우로 넘기기
   v1.15 (2026-12-02) : 첫 화면 대표 영상을 관리자가 직접 지정 (「첫 화면에 걸기」)
   v1.14 (2026-12-02) : 첫 화면 대표 이펙트 영상(가장 최근 미리보기) 표시
   v1.13 (2026-12-02) : 갤러리형 카드(미리보기 중심), 영상은 마우스를 올리면 재생, 방문자에게는 파일 정보 숨김
   v1.12 (2026-12-02) : 사용 프로그램(tools) 선택·표시, 확장자로 자동 체크
   v1.11.1 (2026-12-01) : 업로드 실패 원인을 실제 오류로 표시, 같은 이유로 연속 실패하면 중단
   v1.11 (2026-12-01) : 여러 파일 한 번에 올리기 (일괄 업로드)
   v1.10.1 (2026-12-01) : 연결 실패 원인을 구체적으로 표시
   v1.10 (2026-12-01) : 관리자 모드를 단축키(` 또는 F2)로 진입, 휴대폰은 LIBRARY 제목 5번 탭
   v1.9 (2026-12-01) : 올린 파일 수정 기능 (제목·분류·프로젝트·설명, 원본·미리보기 교체), 관리자 모드는 비밀번호만 입력
   v1.8 : 라이브러리 첫 버전
   라이브러리 : 모델링·이펙트 영상·블렌더 파일 보관함 (Supabase 사용)
   - 방문자   : 목록, 설명, 미리보기(이미지·영상) 보기
   - 관리자   : 로그인 후 업로드, 원본 다운로드, 수정, 삭제
   실제 권한(업로드·다운로드·삭제)은 Supabase 보안 규칙(RLS)이 막기 때문에,
   이 코드를 누가 보더라도 관리자 계정 없이는 원본을 받을 수 없어요. */
document.addEventListener('DOMContentLoaded', () => {
    const cfg = window.LIBRARY_CONFIG || {};
    const section = document.getElementById('library-section');
    if (!section) return;

    const $ = (id) => document.getElementById(id);
    const listEl = $('library-list');
    const filterEl = $('library-filter');
    const statusEl = $('library-status');
    const adminBar = $('library-admin-bar');
    const adminEmailEl = $('library-admin-email');
    const logoutBtn = $('library-logout-btn');
    const uploadForm = $('library-upload-form');
    const uploadMsg = $('library-upload-msg');
    const projectSelect = $('library-project');
    const loginDialog = $('library-login');
    const loginForm = $('library-login-form');
    const loginMsg = $('library-login-msg');

    const CATEGORIES = {
        model: '모델링',
        effect: '이펙트 영상',
        blend: '블렌더 파일',
        etc: '기타'
    };
    const MAX_BYTES = (cfg.MAX_FILE_MB || 50) * 1024 * 1024;

    // 사용 프로그램 목록 (체크 칩) — 목록에 없는 건 직접 입력 칸에
    const TOOLS = ['Blender', 'Unity', 'Unreal Engine', 'Maya', '3ds Max', 'ZBrush', 'Substance Painter',
        'Houdini', 'EmberGen', 'Photoshop', 'After Effects', 'Premiere Pro', 'Clip Studio', 'Spine'];
    // 확장자로 알 수 있는 프로그램은 자동 체크
    const TOOL_BY_EXT = {
        blend: 'Blender', unitypackage: 'Unity', prefab: 'Unity', uasset: 'Unreal Engine', umap: 'Unreal Engine',
        ma: 'Maya', mb: 'Maya', max: '3ds Max', ztl: 'ZBrush', zpr: 'ZBrush', spp: 'Substance Painter', sbsar: 'Substance Painter',
        hip: 'Houdini', hiplc: 'Houdini', hipnc: 'Houdini', psd: 'Photoshop', aep: 'After Effects', prproj: 'Premiere Pro',
        clip: 'Clip Studio', spine: 'Spine'
    };
    let toolsColumnMissing = false;   // Supabase에 tools 칸이 아직 없으면 true (프로그램 없이 저장)

    function autoTool(fileName) {
        const ext = (fileName.split('.').pop() || '').toLowerCase().replace(/\d+$/, '');
        return TOOL_BY_EXT[ext] || '';
    }

    // 칩 목록 = 기본 목록 + 소개에서 직접 추가한 프로그램 (고른 상태는 유지)
    function renderToolPicker(el) {
        const checked = new Set([...el.querySelectorAll('input:checked')].map(i => i.value));
        const extra = [...new Set([
            ...(Array.isArray(window.__libraryManualTools) ? window.__libraryManualTools : []).map(m => m.name),
            ...(Array.isArray(window.__libraryUsedTools) ? window.__libraryUsedTools : [])
        ])].filter(n => n && !TOOLS.includes(n));
        el.innerHTML = [...TOOLS, ...extra].map(t =>
            `<label class="tool-chip"><input type="checkbox" value="${esc(t)}" ${checked.has(t) ? 'checked' : ''}><span>${esc(t)}</span></label>`
        ).join('');
    }

    function readTools(pickerEl, otherInput) {
        const picked = [...pickerEl.querySelectorAll('input:checked')].map(i => i.value);
        const other = String(otherInput?.value || '').split(/[,，、]/).map(t => t.trim()).filter(Boolean);
        return [...new Set([...picked, ...other])].slice(0, 12);
    }

    function setTools(pickerEl, otherInput, tools) {
        const list = Array.isArray(tools) ? tools : [];
        pickerEl.querySelectorAll('input').forEach(i => { i.checked = list.includes(i.value); });
        const chips = [...pickerEl.querySelectorAll('input')].map(i => i.value);
        if (otherInput) otherInput.value = list.filter(t => !chips.includes(t)).join(', ');
    }

    function checkTool(pickerEl, tool) {
        const box = [...pickerEl.querySelectorAll('input')].find(i => i.value === tool);
        if (box) box.checked = true;
    }

    // tools 칸이 없는 예전 설정이면 tools를 빼고 다시 저장
    const isMissingToolsColumn = (err) => /tools/i.test(String(err?.message || '')) && /column|schema cache/i.test(String(err?.message || ''));
    async function saveRow(run, row) {
        let res = await run(toolsColumnMissing ? withoutTools(row) : row);
        if (res.error && !toolsColumnMissing && isMissingToolsColumn(res.error)) {
            toolsColumnMissing = true;
            console.warn('[라이브러리] tools 칸이 없어 사용 프로그램 없이 저장했어요. SQL로 칸을 추가해 주세요.');
            res = await run(withoutTools(row));
        }
        return res;
    }
    function withoutTools(row) { const { tools, ...rest } = row; return rest; }

    let client = null;
    let setupProblem = '';   // 연결이 안 될 때 이유 (관리자 입력창에 표시)
    let session = null;
    let items = [];
    let filter = 'all';
    let filterTool = '';   // 소개의 사용 프로그램을 눌렀을 때 그 프로그램 작업만 보기

    // 방문자에게 숨기기 (library_settings 'visibility')
    //  - hiddenCategories : 분류 통째로 숨김 (예: ['blend'] → 블렌더 파일 전부)
    //  - hiddenIds        : 작업 하나씩 숨김
    //  관리자 모드에서는 숨긴 작업도 흐리게 보이고, 방문자 화면·첫 화면·개수·소개의 프로그램 집계에서는 빠짐
    //  - worldVfxIds      : 「세계관에 걸기」로 고른 이펙트 작업 (세계관 정리 목록·상세 창에 보임)
    let visibility = { hiddenCategories: [], hiddenIds: [], worldVfxIds: [] };
    const isWorldVfx = (i) => visibility.worldVfxIds.includes(String(i.id));
    const WORLD_VFX_AUTO = 3;   // 고른 게 없는 세계관은 최근 이펙트를 이만큼 자동으로 보여 줌
    const isHidden = (i) => visibility.hiddenCategories.includes(i.category)
        || visibility.hiddenIds.map(String).includes(String(i.id));
    const publicItems = () => items.filter(i => !isHidden(i));
    const pool = () => session ? items : publicItems();
    let projectNames = {};
    const projectColors = {};   // 코드명 → 작품 고유 색

    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    function formatSize(bytes) {
        if (!bytes) return '';
        const units = ['B', 'KB', 'MB', 'GB'];
        let v = bytes, i = 0;
        while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
        return `${v >= 10 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
    }

    function formatDate(iso) {
        const d = new Date(iso);
        if (isNaN(d)) return '';
        return d.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
            .replace(/\s/g, '').replace(/\.$/, '');
    }

    // 확장자로 분류 추측
    function guessCategory(fileName) {
        const ext = (fileName.split('.').pop() || '').toLowerCase();
        if (ext === 'blend' || /^blend\d+$/.test(ext)) return 'blend';
        if (['fbx', 'obj', 'glb', 'gltf', 'stl', 'dae', 'usd', 'usdz', 'abc', 'ply', '3ds'].includes(ext)) return 'model';
        if (['mp4', 'webm', 'mov', 'mkv', 'avi', 'gif'].includes(ext)) return 'effect';
        return 'etc';
    }

    const previewKind = (file) => file?.type?.startsWith('video/') ? 'video'
        : file?.type?.startsWith('image/') ? 'image' : null;

    // Supabase 저장소 경로는 영문·숫자 위주로 (원래 이름은 DB에 보관)
    function safeKey(name) {
        const dot = name.lastIndexOf('.');
        const base = (dot > 0 ? name.slice(0, dot) : name).normalize('NFKD').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'file';
        const ext = dot > 0 ? name.slice(dot + 1).replace(/[^A-Za-z0-9]/g, '').toLowerCase() : '';
        const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        return `${stamp}-${base.slice(0, 60)}${ext ? '.' + ext : ''}`;
    }

    const setStatus = (text) => { statusEl.textContent = text || ''; };

    // ---------------------------------------------------------
    // 시작
    // ---------------------------------------------------------
    async function init() {
        renderFilter();
        loadProjectNames();

        setupProblem = !window.LIBRARY_CONFIG
            ? 'js/library-config.js를 불러오지 못했어요. 파일 위치(js 폴더)와, 고친 부분의 따옴표·쉼표가 빠지지 않았는지 확인해 주세요.'
            : !cfg.SUPABASE_URL
                ? 'library-config.js의 SUPABASE_URL이 비어 있어요.'
                : !cfg.SUPABASE_KEY
                    ? 'library-config.js의 SUPABASE_KEY가 비어 있어요. 키를 넣었다면 예전 파일이 남아 있는 거예요. 1~10분 뒤 Ctrl+Shift+R로 새로고침해 주세요.'
                    : /^sb_secret_/.test(cfg.SUPABASE_KEY)
                        ? 'Secret 키가 들어가 있어요! 바로 지우고 Publishable 키를 넣어 주세요. (Supabase에서 Secret 키도 새로 발급받는 게 안전해요)'
                        : !window.supabase?.createClient
                            ? 'Supabase 프로그램(cdn.jsdelivr.net)을 불러오지 못했어요. 광고 차단 확장 프로그램을 끄거나 인터넷 연결을 확인해 주세요.'
                            : '';
        if (setupProblem) {
            console.warn('[라이브러리]', setupProblem);
            listEl.innerHTML = `<p class="library-empty">공개된 작업이 아직 없습니다.</p>`;
            return;
        }

        client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
        loadLinkStates();
        const { data } = await client.auth.getSession();
        setSession(data?.session || null);
        client.auth.onAuthStateChange((_event, s) => setSession(s));
        await loadItems();
    }

    async function loadProjectNames() {
        try {
            const res = await fetch('data/links.json?v=1.26.3');
            const links = await res.json();
            const seen = new Set();
            const options = '<option value="">프로젝트 없음</option>' + links
                .filter(l => { const k = l.code; if (seen.has(k)) return false; seen.add(k); return true; })
                .map(l => {
                    const name = l.title.replace(/[《》『』]/g, '');
                    projectNames[l.code] = name;
                    if (l.color) projectColors[l.code] = l.color;
                    return `<option value="${esc(l.code)}">${esc(l.code)} · ${esc(name)}</option>`;
                }).join('');
            projectSelect.innerHTML = options;
            editForm.elements.project.innerHTML = options;
            if (items.length) renderItems();
        } catch { /* 프로젝트 선택 없이도 업로드 가능 */ }
    }

    // ---------------------------------------------------------
    // 관리자 로그인 상태
    // ---------------------------------------------------------
    function setSession(s) {
        session = s;
        const isAdmin = !!session;
        section.classList.toggle('is-admin', isAdmin);
        document.body.classList.toggle('is-admin', isAdmin);   // 숨김 섹션 미리 보기
        adminBar.hidden = !isAdmin;
        uploadForm.hidden = !isAdmin;
        if (adminEmailEl) adminEmailEl.textContent = '';
        renderFilter();
        renderItems();
        emitLinkState();
    }

    // ---------------------------------------------------------
    // 프로젝트 링크 열림/닫힘 (게임 플레이 섹션, app.js와 이벤트로 주고받음)
    // ---------------------------------------------------------
    // links    : { 링크 id: true(열림) / false(닫힘) }
    // featured : { 링크 id: true(위에 크게) / false(「다른 프로젝트」에 접어 둠) }
    // 저장된 것만 들어 있고, 나머지는 links.json 기본값
    let linkStates = {};
    let featuredStates = {};
    let linkStatesReady = false;
    let linkLoad = null;

    function emitLinkState() {
        document.dispatchEvent(new CustomEvent('library:links-state', {
            detail: { links: linkStates, featured: featuredStates, isAdmin: !!session, ready: linkStatesReady }
        }));
    }

    const asMap = (v) => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};

    function loadLinkStates() {
        linkLoad = (async () => {
            try {
                const { data, error } = await client.from('library_settings').select('key, value').in('key', ['links', 'featured']);
                if (error) console.warn('[링크 상태]', error.message);
                const rows = Object.fromEntries((data || []).map(r => [r.key, r.value]));
                linkStates = asMap(rows.links);
                featuredStates = asMap(rows.featured);
                linkStatesReady = !error;
            } catch (err) {
                console.warn('[링크 상태]', err);
            }
            emitLinkState();
        })();
        return linkLoad;
    }

    function linkFail(id, message) {
        document.dispatchEvent(new CustomEvent('library:link-error', { detail: { id, message } }));
        emitLinkState();   // 화면을 저장된 상태로 되돌림
    }

    // kind : 'links'(열기·닫기) 또는 'featured'(위에 보이기·접어 두기)
    document.addEventListener('library:set-link', async (e) => {
        const { id, kind = 'links', value } = e.detail || {};
        const val = e.detail && 'open' in e.detail ? e.detail.open : value;
        if (!id || !['links', 'featured'].includes(kind)) return;
        if (!client) return linkFail(id, setupProblem || '라이브러리(Supabase)에 연결되지 않아 저장하지 못했어요.');
        if (!session) return linkFail(id, '관리자 로그인이 풀렸어요. ` 또는 F2로 다시 로그인해 주세요.');
        if (linkLoad) await linkLoad;   // 저장된 상태를 먼저 받아 와야 다른 링크 상태를 덮어쓰지 않음

        const current = kind === 'links' ? linkStates : featuredStates;
        const next = { ...current, [id]: !!val };
        const { data, error } = await client.from('library_settings')
            .upsert({ key: kind, value: next, updated_at: new Date().toISOString() })
            .select('value');
        if (error || !data || !data.length) {
            console.error('[링크 저장]', error || '저장된 줄이 없음 (권한 확인 필요)');
            const msg = error?.message || '';
            return linkFail(id,
                /library_settings|relation|schema cache|does not exist/i.test(msg)
                    ? '저장하려면 Supabase에 library_settings 표가 필요해요. supabase-setup.sql을 SQL Editor에서 다시 실행해 주세요.'
                : /row-level security|permission|policy|42501/i.test(msg) || !error
                    ? '저장 권한이 없어요. 관리자 계정(admin@portfolio.local)으로 로그인했는지, supabase-setup.sql을 실행했는지 확인해 주세요.'
                    : `저장하지 못했어요. (${msg || '알 수 없는 오류'})`);
        }
        const saved = asMap(data[0].value);
        if (kind === 'links') linkStates = saved; else featuredStates = saved;
        linkStatesReady = true;
        emitLinkState();
        document.dispatchEvent(new CustomEvent('library:link-saved', { detail: { id, kind, value: saved[id] === true, open: saved[id] === true } }));
    });

    // 관리자 모드 열기 : 이미 관리자면 나갈지 물어봄
    async function toggleAdmin() {
        if (loginDialog.open || editDialog.open || document.querySelector('.library-viewer[open]')) return;
        if (session) {
            if (confirm('관리자 모드에서 나갈까요?')) await client.auth.signOut();
            return;
        }
        loginForm.reset();
        loginMsg.textContent = client ? '' : (setupProblem || '라이브러리 연결 설정(library-config.js)이 아직 끝나지 않았어요.');
        loginDialog.showModal();
        loginForm.querySelector('input[type="password"]').focus();
    }

    // 단축키 : ` (숫자 1 왼쪽 키) 또는 F2
    // ` 는 검색창 등 글을 쓰는 중에는 무시 (F2는 어디서든 동작)
    document.addEventListener('keydown', (e) => {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
        const isF2 = e.key === 'F2';
        const isBackquote = e.code === 'Backquote' || e.key === '`';
        if (!isF2 && !(isBackquote && !typing)) return;
        e.preventDefault();
        toggleAdmin();
    });

    // 휴대폰 : LIBRARY 제목을 2초 안에 5번 탭
    let taps = [];
    $('library-section-title').addEventListener('click', () => {
        const now = Date.now();
        taps = taps.filter(t => now - t < 2000).concat(now);
        if (taps.length >= 5) {
            taps = [];
            toggleAdmin();
        }
    });
    $('library-login-cancel').addEventListener('click', () => loginDialog.close());

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client) return;
        const fd = new FormData(loginForm);
        loginMsg.textContent = '로그인 중…';
        const { error } = await client.auth.signInWithPassword({
            email: cfg.ADMIN_EMAIL,
            password: String(fd.get('password') || '')
        });
        if (error) {
            loginMsg.textContent = '비밀번호가 맞지 않아요.';
            return;
        }
        loginForm.reset();
        loginDialog.close();
    });

    logoutBtn.addEventListener('click', async () => {
        if (client) await client.auth.signOut();
    });

    // ---------------------------------------------------------
    // 목록
    // ---------------------------------------------------------
    async function loadItems() {
        setStatus('불러오는 중…');
        const { data, error } = await client
            .from(cfg.TABLE)
            .select('*')
            .order('created_at', { ascending: false });
        if (error) {
            console.error(error);
            setStatus('');
            listEl.innerHTML = `<p class="library-empty">라이브러리를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>`;
            return;
        }
        items = data || [];
        await loadVisibility();
        renderFilter();
        loadManualTools();
        setStatus('');
        renderItems();
    }

    // ---------------------------------------------------------
    // 거르기 : 세계관 + 분류 + 사용 프로그램 + 검색어 (모두 겹쳐서 적용)
    // ---------------------------------------------------------
    const worldFilterEl = $('library-world-filter');
    const searchEl = $('library-search');
    let filterWorld = '';      // '' = 전체, '__none' = 세계관 없음, 그 밖에는 코드명 (ATS, Y …)
    let searchText = '';

    const NO_WORLD = '__none';
    const worldName = (code) => code ? (projectNames[code] || code) : '세계관 없음';

    function matchesSearch(i) {
        const q = searchText.trim().toLowerCase();
        if (!q) return true;
        const hay = [
            i.title, i.description, CATEGORIES[i.category], worldName(i.project), i.project,
            ...(Array.isArray(i.tools) ? i.tools : []),
            session ? i.file_name : ''
        ].join(' ').toLowerCase();
        return q.split(/\s+/).every(word => hay.includes(word));
    }

    const matchesFilter = (i) => (filter === 'all' || i.category === filter)
        && (!filterTool || (Array.isArray(i.tools) && i.tools.includes(filterTool)))
        && (!filterWorld || (filterWorld === NO_WORLD ? !i.project : i.project === filterWorld))
        && matchesSearch(i);

    // 세계관 줄 : 작업이 있는 세계관만, 작품 고유 색 점과 개수 표시
    function renderWorldFilter() {
        if (!worldFilterEl) return;
        const counts = {};
        pool().forEach(i => { const k = i.project || NO_WORLD; counts[k] = (counts[k] || 0) + 1; });
        const order = Object.keys(projectNames);
        const keys = Object.keys(counts).sort((a, b) =>
            (a === NO_WORLD) - (b === NO_WORLD) || (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
        if (filterWorld && !counts[filterWorld]) filterWorld = '';
        // 세계관이 하나뿐이면 줄을 숨김
        worldFilterEl.hidden = keys.length < 2;
        const row = worldFilterEl.closest('.library-filter-row');
        if (row) row.hidden = keys.length < 2;
        worldFilterEl.innerHTML = `<button type="button" class="filter-btn ${!filterWorld ? 'active' : ''}" data-world="">전체 <span class="filter-count">${pool().length}</span></button>`
            + keys.map(k => {
                const color = k === NO_WORLD ? '' : projectColors[k];
                return `<button type="button" class="filter-btn world-chip ${filterWorld === k ? 'active' : ''}" data-world="${esc(k)}" style="${color ? `--world: ${esc(color)}` : ''}">${esc(k === NO_WORLD ? '세계관 없음' : worldName(k))} <span class="filter-count">${counts[k]}</span></button>`;
            }).join('');
        // 세계관 정리(app.js)에서 쓸 수 있도록 세계관별 작업 수를 알려 줌
        const publicCounts = {};
        publicItems().forEach(i => { const k = i.project || NO_WORLD; publicCounts[k] = (publicCounts[k] || 0) + 1; });
        window.__libraryWorldCounts = publicCounts;
        document.dispatchEvent(new CustomEvent('library:counts', { detail: publicCounts }));
    }

    if (worldFilterEl) {
        worldFilterEl.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-world]');
            if (!btn) return;
            filterWorld = btn.dataset.world;
            renderItems();
        });
    }
    if (searchEl) {
        searchEl.addEventListener('input', () => {
            searchText = searchEl.value;
            renderItems();
        });
    }

    // ---------------------------------------------------------
    // 작업 목록 접기·펼치기 (접었는지 이 브라우저에 기억)
    // ---------------------------------------------------------
    const bodyEl = $('library-body');
    const bodySummary = $('library-body-summary');
    const BODY_KEY = 'portfolio-library-open';
    function updateBodySummary() {
        if (!bodyEl || !bodySummary) return;
        const n = pool().length;
        bodySummary.textContent = bodyEl.open ? '작업 목록 접기' : `작업 목록 펼치기${n ? ` (${n}개)` : ''}`;
    }
    function openLibraryBody() { if (bodyEl && !bodyEl.open) bodyEl.open = true; }
    if (bodyEl) {
        try { if (localStorage.getItem(BODY_KEY) === 'closed') bodyEl.open = false; } catch (_) {}
        bodyEl.addEventListener('toggle', () => {
            try { localStorage.setItem(BODY_KEY, bodyEl.open ? 'open' : 'closed'); } catch (_) {}
            updateBodySummary();
        });
        updateBodySummary();
        // 「이펙트 작업 보기」나 메뉴의 라이브러리를 누르면 펼침
        document.addEventListener('click', (e) => {
            if (e.target.closest('a[href="#library-section"]')) openLibraryBody();
        });
        if (location.hash === '#library-section') openLibraryBody();
    }

    // 다른 곳(세계관 상세 창)에서 "이 세계관의 VFX 작업 보기"를 눌렀을 때
    document.addEventListener('library:show-world', (e) => {
        filterWorld = e.detail || '';
        filter = 'all';
        filterTool = '';
        searchText = '';
        if (searchEl) searchEl.value = '';
        renderFilter();
        renderItems();
        openLibraryBody();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    function renderFilter() {
        const tabs = [['all', '전체'], ...Object.entries(CATEGORIES)
            .filter(([key]) => session || !visibility.hiddenCategories.includes(key))];
        if (filter !== 'all' && !tabs.some(([key]) => key === filter)) filter = 'all';
        filterEl.innerHTML = tabs.map(([key, label]) =>
            `<button type="button" class="filter-btn ${filter === key ? 'active' : ''}" data-cat="${key}">${label}</button>`
        ).join('') + (filterTool
            ? `<button type="button" class="filter-tool" data-clear-tool aria-label="${esc(filterTool)} 거르기 해제">${esc(filterTool)}로 만든 작업만 보는 중 <span aria-hidden="true">&times;</span></button>`
            : '');
    }

    filterEl.addEventListener('click', (e) => {
        if (e.target.closest('[data-clear-tool]')) {
            filterTool = '';
            renderFilter();
            renderItems();
            return;
        }
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        filter = btn.getAttribute('data-cat');
        renderFilter();
        renderItems();
    });

    function previewHTML(item) {
        if (!item.preview_path || !client) {
            return `<div class="library-thumb is-empty"><span class="library-ext">${esc((item.file_name.split('.').pop() || 'FILE').toUpperCase())}</span></div>`;
        }
        const url = client.storage.from(cfg.PREVIEW_BUCKET).getPublicUrl(item.preview_path).data.publicUrl;
        if (item.preview_type === 'video') {
            // 마우스를 올리거나 눌렀을 때만 재생
            return `<div class="library-thumb is-video" tabindex="0" role="button" aria-label="${esc(item.title)} 크게 보기"><video src="${esc(url)}#t=0.1" muted loop playsinline preload="metadata" aria-label="${esc(item.title)} 미리보기 영상"></video></div>`;
        }
        return `<div class="library-thumb is-image" tabindex="0" role="button" aria-label="${esc(item.title)} 크게 보기"><img src="${esc(url)}" alt="${esc(item.title)} 미리보기" loading="lazy"></div>`;
    }

    // 첫 화면 대표 이펙트 : 관리자가 「첫 화면에 걸기」로 고른 작업
    //   → 고른 게 없으면 미리보기 영상 중 가장 최근 것 → 없으면 이미지 → 둘 다 없으면 숨김
    const heroReel = document.getElementById('hero-reel');
    const heroSection = document.getElementById('top');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let heroReelKey = '';
    function updateHeroReel() {
        if (!heroReel || !client) return;
        const shown = publicItems();   // 첫 화면은 관리자 모드에서도 방문자와 똑같이
        const pick = shown.find(i => i.hero && i.preview_path)
                  || shown.find(i => i.preview_path && i.preview_type === 'video')
                  || shown.find(i => i.preview_path && i.preview_type === 'image');
        const key = pick ? pick.id + pick.preview_path : '';
        if (key === heroReelKey) return;
        heroReelKey = key;
        if (!pick) { heroReel.hidden = true; heroReel.innerHTML = ''; heroSection?.classList.remove('has-reel'); return; }
        const url = client.storage.from(cfg.PREVIEW_BUCKET).getPublicUrl(pick.preview_path).data.publicUrl;
        heroReel.innerHTML = (pick.preview_type === 'video'
            ? `<video src="${esc(url)}" muted loop playsinline ${reduceMotion ? 'controls preload="metadata"' : 'autoplay'} aria-label="${esc(pick.title)} 이펙트 영상"></video>`
            : `<img src="${esc(url)}" alt="${esc(pick.title)} 이펙트">`)
            + `<figcaption>${esc(pick.title)}${Array.isArray(pick.tools) && pick.tools.length ? `<span>${pick.tools.map(esc).join(', ')}</span>` : ''}</figcaption>`;
        heroReel.hidden = false;
        heroSection?.classList.add('has-reel');
    }

    function renderItems() {
        if (!client) return;
        updateHeroReel();
        renderAboutTools();
        renderWorldFilter();
        renderVisibilityControls();
        emitWorldVfx();
        updateBodySummary();
        const list = pool().filter(matchesFilter);
        const isAdmin = !!session;
        if (!list.length) {
            listEl.innerHTML = `<p class="library-empty">${pool().length
                ? (searchText.trim() ? `「${esc(searchText.trim())}」에 맞는 작업이 없습니다. 다른 낱말로 찾거나 세계관·분류를 「전체」로 바꿔 보세요.` : '조건에 맞는 작업이 없습니다.')
                : isAdmin ? '위의 파일 올리기에서 첫 작업을 올려 보세요.' : '공개된 작업이 아직 없습니다.'}</p>`;
            return;
        }
        listEl.innerHTML = list.map(item => {
            const color = projectColors[item.project];
            const tools = Array.isArray(item.tools) ? item.tools : [];
            const hidden = isAdmin && isHidden(item);
            const byCategory = visibility.hiddenCategories.includes(item.category);
            return `
            <article class="library-card ${hidden ? 'is-hidden' : ''}" data-id="${esc(item.id)}" style="${color ? `--world: ${esc(color)}` : ''}">
                ${previewHTML(item)}
                <div class="library-info">
                    <h3 class="library-title">${esc(item.title)}${isAdmin && item.hero ? ' <span class="library-hero-badge">첫 화면</span>' : ''}${isAdmin && isWorldVfx(item) ? ' <span class="library-hero-badge">세계관</span>' : ''}${hidden ? ' <span class="library-hidden-badge">방문자에게 숨김</span>' : ''}</h3>
                    <p class="library-meta">
                        <span>${esc(CATEGORIES[item.category] || '기타')}</span>
                        ${item.project ? `<span class="library-project">${esc(projectNames[item.project] || item.project)}</span>` : ''}
                        <span class="library-date">${formatDate(item.created_at)}</span>
                    </p>
                    ${tools.length ? `<p class="library-tools">${tools.map(esc).join(', ')}</p>` : ''}
                    ${item.description ? `<p class="library-desc">${esc(item.description)}</p>` : ''}
                    ${isAdmin ? `
                    <p class="library-file">
                        <span class="library-filename" title="${esc(item.file_name)}">${esc(item.file_name)}</span>
                        <span class="library-size">${formatSize(item.file_size)}</span>
                    </p>
                    <div class="library-actions">
                        <button type="button" class="library-btn primary" data-action="download">다운로드</button>
                        <button type="button" class="library-btn ${item.hero ? 'is-hero' : ''}" data-action="hero"
                                title="${item.preview_path ? '첫 화면 대표 영상으로 지정' : '미리보기 영상이나 이미지가 있어야 지정할 수 있어요'}">${item.hero ? '첫 화면에서 내리기' : '첫 화면에 걸기'}</button>
                        ${item.category === 'effect' ? `<button type="button" class="library-btn ${isWorldVfx(item) ? 'is-hero' : ''}" data-action="world"
                                title="세계관 정리의 「${esc(item.project ? worldName(item.project) : '세계관')}」 항목에 이 이펙트를 보여 줍니다">${isWorldVfx(item) ? '세계관에서 내리기' : '세계관에 걸기'}</button>` : ''}
                        <button type="button" class="library-btn" data-action="hide"
                                ${byCategory ? `disabled title="「${esc(CATEGORIES[item.category])}」 분류 전체가 숨겨져 있어요. 위의 「방문자에게 숨길 분류」에서 풀 수 있어요."` : ''}>${hidden ? '다시 보이기' : '숨기기'}</button>
                        <button type="button" class="library-btn" data-action="edit">수정</button>
                        <button type="button" class="library-btn danger" data-action="delete">삭제</button>
                    </div>` : ''}
                </div>
            </article>`;
        }).join('');
    }

    // 미리보기 영상 : 마우스를 올리면 재생, 떼면 정지 / 누르면 크게 보기
    const playVideo = (v) => { const p = v.play(); if (p) p.catch(() => {}); };
    listEl.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const v = e.target.closest('.library-thumb.is-video')?.querySelector('video');
        if (v) playVideo(v);
    });
    listEl.addEventListener('pointerout', (e) => {
        if (e.pointerType !== 'mouse') return;
        const thumb = e.target.closest('.library-thumb.is-video');
        if (thumb && !thumb.contains(e.relatedTarget)) thumb.querySelector('video')?.pause();
    });
    listEl.addEventListener('click', (e) => {
        const thumb = e.target.closest('.library-thumb.is-video, .library-thumb.is-image');
        if (!thumb) return;
        thumb.querySelector('video')?.pause();
        openViewer(thumb.closest('.library-card')?.getAttribute('data-id'));
    });
    listEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const thumb = e.target.closest('.library-thumb.is-video, .library-thumb.is-image');
        if (!thumb) return;
        e.preventDefault();
        openViewer(thumb.closest('.library-card')?.getAttribute('data-id'));
    });

    // ---------------------------------------------------------
    // 크게 보기 (뷰어)
    // - 지금 보이는 분류 안에서 미리보기가 있는 작업만 순서대로 넘김
    // - ← → 키, 화면 양옆 버튼, 휴대폰은 좌우로 밀기 / Esc·바깥 누르면 닫기
    // ---------------------------------------------------------
    const viewer = document.createElement('dialog');
    viewer.className = 'library-viewer';
    viewer.setAttribute('aria-label', '작업 크게 보기');
    viewer.innerHTML = `
        <div class="viewer-stage" data-viewer-stage></div>
        <button type="button" class="viewer-nav prev" data-viewer="prev" aria-label="이전 작업">‹</button>
        <button type="button" class="viewer-nav next" data-viewer="next" aria-label="다음 작업">›</button>
        <button type="button" class="viewer-close" data-viewer="close" aria-label="닫기">&times;</button>
        <div class="viewer-info" data-viewer-info></div>`;
    document.body.appendChild(viewer);
    const viewerStage = viewer.querySelector('[data-viewer-stage]');
    const viewerInfo = viewer.querySelector('[data-viewer-info]');
    let viewerList = [];
    let viewerIndex = 0;

    function openViewer(id, ids) {
        viewerList = ids
            ? ids.map(x => items.find(i => String(i.id) === String(x))).filter(i => i && i.preview_path)
            : pool().filter(i => matchesFilter(i) && i.preview_path);
        viewerIndex = Math.max(0, viewerList.findIndex(i => String(i.id) === String(id)));
        if (!viewerList.length) return;
        showViewerItem();
        if (!viewer.open) viewer.showModal();
        document.body.classList.add('viewer-open');
    }

    function showViewerItem() {
        const item = viewerList[viewerIndex];
        if (!item) return;
        const url = client.storage.from(cfg.PREVIEW_BUCKET).getPublicUrl(item.preview_path).data.publicUrl;
        viewerStage.innerHTML = item.preview_type === 'video'
            ? `<video src="${esc(url)}" controls autoplay loop playsinline aria-label="${esc(item.title)}"></video>`
            : `<img src="${esc(url)}" alt="${esc(item.title)}">`;
        const tools = Array.isArray(item.tools) ? item.tools : [];
        viewerInfo.innerHTML = `
            <p class="viewer-count">${viewerIndex + 1} / ${viewerList.length}</p>
            <h3 class="viewer-title">${esc(item.title)}</h3>
            <p class="viewer-meta">${esc(CATEGORIES[item.category] || '기타')}${item.project ? ` <span class="viewer-project">${esc(projectNames[item.project] || item.project)}</span>` : ''}${tools.length ? ` <span class="viewer-tools">${tools.map(esc).join(', ')}</span>` : ''}</p>
            ${item.description ? `<p class="viewer-desc">${esc(item.description)}</p>` : ''}`;
        const many = viewerList.length > 1;
        viewer.querySelectorAll('.viewer-nav').forEach(b => { b.hidden = !many; });
    }

    function moveViewer(step) {
        if (viewerList.length < 2) return;
        viewerIndex = (viewerIndex + step + viewerList.length) % viewerList.length;
        showViewerItem();
    }

    function closeViewer() {
        viewerStage.querySelector('video')?.pause();
        if (viewer.open) viewer.close();
    }

    viewer.addEventListener('close', () => {
        viewerStage.innerHTML = '';
        document.body.classList.remove('viewer-open');
    });
    viewer.addEventListener('click', (e) => {
        const action = e.target.closest('[data-viewer]')?.dataset.viewer;
        if (action === 'prev') return moveViewer(-1);
        if (action === 'next') return moveViewer(1);
        if (action === 'close') return closeViewer();
        // 영상·이미지·설명 바깥(빈 곳)을 누르면 닫기
        if (e.target === viewer || e.target === viewerStage) closeViewer();
    });
    viewer.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); moveViewer(-1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); moveViewer(1); }
    });
    let touchX = null;
    viewer.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 50) moveViewer(dx < 0 ? 1 : -1);
    }, { passive: true });

    // ---------------------------------------------------------
    // 다운로드 / 삭제 (관리자)
    // ---------------------------------------------------------
    listEl.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn || !client || !session) return;
        const id = btn.closest('.library-card')?.getAttribute('data-id');
        const item = items.find(i => String(i.id) === id);
        if (!item) return;

        if (btn.dataset.action === 'download') {
            btn.disabled = true;
            btn.textContent = '준비 중…';
            // 60초 동안만 쓸 수 있는 임시 다운로드 주소를 받아서 내려받기
            const { data, error } = await client.storage.from(cfg.FILE_BUCKET)
                .createSignedUrl(item.file_path, 60, { download: item.file_name });
            btn.disabled = false;
            btn.textContent = '다운로드';
            if (error || !data?.signedUrl) {
                console.error(error);
                alertInline(btn, '다운로드 주소를 만들지 못했어요.');
                return;
            }
            const a = document.createElement('a');
            a.href = data.signedUrl;
            a.download = item.file_name;
            document.body.appendChild(a);
            a.click();
            a.remove();
        }

        if (btn.dataset.action === 'edit') {
            openEdit(item);
        }

        // 첫 화면 대표 영상 지정 / 해제 (한 번에 하나만)
        if (btn.dataset.action === 'world') {
            const on = !isWorldVfx(item);
            if (on && !item.project) {
                alertInline(btn, '세계관이 정해지지 않은 작업이에요. 「수정」에서 세계관(프로젝트)을 먼저 골라 주세요.');
                return;
            }
            if (on && !item.preview_path) {
                alertInline(btn, '미리보기 영상이나 이미지가 있어야 세계관에 걸 수 있어요. 「수정」에서 미리보기를 추가해 주세요.');
                return;
            }
            const id = String(item.id);
            const ids = visibility.worldVfxIds.filter(x => x !== id);
            if (on) ids.push(id);
            btn.disabled = true;
            const err = await saveVisibility({ ...visibility, worldVfxIds: ids });
            btn.disabled = false;
            if (err) { alertInline(btn, err); return; }
            renderItems();
            return;
        }

        if (btn.dataset.action === 'hide') {
            const ids = visibility.hiddenIds.map(String);
            const id = String(item.id);
            const next = { ...visibility, hiddenIds: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id] };
            btn.disabled = true;
            const err = await saveVisibility(next);
            btn.disabled = false;
            if (err) { alertInline(btn, err); return; }
            renderItems();
            return;
        }

        if (btn.dataset.action === 'hero') {
            if (!item.preview_path) {
                alertInline(btn, '미리보기 영상이나 이미지가 있어야 첫 화면에 걸 수 있어요. 「수정」에서 미리보기를 추가해 주세요.');
                return;
            }
            const turnOn = !item.hero;
            btn.disabled = true;
            let error = null;
            if (turnOn) {
                ({ error } = await client.from(cfg.TABLE).update({ hero: false }).eq('hero', true));
            }
            if (!error) ({ error } = await client.from(cfg.TABLE).update({ hero: turnOn }).eq('id', item.id));
            btn.disabled = false;
            if (error) {
                console.error(error);
                alertInline(btn, /hero/i.test(String(error.message || ''))
                    ? 'Supabase에 첫 화면 칸(hero)이 아직 없어요. SQL Editor에서 한 줄을 실행해 주세요 (README 참고).'
                    : '첫 화면 설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.');
                return;
            }
            items.forEach(i => { i.hero = turnOn && i.id === item.id; });
            renderItems();
        }

        if (btn.dataset.action === 'delete') {
            if (!confirm(`「${item.title}」을(를) 라이브러리에서 삭제할까요?\n원본과 미리보기 파일도 함께 지워져요.`)) return;
            btn.disabled = true;
            await client.storage.from(cfg.FILE_BUCKET).remove([item.file_path]);
            if (item.preview_path) await client.storage.from(cfg.PREVIEW_BUCKET).remove([item.preview_path]);
            const { error } = await client.from(cfg.TABLE).delete().eq('id', item.id);
            if (error) {
                console.error(error);
                btn.disabled = false;
                alertInline(btn, '삭제하지 못했어요.');
                return;
            }
            items = items.filter(i => i !== item);
            renderItems();
        }
    });

    // ---------------------------------------------------------
    // 방문자에게 숨기기 저장·불러오기
    // ---------------------------------------------------------
    function cleanVisibility(v) {
        return {
            hiddenCategories: Array.isArray(v?.hiddenCategories) ? v.hiddenCategories.filter(k => k in CATEGORIES) : [],
            hiddenIds: Array.isArray(v?.hiddenIds) ? v.hiddenIds.map(String) : [],
            worldVfxIds: Array.isArray(v?.worldVfxIds) ? v.worldVfxIds.map(String) : []
        };
    }

    async function loadVisibility() {
        try {
            const { data, error } = await client.from('library_settings').select('value').eq('key', 'visibility').maybeSingle();
            if (!error && data?.value && typeof data.value === 'object') visibility = cleanVisibility(data.value);
        } catch (_) { /* 표가 없으면 아무것도 숨기지 않음 */ }
    }

    // 성공하면 null, 실패하면 안내 문구
    async function saveVisibility(next) {
        if (!session) return '관리자 로그인이 풀렸어요. ` 또는 F2로 다시 로그인해 주세요.';
        const value = cleanVisibility(next);
        // 지워진 작업 id는 정리
        value.hiddenIds = value.hiddenIds.filter(id => items.some(i => String(i.id) === id));
        value.worldVfxIds = value.worldVfxIds.filter(id => items.some(i => String(i.id) === id));
        const { data, error } = await client.from('library_settings')
            .upsert({ key: 'visibility', value, updated_at: new Date().toISOString() })
            .select('value');
        if (error || !data || !data.length) {
            console.error('[숨기기 저장]', error || '저장된 줄이 없음');
            const msg = error?.message || '';
            return /library_settings|relation|schema cache|does not exist/i.test(msg)
                ? '숨기기를 저장하려면 Supabase에 library_settings 표가 필요해요. supabase-setup.sql을 SQL Editor에서 실행해 주세요.'
                : /row-level security|permission|policy|42501/i.test(msg) || !error
                    ? '저장 권한이 없어요. 관리자 계정으로 로그인했는지, supabase-setup.sql을 실행했는지 확인해 주세요.'
                    : `숨기기를 저장하지 못했어요. (${msg || '알 수 없는 오류'})`;
        }
        visibility = cleanVisibility(data[0].value);
        return null;
    }

    // 관리자 막대 안 「방문자에게 숨길 분류」 체크
    const visibilityBox = $('library-visibility');
    const visibilityMsg = $('library-visibility-msg');
    function renderVisibilityControls() {
        if (!visibilityBox) return;
        const counts = {};
        items.forEach(i => { counts[i.category] = (counts[i.category] || 0) + 1; });
        visibilityBox.innerHTML = Object.entries(CATEGORIES).map(([key, label]) => `
            <label class="visibility-chip">
                <input type="checkbox" data-hide-cat="${key}" ${visibility.hiddenCategories.includes(key) ? 'checked' : ''}>
                ${esc(label)} <span class="filter-count">${counts[key] || 0}</span>
            </label>`).join('');
    }
    visibilityBox?.addEventListener('change', async (e) => {
        const box = e.target.closest('[data-hide-cat]');
        if (!box) return;
        const key = box.dataset.hideCat;
        const cats = visibility.hiddenCategories.filter(k => k !== key);
        if (box.checked) cats.push(key);
        visibilityBox.querySelectorAll('input').forEach(i => { i.disabled = true; });
        const err = await saveVisibility({ ...visibility, hiddenCategories: cats });
        if (visibilityMsg) {
            visibilityMsg.textContent = err || `「${CATEGORIES[key]}」 분류를 방문자에게 ${box.checked ? '숨겼어요' : '다시 보이게 했어요'}.`;
            visibilityMsg.classList.toggle('is-error', !!err);
        }
        renderFilter();
        renderItems();
    });

    // ---------------------------------------------------------
    // 세계관 정리(app.js)에 보낼 VFX 목록
    //   세계관마다 「세계관에 걸기」로 고른 이펙트 → 없으면 그 세계관의 최근 이펙트 몇 개
    //   방문자에게 숨긴 작업과 미리보기가 없는 작업은 빠짐
    // ---------------------------------------------------------
    function emitWorldVfx() {
        if (!client) return;
        const effects = publicItems().filter(i => i.category === 'effect' && i.project && i.preview_path);
        const byWorld = {};
        effects.forEach(i => { (byWorld[i.project] ||= []).push(i); });
        const map = {};
        Object.entries(byWorld).forEach(([code, list]) => {
            const picked = list.filter(isWorldVfx);
            const shown = picked.length ? picked : list.slice(0, WORLD_VFX_AUTO);
            map[code] = {
                picked: picked.length > 0,
                items: shown.map(i => ({
                    id: String(i.id),
                    title: i.title,
                    type: i.preview_type === 'video' ? 'video' : 'image',
                    url: client.storage.from(cfg.PREVIEW_BUCKET).getPublicUrl(i.preview_path).data.publicUrl,
                    tools: Array.isArray(i.tools) ? i.tools : []
                }))
            };
        });
        window.__libraryWorldVfx = map;
        document.dispatchEvent(new CustomEvent('library:world-vfx', { detail: map }));
    }

    // 세계관 정리에서 VFX를 누르면 그 세계관 VFX끼리 넘겨 보는 뷰어로 엶
    document.addEventListener('library:open-vfx', (e) => {
        const { id, ids } = e.detail || {};
        if (id) openViewer(id, ids && ids.length ? ids : [id]);
    });

    function alertInline(anchor, text) {
        const box = anchor.closest('.library-info');
        let msg = box.querySelector('.library-error');
        if (!msg) {
            msg = document.createElement('p');
            msg.className = 'library-error';
            box.appendChild(msg);
        }
        msg.textContent = text;
    }

    // ---------------------------------------------------------
    // 업로드 (관리자)
    // - 파일 하나 : 제목·분류·미리보기를 직접 정할 수 있음
    // - 여러 개   : 파일마다 하나씩 등록, 제목은 파일 이름, 분류는 확장자로 자동
    //               (프로젝트·설명은 모든 파일에 똑같이 적용)
    // ---------------------------------------------------------
    const fileInput = $('library-file');
    const previewInput = $('library-preview');
    const previewWrap = $('library-preview-wrap');
    const sameAsPreview = $('library-same-preview');
    const sameAsPreviewWrap = $('library-same-preview-wrap');
    const sameAsPreviewText = $('library-same-preview-text');
    const categorySelect = $('library-category');
    const titleInput = $('library-title');
    const titleWrap = $('library-title-wrap');
    const multiNote = $('library-multi-note');
    const autoOption = categorySelect.querySelector('option[value="auto"]');
    const toolPicker = $('library-tools');
    const toolsOther = $('library-tools-other');
    renderToolPicker(toolPicker);

    function syncUploadForm() {
        const files = [...fileInput.files];
        const multi = files.length > 1;
        titleWrap.hidden = multi;
        titleInput.required = !multi;
        previewWrap.hidden = multi;
        if (multi) previewInput.value = '';
        autoOption.hidden = !multi;
        multiNote.hidden = !multi;

        const media = files.filter(f => previewKind(f));
        sameAsPreviewWrap.hidden = media.length === 0;
        sameAsPreview.checked = media.length > 0;
        sameAsPreviewText.textContent = multi
            ? `이미지·영상 파일(${media.length}개)은 미리보기로도 공개 (방문자가 재생·감상 가능)`
            : '이 파일을 미리보기로도 공개 (방문자가 재생·감상 가능)';

        if (!multi && categorySelect.value === 'auto') categorySelect.value = 'model';
        if (multi) {
            categorySelect.value = 'auto';
            const total = files.reduce((n, f) => n + f.size, 0);
            const tooBig = files.filter(f => f.size > MAX_BYTES);
            multiNote.textContent = `${files.length}개 선택 · 합계 ${formatSize(total)} — 파일마다 따로 등록되고, 제목은 파일 이름, 분류는 확장자로 정해져요.`
                + (tooBig.length ? ` (${cfg.MAX_FILE_MB || 50}MB가 넘는 ${tooBig.length}개는 건너뛰어요)` : '');
            uploadMsg.textContent = '';
        } else if (files.length === 1) {
            const file = files[0];
            if (categorySelect.value === 'auto' || !categorySelect.value) categorySelect.value = guessCategory(file.name);
            else categorySelect.value = guessCategory(file.name);
            if (!titleInput.value.trim()) titleInput.value = file.name.replace(/\.[^.]+$/, '');
            const t = autoTool(file.name);
            if (t) checkTool(toolPicker, t);
            uploadMsg.textContent = file.size > MAX_BYTES
                ? `이 파일은 ${formatSize(file.size)}라서 올릴 수 없어요. (최대 ${cfg.MAX_FILE_MB || 50}MB)`
                : '';
        }
    }
    fileInput.addEventListener('change', syncUploadForm);

    // 파일 하나를 올리고 목록에 등록 (실패하면 올라간 파일 정리)
    async function uploadOne(file, { title, category, project, description, tools, previewFile, usePreviewFromFile }) {
        const uploaded = { file: null, preview: null };
        try {
            const filePath = `${category}/${safeKey(file.name)}`;
            const up = await client.storage.from(cfg.FILE_BUCKET).upload(filePath, file, {
                contentType: file.type || 'application/octet-stream',
                upsert: false
            });
            if (up.error) throw up.error;
            uploaded.file = filePath;

            const pv = previewFile || (usePreviewFromFile && previewKind(file) ? file : null);
            let previewType = null;
            if (pv) {
                const previewPath = safeKey(pv.name);
                const upPv = await client.storage.from(cfg.PREVIEW_BUCKET).upload(previewPath, pv, {
                    contentType: pv.type, upsert: false
                });
                if (upPv.error) throw upPv.error;
                uploaded.preview = previewPath;
                previewType = previewKind(pv);
            }

            const { data, error } = await saveRow(row => client.from(cfg.TABLE).insert(row).select().single(), {
                title: title || file.name.replace(/\.[^.]+$/, ''),
                category,
                project,
                description,
                tools,
                file_path: uploaded.file,
                file_name: file.name,
                file_size: file.size,
                preview_path: uploaded.preview,
                preview_type: previewType
            });
            if (error) throw error;
            return data;
        } catch (error) {
            if (uploaded.file) await client.storage.from(cfg.FILE_BUCKET).remove([uploaded.file]).catch(() => {});
            if (uploaded.preview) await client.storage.from(cfg.PREVIEW_BUCKET).remove([uploaded.preview]).catch(() => {});
            throw error;
        }
    }

    // Supabase 오류를 알아보기 쉬운 말로 (모르는 오류는 원문을 그대로 보여줌)
    function uploadErrorText(error) {
        const msg = String(error?.message || error?.error || error || '');
        const code = String(error?.statusCode || error?.status || error?.code || '');
        if (/bucket not found/i.test(msg)) return '저장 공간(library-files / library-previews)이 없어요 → supabase-setup.sql을 SQL Editor에서 실행해 주세요';
        if (/relation .*does not exist|could not find the table|schema cache/i.test(msg)) return '목록 테이블(library_items)이 없어요 → supabase-setup.sql을 실행해 주세요';
        if (/row-level security|violates|unauthorized|not allowed/i.test(msg) || code === '403')
            return '권한이 없어요 → 관리자 계정 이메일이 admin@portfolio.local인지, SQL의 이메일과 같은지 확인해 주세요';
        if (/jwt|expired|invalid.*token/i.test(msg)) return '로그인이 만료됐어요 → ` 또는 F2로 나갔다가 다시 로그인해 주세요';
        if (/exceeded|too large|maximum|payload/i.test(msg) || code === '413') return '용량 제한 초과';
        if (/mime|content.?type/i.test(msg)) return '허용되지 않는 파일 형식이에요 (Supabase 저장 공간 설정의 Allowed MIME types 확인)';
        if (/failed to fetch|network/i.test(msg)) return '인터넷 연결이 끊겼거나 Supabase에 닿지 못했어요';
        return `알 수 없는 오류: ${msg || code || '응답 없음'}`;
    }

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client || !session) return;
        const files = [...fileInput.files];
        const previewFile = previewInput.files[0];
        if (!files.length) { uploadMsg.textContent = '올릴 파일을 골라 주세요.'; return; }
        const multi = files.length > 1;
        if (!multi && files[0].size > MAX_BYTES) { uploadMsg.textContent = `파일이 너무 커요. (최대 ${cfg.MAX_FILE_MB || 50}MB)`; return; }
        if (!multi && previewFile && previewFile.size > MAX_BYTES) { uploadMsg.textContent = `미리보기 파일이 너무 커요. (최대 ${cfg.MAX_FILE_MB || 50}MB)`; return; }
        if (!multi && previewFile && !previewKind(previewFile)) { uploadMsg.textContent = '미리보기는 이미지나 영상 파일만 쓸 수 있어요.'; return; }

        const submitBtn = uploadForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        fileInput.disabled = true;

        const fd = new FormData(uploadForm);
        const shared = {
            project: String(fd.get('project') || ''),
            description: String(fd.get('description') || '').trim(),
            usePreviewFromFile: sameAsPreview.checked,
            tools: readTools(toolPicker, toolsOther)
        };
        const done = [];
        const failed = [];
        const reasons = {};   // 이유별 실패 개수

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const label = multi ? `(${i + 1}/${files.length}) ` : '';
            if (file.size > MAX_BYTES) {
                failed.push(file.name);
                const why = `${cfg.MAX_FILE_MB || 50}MB 초과`;
                reasons[why] = (reasons[why] || 0) + 1;
                continue;
            }
            uploadMsg.textContent = `${label}${file.name} 올리는 중… (${formatSize(file.size)})`;
            const chosen = categorySelect.value;
            try {
                const item = await uploadOne(file, {
                    ...shared,
                    title: multi ? '' : String(fd.get('title') || '').trim(),
                    // 고른 프로그램 + 이 파일 확장자로 알 수 있는 프로그램
                    tools: [...new Set([...shared.tools, autoTool(file.name)].filter(Boolean))],
                    category: !chosen || chosen === 'auto' ? guessCategory(file.name) : chosen,
                    previewFile: multi ? null : previewFile
                });
                done.push(item);
                items.unshift(item);
                renderItems();
            } catch (error) {
                console.error(file.name, error);
                const why = uploadErrorText(error);
                failed.push(file.name);
                reasons[why] = (reasons[why] || 0) + 1;
                // 처음 3개가 같은 이유로 실패하면 설정 문제이므로 나머지는 올리지 않음
                if (!done.length && failed.length >= 3 && Object.keys(reasons).length === 1) {
                    const left = files.length - i - 1;
                    if (left > 0) reasons[`나머지 ${left}개는 같은 이유일 것 같아 올리지 않았어요`] = 0;
                    break;
                }
            }
        }

        submitBtn.disabled = false;
        fileInput.disabled = false;
        if (done.length) {
            uploadForm.reset();
            syncUploadForm();
        }
        const reasonText = Object.entries(reasons)
            .map(([why, n]) => n ? `${why}${n > 1 ? ` (${n}개)` : ''}` : why)
            .join(' / ');
        uploadMsg.textContent = (multi || failed.length
            ? `${done.length}개 올림${failed.length ? ` · ${failed.length}개 실패 — ${reasonText}` : ''}`
            : `「${done[0].title}」을(를) 올렸어요.`)
            + (done.length && toolsColumnMissing ? ' (사용 프로그램은 저장되지 않았어요 → Supabase에 tools 칸을 추가해 주세요)' : '');
    });

    // ---------------------------------------------------------
    // 수정 (관리자)
    // - 글 정보만 바꾸거나, 원본·미리보기 파일을 새 파일로 교체할 수 있음
    // - 새 파일을 먼저 올리고 목록을 고친 뒤, 예전 파일을 지움 (중간에 실패해도 기존 파일은 안전)
    // ---------------------------------------------------------
    const editDialog = $('library-edit');
    const editForm = $('library-edit-form');
    const editMsg = $('library-edit-msg');
    const editPreviewInfo = $('library-edit-preview-info');
    const editRemovePreviewWrap = $('library-edit-remove-preview-wrap');
    let editing = null;
    const editToolPicker = $('library-edit-tools');
    renderToolPicker(editToolPicker);

    function openEdit(item) {
        editing = item;
        editForm.reset();
        editForm.elements.title.value = item.title || '';
        editForm.elements.category.value = item.category || 'etc';
        editForm.elements.project.value = item.project || '';
        editForm.elements.description.value = item.description || '';
        setTools(editToolPicker, editForm.elements.toolsOther, item.tools);
        $('library-edit-file-info').textContent = `현재: ${item.file_name} (${formatSize(item.file_size)})`;
        editPreviewInfo.textContent = item.preview_path
            ? `현재: ${item.preview_type === 'video' ? '영상' : '이미지'} 미리보기 있음`
            : '현재: 미리보기 없음';
        editRemovePreviewWrap.hidden = !item.preview_path;
        editMsg.textContent = '';
        editDialog.showModal();
        editForm.elements.title.focus();
    }

    $('library-edit-cancel').addEventListener('click', () => editDialog.close());

    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client || !session || !editing) return;
        const item = editing;
        const oldFilePath = item.file_path;        // 저장 뒤 지울 예전 파일 경로를 미리 기억
        const oldPreviewPath = item.preview_path;
        const newFile = editForm.elements.file.files[0];
        const newPreview = editForm.elements.preview.files[0];
        const removePreview = editForm.elements.removePreview.checked;
        const limit = `최대 ${cfg.MAX_FILE_MB || 50}MB`;
        if (newFile && newFile.size > MAX_BYTES) { editMsg.textContent = `새 원본 파일이 너무 커요. (${limit})`; return; }
        if (newPreview && newPreview.size > MAX_BYTES) { editMsg.textContent = `새 미리보기 파일이 너무 커요. (${limit})`; return; }
        if (newPreview && !previewKind(newPreview)) { editMsg.textContent = '미리보기는 이미지나 영상 파일만 쓸 수 있어요.'; return; }

        const saveBtn = editForm.querySelector('button[type="submit"]');
        saveBtn.disabled = true;
        const added = { file: null, preview: null };
        const category = editForm.elements.category.value;
        const changes = {
            title: editForm.elements.title.value.trim() || item.title,
            category,
            project: editForm.elements.project.value,
            description: editForm.elements.description.value.trim(),
            tools: readTools(editToolPicker, editForm.elements.toolsOther)
        };

        try {
            if (newFile) {
                editMsg.textContent = `새 원본 올리는 중… (${formatSize(newFile.size)})`;
                const path = `${category}/${safeKey(newFile.name)}`;
                const up = await client.storage.from(cfg.FILE_BUCKET).upload(path, newFile, {
                    contentType: newFile.type || 'application/octet-stream', upsert: false
                });
                if (up.error) throw up.error;
                added.file = path;
                Object.assign(changes, { file_path: path, file_name: newFile.name, file_size: newFile.size });
            }
            if (newPreview) {
                editMsg.textContent = '새 미리보기 올리는 중…';
                const path = safeKey(newPreview.name);
                const up = await client.storage.from(cfg.PREVIEW_BUCKET).upload(path, newPreview, {
                    contentType: newPreview.type, upsert: false
                });
                if (up.error) throw up.error;
                added.preview = path;
                Object.assign(changes, { preview_path: path, preview_type: previewKind(newPreview) });
            } else if (removePreview) {
                Object.assign(changes, { preview_path: null, preview_type: null });
            }

            editMsg.textContent = '저장하는 중…';
            const { data, error } = await saveRow(
                row => client.from(cfg.TABLE).update(row).eq('id', item.id).select().single(), changes);
            if (error) throw error;

            // 저장이 끝난 뒤 예전 파일 정리
            if (added.file && oldFilePath) await client.storage.from(cfg.FILE_BUCKET).remove([oldFilePath]).catch(() => {});
            if ((added.preview || removePreview) && oldPreviewPath) {
                await client.storage.from(cfg.PREVIEW_BUCKET).remove([oldPreviewPath]).catch(() => {});
            }

            const idx = items.findIndex(i => i.id === item.id);
            if (idx >= 0) items[idx] = data || { ...item, ...(toolsColumnMissing ? withoutTools(changes) : changes) };
            renderItems();
            editDialog.close();
        } catch (error) {
            console.error(error);
            if (added.file) await client.storage.from(cfg.FILE_BUCKET).remove([added.file]).catch(() => {});
            if (added.preview) await client.storage.from(cfg.PREVIEW_BUCKET).remove([added.preview]).catch(() => {});
            const msg = String(error?.message || '');
            editMsg.textContent = /exceeded|too large|maximum/i.test(msg)
                ? 'Supabase 용량 제한에 걸렸어요. 파일 크기를 줄여 주세요.'
                : /row-level security|unauthorized|403/i.test(msg)
                    ? '권한이 없어요. 관리자 계정 설정을 확인해 주세요.'
                    : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
        } finally {
            saveBtn.disabled = false;
        }
    });

    // ---------------------------------------------------------
    // 소개 : 사용 프로그램
    // - 라이브러리에 올린 작업의 프로그램을 자동으로 모아 "이펙트 영상 3개, 모델링 1개"처럼 표시
    // - 라이브러리에 없는 프로그램(예: Unity)은 관리자 모드에서 직접 추가 (Supabase library_settings에 저장)
    // - 프로그램을 누르면 라이브러리에서 그 프로그램으로 만든 작업만 걸러 보기
    // ---------------------------------------------------------
    const aboutToolsList = $('about-tools-list');
    const aboutToolsForm = $('about-tools-form');
    const aboutToolsMsg = $('about-tools-msg');
    let manualTools = null;          // [{ name, note }] — 관리자가 직접 적은 목록 (null = 아직 못 불러옴)
    let settingsMissing = false;     // Supabase에 library_settings 표가 없으면 true

    // 소개에서 추가한 프로그램을 업로드·수정 창의 칩에도 반영
    function syncPickers() {
        window.__libraryManualTools = manualTools || [];
        renderToolPicker(toolPicker);
        renderToolPicker(editToolPicker);
    }

    async function loadManualTools() {
        if (!client || !aboutToolsList) return;
        const { data, error } = await client.from('library_settings').select('value').eq('key', 'tools').maybeSingle();
        if (error) {
            settingsMissing = true;
            console.warn('[라이브러리] library_settings 표가 없어 사용 프로그램 직접 추가를 쓸 수 없어요.', error.message);
            manualTools = null;
        } else {
            manualTools = Array.isArray(data?.value) ? data.value : [];
        }
        syncPickers();
        renderAboutTools();
    }

    let editingTool = '';   // 지금 소개에서 고치는 중인 프로그램 이름

    function usedToolStats() {
        const used = {};
        publicItems().forEach(i => (Array.isArray(i.tools) ? i.tools : []).forEach(t => {
            used[t] ||= { total: 0, cats: {} };
            used[t].total++;
            used[t].cats[i.category] = (used[t].cats[i.category] || 0) + 1;
        }));
        return used;
    }

    function currentManual() {
        // 설정 표를 아직 못 불러왔으면 기본 목록을 대신 씀
        return Array.isArray(manualTools) ? manualTools : [
            { name: 'Unity', note: '게임 체험판' },
            { name: 'HTML, CSS, JavaScript', note: '게임 체험판' }
        ];
    }

    function renderAboutTools() {
        if (!aboutToolsList || !client) return;
        const used = usedToolStats();
        const manual = currentManual();
        const names = [...new Set([
            ...Object.keys(used).sort((a, b) => used[b].total - used[a].total),
            ...manual.map(m => m.name)
        ])];
        // 업로드 칩에도 라이브러리에서 쓰인 이름이 나오도록 알려 줌
        const usedNames = Object.keys(used).sort();
        if (JSON.stringify(usedNames) !== JSON.stringify(window.__libraryUsedTools || [])) {
            window.__libraryUsedTools = usedNames;
            if (typeof toolPicker !== 'undefined') { renderToolPicker(toolPicker); renderToolPicker(editToolPicker); }
        }
        const isAdmin = !!session;
        if (aboutToolsForm) aboutToolsForm.hidden = !isAdmin;
        if (!names.length) {
            aboutToolsList.innerHTML = isAdmin ? '<li class="about-tools-empty">아래 칸에서 프로그램을 추가하세요.</li>' : '';
            return;
        }

        aboutToolsList.innerHTML = names.map(name => {
            const u = used[name];
            const m = manual.find(x => x.name === name);
            if (isAdmin && editingTool === name) {
                return `<li class="is-editing">
                    <form class="about-tool-edit" data-edit-tool="${esc(name)}">
                        <input type="text" name="name" value="${esc(name)}" maxlength="40" required aria-label="프로그램 이름">
                        <input type="text" name="note" value="${esc(m?.note || '')}" maxlength="60" placeholder="어디에 쓰는지 (선택)" aria-label="쓰는 곳">
                        <button type="submit" class="library-btn primary">저장</button>
                        <button type="button" class="library-btn" data-cancel-edit>취소</button>
                    </form>
                </li>`;
            }
            const uses = u ? Object.entries(u.cats).sort((a, b) => b[1] - a[1])
                .map(([cat, n]) => `${CATEGORIES[cat] || '기타'} ${n}개`).join(', ') : '';
            const detail = [uses, m?.note ? esc(m.note) : ''].filter(Boolean).join(' / ');
            const label = `<span class="about-tool-name">${esc(name)}</span>${detail ? `<span class="about-tool-use">${detail}</span>` : ''}`;
            return `<li>
                ${u ? `<button type="button" class="about-tool is-linked" data-tool="${esc(name)}" title="라이브러리에서 ${esc(name)} 작업 보기">${label}</button>`
                    : `<span class="about-tool">${label}</span>`}
                ${isAdmin ? `
                <span class="about-tool-actions">
                    <button type="button" class="about-tool-btn" data-edit-start="${esc(name)}" aria-label="${esc(name)} 수정">수정</button>
                    <button type="button" class="about-tool-btn danger" data-remove-tool="${esc(name)}" aria-label="${esc(name)} 빼기">빼기</button>
                </span>` : ''}
            </li>`;
        }).join('');
        if (aboutToolsMsg && isAdmin && settingsMissing && !aboutToolsMsg.textContent) {
            aboutToolsMsg.textContent = '직접 추가·수정한 내용을 저장하려면 Supabase에 library_settings 표가 필요해요. supabase-setup.sql을 다시 실행해 주세요.';
        }
    }

    async function saveManualTools(next) {
        const { error } = await client.from('library_settings').upsert({ key: 'tools', value: next });
        if (error) {
            console.error(error);
            aboutToolsMsg.textContent = settingsMissing || /library_settings|relation|schema cache/i.test(error.message || '')
                ? 'Supabase에 library_settings 표가 없어요. supabase-setup.sql을 다시 실행해 주세요.'
                : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
            return false;
        }
        manualTools = next;
        settingsMissing = false;
        aboutToolsMsg.textContent = '';
        syncPickers();
        return true;
    }

    // 라이브러리 작업들의 프로그램 표시를 바꿈 (이름 변경: to = 새 이름 / 빼기: to = '')
    async function retagItems(from, to) {
        const targets = items.filter(i => Array.isArray(i.tools) && i.tools.includes(from));
        for (const item of targets) {
            const next = [...new Set(item.tools.map(t => t === from ? to : t).filter(Boolean))];
            const { error } = await client.from(cfg.TABLE).update({ tools: next }).eq('id', item.id);
            if (error) throw error;
            item.tools = next;
        }
        return targets.length;
    }

    async function renameTool(from, to, note) {
        const name = to.trim();
        if (!name) return;
        aboutToolsMsg.textContent = '저장하는 중…';
        try {
            if (name !== from) await retagItems(from, name);
            // 직접 적은 목록 : 이름·설명 반영 (설명이 있거나 원래 목록에 있던 것만 남김)
            const manual = currentManual();
            const wasManual = manual.some(m => m.name === from);
            let next = manual.filter(m => m.name !== from && m.name !== name);
            if (wasManual || note.trim()) {
                const i = manual.findIndex(m => m.name === from);
                const entry = { name, note: note.trim() };
                if (i >= 0) next.splice(Math.min(i, next.length), 0, entry); else next.push(entry);
            }
            const changedManual = JSON.stringify(next) !== JSON.stringify(manual);
            if (changedManual && !(await saveManualTools(next))) return;
            if (filterTool === from) filterTool = name;
            editingTool = '';
            aboutToolsMsg.textContent = '';
            renderFilter();
            renderItems();
        } catch (error) {
            console.error(error);
            aboutToolsMsg.textContent = '라이브러리 작업의 프로그램 이름을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.';
            renderItems();
        }
    }

    async function removeTool(name) {
        const count = items.filter(i => Array.isArray(i.tools) && i.tools.includes(name)).length;
        const ask = count
            ? `「${name}」을(를) 뺄까요?\n라이브러리 작업 ${count}개에 붙은 「${name}」 표시도 함께 지워져요.`
            : `「${name}」을(를) 사용 프로그램에서 뺄까요?`;
        if (!confirm(ask)) return;
        aboutToolsMsg.textContent = '지우는 중…';
        try {
            if (count) await retagItems(name, '');
            const manual = currentManual();
            if (manual.some(m => m.name === name) && !(await saveManualTools(manual.filter(m => m.name !== name)))) return;
            if (filterTool === name) filterTool = '';
            aboutToolsMsg.textContent = '';
            renderFilter();
            renderItems();
        } catch (error) {
            console.error(error);
            aboutToolsMsg.textContent = '지우지 못했어요. 잠시 후 다시 시도해 주세요.';
            renderItems();
        }
    }

    if (aboutToolsList) {
        aboutToolsList.addEventListener('click', async (e) => {
            if (session) {
                const editBtn = e.target.closest('[data-edit-start]');
                if (editBtn) {
                    editingTool = editBtn.dataset.editStart;
                    aboutToolsMsg.textContent = '';
                    renderAboutTools();
                    aboutToolsList.querySelector('.about-tool-edit input[name="name"]')?.focus();
                    return;
                }
                if (e.target.closest('[data-cancel-edit]')) {
                    editingTool = '';
                    renderAboutTools();
                    return;
                }
                const remove = e.target.closest('[data-remove-tool]');
                if (remove) {
                    await removeTool(remove.dataset.removeTool);
                    return;
                }
            }
            const linked = e.target.closest('.about-tool.is-linked');
            if (!linked) return;
            filterTool = linked.dataset.tool;
            filter = 'all';
            renderFilter();
            renderItems();
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        aboutToolsList.addEventListener('submit', async (e) => {
            const form = e.target.closest('.about-tool-edit');
            if (!form || !session) return;
            e.preventDefault();
            form.querySelectorAll('button').forEach(b => { b.disabled = true; });
            await renameTool(form.dataset.editTool, form.elements.name.value, form.elements.note.value);
        });
        aboutToolsList.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && editingTool) {
                editingTool = '';
                renderAboutTools();
            }
        });
    }

    if (aboutToolsForm) {
        aboutToolsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!client || !session) return;
            const name = aboutToolsForm.elements.toolName.value.trim();
            const note = aboutToolsForm.elements.toolNote.value.trim();
            if (!name) return;
            const list = currentManual().filter(m => m.name.toLowerCase() !== name.toLowerCase());
            list.push({ name, note });
            if (await saveManualTools(list)) { aboutToolsForm.reset(); renderAboutTools(); }
        });
    }

    init();
});
